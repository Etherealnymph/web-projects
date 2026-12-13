"""Build and harvest Cadence Spectre PVT jobs without modifying the DUT."""
import argparse
import csv
import hashlib
import json
from pathlib import Path
import re
import sys

import numpy as np

from verify import ROOT, SWEEP, db, differential, measure, testbench
from spectre_decks import ANALYSES, spectre_instance

PROJECT = ROOT.parent
sys.path.insert(0, str(PROJECT))
from psf import read_psf_ascii

CORNERS = ("tt", "ss", "ff", "fs", "sf")
MODES = ("ref", "ac", "cm", "psp", "psn", "icmr", "osr", "step", "startup")
REFERENCE_TEMPS = tuple(sorted(set(range(0, 81, 5)) | {27}))
RAILS = (1.62, 1.8, 1.98)
PVT_TEMPS = (0, 27, 80)
METRICS = {
    "A0_dB": (">", 60), "GBW_MHz": (">", 3), "PM_deg": (">", 60),
    "CMRR_cm_dB": (">", 65), "PSRRp_cm_dB": (">", 65), "PSRRn_cm_dB": (">", 65),
    "ICMR_V": (">", 0.8), "OSR_each_Vpp": (">", 1.2), "power_mW": ("<", 15),
    "SR_up_V_us": (">", 5), "SR_down_V_us": (">", 5), "settle_us": ("<", 1),
}


def add_case(cases, family, corner, temp, vdd, modes):
    cases.append(dict(family=family, corner=corner, temp_C=temp, VDD_V=vdd, modes=modes,
                      folder=f"{family}/{corner}_{temp}C_{vdd:g}V"))


def prepare(args):
    if not re.fullmatch(r"[A-Za-z0-9][A-Za-z0-9_.-]*", args.model):
        raise ValueError("Use the model filename only. Configure the source directory with bridge.py submit --model.")
    circuit = "\n".join((ROOT / "circuit" / f).read_text(encoding="utf-8")
                        for f in ("reference.scs", "opamp.scs"))
    perturbed, count = re.subn(r"(M1 \(n1 vinp tail tail\) pch w=)([\d.]+)u",
                               lambda m: f"{m[1]}{float(m[2]) * 1.01:.9g}u", circuit)
    if count != 1:
        raise ValueError("Missing M1 mismatch target")
    cases = []
    if args.pilot:
        add_case(cases, "pvt", "tt", 27, 1.8, MODES)
        add_case(cases, "pvt", "ss", 0, 1.62, MODES)
    else:
        for corner in CORNERS:
            for temp in PVT_TEMPS:
                for vdd in RAILS:
                    add_case(cases, "pvt", corner, temp, vdd, MODES)
            for temp in REFERENCE_TEMPS:
                if temp not in PVT_TEMPS:
                    add_case(cases, "reference", corner, temp, 1.8, ("ref",))
            add_case(cases, "mismatch", corner, 27, 1.8, ("ac", "cm", "psp", "psn", "step"))
    jobs = []
    for case in cases:
        corner, temp, vdd = (case[k] for k in ("corner", "temp_C", "VDD_V"))
        bip = corner if corner in {"tt", "ss", "ff"} else "tt"
        header = (f'simulator lang=spectre\ninclude "{args.model}" section={corner}\n'
                  f'include "{args.model}" section={bip}_bip\n')
        dut = perturbed if case["family"] == "mismatch" else circuit
        for mode in case["modes"]:
            bench, analysis, vectors = testbench(mode, vdd)
            native = "\n".join(spectre_instance(line, "nch") for line in bench.splitlines())
            signals = []
            for v in vectors:
                name = v[2:-1]
                if v.startswith("i("):
                    signals.append({"vdd": "Vdd:p", "vrefsense": "VrefSense:p"}[name])
                elif "." not in name:
                    signals.append(name)
            command = ANALYSES[analysis]
            if mode in {"step", "startup"}:
                command += " errpreset=conservative"
            rel = f"{case['folder']}/{mode}"
            directory = args.batch / rel
            directory.mkdir(parents=True, exist_ok=True)
            deck = (f"{header}\n{dut}\n{native}\n"
                    f"opt1 options temp={temp} reltol=1e-5 vabstol=1e-7 iabstol=1e-12 save=selected\n"
                    f"save {' '.join(signals)}\n{command}\n")
            (directory / "test.scs").write_text(deck, encoding="ascii", newline="\n")
            jobs.append(rel)
    meta = dict(cases=cases, model_path=args.model, case_count=len(cases), test_count=len(jobs),
                circuit_sha256=hashlib.sha256(circuit.encode()).hexdigest())
    (args.batch / "manifest.json").write_text(json.dumps(meta, indent=2) + "\n", encoding="ascii")
    (args.batch / "jobs.txt").write_text("\n".join(jobs) + "\n", encoding="ascii", newline="\n")
    print(f"{len(cases)} cases, {len(jobs)} native Spectre analyses staged")


