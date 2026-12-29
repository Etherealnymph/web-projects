"""Build an explicitly enumerated release archive. Never collect profiles or signing data."""
from pathlib import Path
import hashlib,json,zipfile
base=Path(__file__).resolve().parents[1]
meta=json.loads((base/'release.json').read_text('utf-8'))
v=meta['version']
folder=base/'dist'
apk='FolioNest-'+v+'.apk'
sums=lambda d:''.join(hashlib.sha256(b).hexdigest()+'  '+n+'\n' for n,b in sorted(d.items())).encode()
def pack(target,files):
    with zipfile.ZipFile(target,'w',zipfile.ZIP_DEFLATED,compresslevel=8) as out:
        for name,data in sorted(files.items()):
            assert not name.startswith('/') and '..' not in name.split('/')
            assert not set(Path(name).parts).intersection(('.git','.signing','node_modules','__pycache__','build','private'))
            assert Path(name).suffix not in ('.pfx','.dpapi','.jks','.keystore','.pem','.key','.pyc','.log','.ini','.idsig')
            z=zipfile.ZipInfo('FolioNest/'+name,tuple(map(int,meta['date'].split('-')))+(0,0,0))
            out.writestr(z,data,compress_type=zipfile.ZIP_DEFLATED,compresslevel=8)
    with zipfile.ZipFile(target) as archive:assert archive.testzip() is None
files={}
for name in ('package.json','package-lock.json','README_cn.md','README_en.md','release.json','.gitignore','VERIFICATION.md'):
    files[name]=(base/name).read_bytes()
for name in ('art','src','scripts','android','windows','tests'):
    for f in (base/name).rglob('*'):
        if f.is_file() and '__pycache__' not in f.parts:
            assert not f.is_symlink() and f.resolve().is_relative_to(base)
            files[f.relative_to(base).as_posix()]=f.read_bytes()
source='FolioNest-'+v+'-source.zip'
pack(folder/source,files)
binFiles={name:(folder/name).read_bytes() for name in ['FolioNest.exe',apk,source]}
for name in ('README_cn.md','README_en.md','VERIFICATION.md'):
    binFiles[name]=files[name]
binFiles['作者.txt']=('作者 Etherealnymph\r\n'+meta['home']+'\r\n').encode('utf-8-sig')
binFiles['Etherealnymph.url']=('[InternetShortcut]\r\nURL='+meta['home']+'\r\n').encode('ascii')
binFiles['licenses.txt']=(base/'public/licenses.txt').read_bytes()
for part in ('LICENSE','NOTICE'):
    name='WebView2-'+part+'.txt'
    binFiles[name]=files['windows/'+name]
binFiles['SHA256SUMS.txt']=sums(binFiles)
name='FolioNest-'+v+'.zip'
pack(folder/name,binFiles)
out={f:(folder/f).read_bytes() for f in ('FolioNest.exe',apk,source,name)}
(folder/'SHA256SUMS').write_bytes(sums(out))
print((folder/'SHA256SUMS').read_text('ascii'))
