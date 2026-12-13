"""Portable IC618 bridge: OpenSSH, optional HGFS, Virtuoso CLI and Spectre batches."""
import argparse
import json
import os
from pathlib import Path, PureWindowsPath
import re
import shlex
import subprocess
import sys
import tarfile
import tempfile
import uuid

import guest


LOCAL = Path(".local")
SSH_CONFIG = LOCAL / "ssh.conf"
PROFILE = LOCAL / "profile.json"
VB_ENV = LOCAL / "bridge.env"
REMOTE = ".cadence-bridge"


def relative(value):
    if not value or value.startswith("~") or Path(value).is_absolute() or PureWindowsPath(value).anchor:
        raise argparse.ArgumentTypeError("Use a relative path")
    if any(char in value for char in '\r\n"%$' + chr(0)):
        raise argparse.ArgumentTypeError("Invalid path characters")
    return Path(value)


def batch_name(value):
    if not re.fullmatch(r"[A-Za-z0-9][A-Za-z0-9_.-]{0,63}", value):
        raise argparse.ArgumentTypeError("Specify a short batch name, e.g. pilot-01")
    return value


def update_file(path, payload):
    tmp = path.with_name(path.name + "." + uuid.uuid4().hex)
    tmp.write_bytes(payload)
    tmp.replace(path)


def init(args):
    if not re.fullmatch(r"[A-Za-z0-9][A-Za-z0-9.-]*", args.host):
        raise ValueError("Expected a hostname or IPv4 address")
    if not re.fullmatch(r"[a-zA-Z_][\w.-]*", args.user):
        raise ValueError("Invalid SSH username")
    if not 1 <= args.port <= 65535 or (args.share and args.port != 22):
        raise ValueError("Use a valid SSH port. HGFS targets the guest sshd on port 22.")
    lines = ["Host ic618", "    HostName " + args.host, "    User " + args.user,
             "    Port " + str(args.port), "    StrictHostKeyChecking yes",
             "    BatchMode yes", "    ConnectTimeout 30", "    ServerAliveInterval 15",
             "    ServerAliveCountMax 4", "    ForwardAgent no"]
    if args.identity:
        if not args.identity.is_file():
            raise FileNotFoundError("Identity file is absent")
        lines.extend(['    IdentityFile "' + args.identity.as_posix() + '"', "    IdentitiesOnly yes"])
    if args.known_hosts:
        if not args.known_hosts.is_file():
            raise FileNotFoundError("Missing verified known_hosts file")
        lines.append('    UserKnownHostsFile "' + args.known_hosts.as_posix() + '"')
    if args.share:
        args.share.mkdir(parents=True, exist_ok=True)
        relay = Path("relay/ssh_hgfs.py")
        dest = args.share / relay.name
        if dest.exists() and dest.read_bytes() != relay.read_bytes():
            raise FileExistsError("Use a separate HGFS folder or back up the existing relay")
        if not dest.exists():
            update_file(dest, relay.read_bytes())
        lines.append("    ProxyCommand python -u relay/ssh_hgfs.py proxy")
    LOCAL.mkdir(exist_ok=True)
    update_file(SSH_CONFIG, ("\n".join(lines) + "\n").encode())
    update_file(PROFILE, json.dumps({"share": args.share.as_posix() if args.share else None,
                                     "transport": "hgfs" if args.share else "ssh"}).encode())
    env = ["VB_REMOTE_HOST=ic618", "VB_REMOTE_USER=" + args.user,
           "VB_SSH_CONFIG=" + SSH_CONFIG.as_posix(),
           "VB_STATE_DIR=.local/state", "VB_CACHE_DIR=.local/cache", "VB_LOG_DIR=.local/logs",
           "VB_SSH_BACKEND=openssh", "VB_LOCAL_PORT=26543"]
    update_file(VB_ENV, ("\n".join(env) + "\n").encode())
    if args.share:
        print("In the matching VMware share on IC618, run: python3 ssh_hgfs.py serve")
    print("Profile ready. Run python bridge.py check")


def ssh(command, **kwargs):
    if not PROFILE.is_file() or not SSH_CONFIG.is_file():
        raise ValueError("Run python bridge.py init first")
    return subprocess.run(["ssh", "-T", "-F", str(SSH_CONFIG), "ic618", command],
                          check=True, **kwargs)


