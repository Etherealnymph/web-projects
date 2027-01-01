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
def manifest(path):
    entries={}
    for line in path.read_text('ascii').splitlines():
        hash_value,name=line.split('  ',1)
        assert re.fullmatch('[0-9a-f]{64}',hash_value) and re.fullmatch('[A-Za-z0-9._-]+',name)
        assert name not in entries
        entries[name]=hash_value
    return entries
def match(f,h):
    assert f.is_file() and hashlib.sha256(f.read_bytes()).hexdigest()==h, f
if (pack/'SHA256SUMS').exists():
    latest=manifest(pack/'SHA256SUMS')
    archives=sorted(pack/n for n in latest)
    for p in archives:match(p,latest[p.name])
    # Historical releases retain their original filename and hash, but are not
    # candidates for updating the latest published Android or Windows version.
    old=manifest(pack/'SHA256SUMS-archive') if (pack/'SHA256SUMS-archive').is_file() else {}
    assert not set(old).intersection(latest)
    assert {p.name for p in pack.glob('*.zip')} - set(latest) <= set(old)
    registry=root/'.github/releases.json'
    hosted=json.loads(registry.read_text(encoding='utf8')) if registry.is_file() else {}
    for name,h in old.items():
        source=pack/name
        if not source.exists() and pack!=root/'tools':source=root/'tools'/name
        # Only historical packages can be absent locally. Their digest must
        # still match the published Release entry. Current files are mandatory.
        if not source.exists():
            row=hosted.get('tools/'+name,{})
            assert row.get('sha256')==h and row.get('url','').startswith(
                'https://github.com/Etherealnymph/web-projects/releases/download/'),source
            continue
        match(source,h)
        with ZipFile(source) as archive:assert archive.testzip() is None
else:
    archives=sorted(pack.glob('*.zip'))
for p in archives:
    check(p)
    print(p.name,'verified',flush=True)
if (dl/'SHA256SUMS').is_file():
    standalone=manifest(dl/'SHA256SUMS')
    assert len(standalone)==15
    for name,h in standalone.items():match(dl/name,h)
    direct=sorted(dl/n for n in standalone)
else:
    direct=sorted(dl.glob('*'))
for p in direct:
    if p.suffix in ('.apk','.msi'):
        digest=hashlib.sha256(p.read_bytes()).hexdigest()
        assert digest in received,p
        print('identical',p.name,digest[:12])
        if (pack/p.name).exists():match(pack/p.name,digest)
assert len(archives)==27 and len(received)==14 and skills.issubset({p.name for p in archives}) and not issues, (len(archives),len(received),issues)
print('PASS',len(archives),'packages',count,'files')
