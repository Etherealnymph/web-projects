"""Package project sources without any signing identity, caches, SDK tools or test fixtures."""
from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED
from hashlib import sha256

out=Path('dist')
product='InkRun-1.4.0'
apk=out/(product+'.apk')
src=out/(product+'-source.zip')
assert apk.exists()
files=[Path(f) for f in ['README_cn.md','README_en.md','.gitignore','package.json','package-lock.json']]
types={'.xml','.png','.svg','.ico','.ps1','.js','.mjs','.py','.txt','.html','.css','.java','.bin'}
for folder in ['app','art','scripts','tests']:
    files+=sorted(p for p in Path(folder).rglob('*') if p.is_file() and p.suffix.lower() in types and not p.is_symlink())
for p in files:
    assert all(name not in p.parts for name in ('.work','.signing','node_modules','.git','__pycache__'))
    assert p.suffix.lower() not in {'.dpapi','.p12','.pem','.keystore','.jks','.key'}
with ZipFile(src,'w',compression=ZIP_DEFLATED,compresslevel=9) as z:
    for p in files:z.write(p,'InkRun/'+p.as_posix())
with ZipFile(src,'r') as z:
    assert z.testzip() is None
    assert len(z.infolist())==len(files)
    assert all(z.read('InkRun/'+p.as_posix())==p.read_bytes() for p in files)
with ZipFile(apk,'r') as z:
    assert z.testzip() is None
    allowed={'AndroidManifest.xml','resources.arsc','classes.dex','META-INF/INKRUN.SF',
             'META-INF/INKRUN.RSA','META-INF/MANIFEST.MF'}
    assert all(n.startswith(('assets/','res/')) or n in allowed for n in z.namelist())
    assert all(z.read('assets/'+p.relative_to('.work/assets').as_posix())==p.read_bytes()
               for p in Path('.work/assets').rglob('*') if p.is_file())
checksums=[sha256(p.read_bytes()).hexdigest()+'  '+p.name for p in [apk,src]]
(out/'SHA256SUMS').write_text('\n'.join(checksums)+'\n',encoding='ascii')
print(len(files),'source files and APK verified')
print('\n'.join(checksums))

