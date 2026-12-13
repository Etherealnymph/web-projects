"""Testbench generation and measurement logic for the RF018 reference and op amp."""
import math
from pathlib import Path

import numpy as np


ROOT = Path(__file__).resolve().parents[1]
SWEEP = np.linspace(0, 1.8, 37)
MIDCM = 0.9


def testbench(kind, vdd):
    """Return the shared testbench wiring, analysis command and saved vectors."""
    supply = (f"Vdd vdd 0 {vdd} AC {int(kind == 'psp')}\n"
              f"Vss vss 0 0 AC {int(kind == 'psn')}\n")
    if kind == "startup":
        supply = f"Vdd vdd 0 PWL(0 0 5u 0 25u {vdd})\nVss vss 0 0\n"
    ref = "Xref vr isrc vdd vss current_ref\nVrefSense isrc bias 0\n"
    circuit = supply
    ac_modes = {"ac", "cm", "psp", "psn", "icmr"}
    if kind in {"ref", "startup"}:
        circuit += ref + "Mload bias bias vss vss {LOADBIN} w=48u l=1u\n"
        command = ".op" if kind == "ref" else ".tran 20n 100u 0 20n"
        vectors = ["v(vr)", "v(bias)", "i(vrefsense)", "i(vdd)", "v(xref.ia)"]
    elif kind == "icmr":
        points = SWEEP[SWEEP <= vdd + 1e-9]
        circuit += "Vcmd cmd 0 dc=0 ac=1\n"
        vectors = []
        for index, vcm in enumerate(points):
            tag = f"x{index}"
            circuit += amplifier(tag, vcm)
            vectors += [f"v(op{tag})", f"v(on{tag})"]
        command = ".ac lin 1 1 1"
    else:
        circuit += ref + "Xamp ip in op on bias vdd vss opamp\n"
        circuit += "CLp op 0 10p\nCLn on 0 10p\n"
        circuit += f"Vcm cm 0 {MIDCM} AC {int(kind == 'cm')}\n"
        if kind in ac_modes:
            circuit += f"Vcmd cmd 0 0 AC {int(kind == 'ac')}\n"
            circuit += differential_feedback("", "ac")
            command = ".ac dec 70 1 1G" if kind == "ac" else ".ac lin 1 1 1"
        elif kind == "osr":
            circuit += "Vcmd cmd 0 0\n" + differential_feedback("", "dc")
            command = ".dc Vcmd -1.7 1.7 0.01"
        elif kind == "step":
            circuit += "Vcmd cmd 0 PULSE(0 1 0.2u 1n 1n 3u 8u)\n"
            circuit += differential_feedback("", "dc")
            command = ".tran 1n 6u 0 1n"
        else:
            raise ValueError(kind)
        vectors = ["v(op)", "v(on)", "v(ip)", "v(in)", "v(cmd)", "v(vr)",
                   "v(bias)", "i(vrefsense)", "i(vdd)",
                   "v(xamp.n1)", "v(xamp.tail)", "v(xamp.vcms)", "v(xamp.vgcm)",
                   "v(xamp.vbptail)", "v(xamp.ns1)", "v(xamp.ps1)"]
    return circuit, command, vectors


def amplifier(tag, vcm):
    reference = f"Xref{tag} vr{tag} bias{tag} vdd vss current_ref\n"
    return (reference + f"Xamp{tag} ip{tag} in{tag} op{tag} on{tag} bias{tag}"
            " vdd vss opamp\n"
            f"CLp{tag} op{tag} 0 10p\nCLn{tag} on{tag} 0 10p\n"
            f"Vcm{tag} cm{tag} 0 {vcm:.6g}\n"
            + differential_feedback(tag, "ac"))


def differential_feedback(tag, mode):
    # Input differential = command - sensed output. The lossless LC separates
    # DC feedback from the AC response. VCVS sensing leaves output loading fixed.
    net = f"Eerr{tag} err{tag} 0 op{tag} on{tag} -1\n"
    if mode == "ac":
        net += (f"Lfb{tag} err{tag} fb{tag} 1e12\n"
                f"Cfb{tag} fb{tag} 0 1\n")
        feedback = f"fb{tag}"
    else:
        feedback = f"err{tag}"
    return (net + f"Eip{tag} ip{tag} cp{tag} cmd 0 0.5\n"
            f"Ein{tag} in{tag} cn{tag} cmd 0 -0.5\n"
            f"Efp{tag} cp{tag} cm{tag} {feedback} 0 0.5\n"
            f"Efn{tag} cn{tag} cm{tag} {feedback} 0 -0.5\n")


def db(value):
    return 20 * math.log10(max(abs(value), 1e-15))


def interval(mask, middle):
    if not mask[middle]:
        return slice(middle, middle + 1)
    left = middle
    right = middle
    while left > 0 and mask[left - 1]:
        left -= 1
    while right + 1 < len(mask) and mask[right + 1]:
        right += 1
    return slice(left, right + 1)


