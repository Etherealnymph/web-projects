"""Compare time from vin to the two output midpoint crossings."""
from pathlib import Path
import json
import numpy as np
from psf import read_psf_ascii
from layout.physical import CELLS


def summarize(root):
    rows = []
    for cell in CELLS:
        folder = Path(root) / "checks_final" / cell / "pex"
        row = json.loads((folder / "post.json").read_text())
        w = read_psf_ascii(folder / "post.tran")
        def cross(k):
            t, x = w["time"], w[k]
            i = int(np.flatnonzero((x[1:] >= 0.7) & (x[:-1] < 0.7))[0])
            return float(t[i] + (t[i+1]-t[i])*(0.7-x[i])/(x[i+1]-x[i]))
        start = cross("vin")
        for name in ("pre","post"):
            row[name+"_delay_ps"] = (cross(name)-start)*1e12
        row["delta_ps"] = row["post_delay_ps"]-row["pre_delay_ps"]
        row["peak_delta_mV"] = float(np.max(abs(w["post"]-w["pre"]))*1e3)
        row["samples"] = len(w["time"])
        rows.append(row)
    (root/"post_comparison.json").write_text(json.dumps(rows,indent=2))
    return rows
