"""Match browser links by exact URL, both shells use this bundled allowlist."""
import re,json
from pathlib import Path
base=Path(__file__).resolve().parents[1]/'web'
body=(base/'online.js').read_text(encoding='utf8')
urls=['https://etherealnymph.github.io/web-projects/index.html']
for path in re.findall(r"^    \['[^']+','([^']+)'",body,re.M):
    assert re.fullmatch('[A-Za-z0-9./_-]+',path) and '..' not in path
    if '.' not in path.split('/')[0]:
        path='etherealnymph.github.io/web-projects/'+path+('' if path.endswith('.html') else '/index.html')
    urls.append('https://'+path)
assert len(urls)>36 and len(set(urls))==len(urls)
(base/'links.txt').write_bytes(('\n'.join(urls)+'\n').encode('ascii'))
