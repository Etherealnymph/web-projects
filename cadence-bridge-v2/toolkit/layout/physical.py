"""Run the two example OA cells in a private IC618 batch, then parse Calibre reports."""
import argparse
import hashlib
import json
import os
from pathlib import Path
import re
import subprocess
import sys
import tarfile

CELLS = ("ADC_SAMPLING_TG", "DAC_SWITCH_TG")
ITEMS = ("strmout.log", "checks.exit", "DRC.rep", "lvs.rep", "source.sp",
         "calibre_drc.log", "calibre_lvs.log")


def report(folder, cell):
    def read(name):
        return (folder / name).read_text(errors="replace")
    gds = folder / (cell + ".gds")
    if not gds.stat().st_size:
        raise ValueError("Empty GDS: " + cell)
    counts = re.search(r"Translation completed\.\s+'(\d+)' error\(s\) and '(\d+)' warning", read("strmout.log"))
    drc = read("DRC.rep")
    total = re.search(r"TOTAL DRC Results Generated:\s+(\d+)", drc)
    rules = re.findall(r"(?m)^\s*RULECHECK\s+(\S+).*?TOTAL Result Count =\s*([1-9]\d*)", drc)
    match = re.search(r"(?m)^\s*(INCORRECT|CORRECT|NOT COMPARED)\s+" + re.escape(cell) +
                      r"\s+" + re.escape(cell) + r"\b", read("lvs.rep"))
    if not counts or not total:
        raise ValueError("Incomplete or unknown report format: " + cell)
    codes = dict(line.split("=", 1) for line in read("checks.exit").splitlines())
    record = {"cell": cell, "gds_bytes": gds.stat().st_size,
              "stream_errors": int(counts[1]), "stream_warnings": int(counts[2]),
              "warning_ids": re.findall(r"WARNING \((XSTRM-\d+)\)", read("strmout.log")),
              "drc_exit": int(codes["drc_exit"]), "lvs_exit": int(codes["lvs_exit"]),
              "drc_count": int(total[1]), "rules": {name: int(value) for name, value in rules},
              "lvs": match[1] if match else "UNKNOWN"}
    record["clean"] = (record["lvs"] == "CORRECT" and not any(record[k] for k in
                       ("drc_count", "drc_exit", "lvs_exit", "stream_errors", "stream_warnings")))
    return record


def outputs(pex=False):
    if pex:
        try:
            from .post import ITEMS as extra
        except ImportError:
            from post import ITEMS as extra
    for cell in CELLS:
        folder = Path("checks_final") / cell
        for name in ITEMS + (cell + ".gds",):
            yield folder / name
        if pex:
            for name in extra + ('net.dist.'+cell+'.pxi',):
                yield folder / 'pex' / name
    yield Path("build.stdout")
    yield Path("run.log")


def execute(pdk, model):
    if pdk.is_absolute() or not (pdk / "tsmc18rf").is_dir():
        raise ValueError("Expected a login-relative TSMC18RF PDK containing tsmc18rf")
    here = Path(__file__).parent
    root = here.parent
    (root / "pdk").symlink_to(os.path.relpath(str(pdk), str(root)))
    if model:
        if model.is_absolute() or not model.is_file():
            raise ValueError("Missing relative RF018 model")
        model = Path(os.path.relpath(str(model),str(here)))
    os.chdir(str(here))
    Path("cds.lib").write_text("DEFINE tsmc18rf ../pdk/tsmc18rf\n")
    with open("build.stdout", "wb") as log:
        subprocess.run(["virtuoso", "-nograph", "-nocdsinit", "-log", "build.log",
                        "-restore", "build_switch_cells.il"], stdout=log,
                       stderr=subprocess.STDOUT, check=True, timeout=240)
    text = Path("build.stdout").read_text(errors="replace")
    for cell in CELLS:
        if "PHYSICAL_CELL " + cell + " " not in text:
            raise ValueError("Missing layout cell. Check build.stdout for " + cell)
    with open("run.log", "wb") as log:
        subprocess.run(["bash", "check_switch_cells.sh"], stdout=log, stderr=subprocess.STDOUT,
                       check=True, timeout=1200)
    cells = [report(Path("checks_final") / cell, cell) for cell in CELLS]
    if model:
        import post
        for item in cells:
            if item["lvs"] != "CORRECT" or item["lvs_exit"] or item["stream_errors"]:
                raise ValueError("Resolve LVS/stream errors before PEX")
            post.run(Path("checks_final") / item["cell"], item["cell"], model)
    files = {str(p): hashlib.sha256(p.read_bytes()).hexdigest() for p in outputs(bool(model))}
    Path("physical.json").write_text(json.dumps({"cells": cells, "files": files}, indent=2) + "\n")


def pack():
    os.chdir(str(Path(__file__).parent))
    with tarfile.open(fileobj=sys.stdout.buffer, mode="w|gz") as tar:
        info = json.loads(Path("physical.json").read_text())
        for path in [Path("physical.json")] + list(outputs(any("/pex/" in k for k in info["files"]))):
            if not path.is_file() or path.is_symlink():
                raise ValueError("Missing or linked output")
            tar.add(str(path), arcname=path.as_posix(), recursive=False)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("action", choices=["run", "pack"])
    parser.add_argument("--pdk", type=Path)
    parser.add_argument("--pex-model", type=Path)
    args = parser.parse_args()
    if args.action == "run":
        if not args.pdk:
            parser.error("Supply a PDK location")
        execute(args.pdk, args.pex_model)
    else:
        pack()