def normalize(path, mode):
    files = list((path / "raw").glob({"ref": "*.dc", "startup": "*.tran", "step": "*.tran",
                                   "osr": "*.dc"}.get(mode, "*.ac")))
    if len(files) != 1:
        raise ValueError(f"Expected one waveform in {path.name}; got {len(files)}")
    raw = read_psf_ascii(files[0])
    data = {}
    for name, samples in raw.items():
        key = name.lower()
        x = np.atleast_1d(samples)
        if not np.issubdtype(x.dtype, np.number):
            continue
        if not np.isfinite(x).all():
            raise ValueError(f"Nonfinite vector {name}")
        if key in {"freq", "time", "dc"}:
            data["frequency" if key == "freq" else key] = x
        elif key in {"vdd:p", "vrefsense:p"}:
            data[f"i({key[:-2]})"] = x.real
        else:
            data[f"v({key})"] = x
    return data


def collect(args):
    meta = json.loads((args.batch / "manifest.json").read_text(encoding="ascii"))
    storage = args.output
    storage.mkdir(parents=True, exist_ok=True)
    rows = {}
    status = []
    def diagnostics(case):
        samples = {}
        errors = []
        for mode in case["modes"]:
            folder = args.batch / case["folder"] / mode
            try:
                code = int((folder / "exit.code").read_text())
                log = (folder / "spectre.log").read_text(errors="replace")
                stats = re.search(r"spectre completes with (\d+) errors?, (\d+) warnings?, and (\d+) notices?", log)
                if code or not stats or int(stats[1]):
                    details = next((line.strip() for line in log.splitlines()
                                    if "ERROR (" in line or "FATAL (" in line), "no analysis completion")
                    raise ValueError(f"exit={code}, {details}")
                samples[mode] = normalize(folder, mode)
                status.append(dict(case=case["folder"], mode=mode, exit_code=code,
                                   warnings=int(stats[2]), status="OK", detail=""))
            except (OSError, ValueError) as exc:
                errors.append(f"{mode} {exc}")
                status.append(dict(case=case["folder"], mode=mode, exit_code="",
                                   warnings="", status="ERROR", detail=str(exc)))
        row = {k: case[k] for k in ("corner", "temp_C", "VDD_V")}
        try:
            row.update(measure(samples, case["VDD_V"]))
        except (IndexError, KeyError, ValueError) as exc:
            errors.append(f"metrics {exc}")
        row["errors"] = " | ".join(errors)
        return row, samples

    for case in meta["cases"]:
        row, samples = diagnostics(case)
        rows.setdefault(case["family"], []).append(row)
        if args.waveforms and samples:
            export_waves(storage / "waveforms" / case["folder"], samples, case["VDD_V"])
    pvt = rows.get("pvt", [])
    ref = rows.get("reference", []) + [row for row in pvt if row["VDD_V"] == 1.8]
    if ref:
        corner_data = []
        for corner in CORNERS:
            points = sorted((r for r in ref if r["corner"] == corner and "Iref_uA" in r),
                            key=lambda r: r["temp_C"])
            voltages = [r for r in pvt if r["corner"] == corner and r["temp_C"] == 27 and "Iref_uA" in r]
            if len(points) != len(REFERENCE_TEMPS) or len(voltages) != len(RAILS):
                continue
            thermal = [r["Iref_uA"] for r in points]
            nominal = next(r for r in points if r["temp_C"] == 27)["Iref_uA"]
            line = [r["Iref_uA"] for r in voltages]
            corner_data.append(dict(corner=corner, Iref_uA=nominal, Imin_uA=min(thermal),
                                    Imax_uA=max(thermal), TC_ppm_C=(max(thermal)-min(thermal))/nominal/80*1e6,
                                    LS_percent_V=(max(line)-min(line))/nominal/0.36*100))
        write_csv(storage / "reference_by_corner.csv", corner_data)
    rows["reference"] = sorted(({k: r[k] for k in ("corner", "temp_C", "VDD_V", "Iref_uA", "Vref_V", "errors") if k in r}
                               for r in ref), key=lambda r: (CORNERS.index(r["corner"]), r["temp_C"]))
    for family, values in rows.items():
        write_csv(storage / f"{family}.csv", values)
    write_csv(storage / "analysis_status.csv", status)
    compliance = []
    for row in pvt:
        r = {k: row[k] for k in ("corner", "temp_C", "VDD_V")}
        for key, (op, bound) in METRICS.items():
            value = row.get(key)
            r[key] = ("MISSING" if value is None else
                      "PASS" if (value > bound + 1e-10 if op == ">" else value < bound - 1e-10)
                      else "FAIL")
        r["status"] = ("INCOMPLETE" if row["errors"] or "MISSING" in r.values() else
                       "FAIL" if "FAIL" in r.values() else "PASS")
        compliance.append(r)
    write_csv(storage / "compliance.csv", compliance)
    print(f"{len(pvt)} PVT conditions, {len(status)} analyses, {sum(r['status'] != 'OK' for r in status)} analysis errors")
    return int(any(row["status"] != "OK" for row in status))


