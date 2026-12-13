"""Guest (Python 3.6): Calibre xRC and paired Spectre transients for switch cells."""
import json
import os
from pathlib import Path
import re
import subprocess

ITEMS = ('phdb.log', 'pdb.log', 'fmt.log', 'net.dist', 'net.dist.pex',
         'post.scs', 'post.log', 'post.json', 'post.tran')


def run(folder, cell, model):
    work = folder / 'pex'
    work.mkdir()
    pdk = Path('../pdk')
    def link(name, src):
        (work / name).symlink_to(os.path.relpath(str(src), str(work)))
    link(cell + '.gds', folder / (cell + '.gds'))
    link('source.sp', folder / 'source.sp')
    link('rules', pdk / 'Calibre_RCX/rules.6m')
    link('rf018.scs', model)
    rules = (pdk / 'Calibre_LVS/CM18RF_6M.rcx').read_text(errors='replace')
    (work / 'pex.svrf').write_text(rules.replace('GDSFILENAME', cell + '.gds')
        .replace('TOPCELLNAME', cell).replace('SOURCENETLIST', 'source.sp'))
    for job, options in [('phdb', []), ('pdb', ['-rc']), ('fmt', ['-all'])]:
        with (work / (job + '.log')).open('wb') as log:
            subprocess.run(['calibre', '-xrc', '-' + job] + options + ['pex.svrf'],
                           cwd=str(work), stdout=log, stderr=subprocess.STDOUT,
                           timeout=300, check=True)
    net = (work / 'net.dist').read_text()
    pins = re.search(r'(?im)^\.subckt\s+' + cell + r'[ \t]+(.+)$', net)[1].lower().split()
    if sorted(pins) != sorted('vss vin held vdd clk clkb'.split()):
        raise ValueError('Unrecognized extracted pin order')
    mapping = {'vss':'0', 'clkb':'0', 'clk':'vdd', 'vdd':'vdd', 'vin':'vin', 'held':'post'}
    nodes = ' '.join(mapping[p] for p in pins)
    width = 12 if cell.startswith('ADC') else 27
    deck = '''simulator lang=spectre
include "rf018.scs" section=tt
simulator lang=spice
.include "net.dist"
simulator lang=spectre
VDD (vdd 0) vsource dc=1.8
Vin (vin 0) vsource type=pulse val0=0.2 val1=1.2 delay=1n rise=50p fall=50p width=6n period=12n
Xpost ({nodes}) {cell}
Mn (pre vdd vin 0) nch w={wn}u l=0.18u
Mp (pre 0 vin vdd) pch w={wp}u l=0.18u
Cpre (pre 0) capacitor c=1p
Cpost (post 0) capacitor c=1p
opts options temp=27
saveOptions options save=selected
save vin pre post
compare tran stop=5n maxstep=1p errpreset=conservative
'''.format(cell=cell, nodes=nodes, wn=width, wp=2*width)
    (work / 'post.scs').write_text(deck)
    with (work / 'post.console').open('wb') as log:
        subprocess.run(['spectre','-64','post.scs','+log','post.log','-raw','raw',
                        '-format','psfascii','+lqtimeout','30'], cwd=str(work),
                        stdout=log, stderr=subprocess.STDOUT,check=True,timeout=180)
    wave = next((work / 'raw').glob('*.tran'))
    data = wave.read_text()
    if not data.strip().endswith('END'):
        raise ValueError('Incomplete post-layout transient')
    (work / 'post.tran').write_text(data)
    parasitics = '\n'.join((work / name).read_text() for name in
                            ['net.dist.pex','net.dist.'+cell+'.pxi'])
    results = {'cell':cell,'load_pF':1,'temperature_C':27,'corner':'tt',
               'resistors':len(re.findall(r'(?im)^R\S+\s',parasitics)),
               'capacitors':len(re.findall(r'(?im)^C\S+\s',parasitics)),
               'xrc_warning_lines':sum(len(re.findall(r'(?im)^WARNING:',(work / (k+'.log')).read_text(errors='replace'))) for k in ('phdb','pdb','fmt'))}
    (work / 'post.json').write_text(json.dumps(results,indent=2))
