"""Offline check of the release tree as seen under the GitHub Pages subdirectory."""
from pathlib import Path
from urllib.parse import urljoin,urlsplit,unquote
from html.parser import HTMLParser
import os,sys,subprocess,hashlib,json,re,argparse
from functools import lru_cache
root=Path(__file__).resolve().parents[1]
if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--root',type=Path,default=root,help='Check a separate static export')
    root=parser.parse_args().root.resolve(strict=True)
os.chdir(root)
base='https://etherealnymph.github.io/web-projects/'
config=Path(__file__).resolve().parents[1]/'.github'
sites={'web-projects','web-games','web-education','web-assets'}
folders=json.loads((config/'routes.json').read_text(encoding='utf8'))['folders']
released=json.loads((config/'releases.json').read_text(encoding='utf8'))
def local(path):
    folder=path.split('/',1)[0]
    return Path('..')/folders[folder]/path if folder in folders else Path(path)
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
    project, _, rel = path.lstrip('/').partition('/')
    if project not in sites:
        errors.append((source,ref,'outside project path'))
        return
    p=Path('.') if project=='web-projects' else Path('..')/project
    if project=='web-projects' and rel.split('/')[0] in folders:
        p=Path('..')/folders[rel.split('/')[0]]
    boundary=p.resolve()
    for part in Path(rel).parts:
        if part not in children(p):
            errors.append((source,ref,'missing or incorrect case: '+part))
            return
        p=p/part
    if p.is_dir():p=p/'index.html'
    if not p.is_file() or p.stat().st_size==0 or not p.resolve().is_relative_to(boundary):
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
        self.feed(local(source).read_text(encoding='utf-8-sig'))
        self.close()
        for ref in self.refs:expect(ref,source)
    def handle_starttag(self,tag,raw):
        attrs=dict(raw)
        if 'id' in attrs:self.ids.add(attrs['id'])
        if tag in ('a','script','source','img','audio','video','link','iframe','track'):
            self.refs += [attrs.get(k) for k in ['href','src','poster'] if attrs.get(k)]
        if tag=='a' and 'download' in attrs:
            if attrs.get('href'):
                self.downloads.append(attrs['href'])
            elif self.source=='portal/downloads.html':
                errors.append((self.source,'download','missing href'))
