"""Data-only plugin packs and explicit, reproducible parameter sweeps."""
import itertools
import json
import math
from pathlib import Path, PurePosixPath
import random
import re
import subprocess
import sys
import zipfile

import guest

PACKS = Path('plugins')
QUICK = {'adc':'adc/tt_27C/ramp','dac':'dac/tt_27C/step','ldo':'ldo/tt_27C/load_step',
         'pll':'pll/nominal/transient'}


def finish(target, jobs, meta):
    (target/'jobs.txt').write_text(''.join(j+'\n' for j in jobs),encoding='ascii')
    (target/'manifest.json').write_text(json.dumps(meta,indent=2)+'\n',encoding='utf-8')
    guest.read_jobs(target)
    print(len(jobs),'analyses prepared in',target)


def prepare(args):
    target = args.output
    if target.exists():
        raise FileExistsError('Prepare into a new directory')
    if args.plugin == 'opamp':
        return subprocess.call([sys.executable,'opamp/sim/spectre_pvt.py','prepare',
                                '--batch',str(target)]+(['--pilot'] if args.quick else []))
    if not re.fullmatch(r'[a-zA-Z0-9_-]+',args.plugin):
        raise ValueError('Expected plugin identifier')
    packs = list(QUICK) if args.plugin=='modules' else [args.plugin]
    jobs = []
    for pack in packs:
        with zipfile.ZipFile(PACKS/(pack+'.zip')) as z:
            names = sorted(z.namelist())
            decks = [name[:-9] for name in names if name.endswith('/test.scs')]
            if not decks:
                raise ValueError('Empty plugin: '+pack)
            picked = [QUICK.get(pack,decks[0])] if args.quick else decks
            for name in names:
                if not re.fullmatch(r'[A-Za-z0-9_.-]+(/[A-Za-z0-9_.-]+)+',name):
                    raise ValueError('Unexpected plugin path')
                if any(t in ('.','..') for t in name.split('/')):
                    raise ValueError('Unsafe plugin')
                if not any(name.startswith(j+'/') for j in picked):
                    continue
                dest = target/name
                if dest.exists() or not dest.resolve().is_relative_to(target.resolve()):
                    raise ValueError('Overlapping files')
                dest.parent.mkdir(parents=True, exist_ok=True)
                dest.write_bytes(z.read(name))
            jobs.extend(picked)
    finish(target,jobs,dict(plugins=packs,quick=args.quick,jobs=jobs))


def sweep(args):
    config = json.loads(args.config.read_text(encoding="utf-8-sig"))
    template = (args.config.parent/'template.scs').read_text(encoding='utf-8')
    tokens = set(re.findall(r'{{(\w+)}}',template))
    grid, gaussian = config.get('grid',{}), config.get('gaussian',{})
    if not tokens or set(grid)|set(gaussian)!=tokens or set(grid)&set(gaussian):
        raise ValueError('Template tokens must exactly match independent parameters')
    n = config.get('samples',1)
    total = math.prod(len(choices) for choices in grid.values())*n
    if not 1 <= total <= 50000 or type(n)!=int or n<1:
        raise ValueError('Invalid sweep size')
    rng = random.Random(config.get('seed',0))
    jobs, points = [], []
    args.output.mkdir(parents=True,exist_ok=False)
    for values in itertools.product(*grid.values()):
        for _ in range(n):
            params = dict(zip(grid,values))
            for key, spec in gaussian.items():
                if spec['sigma']<0:
                    raise ValueError('sigma cannot be negative')
                params[key] = rng.gauss(spec['mean'],spec['sigma'])
            deck = template
            for key,value in params.items():
                if type(value) not in (float,int) or not math.isfinite(value):
                    raise ValueError('Parameters must be finite numbers')
                deck = deck.replace('{{'+key+'}}',format(value,'.17g'))
            job = 'samples/p%05d'%len(jobs)
            path = args.output/job
            path.mkdir(parents=True)
            (path/'test.scs').write_text(deck,encoding='utf-8')
            jobs.append(job)
            points.append(dict(job=job,parameters=params))
    finish(args.output,jobs,dict(spec=config,points=points))
