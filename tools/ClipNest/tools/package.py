"""Create shareable archives using an explicit list so signing material stays local."""
from hashlib import sha256
from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED
import json

root = Path(__file__).resolve().parents[1]
out = root / "dist"
version = json.loads((root / "web/release.json").read_text(encoding="utf8"))["version"]
release = ["dist/ClipNest.exe", "dist/ClipNest.apk", "dist/WebView2-LICENSE.txt",
           "dist/WebView2-NOTICE.txt", "web/markdown-it-LICENSE.txt", "README.md", "TESTS.md"]
sources = ["README.md", "TESTS.md", ".gitignore", "android/build.gradle", "android/build.ps1",
           "android/settings.gradle", "android/gradle.properties"]
for directory in ("android/src/main", "web", "assets", "tools", "tests", "windows"):
    sources += [f.relative_to(root).as_posix() for f in sorted((root / directory).rglob("*"))
                if f.is_file() and "__pycache__" not in f.parts]

def package(kind, files):
    dest = out / f"ClipNest-{version}-{kind}.zip"
    with ZipFile(dest, "w", ZIP_DEFLATED, compresslevel=8) as archive:
        for file in files:
            if any(s in file.lower() for s in (".jks", ".keystore", ".signing", "password", "local.properties")):
                raise ValueError(file)
            archive.write(root / file, "ClipNest/" + file)
        if kind=='Windows-Android':
            site='https://etherealnymph.github.io/web-projects/index.html'
            meta={'作者.txt':('作者 Etherealnymph\r\n'+site+'\r\n').encode('utf-8-sig'),
                  'Etherealnymph.url':('[InternetShortcut]\r\nURL='+site+'\r\n').encode('ascii')}
            for name,data in meta.items(): archive.writestr('ClipNest/'+name,data)
            checks={name:sha256((root/name).read_bytes()).hexdigest() for name in files}
            checks.update({name:sha256(data).hexdigest() for name,data in meta.items()})
            archive.writestr('ClipNest/SHA256SUMS.txt',''.join(f'{value}  {name}\n' for name,value in sorted(checks.items())))
    with ZipFile(dest) as archive:
        assert archive.testzip() is None
    print(dest.name, dest.stat().st_size)
    return dest

artifacts = [out / "ClipNest.exe", out / "ClipNest.apk",
             package("Windows-Android", release), package("Source", sources)]
(out / "SHA256SUMS.txt").write_text("".join(
    f"{sha256(file.read_bytes()).hexdigest()}  {file.name}\n" for file in artifacts), encoding="ascii")
