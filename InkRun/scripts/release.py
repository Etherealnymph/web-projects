"""Package project sources without any signing identity, caches, SDK tools or test fixtures."""
from pathlib import Path
import json
from zipfile import ZipFile, ZIP_DEFLATED
from hashlib import sha256

out=Path('dist')
product='InkRun-'+json.loads(Path('release.json').read_text('utf8'))['version']
apk=out/(product+'.apk')
src=out/(product+'-source.zip')
assert apk.exists()
files=[Path(f) for f in ['README_cn.md','README_en.md','.gitignore','package.json','package-lock.json','release.json']]
types={'.xml','.png','.svg','.ico','.ps1','.js','.mjs','.py','.txt','.html','.css','.java','.bin'}
for folder in ['app','art','scripts','tests']:
    files+=sorted(p for p in Path(folder).rglob('*') if p.is_file() and p.suffix.lower() in types and not p.is_symlink())
for p in files:
    assert all(name not in p.parts for name in ('.work','.signing','node_modules','.git','__pycache__'))
    assert p.suffix.lower() not in {'.dpapi','.p12','.pem','.keystore','.jks','.key'}
# Keep the shared engine beside the app so imports also work after extraction.
shared=Path('../SuiteKit/lvdou')
resources=[p for p in sorted(shared.iterdir()) if p.is_file() and not p.is_symlink()
           and p.suffix in {'.wasm','.mjs','.lvd','.zg2u','.txt'}]
assert {p.name for p in resources}=={
    'assets.mjs','engine.mjs','pronunciation.mjs','numbers.mjs','NOTICE.txt',
    'g2p.wasm','g2p.zg2u','lvdou.wasm','lvdou.lvd'}
voices=Path('../FolioNest/src/voice')
resources+=[p for p in sorted(voices.rglob('*')) if p.is_file() and not p.is_symlink()
            and p.suffix in {'.js','.mjs','.wasm','.bin','.c','.txt','.md'}]
with ZipFile(src,'w',compression=ZIP_DEFLATED,compresslevel=9) as z:
    for p in files:z.write(p,'InkRun/'+p.as_posix())
    for p in resources:z.write(p,p.relative_to('..').as_posix())
with ZipFile(src,'r') as z:
    assert z.testzip() is None
    assert len(z.infolist())==len(files)+len(resources)
    assert all(z.read(p.relative_to('..').as_posix())==p.read_bytes() for p in resources)
    assert all(z.read('InkRun/'+p.as_posix())==p.read_bytes() for p in files)
with ZipFile(apk,'r') as z:
    assert z.testzip() is None
    assert 'assets/mandarin.bin' not in z.namelist()
    allowed={'AndroidManifest.xml','resources.arsc','classes.dex','META-INF/INKRUN.SF',
             'META-INF/INKRUN.RSA','META-INF/MANIFEST.MF'}
    assert all(n.startswith(('assets/','res/')) or n in allowed for n in z.namelist())
    assert all(z.read('assets/'+p.relative_to('.work/assets').as_posix())==p.read_bytes()
               for p in Path('.work/assets').rglob('*') if p.is_file())
checksums=[sha256(p.read_bytes()).hexdigest()+'  '+p.name for p in [apk,src]]
(out/'SHA256SUMS').write_text('\n'.join(checksums)+'\n',encoding='ascii')
# The portal distributes the signed APK together with the rebuildable sources.
site='https://etherealnymph.github.io/web-projects/index.html'
with ZipFile(out/(product+'.zip'),'w',compression=ZIP_DEFLATED,compresslevel=8) as z:
    for f in (Path('README_cn.md'),Path('README_en.md'),Path('art/inkrun.svg'),apk,src,out/'SHA256SUMS'):
        z.write(f,'InkRun/'+f.as_posix())
    z.write(shared/'NOTICE.txt','InkRun/Lvdou-NOTICE.txt')
    z.write(voices/'NOTICE.txt','InkRun/English-NOTICE.txt')
    z.writestr('InkRun/作者.txt',('作者 Etherealnymph\r\n'+site+'\r\n').encode('utf-8-sig'))
    z.writestr('InkRun/Etherealnymph.url','[InternetShortcut]\r\nURL='+site+'\r\n')
print(len(files),'source files and APK verified')
print('\n'.join(checksums))