def differential(data):
    return data["v(op)"] - data["v(on)"]


def ac_metrics(data):
    f = data["frequency"].real
    h = differential(data)
    mag = 20 * np.log10(np.maximum(abs(h), 1e-15))
    angle = np.unwrap(np.angle(h)) * 180 / np.pi
    row = {"A0_dB": mag[0], "GBW_MHz": None, "PM_deg": None}
    for index in np.flatnonzero((mag[:-1] > 0) & (mag[1:] <= 0)):
        weight = mag[index] / (mag[index] - mag[index + 1])
        cross = f[index] * (f[index + 1] / f[index]) ** weight
        phase = (1 - weight) * angle[index] + weight * angle[index + 1]
        row.update(GBW_MHz=cross / 1e6, PM_deg=180 + phase)
        break
    return row


def step_metrics(data):
    t = data["time"]
    out = differential(data)
    initial = float(np.mean(out[(t > 0.1e-6) & (t < 0.19e-6)]))
    high = (t > 0.201e-6) & (t < 3.2e-6)
    low = t > 3.2e-6

    def crossing(samples, level):
        after = np.flatnonzero((samples[:-1] < level) & (samples[1:] >= level))
        if len(after) == 0:
            return None
        j = after[0]
        weight = (level - samples[j]) / (samples[j + 1] - samples[j])
        return t[j] + weight * (t[j + 1] - t[j])

    def slew(direction):
        positive = direction == 1
        mask = t >= 0.2e-6 if positive else low
        signal = (out - initial) if positive else (1 - out)
        samples = np.where(mask, signal, 0)
        start, end = (crossing(samples, level) for level in (0.2, 0.8))
        if start is None or end is None or end <= start:
            return None
        return float(0.6 / (end - start) / 1e6)

    invalid = np.flatnonzero(high & (abs(out - 1) > 1e-3))
    observed = bool(np.any(high)) and abs(out[np.flatnonzero(high)[-1]] - 1) <= 1e-3
    last = invalid[-1] + 1 if len(invalid) else np.flatnonzero(high)[0]
    return {"SR_up_V_us": slew(1),
            "SR_down_V_us": slew(-1),
            "settle_us": float((t[last] - 0.2e-6) * 1e6) if observed else None,
            "step_final_V": float(out[np.flatnonzero(high)[-1]])}


def measure(parts, vdd):
    row = {}
    if "ref" in parts:
        dc = parts["ref"]
        row.update(Iref_uA=dc["i(vrefsense)"][0] * 1e6, Vref_V=dc["v(vr)"][0])
    if "ac" in parts:
        ac = parts["ac"]
        row.update(ac_metrics(ac))
        for name, label in (("cm", "CMRR"), ("psp", "PSRRp"), ("psn", "PSRRn")):
            if name in parts:
                data = parts[name]
                cm = (data["v(op)"][0] + data["v(on)"][0]) / 2
                row[label + "_cm_dB"] = row["A0_dB"] - db(cm)
                row[label + "_dm_dB"] = row["A0_dB"] - db(differential(data)[0])
    if "icmr" in parts:
        points = SWEEP[SWEEP <= vdd + 1e-9]
        raw = parts["icmr"]
        gain = np.asarray([db(raw[f"v(opx{i})"][0] - raw[f"v(onx{i})"][0])
                           for i in range(len(points))])
        mid = int(np.argmin(abs(points - MIDCM)))
        selected = points[interval((gain >= gain[mid] - 3) & (gain >= 60), mid)]
        row.update(ICMR_V=float(selected[-1] - selected[0]), ICMR_lo_V=selected[0],
                   ICMR_hi_V=selected[-1])
    if "osr" in parts:
        raw = parts["osr"]
        cmd = raw["v(cmd)"]
        out = differential(raw)
        mid = int(np.argmin(abs(cmd)))
        common = (raw["v(op)"] + raw["v(on)"]) / 2
        valid = (abs(out - cmd) <= 0.01) & (abs(common - common[mid]) <= 0.02)
        selected = out[interval(valid, mid)]
        row["OSR_diff_Vpp"] = float(selected[-1] - selected[0])
        row["OSR_each_Vpp"] = float(min(np.ptp(raw["v(op)"][interval(valid, mid)]),
                                        np.ptp(raw["v(on)"][interval(valid, mid)])))
        row["power_mW"] = float(-raw["i(vdd)"][mid] * vdd * 1e3)
        row["VoutCM_V"] = float((raw["v(op)"][mid] + raw["v(on)"][mid]) / 2)
        row["Iref_int_uA"] = float(raw["i(vrefsense)"][mid] * 1e6)
    if "step" in parts:
        row.update(step_metrics(parts["step"]))
    if "startup" in parts:
        raw = parts["startup"]
        row.update(startup_Iref_uA=float(raw["i(vrefsense)"][-1] * 1e6),
                   startup_Vref_V=float(raw["v(vr)"][-1]))
    return row