def export_waves(folder, parts, vdd):
    folder.mkdir(parents=True, exist_ok=True)
    for mode in ("ac", "step", "startup", "osr", "icmr", "cm", "psp", "psn"):
        if mode not in parts:
            continue
        data = parts[mode]
        if mode in {"ac", "cm", "psp", "psn"}:
            h = differential(data)
            cm = (data["v(op)"] + data["v(on)"]) / 2
            header = "freq_Hz,out_diff_real,out_diff_imag,out_cm_real,out_cm_imag"
            vals = (data["frequency"].real, h.real, h.imag, cm.real, cm.imag)
        elif mode == "icmr":
            points = SWEEP[SWEEP <= vdd + 1e-9]
            gain = [db(data[f"v(opx{i})"][0] - data[f"v(onx{i})"][0]) for i in range(len(points))]
            header, vals = "VCM_V,gain_dB", (points, gain)
        elif mode == "startup":
            header = "time_s,Vref_V,Iref_A,Vbias_V"
            vals = tuple(data[k] for k in ("time", "v(vr)", "i(vrefsense)", "v(bias)"))
        else:
            axis = "time" if mode == "step" else "dc"
            header = ("time_s" if mode == "step" else "sweep_V") + ",command_V,outp_V,outn_V,differential_V"
            axis_data = data[axis] if axis in data else data["v(cmd)"]
            vals = (axis_data, data["v(cmd)"], data["v(op)"], data["v(on)"], differential(data))
        np.savetxt(folder / f"{mode}.csv", np.column_stack(vals), delimiter=",",
                   header=header, comments="", fmt="%.9g")


def write_csv(path, rows):
    if not rows:
        return
    with path.open("w", newline="", encoding="utf-8") as out:
        writer = csv.DictWriter(out, list(dict.fromkeys(k for row in rows for k in row)))
        writer.writeheader()
        writer.writerows(rows)


if __name__ == "__main__":
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("action", choices=("prepare", "collect"))
    p.add_argument("--batch", type=Path, required=True)
    p.add_argument("--model", default="rf018.scs")
    p.add_argument("--output", type=Path, default=ROOT / "results")
    p.add_argument("--pilot", action="store_true")
    p.add_argument("--waveforms", action="store_true")
    a = p.parse_args()
    if a.action == "prepare":
        prepare(a)
    else:
        sys.exit(collect(a))
