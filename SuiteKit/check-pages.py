"""Offline check of the release tree as seen under the GitHub Pages subdirectory."""
from pathlib import Path
from urllib.parse import urljoin,urlsplit,unquote
from html.parser import HTMLParser
import os,sys,subprocess,hashlib,json,re
from functools import lru_cache
root=Path(__file__).resolve().parents[1]
os.chdir(root)
base='https://etherealnymph.github.io/web-projects/'
seen=set()
errors=[]
@lru_cache(maxsize=None)
def children(dir):return set(os.listdir(dir))
def expect(ref,source):
    if not ref or ref.startswith(('#','data:','blob:','mailto:','javascript:')):return
    url=urlsplit(urljoin(base+source,ref))
    if url.netloc!='etherealnymph.github.io':return
    path=unquote(url.path)
    if ref.startswith('https://etherealnymph.github.io/analogic/'):return
    if not path.startswith('/web-projects/'):
        errors.append((source,ref,'outside project path'))
        return
    rel=path[len('/web-projects/'):]
    p=Path('.')
    for part in Path(rel).parts:
        if part not in children(p):
            errors.append((source,ref,'missing or incorrect case: '+part))
            return
        p=p/part
    if p.is_dir():p=p/'index.html'
    if not p.is_file() or p.stat().st_size==0 or not p.resolve().is_relative_to(root):
        errors.append((source,ref,'not a file'))
    else:seen.add(p.as_posix())
    return p
class Page(HTMLParser):
    def __init__(self,source):
        super().__init__()
        self.source=source
        self.ids=set()
        self.downloads=[]
        self.refs=[]
        self.feed(Path(source).read_text(encoding='utf-8-sig'))
        self.close()
        for ref in self.refs:expect(ref,source)
    def handle_starttag(self,tag,raw):
        attrs=dict(raw)
        if 'id' in attrs:self.ids.add(attrs['id'])
        if tag in ('a','script','source','img','audio','video','link','iframe','track'):
            self.refs += [attrs.get(k) for k in ['href','src','poster'] if attrs.get(k)]
        if tag=='a' and 'download' in attrs:
            self.downloads.append(attrs['href'])
def sha(file):return hashlib.sha256(file.read_bytes()).hexdigest()
def run():
    seen.add('.nojekyll')
    assert Path('.nojekyll').is_file()
    src=Path('portal/assets/catalog.js').read_text(encoding='utf8')
    groups,_=json.JSONDecoder().raw_decode(src[src.index('['):])
    for group in groups:assert len(group['cards'])==group['total']==sum(z['count'] for z in group['sub_categories']),group['id']
    games=next(g['cards'] for g in groups if g['id']=='games')
    online=Path('PocketArcade/web/links.txt').read_text(encoding='utf8').splitlines()[1:]
    assert len(set(online))==len(online)==38
    for ref in online:expect(ref,'index.html')
    for card in games:
        key=urljoin(base,card['entries'][0]['href']).split('?')[0].rstrip('/')
        if key not in [x.split('?')[0].rstrip('/') for x in online]:errors.append(('games',key,'not in PocketArcade'))
    print(len(games),'portal games,',sum(s.startswith(base) for s in online),'hosted games,',len(online),'online entries')
    for f in ['index.html','portal/games.html','portal/projects.html','portal/search.html','portal/downloads.html','PocketArcade/web/index.html','PocketArcade/web/extra/runes.html','PocketArcade/web/extra/hex.html','field-drift/index.html','field-drift/lab.html','starbloom/index.html','mini-world/index.html','OrbitPix/app/index.html','insight-space/index.html']:
        expect(f,'index.html')
        result=Page(f)
        if f=='portal/downloads.html':
            print('downloads',len(result.downloads))
            assert len(result.downloads)==37
            paths=[expect(ref,f) for ref in result.downloads]
            assert len(set(paths))==len(paths)
            for item in groups:
                for card in item['cards']:
                    for entry in card['entries']:
                        if entry['href'].startswith(f+'#'):assert entry['href'][len(f)+1:] in result.ids
            checks=re.findall(r'<dt>(.*?)</dt><dd><code>([0-9a-f]{64})</code></dd>',Path(f).read_text(encoding='utf8'))
            assert len(checks)==12
            for name,h in checks:
                p=Path('portal/assets/downloads')/name.replace('-portable.zip','.zip')
                assert p in paths and sha(p)==h,p
            for line in Path('tools/SHA256SUMS').read_text(encoding='utf8').splitlines():
                h,name=line.split('  ')
                p=Path('tools')/name
                assert p in paths and sha(p)==h,p
    for d in ['starbloom','field-drift/flight','PocketArcade/web','OrbitPix/app','TaskHarbor/art','insight-space/src']:
        for f in Path(d).rglob('*'):
            if f.is_file() and '.work' not in f.parts and '__pycache__' not in f.parts:seen.add(f.as_posix())
    for f in ['README.md','README_CN.md','README_EN.md','SuiteKit/README.md','OrbitPix/README.md','OrbitPix/使用说明.md','PocketArcade/README.md','InkRun/README.md','tools/README.md','starbloom/README.md']:
        for ref in re.findall(r'\]\(([^)]+)\)',Path(f).read_text(encoding='utf8')):
            expect(ref,f)
    if (root/'.git').exists():
        r=subprocess.run(['git','check-ignore','-z','--stdin'],input=('\0'.join(sorted(seen))+'\0').encode('utf8'),capture_output=True)
        if r.returncode>1:raise RuntimeError(r.stderr.decode())
        errors.extend(('ignored',name,'git') for name in r.stdout.decode('utf8').split('\0') if name)
    for name in sorted(seen):
        if Path(name).stat().st_size>=100*1024*1024:errors.append(('size',name,'GitHub file limit'))
    for entry in errors:print('CHECK',*entry,flush=True)
    print(len(seen),'release paths checked,',len(errors),'issues')
    if errors:sys.exit(1)
if __name__=='__main__':run()
