"""Compare the four-site workspace with local or published HTTP. Never publishes."""
import argparse
import contextlib
import hashlib
import http.server
import json
import os
import re
from pathlib import Path
import threading
from concurrent.futures import ThreadPoolExecutor
from html.parser import HTMLParser
from urllib.parse import quote, unquote, urljoin, urlsplit
from urllib.request import Request, urlopen
from urllib.error import HTTPError

ROOT = Path(__file__).resolve().parents[1]
ORIGIN = 'https://etherealnymph.github.io/'
SITE = ORIGIN + 'web-projects/'
SITES = {'web-projects', 'web-games', 'web-assets', 'web-education'}
MOVED = json.loads((ROOT/'.github/routes.json').read_text('utf-8'))['folders']
RELEASE_PREFIX = 'https://github.com/Etherealnymph/web-projects/releases/download/'
ASSET_HOSTS = {'release-assets.githubusercontent.com','objects.githubusercontent.com'}
FILE_LINK = re.compile(r"""(\bhref\s*=\s*["'])([^"']+\.(?:apk|zip|msi|exe|7z|rar|dmg|tar|gz|aab)(?:[?#][^"']*)?)(?=["'])""", re.I)

def release_links():
    mapping = {}
    for name, row in json.loads((ROOT/'.github/releases.json').read_text('utf-8')).items():
        if Path(name).parent.as_posix() not in {'tools','portal/assets/downloads'} or not row['url'].startswith(RELEASE_PREFIX):
            raise ValueError('Invalid hosted release: ' + name)
        mapping['web-projects/'+name] = row['url']
    return mapping

def published_page(rel, content, assets):
    # Mirror the href replacement applied by .github/build_pages.py.
    if not assets or not rel.startswith('web-projects/') or not rel.endswith('.html'):
        return content
    def replace(match):
        prefix, href = match.groups()
        url = urlsplit(href)
        if url.scheme or url.netloc:
            return match[0]
        key = unquote(urljoin('/'+rel, url.path)).lstrip('/')
        return prefix+assets[key]+href[len(url.path):] if key in assets else match[0]
    return FILE_LINK.sub(replace, content.decode('utf-8')).encode('utf-8')

def routed(path):
    site = MOVED.get(path.split('/',1)[0], 'web-projects')
    if site not in SITES:
        raise ValueError('Unknown site ' + site)
    return site + '/' + path

def local_path(rel, root=ROOT):
    site, _, path = rel.partition('/')
    if site not in SITES or '\\' in path or any(not p or p.startswith('.') or ':' in p for p in path.split('/')):
        raise ValueError('Invalid release path ' + rel)
    return (root if site=='web-projects' else root.parent/site)/path

def site_url(href):
    if not href.startswith(ORIGIN):
        raise ValueError('Unexpected host ' + href)
    rel = unquote(urlsplit(href).path[1:])
    if rel.endswith('/'):
        rel += 'index.html'
    local_path(rel)
    return rel

class Downloads(HTMLParser):
    def __init__(self):
        super().__init__()
        self.paths = set()

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if tag == 'a' and 'download' in attrs:
            path = urljoin(SITE + 'portal/downloads.html', attrs['href'])
            self.paths.add(site_url(path))

