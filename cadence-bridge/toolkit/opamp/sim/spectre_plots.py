"""Plot Spectre-native per-corner and PVT waveform exports."""
import argparse
import csv
from pathlib import Path

import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
import numpy as np

from verify import ROOT
from spectre_pvt import CORNERS, PVT_TEMPS, RAILS

PALETTE = ["#147D92", "#A04E23", "#6943A4", "#A52B63", "#27714C"]
INK, GRID = "#19344a", "#dbe7ed"
plt.rcParams.update({"font.size": 9, "axes.spines.right": False, "axes.spines.top": False,
                     "axes.titleweight": "bold", "text.color": INK, "axes.labelcolor": INK})


def load(file):
    with file.open(encoding="utf-8") as source:
        return list(csv.DictReader(source))


def get_wave(base, corner, mode, vdd=1.8, temp=27, family="pvt"):
    file = base / "waveforms" / family / f"{corner}_{temp}C_{vdd:g}V" / f"{mode}.csv"
    if not file.is_file():
        return None
    a = np.genfromtxt(file, names=True, delimiter=",")
    return {k: np.atleast_1d(a[k]) for k in a.dtype.names}


def style(fig, out, name):
    for a in fig.axes:
        if not a.images and a.get_label() != "<colorbar>":
            a.grid(alpha=0.7, lw=0.6, color=GRID)
    fig.savefig(out / f"{name}.png", dpi=180)
    plt.close(fig)


def freq_and_range(base, out):
    fig, axes = plt.subplots(1, 2, figsize=(10, 3.15), layout="constrained")
    fig2, ic = plt.subplots(figsize=(8.8, 3.5), layout="constrained")
    for corner, color in zip(CORNERS, PALETTE):
        a = get_wave(base, corner, "ac")
        if a is not None:
            frequency = a["freq_Hz"]
            h = a["out_diff_real"] + a["out_diff_imag"] * 1j
            axes[0].semilogx(frequency, 20 * np.log10(np.maximum(abs(h), 1e-15)),
                            color=color, label=corner.upper())
            axes[1].semilogx(frequency, np.unwrap(np.angle(h)) * 180 / np.pi, color=color)
        x = get_wave(base, corner, "icmr")
        if x is not None:
            ic.plot(x["VCM_V"], x["gain_dB"], color=color, marker=".", ms=3, label=corner.upper())
    axes[0].axhline(0, color=INK, linewidth=0.6)
    axes[0].set(xlabel="Frequency (Hz)", ylabel="Gain (dB)", title="Open-loop gain")
    axes[1].set(xlabel="Frequency (Hz)", ylabel="Phase (deg)", title="Differential open-loop phase")
    axes[0].legend(loc="lower left", frameon=False, ncol=2)
    ic.set(xlabel="Input common-mode voltage (V)", ylabel="Open-loop gain at 1 Hz (dB)",
           title="Input common-mode sweep · 1.8 V, 27 °C", ylim=(50, 110))
    ic.legend(frameon=False, ncol=5, loc="lower left")
    style(fig, out, "01_bode")
    style(fig2, out, "02_icmr")


def transient_and_swing(base, out):
    fig, axes = plt.subplots(1, 2, figsize=(10, 3.35), layout="constrained")
    fig2, swing = plt.subplots(1, 2, figsize=(10, 3.35), layout="constrained")
    for corner, color in zip(CORNERS, PALETTE):
        a = get_wave(base, corner, "step")
        if a is not None:
            t = a["time_s"] * 1e6
            differential = a["differential_V"]
            axes[0].plot(t, differential, color=color, label=corner.upper())
            axes[1].semilogy(t, np.maximum(abs(differential - 1) * 1e3, 1e-3), color=color)
        dc = get_wave(base, corner, "osr")
        if dc is not None:
            swing[0].plot(dc["command_V"], dc["differential_V"], color=color, label=corner.upper())
            swing[1].plot(dc["command_V"], (dc["differential_V"] - dc["command_V"]) * 1e3,
                          color=color)
    axes[0].plot([0, 0.2, 0.201, 1.1], [0, 0, 1, 1], ls="--", color=INK, linewidth=0.8, label="Command")
    axes[0].set(xlabel="Time (µs)", ylabel="Differential voltage (V)", xlim=(0.16, 0.75),
                title="Unity-gain 0 to 1 V step")
    axes[1].set(xlabel="Time (µs)", ylabel="|Vout,diff − 1 V| (mV)", xlim=(0.2, 1.1),
                title="Absolute settling error")
    axes[1].axhline(1, color=INK, linestyle="--", lw=0.8)
    axes[0].legend(frameon=False, ncol=2, loc="lower right")
    swing[0].set(xlabel="Differential command (V)", ylabel="Differential output (V)", title="DC swing")
    swing[1].set(xlabel="Differential command (V)", ylabel="Tracking error (mV)", title="Swing tracking error")
    for y in (-10, 10):
        swing[1].axhline(y, color=INK, linestyle="--", lw=0.6)
    swing[0].legend(frameon=False, ncol=2)
    style(fig, out, "03_transient")
    style(fig2, out, "04_swing")


