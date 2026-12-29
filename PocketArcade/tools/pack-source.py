"""Create a shareable source archive, without local signing data or browser profiles."""
from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED
import hashlib, os
root=Path(__file__).resolve().parent.parent
os.chdir(root)
release=Path('release')
release.mkdir(exist_ok=True)
files=[Path(name) for name in ('README.md','README_cn.md','README_en.md','TESTING.md','.gitignore')]
for folder in ('web','art','platform','tools','tests','docs'):
    files+=sorted(x for x in Path(folder).rglob('*') if x.is_file() and '__pycache__' not in x.parts)
with ZipFile(release/'PocketArcade-source.zip','w',compression=ZIP_DEFLATED,compresslevel=9) as archive:
    for f in files:
        assert f.suffix.lower() not in ('.p12','.pass','.keystore','.jks','.exe','.apk')
        archive.write(f,f.as_posix())
with ZipFile(release/'PocketArcade-source.zip') as archive:
    assert archive.testzip() is None
    for f in files:
        assert archive.read(f.as_posix())==f.read_bytes()
    print(len(archive.namelist()),'verified source files')
artifacts=['PocketArcade.exe','PocketArcade.apk','PocketArcade-source.zip']
checks=[hashlib.sha256((release/f).read_bytes()).hexdigest()+'  '+f for f in artifacts]
(release/'SHA256SUMS.txt').write_text(chr(10).join(checks)+chr(10),encoding='ascii')
print(*checks,sep=chr(10))

# The shareable player bundle contains just the two programs, a user guide and file hashes.
package=release/'PocketArcade-3.0.0.zip'
guide=Path('tools/玩家说明.txt').read_text(encoding='utf-8').replace(chr(10),chr(13)+chr(10)).encode('utf-8-sig')
with ZipFile(package,'w',compression=ZIP_DEFLATED,compresslevel=9) as z:
    for name in artifacts[:2]:
        z.write(release/name,'PocketArcade/'+name)
    z.writestr('PocketArcade/玩家说明.txt',guide)
    z.writestr('PocketArcade/作者.txt','作者 Etherealnymph\r\nhttps://etherealnymph.github.io/web-projects/index.html\r\n'.encode('utf-8-sig'))
    z.writestr('PocketArcade/Etherealnymph.url','[InternetShortcut]\r\nURL=https://etherealnymph.github.io/web-projects/index.html\r\n')
    z.writestr('PocketArcade/SHA256SUMS.txt',chr(10).join(checks[:2])+chr(10))
with ZipFile(package) as z:
    assert z.testzip() is None
    assert len(z.namelist())==6
    for name in artifacts[:2]:
        assert z.read('PocketArcade/'+name)==(release/name).read_bytes()
    assert z.read('PocketArcade/玩家说明.txt')==guide
digest=hashlib.sha256(package.read_bytes()).hexdigest()
with (release/'SHA256SUMS.txt').open('a',encoding='ascii') as f:
    f.write(digest+'  '+package.name+chr(10))
print(package.name,package.stat().st_size,digest)

