"""IC618 batch worker. Uses the guest Python 3.6+ standard library and Spectre on PATH."""
import argparse
from concurrent.futures import ThreadPoolExecutor, as_completed
import hashlib
import json
import os
from pathlib import Path
import re
import shutil
import subprocess
import sys
import tarfile
import tempfile
import time
import uuid


def sha(path):
    digest = hashlib.sha256()
    with path.open("rb") as source:
        for chunk in iter(lambda: source.read(1048576), b""):
            digest.update(chunk)
    return digest.hexdigest()


def atomic_json(path, data):
    tmp = path.with_name(path.name + "." + uuid.uuid4().hex)
    tmp.write_text(json.dumps(data, sort_keys=True) + "\n", encoding="utf-8")
    tmp.replace(path)


def read_jobs(root):
    jobs = (root / "jobs.txt").read_text(encoding="ascii").splitlines()
    if not jobs or len(jobs) != len(set(jobs)):
        raise ValueError("Empty or duplicate job list")
    for job in jobs:
        if not re.fullmatch(r"[a-zA-Z0-9][a-zA-Z0-9._-]*(/[a-zA-Z0-9][a-zA-Z0-9._-]*)*", job):
            raise ValueError("Invalid relative job name: " + job)
        if not (root / job / "test.scs").is_file():
            raise FileNotFoundError(job + "/test.scs")
    return jobs


def valid(folder, key):
    marker = folder / "success.json"
    if not marker.is_file():
        return False
    try:
        saved = json.loads(marker.read_text())
        return (saved["key"] == key and saved["files"]
                and all((folder / name).is_file() and sha(folder / name) == checksum
                        for name, checksum in saved["files"].items()))
    except (ValueError, KeyError, OSError):
        return False


def inputs_for(folder):
    files = []
    for path in folder.iterdir():
        if path.is_file() and path.suffix.lower() in {".scs",".va",".vams",".inc",".lib",".sp",".pwl",".v"}:
            files.append(path)
    assets = folder / "assets"
    if assets.is_dir():
        files.extend(p for p in assets.rglob("*") if p.is_file())
    if any(p.is_symlink() or folder.resolve() not in p.resolve().parents for p in files):
        raise ValueError("Untrusted input link")
    return sorted(files)


def model_digest(model):
    """Hash a graph of model files including section references and cycles."""
    if not model:
        return "", True
    seen = {}
    complete = True
    def visit(p):
        nonlocal complete
        resolved = p.resolve()
        if resolved in seen:
            return
        if not p.is_file():
            complete = False
            return
        seen[resolved] = sha(p)
        for line in p.read_text(errors="replace").splitlines():
            m = re.match(r'(?i)^\s*(?:include|ahdl_include|\.include|\.inc|\.lib)\s+("[^"]+"|[^\s]+)',line)
            if m:
                sub = m.group(1).strip("\"'")
                visit(p.parent / sub)
    visit(model)
    if len(seen)==1:
        return next(iter(seen.values())), complete
    values = sorted((os.path.relpath(str(p),str(model.parent)),h) for p,h in seen.items())
    return hashlib.sha256(json.dumps(values).encode()).hexdigest(), complete


def simulate(folder, model, signature, spectre):
    inputs = inputs_for(folder)
    key = hashlib.sha256((signature + json.dumps([(p.relative_to(folder).as_posix(), sha(p)) for p in inputs])).encode()).hexdigest()
    if valid(folder, key):
        return "reused"
    marker = folder / "success.json"
    if marker.exists():
        marker.unlink()
    with tempfile.TemporaryDirectory(prefix="spectre-", dir=str(folder)) as tmp:
        scratch = Path(tmp)
        for src in inputs:
            target = scratch / src.relative_to(folder)
            target.parent.mkdir(exist_ok=True,parents=True)
            shutil.copyfile(str(src), str(target))
        if model:
            (scratch / model.name).symlink_to(os.path.relpath(str(model), str(scratch)))
        args = [spectre, "-64", "test.scs", "+escchars", "+log", "spectre.log",
                "-format", "psfascii", "-raw", "raw", "+lqtimeout", "30", "+logstatus"]
        with (scratch / "console.log").open("wb") as log:
            result = subprocess.run(args, cwd=str(scratch), stdout=log, stderr=subprocess.STDOUT)
        report = scratch / "spectre.log"
        if not report.is_file():
            shutil.copyfile(str(scratch / "console.log"), str(report))
        finished = re.search(r"spectre completes with 0 errors?\b",
                             report.read_text(errors="replace"), flags=re.I)
        waves = [p for p in (scratch / "raw").rglob("*") if p.is_file() and p.suffix in
                 {".dc", ".ac", ".tran", ".noise", ".stb", ".sp", ".pss", ".pac", ".pnoise", ".xf", ".pz"}]
        ok = result.returncode == 0 and finished and waves and all(p.stat().st_size for p in waves)
        for name in ("console.log", "spectre.log"):
            (scratch / name).replace(folder / name)
        # Publish the complete directory before committing the success marker.
        raw = folder / "raw"
        if raw.exists():
            raw.rename(scratch / "old_raw")
        if (scratch / "raw").is_dir():
            (scratch / "raw").rename(raw)
        code = 0 if ok else result.returncode or 1
        (scratch / "exit.code").write_text(str(code) + "\n")
        (scratch / "exit.code").replace(folder / "exit.code")
        if not ok:
            return "failed"
        outputs = [folder / "exit.code", folder / "spectre.log"]
        outputs += [raw / p.relative_to(scratch / "raw") for p in waves]
        atomic_json(marker, {"key": key, "files": {p.relative_to(folder).as_posix(): sha(p)
                                                  for p in outputs}})
    return "completed"