def targets():
    downloads = Downloads()
    downloads.feed((ROOT/'portal/downloads.html').read_text('utf-8-sig'))
    if not downloads.paths:
        raise ValueError('No download links found')
    clients = ('PocketArcade/web', 'PocketArcade/tablet/web')
    links = {line for folder in clients for line in (ROOT/folder/'links.txt').read_text('utf-8-sig').splitlines()}
    landings = {site_url(href) for href in links if href.startswith(ORIGIN)}
    # Verify the actual contents of the updated entries, including the Markdown
    # export modules and game chat code, even if an old URL already returns 200.
    changed = set('''
      index.html portal/downloads.html portal/games.html portal/assets/catalog.js
      SuiteKit/VERIFICATION.md SuiteKit/previews/android-update.png SuiteKit/previews/windows-update.png
      SuiteKit/previews/inkrun-update.png SuiteKit/previews/folionest-update.png docs/PAGES.md
      portal/assets/frame.js portal/assets/home.css portal/assets/home.js portal/assets/site.js
      portal/books.html portal/search.html FolioNest/index.html
      portal/assets/covers/field-drift-864.jpg portal/assets/covers/starbloom-864.jpg
      OrbitPix/app/index.html OrbitPix/app/assets/icon-256.png portal/projects.html
      InkRun/art/inkrun.svg SuiteKit/previews/symbols.png
      PocketArcade/web/index.html PocketArcade/web/links.txt PocketArcade/web/online.js
      PocketArcade/web/online.css PocketArcade/web/app.js PocketArcade/web/icons.js
      PocketArcade/web/extra/runes.html PocketArcade/web/extra/hex.html
      field-drift/index.html starbloom/index.html
      mini-world/index.html mini-world/js/ai-discussions.js mini-world/js/architect.js
      mini-world/js/conversation-list.js mini-world/js/ui.js mini-world/js/game.js
      mini-world/css/discussions.css mini-world/css/conversation-list.css
      insight-space/index.html insight-space/src/views/home.js
      insight-space/src/components/content-export.js insight-space/src/core/markdown-export.js
      tools/SHA256SUMS SuiteKit/icons.png PocketArcade/web/check-updates.js
      field-drift/flight/check-updates.js simquest/check-updates.js
      portal/assets/covers/field-drift-864.jpg simquest/assets/cover.jpg portal/assets/downloads/SHA256SUMS
      OrbitPix/app/check-updates.js OrbitPix/app/studio.js
      riftwing/index.html riftwing/src/check-updates.js
    '''.split())
    # The live Starbloom workspace can contain new modules before an offline release.
    # Check the published pages and the two bundled asset trees independently.
    for file in ('index.html','bloom.css','art/atlas.webp','art/icon.svg','vendor/three.min.js'):
        changed.update(('starbloom/'+file,'PocketArcade/web/extra/starbloom/'+file))
    changed.update('starbloom/'+p.name for p in local_path(routed('starbloom/index.html')).parent.glob('*.js'))
    for game in ('field-drift','simquest'):
        for leaf in ('index.html','lab.html','release.js','shared/space.js','shared/mesh.js','shared/cockpit.css',
                     'game.js','world.js','world.css','model.js','vendor/three.min.js'):
            changed.update((game+'/'+leaf,'PocketArcade/web/extra/'+game+'/'+leaf))
    for folder in ('inkrun-online','FolioNest/public','portal/updates'):
        changed.update(file.relative_to(ROOT).as_posix() for file in (ROOT/folder).rglob('*')
                       if file.is_file() and not any(p.startswith('.') for p in file.relative_to(ROOT).parts))
    changed = {routed(rel) for rel in changed}
    for client in clients:
        changed.update('web-projects/'+p.relative_to(ROOT).as_posix() for p in (ROOT/client).rglob('*')
                       if p.is_file() and p.suffix.lower() in {'.html','.css','.js','.svg','.json','.txt','.mp3','.webp','.png'})
    for game in ('mistport','frostblade','cloudbanner','frontiers'):
        directory = ROOT.parent/'web-games'/game
        changed.update(p.relative_to(ROOT.parent).as_posix() for p in directory.rglob('*')
                       if p.is_file() and p.suffix in {'.html','.js','.css','.json','.mp3','.webp'})
    return downloads.paths, landings, changed

def available(path, root=ROOT):
    local_path(path, root)
    site, rel = path.split('/', 1)
    cur = root = root if site=='web-projects' else root.parent/site
    for part in rel.split('/'):
        if not cur.is_dir() or part not in os.listdir(cur):
            return False
        cur = cur / part
    return cur.is_file() and cur.resolve().is_relative_to(root)

