"""One process per node, no shared connection configuration or replay of writes."""
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
import json
import os
import re
import shutil
import subprocess
import sys
import tempfile
import guest


def run(args):
    base=Path(".local/fleet")/args.name
    if args.action=="submit":
        if not args.batch or not args.nodes or len(set(args.nodes))!=len(args.nodes) or len(args.name)>58:
            raise ValueError("Supply a new short batch name, unique --nodes and --batch")
        jobs=guest.read_jobs(args.batch)
        if len(args.nodes)>len(jobs):
            raise ValueError("More nodes than jobs")
        for node in args.nodes:
            root=Path(".local") if node=="default" else Path(".local/nodes")/node
            if not (root/"profile.json").is_file():
                raise ValueError("Missing profile "+node)
        base.mkdir(parents=True)
        plan=[]
        for i,node in enumerate(args.nodes):
            shard=jobs[i::len(args.nodes)]
            part=base/node
            part.mkdir()
            for name in shard:
                for src in guest.inputs_for(args.batch/name):
                    dst=part/src.relative_to(args.batch)
                    dst.parent.mkdir(exist_ok=True,parents=True)
                    shutil.copyfile(src,dst)
            (part/"jobs.txt").write_text("\n".join(shard)+"\n")
            plan.append(dict(node=node,batch=args.name+"-n%02d"%i,jobs=shard))
        for fname in ("jobs.txt","manifest.json"):
            if (args.batch/fname).exists():
                shutil.copyfile(args.batch/fname,base/fname)
        guest.atomic_json(base/"plan.json",plan)
    else:
        plan=json.loads((base/"plan.json").read_text())
    if args.action=="fetch":
        if not args.output or args.output.exists():
            raise ValueError("Use --output with a fresh relative directory")
        args.output.parent.mkdir(parents=True,exist_ok=True)
    def invoke(p):
        node=p["node"]
        command=[sys.executable,"bridge.py","--node",node,args.action,p["batch"]]
        if args.action=="submit":
            command.append(str(base/node))
        if args.action in ("submit","resume"):
            command.extend(["--workers",str(args.workers)])
            if args.model:
                command.extend(["--model",args.model.as_posix()])
        if args.action=="fetch":
            command.append(str(results/node))
        result=subprocess.run(command,capture_output=True)
        print(node,result.stdout.decode(errors="replace"),result.stderr.decode(errors="replace"),flush=True)
        return result.returncode
    with tempfile.TemporaryDirectory(dir=args.output.parent if args.action=="fetch" else base) as tmp:
        results=Path(os.path.relpath(tmp))
        with ThreadPoolExecutor(max_workers=min(len(plan),8)) as pool:
            codes=list(pool.map(invoke,plan))
        if args.action=="fetch" and all((results/p['node']/'status.json').is_file() for p in plan):
            out=results/'merged-output.tmp'
            out.mkdir()
            for fname in ("jobs.txt","manifest.json","plan.json"):
                if (base/fname).exists():
                    shutil.copyfile(base/fname,out/fname)
            states={}
            for p in plan:
                src=results/p["node"]
                states[p["node"]]=json.loads((src/'status.json').read_text())
                if guest.read_jobs(src)!=p["jobs"]:
                    raise ValueError("Inconsistent shard")
                for name in p["jobs"]:
                    for file in guest.inputs_for(base/p["node"]/name):
                        if guest.sha(file)!=guest.sha(src/file.relative_to(base/p["node"])):
                            raise ValueError("Shard input mismatch")
                    target=out/name
                    target.parent.mkdir(exist_ok=True,parents=True)
                    (src/name).rename(target)
            guest.atomic_json(out/'fleet-status.json',states)
            guest.read_jobs(out)
            out.rename(args.output)
    return int(any(codes))
