"""Emit Cadence Spectre decks from the same circuits and testbench wiring."""

import argparse
from pathlib import Path
import re

from verify import ROOT, testbench


def spectre_instance(line, nmos):
    name, *fields = line.split()
    prefix = name[0]
    if prefix == "X":
        return f"{name} ({' '.join(fields[:-1])}) {fields[-1]}"
    if prefix == "M":
        return f"{name} ({' '.join(fields[:4])}) {nmos} {' '.join(fields[5:])}"
    if prefix in {"E", "L", "C"}:
        master, param = {"E": ("vcvs", "gain"), "L": ("inductor", "l"),
                         "C": ("capacitor", "c")}[prefix]
        return f"{name} ({' '.join(fields[:-1])}) {master} {param}={fields[-1]}"
    if prefix != "V":
        raise ValueError(f"Unexpected testbench instance: {line}")
    pos, neg, *settings = fields
    raw = " ".join(settings)
    if raw.startswith("PULSE"):
        v0, v1, delay, rise, fall, width, period = raw[6:-1].split()
        attrs = (f"type=pulse val0={v0} val1={v1} delay={delay} rise={rise} "
                 f"fall={fall} width={width} period={period}")
    elif raw.startswith("PWL"):
        attrs = "type=pwl wave=[" + raw[4:-1] + "]"
    else:
        tokens = raw.split()
        dc = tokens[0].removeprefix("dc=")
        attrs = f"dc={dc}"
        if len(tokens) == 3 and tokens[1].lower() == "ac":
            attrs += f" mag={tokens[2]}"
        elif len(tokens) == 2 and tokens[1].lower().startswith("ac="):
            attrs += f" mag={tokens[1].split('=', 1)[1]}"
    return f"{name} ({pos} {neg}) vsource {attrs}"


ANALYSES = {
    ".op": "op1 dc",
    ".tran 20n 100u 0 20n": "tran1 tran stop=100u maxstep=20n",
    ".tran 1n 6u 0 1n": "tran1 tran stop=6u maxstep=1n",
    ".ac dec 70 1 1G": "ac1 ac start=1 stop=1G dec=70",
    ".ac lin 1 1 1": "ac1 ac start=1 stop=10 dec=1",
    ".dc Vcmd -1.7 1.7 0.01": "sweep1 dc dev=Vcmd param=dc start=-1.7 stop=1.7 step=0.01",
}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--out", type=Path, required=True)
    parser.add_argument("--model", default="rf018.scs")
    parser.add_argument("--mos-section", default="tt")
    parser.add_argument("--bip-model", help="Defaults to --model")
    parser.add_argument("--bip-section", default="tt_bip")
    parser.add_argument("--nmos", default="nch")
    parser.add_argument("--pmos", default="pch")
    parser.add_argument("--pnp", default="pnp2", help="Expected pin order C B E")
    parser.add_argument("--temp", default=27, type=float)
    parser.add_argument("--vdd", default=1.8, type=float)
    args = parser.parse_args()
    args.out.mkdir(parents=True, exist_ok=True)
    dut = "\n".join((ROOT / "circuit" / file).read_text(encoding="utf-8")
                    for file in ("reference.scs", "opamp.scs"))
    mapping = {"nch": args.nmos, "pch": args.pmos, "pnp2": args.pnp}
    dut = re.sub(r"(?<=\) )(nch|pch|pnp2)\b", lambda m: mapping[m[1]], dut)
    header = (f'simulator lang=spectre\ninclude "{args.model}" section={args.mos_section}\n'
              f'include "{args.bip_model or args.model}" section={args.bip_section}\n')
    for test in ("ref", "startup", "ac", "cm", "psp", "psn", "icmr", "osr", "step"):
        bench, analysis, _ = testbench(test, args.vdd)
        instances = "\n".join(spectre_instance(line, args.nmos) for line in bench.splitlines())
        saves = "save Vdd:p"
        if test != "icmr":
            saves += " VrefSense:p"
        payload = (f"{header}\n{dut}\n{instances}\n"
                   f"opt1 options temp={args.temp:g} reltol=1e-5\n"
                   f"save1 options save=allpub\n{saves}\n{ANALYSES[analysis]}\n")
        (args.out / f"{test}.scs").write_text(payload, encoding="ascii", newline="\n")


if __name__ == "__main__":
    main()