@contextlib.contextmanager
def server(published, allowed, folder):
    if published:
        yield ORIGIN
        return
    class Pages(http.server.SimpleHTTPRequestHandler):
        def log_message(self,*args): pass
        def send_head(self):
            url = urlsplit(self.path)
            rel = unquote(url.path[1:])
            if rel not in allowed or not available(rel,folder):
                return self.send_error(404)
            site, path = rel.split('/', 1)
            self.directory = str(folder if site=='web-projects' else folder.parent/site)
            self.path = '/' + quote(path)
            return super().send_head()
    from functools import partial
    with http.server.ThreadingHTTPServer(('127.0.0.1',0), partial(Pages,directory=str(folder))) as httpd:
        thread = threading.Thread(target=httpd.serve_forever,daemon=True)
        thread.start()
        try:
            yield 'http://127.0.0.1:%d/' % httpd.server_address[1]
        finally:
            httpd.shutdown()
            thread.join()

def digest(src):
    h = hashlib.sha256()
    for block in iter(lambda:src.read(1024*1024),b''):
        h.update(block)
    return h.digest()

def check(base, rel, mode, assets=None):
    if not available(rel):
        return 'missing locally or wrong case'
    path = local_path(rel)
    headers = {'User-Agent':'Etherealnymph-ReleaseCheck/1.0','Accept-Encoding':'identity','Cache-Control':'no-cache'}
    try:
        hosted = (assets or {}).get(rel)
        q = Request(hosted or base + quote(rel), headers=headers, method='HEAD' if mode in ('exists','size') else 'GET')
        with urlopen(q, timeout=30) as r:
            final = urlsplit(r.url)
            cdn = hosted and final.scheme=='https' and final.hostname in ASSET_HOSTS
            if r.status != 200 or (r.url != q.full_url and not cdn):
                return 'unexpected status or redirect (%d)' % r.status
            if mode == 'text':
                expected = published_page(rel, path.read_bytes(), assets).replace(b'\r\n',b'\n')
                if r.read(2 * len(expected) + 1024).replace(b'\r\n',b'\n') != expected:
                    return 'version differs'
            if mode == 'size':
                size = r.getheader('Content-Length')
                if size is None:
                    return 'unknown size (use --full)'
                if int(size) != path.stat().st_size:
                    return 'size differs'
            if mode == 'hash':
                with path.open('rb') as f:
                    if digest(f) != digest(r):return 'SHA-256 differs'
    except HTTPError as e:
        e.close()
        return 'HTTP %d' % e.code
    except Exception as e:
        return str(e)[:180]
    return None

def main():
    p = argparse.ArgumentParser(description=__doc__)
    source = p.add_mutually_exclusive_group()
    source.add_argument('--published',action='store_true',help='Check the actual public GitHub Pages site')
    source.add_argument('--local-dir',type=Path,default=ROOT,help='Serve this exported copy and compare with the source release')
    p.add_argument('--full',action='store_true',help='Read and hash each download instead of comparing its byte count')
    args = p.parse_args()
    assets = release_links() if args.published else {}
    downloads, pages, changed = targets()
    tasks = {page:'exists' for page in pages}
    tasks.update({page:'text' if Path(page).suffix in {'.js','.html','.txt','.svg','.css','.json','.mjs','.md'} else 'hash' for page in changed})
    tasks.update({item:'hash' if args.full else 'size' for item in downloads})
    print('GitHub Pages' if args.published else 'Local HTTP', len(pages),'landing URLs,',
          len(changed),'version comparisons,',len(downloads),'downloads')
    failures = 0
    with server(args.published, tasks, args.local_dir.resolve(strict=True)) as base, ThreadPoolExecutor(max_workers=4) as pool:
        def run(rel):return rel, check(base, rel, tasks[rel], assets)
        for rel, error in pool.map(run, sorted(tasks)):
            if error:
                print(error,'-',rel)
                failures += 1
    print(len(tasks)-failures,'passed,',failures,'need attention')
    return int(failures != 0)

if __name__ == '__main__':
    raise SystemExit(main())