def sha(file):return hashlib.sha256(file.read_bytes()).hexdigest()
def run():
    seen.add('.nojekyll')
    assert Path('.nojekyll').is_file()
    src=Path('portal/assets/catalog.js').read_text(encoding='utf8')
    groups,_=json.JSONDecoder().raw_decode(src[src.index('['):])
    for group in groups:assert len(group['cards'])==group['total']==sum(z['count'] for z in group['sub_categories']),group['id']
    for group in groups:
        for card in group['cards']:
            for entry in card['entries']:expect(entry['href'],'index.html')
    games=next(g['cards'] for g in groups if g['id']=='games')
    online=Path('PocketArcade/web/links.txt').read_text(encoding='utf8').splitlines()[1:]
    assert len(set(online))==len(online)==55
    tablet=Path('PocketArcade/tablet/web/links.txt').read_text(encoding='utf8').splitlines()[1:]
    assert len(set(tablet))==len(tablet)==54
    assert tablet==[u for u in online if not u.endswith('/lucky-slots/index.html')]
    games_site='https://etherealnymph.github.io/web-games/'
    for folder in Path('../web-games').iterdir():
        if not (folder/'index.html').is_file() or folder.name.startswith('.'):continue
        assert games_site+folder.name+'/index.html' in online,folder
    for name in ('mistport','frostblade','cloudbanner'):
        assert any(card['entries'][0]['href']=='../web-games/'+name+'/index.html' for card in games)
        for asset in ('game.js','keyart.webp'):
            master=Path('../web-games')/name/asset
            for client in ('web','tablet/web'):
                assert sha(master)==sha(Path('PocketArcade')/client/'extra'/name/asset),master
    for client in ('web','tablet/web'):
        for asset in ('core.js','frontiers.css','sound.js','music/quay.mp3','music/surge.mp3','music/pennant.mp3'):
            master=Path('../web-games/frontiers')/asset
            assert sha(master)==sha(Path('PocketArcade')/client/'extra/frontiers'/asset),master
    for ref in online:expect(ref,'index.html')
    for card in games:
        key=urljoin(base,card['entries'][0]['href']).split('?')[0].rstrip('/')
        if key not in [x.split('?')[0].rstrip('/') for x in online]:errors.append(('games',key,'not in PocketArcade'))
    print(len(games),'portal games,',sum(s.startswith('https://etherealnymph.github.io/') for s in online),'hosted games,',len(online),'online entries')
    for f in ['index.html','portal/games.html','portal/projects.html','portal/books.html','portal/search.html','FolioNest/index.html','inkrun-online/index.html','inkrun-online/preview.html','portal/downloads.html','PocketArcade/web/index.html','PocketArcade/tablet/web/index.html','PocketArcade/web/extra/runes.html','PocketArcade/web/extra/hex.html','field-drift/index.html','field-drift/lab.html','simquest/index.html','simquest/lab.html','starbloom/index.html','mini-world/index.html','OrbitPix/app/index.html','insight-space/index.html']:
        expect(f,'index.html')
        result=Page(f)
        if f=='portal/downloads.html':
            print('downloads',len(result.downloads))
            assert len(result.downloads)==45
            paths=[expect(ref,f) for ref in result.downloads]
            assert len(set(paths))==len(paths)
            for item in groups:
                for card in item['cards']:
                    for entry in card['entries']:
                        if entry['href'].startswith(f+'#'):assert entry['href'][len(f)+1:] in result.ids
            checks=re.findall(r'<dt>(.*?)</dt><dd><code>([0-9a-f]{64})</code></dd>',Path(f).read_text(encoding='utf8'))
            assert len(checks)==14
            for name,h in checks:
                p=Path('portal/assets/downloads')/name.replace('-portable.zip','.zip')
                assert p in paths and sha(p)==h,p
            archives=Path('tools/SHA256SUMS').read_text(encoding='utf8').splitlines()
            assert len(archives)==26
            direct=Path('portal/assets/downloads/SHA256SUMS').read_text(encoding='utf8').splitlines()
            assert len(direct)==14 and {tuple(v.split('  ')) for v in direct}=={(h,k.replace('-portable.zip','.zip')) for k,h in checks}
            for line in archives:
                h,name=line.split('  ')
                p=Path('tools')/name
                assert p in paths and sha(p)==h,p
    feeds=sorted(Path('portal/updates').glob('*.json'))
    assert len(feeds)==23
    for feed in feeds:
        data=json.loads(feed.read_text(encoding='utf8'))
        assert data['app']==feed.stem and data['schema']==1
        expect(feed.as_posix(),'index.html')
        for key in ('android','installer','windows'):
            if key in data:
                target=Path('tools' if key=='windows' else 'portal/assets/downloads')/data[key]['file']
                assert target in paths and sha(target)==data[key]['sha256'],target
    for d in ['inkrun-online','FolioNest/public','starbloom','field-drift/shared','simquest/shared','PocketArcade/web','OrbitPix/app','TaskHarbor/art','insight-space/src']:
        for f in local(d).rglob('*'):
            if f.is_file() and '.work' not in f.parts and '__pycache__' not in f.parts:seen.add(f.as_posix())
    for f in ['README_CN.md','README_EN.md','SuiteKit/README_cn.md','SuiteKit/updates/README_cn.md','SuiteKit/VERIFICATION.md','docs/PAGES.md','OrbitPix/README_cn.md','OrbitPix/使用说明.md','PocketArcade/README_cn.md','InkRun/README_cn.md','FolioNest/README_cn.md','FolioNest/VERIFICATION.md','portal/docs/sections/projects/README_CN.md','portal/docs/sections/projects/README_EN.md','portal/docs/sections/books/README_CN.md','portal/docs/sections/books/README_EN.md','tools/README_cn.md','starbloom/README_cn.md']:
        for ref in re.findall(r'\]\(([^)]+)\)',local(f).read_text(encoding='utf8')):
            expect(ref,f)
    for script in ['portal/assets/home.js','portal/assets/frame.js']:
        for asset in re.findall(r'"([\w./-]+\.(?:jpg|webp|png|svg)(?:\?[^"]*)?)"',Path(script).read_text(encoding='utf8')):
            expect(asset,'index.html')
    manifest='island-command/models/manifest.json'
    models=json.loads(local(manifest).read_text(encoding='utf8'))
    assert models['count']==len(models['items']) and models['count']>0
    for item in models['items']:
        expect(item['file'],manifest)
    if root!=Path(__file__).resolve().parents[1]:
        pages=[p.relative_to(root).as_posix() for p in root.rglob('*.html') if p.is_file()]
        for page in pages:
            Page(page)
        print(len(pages),'exported HTML documents,',len(seen),'referenced files')
    if (root/'.git').exists():
        paths=[name for name in sorted(seen) if not name.startswith('../') and name not in released]
        r=subprocess.run(['git','check-ignore','-z','--stdin'],input=('\0'.join(paths)+'\0').encode('utf8'),capture_output=True)
        if r.returncode>1:raise RuntimeError(r.stderr.decode())
        errors.extend(('ignored',name,'git') for name in r.stdout.decode('utf8').split('\0') if name)
    for name in sorted(seen):
        if name not in released and Path(name).stat().st_size>100*1024*1024:errors.append(('size',name,'GitHub file limit'))
    for entry in errors:print('CHECK',*entry,flush=True)
    print(len(seen),'release paths checked,',len(errors),'issues')
    if errors:sys.exit(1)
if __name__=='__main__':run()
