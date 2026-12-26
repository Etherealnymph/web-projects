from pathlib import Path
from zipfile import ZipFile,ZIP_DEFLATED
import json, hashlib
root=Path(__file__).resolve().parents[1]
build=root/'build'
names=json.loads((build/'assets.json').read_text('utf8'))
version=json.loads((root/'release.json').read_text('utf8'))
assert all(name=='index.html' or name.startswith('public/') for name in names)
assert 'public/engine.js' in names and 'public/theme.js' in names and 'public/main.js' in names
with ZipFile(build/'site.zip','w',ZIP_DEFLATED,compresslevel=8) as z:
    for name in sorted(names):
        p=root/name
        assert p.resolve().is_relative_to(root) and not p.is_symlink()
        z.writestr(name,p.read_bytes())
with ZipFile(build/'site.zip') as z:assert not z.testzip()
signature=hashlib.sha256(''.join(hashlib.sha256((root/n).read_bytes()).hexdigest() for n in sorted(names)).encode()).hexdigest()[:20]
(build/'BuildInfo.cs').write_text('''using System.Reflection;
[assembly: AssemblyTitle("FolioNest")]
[assembly: AssemblyCompany("Etherealnymph")]
[assembly: AssemblyVersion("%s.0")]
[assembly: AssemblyFileVersion("%s.0")]
[assembly: AssemblyInformationalVersion("%s")]
static class BuildInfo {
    internal const string Bundle="%s";
}
'''%(version['version'],version['version'],version['version'],signature),encoding='utf-8')