def prepare_archive(root, output):
    jobs = guest.read_jobs(root)
    with tarfile.open(fileobj=output, mode="w:gz", compresslevel=3) as archive:
        archive.add("guest.py", arcname="guest.py")
        for name in ("jobs.txt", "manifest.json"):
            if (root / name).is_file():
                archive.add(root / name, arcname=name)
        for job in jobs:
            files = [root / job / "test.scs"] + sorted((root / job).glob("*.va"))
            for path in files:
                if path.is_symlink() or not path.resolve().is_relative_to(root.resolve()):
                    raise ValueError("Unexpected link in batch")
                archive.add(path, arcname=path.relative_to(root).as_posix(), recursive=False)
    return len(jobs)


def guest_cmd(name, action, model=None, workers=2):
    root = REMOTE + "/" + name
    command = ["python3", root + "/guest.py", action, root, "--workers", str(workers)]
    if model:
        command.extend(["--model", model.as_posix()])
    return shlex.join(command)


def push_new(root, payload, action, timeout):
    # Publish under a new name only after verifying the complete bundle.
    temp = root + "-" + uuid.uuid4().hex
    command = "\n".join([
        "set -eu", "umask 077", "mkdir -p " + REMOTE, "test ! -e " + root,
        "mkdir " + temp, "cat > " + temp + "/input.tgz",
        "printf '%s  %s\\n' " + guest.sha(payload) + " " + temp + "/input.tgz | sha256sum -c -",
        "tar -xzf " + temp + "/input.tgz -C " + temp,
        "mv -nT " + temp + " " + root, "test ! -d " + temp, action])
    with payload.open("rb") as handle:
        ssh(command, stdin=handle, timeout=timeout)


def submit(args):
    with tempfile.TemporaryDirectory(dir=LOCAL) as tmp:
        payload = Path(tmp) / "input.tar.gz"
        with payload.open("wb") as handle:
            jobs = prepare_archive(args.batch, handle)
        print("Submitting", jobs, "analyses in one archive,", payload.stat().st_size, "bytes", flush=True)
        push_new(REMOTE + "/" + args.name, payload,
                 guest_cmd(args.name, "start", args.model, args.workers), 600)


def extract_files(archive, stage):
    stage.mkdir()
    with tarfile.open(archive, "r:gz") as contents:
        for entry in contents:
            if not entry.isfile() or PureWindowsPath(entry.name).anchor or ".." in PureWindowsPath(entry.name).parts:
                raise ValueError("Expected a relative ordinary result file")
            if (stage / entry.name).exists():
                raise ValueError("Duplicate result file")
            contents.extract(entry, stage, filter="data")


def run_layout(args):
    from layout.physical import CELLS, outputs, report
    root = REMOTE + "/" + args.name
    worker = ["python3", root + "/layout/physical.py"]
    if args.output.exists():
        raise FileExistsError("Choose a new output directory")
    args.output.parent.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory(dir=args.output.parent) as tmp:
        payload = Path(tmp) / "layout.tgz"
        if args.pdk:
            with tarfile.open(payload, "w:gz") as tar:
                for name in ("build_switch_cells.il", "check_switch_cells.sh", "physical.py"):
                    path = Path("layout") / name
                    tar.add(path, arcname=path.as_posix(), recursive=False)
            push_new(root, payload, shlex.join(worker + ["run", "--pdk", args.pdk.as_posix()]), 1500)
        with payload.open("wb") as stream:
            ssh(shlex.join(worker + ["pack"]), stdout=stream, timeout=600)
        stage = Path(tmp) / "received"
        extract_files(payload, stage)
        info = json.loads((stage / "physical.json").read_text())
        digests = {p.as_posix(): guest.sha(stage / p) for p in outputs()}
        cells = [report(stage / "checks_final" / name, name) for name in CELLS]
        if cells != info["cells"] or digests != info["files"]:
            raise ValueError("Physical verification receipts do not match the downloaded files")
        stage.rename(args.output)
    print(json.dumps(cells, indent=2))
    return 0 if all(c["clean"] for c in cells) else 2


def unpack_verified(archive, target):
    if target.exists():
        raise FileExistsError("Choose a fresh destination for the batch")
    target.parent.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory(dir=target.parent) as tmp:
        stage = Path(tmp) / "received"
        extract_files(archive, stage)
        state = json.loads((stage / "status.json").read_text())
        jobs = guest.read_jobs(stage)
        if state["total"] != len(jobs) or state["phase"] not in ("complete", "failed"):
            raise ValueError("Inconsistent batch status")
        verified = 0
        for job in jobs:
            folder = stage / job
            marker = folder / "success.json"
            if marker.is_file():
                info = json.loads(marker.read_text())
                for name in info["files"]:
                    if not (folder / name).resolve().is_relative_to(folder.resolve()):
                        raise ValueError("Invalid path in job manifest")
                if not guest.valid(folder, info["key"]):
                    raise ValueError("Integrity check failed for " + job)
                verified += 1
        if verified != len(jobs) - state["failed"]:
            raise ValueError("Some expected jobs have no valid output")
        stage.rename(target)
    return state


