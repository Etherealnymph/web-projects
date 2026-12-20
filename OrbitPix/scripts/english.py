"""Build a small English speech reactor with CMU Flite's SLT and RMS voices.
No host files or network connections are exposed to the running synthesizer.
"""
from pathlib import Path
import argparse,hashlib,os,re,subprocess,urllib.request,zipfile
root=Path(__file__).resolve().parent.parent
out=root/'build/voice'
out.mkdir(parents=True,exist_ok=True)
rev='6c9f20dc915b17f5619340069889db0aa007fcdc'
expected='42bd2abeeb804c5f4e8b3592641baf3e01126cac3179e8b5b287cd23795bd7e7'
parser=argparse.ArgumentParser(description=__doc__)
parser.add_argument('--zig',default='zig')
parser.add_argument('--src',type=Path,default=out)
options=parser.parse_args()
src=options.src.resolve()
archive=src/'flite-source.zip'
if not archive.is_file():
    urllib.request.urlretrieve('https://codeload.github.com/festvox/flite/zip/'+rev,archive)
if hashlib.sha256(archive.read_bytes()).hexdigest()!=expected:
    raise SystemExit('Unexpected Flite source archive')
base=src/('flite-'+rev)
if not base.exists():
    with zipfile.ZipFile(archive) as z:z.extractall(src)
def files(folder):
    make=(folder/'Makefile').read_text(encoding='ascii',errors='replace').replace('\\\n',' ')
    entry=re.search('^SRCS\\s*=\\s*(.*)$',make,re.M)[1]
    if folder.name=='audio':entry='audio.c au_none.c au_streaming.c'
    if folder.name=='utils':entry+=' cst_file_stdio.c cst_mmap_none.c'
    voice=folder.name.split('_')[-1]
    for file in entry.replace('$(VOXNAME)',voice).split():
        s=folder/file
        assert s.is_file(),s
        yield str(s.relative_to(base))
dirs=sorted(p for p in (base/'src').iterdir() if (p/'Makefile').exists())
dirs+=[base/'lang'/name for name in ['cmulex','usenglish','cmu_us_slt','cmu_us_rms']]
code=[s for d in dirs for s in files(d)]
os.environ.setdefault('ZIG_GLOBAL_CACHE_DIR',str(out/'global-cache'))
os.environ.setdefault('ZIG_LOCAL_CACHE_DIR',str(out/'local-cache'))
exports=['orbit_input','orbit_rate','orbit_say','orbit_samples']
cmd=[options.zig,'cc','-target','wasm32-wasi','-mexec-model=reactor','-O2','-s','-std=gnu11',
     '-Iinclude','-Ilang/cmulex','-Ilang/usenglish','-DDIE_ON_ERROR','-DCST_NO_SOCKETS',
     '-DWASM32_WASI','-DCST_AUDIO_NONE','-Wno-unused-command-line-argument','-Wno-deprecated-non-prototype',
     '-Wno-incompatible-function-pointer-types','-Wno-implicit-function-declaration','-Wno-int-conversion',
     '-Wl,--export-memory',*['-Wl,--export='+s for s in exports],'-o',str(out/'english.wasm'),
     str(root/'scripts/flite_glue.c'),*code]
subprocess.run(cmd,cwd=base,check=True)
(out/'flite-license.txt').write_bytes((base/'COPYING').read_bytes())
print('english.wasm',(out/'english.wasm').stat().st_size,'bytes',len(code),'source files')