def run(root, model, workers, spectre="spectre"):
    jobs = read_jobs(root)
    if not 1 <= workers <= 32:
        raise ValueError("Workers must be between 1 and 32")
    version = subprocess.check_output([spectre, "-W"], stderr=subprocess.STDOUT,
                                      timeout=30).decode(errors="replace").strip()
    model_hash, known = model_digest(model)
    signature = json.dumps([version, model.name if model else "", model_hash, sha(Path(__file__))])
    if not known:
        signature += uuid.uuid4().hex
    stats = {"total": len(jobs), "completed": 0, "failed": 0, "reused": 0,
             "model_sha256": model_hash, "spectre": version, "phase": "running",
             "model_graph_complete": known, "started": int(time.time())}
    atomic_json(root / "status.json", stats)

    def worker(job):
        try:
            return simulate(root / job, model, signature, spectre)
        except Exception as exc:
            print(job, str(exc), file=sys.stderr, flush=True)
            return "failed"

    with ThreadPoolExecutor(max_workers=workers) as pool:
        pending = [pool.submit(worker, job) for job in jobs]
        for item in as_completed(pending):
            stats[item.result()] += 1
            atomic_json(root / "status.json", stats)
    stats.update(phase="failed" if stats["failed"] else "complete", finished=int(time.time()))
    atomic_json(root / "status.json", stats)
    return stats


def pack(root):
    state = json.loads((root / "status.json").read_text())
    if state["phase"] not in ("complete", "failed") or (root / "running").exists():
        raise ValueError("Batch is still running")
    with tarfile.open(fileobj=sys.stdout.buffer, mode="w|gz") as archive:
        for path in root.rglob("*"):
            if path.is_file() and not path.is_symlink() and path.name != "input.tgz":
                archive.add(str(path), arcname=path.relative_to(root).as_posix(), recursive=False)


def window(root, query):
    """Only return bounded native time points from one committed transient."""
    import math
    job, names = query["job"], query["signals"]
    if job not in read_jobs(root) or not 1 <= len(names) <= 16 or len(set(names)) != len(names):
        raise ValueError("Unknown job or invalid signals")
    lo, hi, limit = query["start"],query["stop"],query["limit"]
    if not (math.isfinite(lo) and math.isfinite(hi) and 0 <= lo < hi and 2 <= limit <= 10000):
        raise ValueError("Invalid window")
    folder = root / job
    receipt = json.loads((folder / "success.json").read_text())
    waves = [p for p in receipt["files"] if p.endswith(".tran")]
    if len(waves)!=1 or not valid(folder,receipt["key"]):
        raise ValueError("Need a single verified transient")
    points, state, now = [], {}, None
    count, stride = 0, 1
    started = False
    with (folder / waves[0]).open(errors="replace") as src:
        for line in src:
            line = line.strip()
            if not started:
                started = line == 'VALUE'
                continue
            if line.startswith('"time"') or line=="END":
                if now is not None and lo <= now <= hi:
                    if not all(k in state for k in names):
                        raise ValueError("Signal missing or unsupported GROUP. Use Lite for advanced formats.")
                    if count % stride == 0:
                        points.append([now]+[state[n] for n in names])
                    count += 1
                    if len(points)>limit:
                        points = points[::2]
                        stride *= 2
                if line=="END":
                    break
                now = float(line.split()[-1])
                if now > hi:
                    break
            elif line.startswith('"'):
                key, _, val = line[1:].partition('"')
                if key in names:
                    state[key] = float(val.strip())
    if not points:
        raise ValueError("No samples in requested interval")
    print(json.dumps(dict(signals=names,matched=count,stride=stride,points=points),allow_nan=False))


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("action", choices=("start", "work", "status", "pack", "window"))
    parser.add_argument("--query")
    parser.add_argument("root", type=Path)
    parser.add_argument("--model", type=Path)
    parser.add_argument("--workers", type=int, default=2)
    args = parser.parse_args()
    root = args.root
    lock = root / "running"
    if args.action == "window":
        window(root,json.loads(bytes.fromhex(args.query).decode('utf-8')))
    elif args.action == "status":
        print((root / "status.json").read_text())
    elif args.action == "pack":
        pack(root)
    elif args.action == "start":
        read_jobs(root)
        settings = root / "model.json"
        if args.model is None and settings.is_file():
            previous = json.loads(settings.read_text())["model"]
            if previous:
                args.model = Path(previous)
        if not shutil.which("spectre"):
            raise SystemExit("spectre is missing from the guest PATH")
        if args.model and not args.model.is_file():
            raise SystemExit("Model not found relative to guest login directory")
        lock.mkdir()
        try:
            atomic_json(settings, {"model": str(args.model) if args.model else None})
            atomic_json(root / "status.json", {"phase": "starting"})
            options = ["--workers", str(args.workers)]
            if args.model:
                options.extend(["--model", str(args.model)])
            with (root / "worker.log").open("ab") as log:
                child = subprocess.Popen(["python3", __file__, "work", str(root)] + options,
                                         stdin=subprocess.DEVNULL, stdout=log,
                                         stderr=subprocess.STDOUT, start_new_session=True)
            print(json.dumps({"phase": "started", "pid": child.pid}))
        except Exception:
            lock.rmdir()
            raise
    else:
        try:
            run(root, args.model, args.workers)
        except Exception as exc:
            atomic_json(root / "status.json", {"phase": "error", "message": str(exc)})
            raise
        finally:
            lock.rmdir()


if __name__ == "__main__":
    main()
