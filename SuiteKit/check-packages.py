"""Check distribution archives recursively. Run after assemble.py or pass a tools directory."""
import hashlib,sys,io,re,json
from zipfile import ZipFile
from pathlib import Path, PurePosixPath
base=Path(__file__).resolve().parent
root=base.parent
pack=Path(sys.argv[1]).resolve() if len(sys.argv)>1 else base/'.work'/'release'/'tools'
dl=pack.parent/'portal/assets/downloads'
count=0
skills={'analogic-skills.zip','game.zip','icon-palette.zip'}
issues=[]
received={}
def check(source,trail=()):
    global count
    with ZipFile(source) as z:
        assert z.testzip() is None
        if not trail and source.name in skills:
            assert 'SKILL.md' in {Path(k).name for k in z.namelist()}
            assert source.read_bytes()==(root/'tools'/source.name).read_bytes()
            return
        if not trail:
            urls=[x for x in z.namelist() if Path(x).name=='Etherealnymph.url']
            assert urls and all(b'https://etherealnymph.github.io/web-projects/index.html' in z.read(n) for n in urls), source.name
        for e in z.infolist():
            if e.is_dir():continue
            count+=1
            p=PurePosixPath(e.filename)
            k=p.name.lower()
            steps=trail+(p.as_posix(),)
            if p.is_absolute() or '..' in p.parts or '\\' in e.filename or ':' in e.filename or any(a.lower() in ['.git','.signing','.work','private','__pycache__','node_modules','.env','.ssh'] for a in p.parts) or k.endswith(('.dpapi','.ini','.p12','.key','.jks','.keystore','.log','.local','.cert','.idsig','-wal','-shm','.pfx','.kdbx','.sqlite','.sqlite3')) or k in ['local.properties','auth.json','sites.json','cookies','id_rsa','credentials.json','tokens.json']:
                issues.append(steps)
            if p.suffix.lower()=='.zip':check(io.BytesIO(z.read(e)),steps)
            if k.endswith(('.apk','.msi')):
                received[hashlib.sha256(z.read(e)).hexdigest()]=steps
            if p.suffix in ('.json','.config','.conf','.txt','.py','.bat','.ps1','.cs','.md','.js','.yaml','.ini','.yml','.env') and e.file_size < 3000000:
                b=z.read(e)
                if re.search(rb'(?:gh[pousr]_[a-zA-Z0-9]{32,}|github_pat_[a-zA-Z0-9_]{40,}|sk-[a-zA-Z0-9_=-]{32,}|-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----|[Cc]:[\\/]+Users[\\/]+21154)',b):
                    issues.append(steps)
archives=sorted(pack.glob('*.zip'))
for p in archives:
    check(p)
    print(p.name,'verified',flush=True)
for p in sorted(dl.glob('*')):
    if p.suffix in ('.apk','.msi'):
        digest=hashlib.sha256(p.read_bytes()).hexdigest()
        assert digest in received,p
        print('identical',p.name,digest[:12])
assert len(archives)==24 and len(received)==12 and skills.issubset({p.name for p in archives}) and not issues, (len(archives),len(received),issues)
print('PASS',len(archives),'packages',count,'files')
