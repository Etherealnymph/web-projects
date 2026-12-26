"""Optional cross-checks against locally installed LTspice and/or Icarus.

The test writes generated examples to a fresh temporary directory and never
executes text supplied through a web UI. Only these two installed tools are used.
"""
import argparse
import json
from pathlib import Path
import re
import subprocess
import tempfile

ROOT = Path(__file__).resolve().parents[1]
SAMPLES = r"""
const q = require('./library.js');
for (const f of ['circuits','labs','digital','models']) require('./'+f+'.js');
const [mode, engine] = process.argv.slice(1);
const cases = q.all.filter(l=>l.dialect===+engine).map(l=>{
 const v = mode==='default' ? q.initial(l) : mode==='solution' ? q.solution(l) :
   Object.fromEntries(l.fields.map(f=>[f.id,f[mode]]));
 const chart=q.scope(l,v);
 const truth=chart.digital?Array.from({length:v.t},(_,i)=>
 chart.series.map(s=>s.points[i][1]??'x').join('')):null;
 return {id:l.id,src:q.file(l,v),truth};
});
console.log(JSON.stringify(cases))
"""


def run(args, root):
    result = subprocess.run(args, cwd=root, capture_output=True, timeout=30,
                            creationflags=getattr(subprocess, "CREATE_NO_WINDOW", 0))
    if result.returncode:
        raise RuntimeError((result.stderr+result.stdout).decode(errors="replace")[:600])
    return result.stdout


def check_analog(case, path, ltspice):
    source = path / (case["id"] + ".cir")
    source.write_text(case["src"], encoding="utf-8")
    run([ltspice, "-b", str(source)], path)
    data = source.with_suffix(".log").read_bytes()
    log = data.decode("utf-16" if data.startswith(b"\xff\xfe") else "utf-8", errors="replace")
    problems = re.findall(r"(?im)^.*(?:error|aborted|warn|not found|failed|unknown|cannot|fatal|unrecognized|ignored).*$", log)
    if problems or "elapsed time" not in log.lower():
        raise AssertionError(problems[:3] or "No completed run in solver log")


def check_logic(case, path, iverilog, vvp):
    source = path / (case["id"] + ".sv")
    source.write_text(case["src"], encoding="utf-8")
    output = source.with_suffix(".vvp")
    run([iverilog, "-g2012", "-o", str(output), str(source)], path)
    log = run([vvp, str(output)], path).decode(errors="replace")
    events = re.findall(r"(\d+)\s+(?:clk=(\d) )?a=(\d) b=(\d) q=([01x])", log)
    if not events or "ERROR:" in log:
        raise AssertionError(log[:350])
    for stamp, clock, a, b, q in events:
        t = int(stamp) // 1000
        if t >= len(case["truth"]):
            continue  # $finish and the final clock edge share a time slot
        expected = case["truth"][t]
        observed = (clock or expected[0]) + a + b + q
        if observed != expected:
            raise AssertionError(f"{t} ns: {observed} in Icarus, {expected} in preview")


def main():
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument("--ltspice", metavar="PATH", help="path to the LTspice executable")
    cli.add_argument("--iverilog", metavar="PATH", help="path or command for iverilog")
    cli.add_argument("--vvp", default="vvp")
    cli.add_argument("--profiles", nargs="+", choices=["default", "solution", "min", "max"],
                     default=["default"])
    cli.add_argument("--ids", nargs="+", help="only these lesson IDs")
    args = cli.parse_args()
    if not args.ltspice and not args.iverilog:
        cli.error("Pass --ltspice, --iverilog or both.")
    count, failed = 0, 0
    for profile in args.profiles:
        for engine, binary in [(0, args.ltspice), (2, args.iverilog)]:
            if not binary:
                continue
            tests = json.loads(run(["node", "-e", SAMPLES, profile, str(engine)], ROOT))
            for case in tests:
                if args.ids and case["id"] not in args.ids:
                    continue
                count += 1
                try:
                    with tempfile.TemporaryDirectory(prefix="simquest-") as folder:
                        if engine == 0:
                            check_analog(case, Path(folder), binary)
                        else:
                            check_logic(case, Path(folder), binary, args.vvp)
                except (OSError, AssertionError, RuntimeError, subprocess.TimeoutExpired) as err:
                    failed += 1
                    print("FAIL", profile, case["id"], str(err), flush=True)
            print(profile, "LTspice" if engine == 0 else "Icarus", "complete", flush=True)
    print(count, "cases,", failed, "failures")
    raise SystemExit(1 if failed or not count else 0)


if __name__ == "__main__":
    main()
