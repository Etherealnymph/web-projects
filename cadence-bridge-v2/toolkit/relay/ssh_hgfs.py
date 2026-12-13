"""VMware HGFS transport for OpenSSH. Guest side supports Python 3.6+."""
import argparse
from concurrent.futures import ThreadPoolExecutor
import json
import os
from pathlib import Path
import re
import shutil
import socket
import sys
import threading
import time
import uuid


BLOCK = 256 * 1024
OPEN_TIMEOUT = 25
IDLE = 600
LOCK = "server.running"


def follow(folder, name, end, stop):
    """Tail a binary file with low latency while busy and low idle polling cost."""
    delay = 0.002
    last = time.monotonic()
    with (folder / name).open("rb", buffering=0) as source:
        while not stop.is_set():
            data = source.read(BLOCK)
            if not data and (folder / end).exists():
                # A final write may have raced the read preceding the EOF marker.
                data = source.read(BLOCK)
                if not data:
                    break
            if data:
                yield data
                last = time.monotonic()
                delay = 0.002
            elif time.monotonic() - last > IDLE:
                raise TimeoutError("relay idle timeout")
            else:
                stop.wait(delay)
                delay = min(0.05, delay * 1.5)


def write_all(stream, data):
    view = memoryview(data)
    while view:
        count = stream.write(view)
        if not count:
            raise OSError("short write on shared folder")
        view = view[count:]


def relay_guest(folder):
    stop = threading.Event()
    try:
        with socket.create_connection(("127.0.0.1", 22), timeout=5) as sock:
            sock.settimeout(5)

            def upstream():
                try:
                    for chunk in follow(folder, "up", "up_eof", stop):
                        sock.sendall(chunk)
                    sock.shutdown(socket.SHUT_WR)
                except OSError:
                    stop.set()

            with (folder / "down").open("ab", buffering=0) as output:
                worker = threading.Thread(target=upstream, daemon=True)
                worker.start()
                (folder / "ready").touch()
                last = time.monotonic()
                while not stop.is_set():
                    try:
                        data = sock.recv(BLOCK)
                    except socket.timeout:
                        if time.monotonic() - last > IDLE:
                            raise TimeoutError("guest sshd idle timeout")
                        continue
                    if not data:
                        break
                    write_all(output, data)
                    last = time.monotonic()
                stop.set()
                worker.join(2)
    except OSError as exc:
        (folder / "error").write_text(str(exc), encoding="utf-8")
    finally:
        stop.set()
        (folder / "done").touch()


def serve(spool):
    spool.mkdir(parents=True, exist_ok=True)
    lock = spool / LOCK
    try:
        with lock.open("x") as handle:
            handle.write(str(os.getpid()))
    except FileExistsError:
        raise SystemExit("Relay already running or stale server.running lock")
    try:
        print("HGFS relay ready. Endpoint: guest sshd. Stop with Ctrl+C.", flush=True)
        with ThreadPoolExecutor(max_workers=8) as pool:
            until = time.monotonic() + 10800
            while time.monotonic() < until and not (spool / "server.stop").exists():
                for folder in spool.iterdir():
                    if not re.fullmatch(r"[a-f0-9]{32}", folder.name) or folder.is_symlink():
                        continue
                    if (folder / "claimed").exists() or not (folder / "begin").exists():
                        continue
                    if (folder / "cancel").exists():
                        continue
                    (folder / "claimed").touch()
                    pool.submit(relay_guest, folder)
                time.sleep(0.04)
    finally:
        lock.unlink()


def proxy(spool):
    if not (spool / LOCK).is_file():
        raise SystemExit("Relay unavailable. Run python3 ssh_hgfs.py serve in the guest share.")
    job = spool / uuid.uuid4().hex
    job.mkdir()
    for name in ("up", "down", "begin"):
        (job / name).touch()
    deadline = time.monotonic() + OPEN_TIMEOUT
    while not (job / "ready").exists():
        if (job / "error").exists():
            raise SystemExit((job / "error").read_text(encoding="utf-8"))
        if time.monotonic() > deadline:
            (job / "cancel").touch()
            (job / "up_eof").touch()
            raise SystemExit("Guest relay handshake timeout")
        time.sleep(0.015)

    def send():
        try:
            with (job / "up").open("ab", buffering=0) as sink:
                while True:
                    data = os.read(sys.stdin.fileno(), BLOCK)
                    if not data:
                        break
                    write_all(sink, data)
        finally:
            (job / "up_eof").touch()

    sender = threading.Thread(target=send, daemon=True)
    sender.start()
    try:
        for data in follow(job, "down", "done", threading.Event()):
            write_all(sys.stdout.buffer, data)
            sys.stdout.buffer.flush()
        if (job / "error").exists():
            raise SystemExit((job / "error").read_text(encoding="utf-8"))
    finally:
        (job / "up_eof").touch()
        sender.join(0.1)
        if not sender.is_alive() and (job / "done").exists():
            shutil.rmtree(str(job), ignore_errors=True)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("role", choices=("serve", "proxy"))
    parser.add_argument("spool", type=Path, nargs="?")
    args = parser.parse_args()
    if args.role == "serve":
        serve(args.spool or Path(__file__).parent / "spool")
    else:
        if not args.spool:
            profile = json.loads(Path(os.getenv("LAB_PROFILE", ".local/profile.json")).read_text(encoding="utf-8"))
            root = Path(os.environ[profile["share_var"]]) if profile.get("share_var") else Path(".")
            args.spool = root / profile["share"] / "spool"
        proxy(args.spool)