def reference(base, out, pvt):
    reference_rows = load(base / "reference.csv")
    fig, axes = plt.subplots(1, 3, figsize=(10, 3), layout="constrained")
    for corner, color in zip(CORNERS, PALETTE):
        t = [r for r in reference_rows if r["corner"] == corner and r.get("Iref_uA")]
        if t:
            axes[0].plot([float(r["temp_C"]) for r in t], [float(r["Iref_uA"]) for r in t],
                         marker=".", ms=3, color=color, label=corner.upper())
        x = sorted((r for r in pvt if r["temp_C"] == "27" and r["corner"] == corner and r.get("Iref_uA")),
                   key=lambda r: float(r["VDD_V"]))
        if x:
            axes[1].plot([float(r["VDD_V"]) for r in x], [float(r["Iref_uA"]) for r in x],
                         marker="o", ms=3, color=color)
        startup = get_wave(base, corner, "startup")
        if startup is not None:
            axes[2].plot(startup["time_s"] * 1e6, startup["Iref_A"] * 1e6, color=color)
    axes[0].set(xlabel="Temperature (°C)", ylabel="Iref (µA)", title="Temperature · 1.8 V")
    axes[1].set(xlabel="VDD (V)", ylabel="Iref (µA)", title="Line sensitivity · 27 °C")
    axes[2].set(xlabel="Time (µs)", ylabel="Iref (µA)", title="Startup · 27 °C", xlim=(0, 60))
    axes[0].legend(frameon=False, ncol=2, loc="best")
    style(fig, out, "05_reference")


def heatmaps(base, out, rows):
    fig, axes = plt.subplots(1, 4, figsize=(11, 5.65), layout="constrained")
    groups = [(c, t) for c in CORNERS for t in PVT_TEMPS]
    look = {(r["corner"], int(r["temp_C"]), float(r["VDD_V"])): r for r in rows}
    measures = (("ICMR_V", "ICMR (V)", 0.8, ">", 2),
                ("settle_us", "Settling (µs)", 1, "<", 3),
                ("PSRRn_cm_dB", "PSRR− (dB)", 65, ">", 1),
                ("power_mW", "Power (mW)", 15, "<", 2))
    for column, (key, label, threshold, direction, precision) in enumerate(measures):
        mat = np.full((len(groups), len(RAILS)), np.nan)
        state = np.full(mat.shape, 2.0)
        for i, (c, t) in enumerate(groups):
            for j, v in enumerate(RAILS):
                value = look.get((c, t, v), {}).get(key)
                if value:
                    mat[i, j] = float(value)
                    state[i, j] = int(mat[i, j] > threshold + 1e-10 if direction == ">"
                                      else mat[i, j] < threshold - 1e-10)
        axis = axes[column]
        axis.imshow(state, cmap=matplotlib.colors.ListedColormap(["#f3cfc5", "#dcefe5", "#e6ecf0"]),
                    vmin=0, vmax=2, aspect="auto")
        for i in range(len(groups)):
            for j in range(len(RAILS)):
                value = mat[i, j]
                axis.text(j, i, f"{value:.{precision}f}" if np.isfinite(value) else "–",
                          ha="center", va="center", fontsize=8, color=INK)
        axis.set_xticks(range(len(RAILS)), [f"{x:.2f}" for x in RAILS])
        axis.set_yticks(range(len(groups)), [f"{c.upper()} {t}°" for c, t in groups] if column == 0 else [])
        axis.set(xlabel="VDD (V)", title=label)
        axis.tick_params(length=0)
    style(fig, out, "06_pvt_heatmaps")


def rejection(base, out, pvt):
    data = [r for r in pvt if r["temp_C"] == "27" and float(r["VDD_V"]) == 1.8]
    mismatch_file = base / "mismatch.csv"
    offset = load(mismatch_file) if mismatch_file.is_file() else []
    fig, axes = plt.subplots(1, 2, figsize=(10, 3.25), layout="constrained", sharey=True)
    groups = np.arange(len(CORNERS))
    for ax, series, suffix, title in [
        (axes[0], data, "cm", "Nominal common-mode output response"),
        (axes[1], offset, "dm", "Differential output · M1 width +1%"),
    ]:
        look = {r["corner"]: r for r in series}
        for j, (name, col) in enumerate(zip(("CMRR", "PSRRp", "PSRRn"), PALETTE)):
            key = f"{name}_{suffix}_dB"
            vals = [float(look[c][key]) if c in look and look[c].get(key) else np.nan for c in CORNERS]
            ax.bar(groups + (j - 1) * 0.22, vals, width=0.22, color=col,
                   label=name.replace("PSRRp", "PSRR+").replace("PSRRn", "PSRR−"), zorder=3)
        ax.axhline(65, color=INK, ls="--", lw=0.7)
        ax.set_xticks(groups, [c.upper() for c in CORNERS])
        ax.set(title=title)
    axes[0].set_ylabel("Rejection at 1 Hz (dB)")
    axes[0].legend(frameon=False, ncol=3)
    style(fig, out, "07_rejection")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--results", type=Path, default=ROOT / "results")
    parser.add_argument("--figures", type=Path, default=ROOT / "figures")
    args = parser.parse_args()
    args.figures.mkdir(parents=True, exist_ok=True)
    pvt = load(args.results / "pvt.csv")
    freq_and_range(args.results, args.figures)
    transient_and_swing(args.results, args.figures)
    reference(args.results, args.figures, pvt)
    heatmaps(args.results, args.figures, pvt)
    rejection(args.results, args.figures, pvt)