def fetch(args):
    if args.output.exists():
        raise FileExistsError("Choose a new output directory")
    with tempfile.TemporaryDirectory(dir=LOCAL) as tmp:
        payload = Path(tmp) / "results.tgz"
        with payload.open("wb") as handle:
            ssh(guest_cmd(args.name, "pack"), stdout=handle, timeout=3600)
        state = unpack_verified(payload, args.output)
    print(json.dumps(state, indent=2))
    return int(state["failed"] > 0)


def main():
    # Every relative path, including OpenSSH ProxyCommand, shares the toolkit root.
    os.chdir(Path(__file__).parent)
    parser = argparse.ArgumentParser(description=__doc__)
    commands = parser.add_subparsers(dest="command", required=True)
    setup = commands.add_parser("init", help="Create a relative OpenSSH/Virtuoso profile")
    setup.add_argument("--host", required=True)
    setup.add_argument("--user", required=True)
    setup.add_argument("--port", type=int, default=22)
    setup.add_argument("--share", type=relative, help="Enable HGFS using a dedicated shared directory")
    setup.add_argument("--identity", type=relative)
    setup.add_argument("--known-hosts", type=relative)
    commands.add_parser("check", help="Verify SSH, guest Python and Spectre")
    vb = commands.add_parser("vb", help="Forward a command to the optional Virtuoso bridge")
    vb.add_argument("arguments", nargs=argparse.REMAINDER)
    layout = commands.add_parser("layout", help="Build two example OA cells, export GDS and run DRC/LVS")
    layout.add_argument("name", type=batch_name)
    layout.add_argument("output", type=relative)
    mode = layout.add_mutually_exclusive_group(required=True)
    mode.add_argument("--pdk", type=relative, help="TSMC18RF PDK directory relative to guest login")
    mode.add_argument("--fetch-only", action="store_true", help="Re-download completed verification")
    for action in ("submit", "resume", "status", "fetch"):
        cmd = commands.add_parser(action)
        cmd.add_argument("name", type=batch_name)
        if action == "submit":
            cmd.add_argument("batch", type=relative)
        if action in ("submit", "resume"):
            cmd.add_argument("--model", type=relative, help="Model path relative to the guest login directory")
            cmd.add_argument("--workers", default=2, type=int, choices=range(1, 33))
        if action == "fetch":
            cmd.add_argument("output", type=relative)
    inspect = commands.add_parser("inspect", help="Show axis, traces and value counts offline")
    inspect.add_argument("files", nargs="+", type=relative)
    args = parser.parse_args()
    if args.command == "init":
        init(args)
    elif args.command == "inspect":
        from psf import read_psf_ascii
        for path in args.files:
            wave = read_psf_ascii(path)
            print(path, {k: getattr(v, "size", 1) for k, v in wave.items()})
    elif not PROFILE.exists():
        parser.error("Run init first")
    elif args.command == "check":
        ssh("set -e\npython3 --version\nspectre -W", timeout=80)
    elif args.command == "vb":
        if Path("upstream/src/virtuoso_bridge").is_dir():
            sys.path.insert(0, "upstream/src")
        try:
            from virtuoso_bridge.cli import main as vb_main
        except ImportError as exc:
            raise SystemExit("Install virtuoso-bridge-lite and its dependencies first: " + str(exc))
        return vb_main((args.arguments or ["status"]) + ["--env", str(VB_ENV)])
    elif args.command == "submit":
        submit(args)
    elif args.command == "layout":
        return run_layout(args)
    elif args.command == "resume":
        ssh(guest_cmd(args.name, "start", args.model, args.workers), timeout=90)
    elif args.command == "status":
        ssh(guest_cmd(args.name, "status"), timeout=60)
    elif args.command == "fetch":
        return fetch(args)


if __name__ == "__main__":
    try:
        sys.exit(main() or 0)
    except (OSError, ValueError, tarfile.TarError, subprocess.SubprocessError) as exc:
        raise SystemExit(str(exc))
