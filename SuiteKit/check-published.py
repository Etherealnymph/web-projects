"""Compare the local release with HTTP under /web-projects/. Does not publish."""
import argparse
import contextlib
import hashlib
import http.server
import os
from pathlib import Path
import threading
from concurrent.futures import ThreadPoolExecutor
from html.parser import HTMLParser
from urllib.parse import quote, unquote, urljoin, urlsplit
from urllib.request import Request, urlopen
from urllib.error import HTTPError

ROOT = Path(__file__).resolve().parents[1]
SITE = 'https://etherealnymph.github.io/web-projects/'
PREFIX = urlsplit(SITE).path

class Downloads(HTMLParser):
    def __init__(self):
        super().__init__()
        self.paths = set()

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if tag == 'a' and 'download' in attrs:
            path = urljoin(SITE + 'portal/downloads.html', attrs['href'])
            if not path.startswith(SITE):
                raise ValueError('Unexpected download origin')
            self.paths.add(unquote(urlsplit(path).path[len(PREFIX):]))

def targets():
    downloads = Downloads()
    downloads.feed((ROOT/'portal/downloads.html').read_text('utf-8-sig'))
    if not downloads.paths:
        raise ValueError('No download links found')
    links = (ROOT/'PocketArcade/web/links.txt').read_text('utf-8-sig').splitlines()
    landings = {unquote(urlsplit(href).path[len(PREFIX):]) for href in links if href.startswith(SITE)}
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
    for file in ('index.html','bloom.css','art/atlas.webp','art/icon.svg','vendor/three.min.js',
                 *(p.name for p in (ROOT/'starbloom').glob('*.js'))):
        changed.update(('starbloom/'+file,'PocketArcade/web/extra/starbloom/'+file))
    for game in ('field-drift','simquest'):
        for leaf in ('index.html','lab.html','release.js','shared/space.js','shared/mesh.js','shared/cockpit.css',
                     'game.js','world.js','world.css','model.js','vendor/three.min.js'):
            changed.update((game+'/'+leaf,'PocketArcade/web/extra/'+game+'/'+leaf))
    for folder in ('inkrun-online','FolioNest/public','portal/updates'):
        changed.update(file.relative_to(ROOT).as_posix() for file in (ROOT/folder).rglob('*')
                       if file.is_file() and not any(p.startswith('.') for p in file.relative_to(ROOT).parts))
    return downloads.paths, landings, changed

def available(path, root=ROOT):
    cur = root
    for part in path.split('/'):
        if not part or part.startswith('.') or part not in os.listdir(cur):
            return False
        cur = cur / part
    return cur.is_file() and cur.resolve().is_relative_to(root)

@contextlib.contextmanager
def server(published, allowed, folder):
    if published:
        yield SITE
        return
    class Pages(http.server.SimpleHTTPRequestHandler):
        def log_message(self,*args): pass
        def send_head(self):
            url = urlsplit(self.path)
            rel = unquote(url.path[len(PREFIX):])
            if not url.path.startswith(PREFIX) or rel not in allowed or not available(rel,folder):
                return self.send_error(404)
            self.path = '/' + quote(rel)
            return super().send_head()
    from functools import partial
    with http.server.ThreadingHTTPServer(('127.0.0.1',0), partial(Pages,directory=str(folder))) as httpd:
        thread = threading.Thread(target=httpd.serve_forever,daemon=True)
        thread.start()
        try:
            yield 'http://127.0.0.1:%d%s' % (httpd.server_address[1], PREFIX)
        finally:
            httpd.shutdown()
            thread.join()

def digest(src):
    h = hashlib.sha256()
    for block in iter(lambda:src.read(1024*1024),b''):
        h.update(block)
    return h.digest()

def check(base, rel, mode):
    if not available(rel):
        return 'missing locally or wrong case'
    path = ROOT/rel
    headers = {'User-Agent':'Etherealnymph-ReleaseCheck/1.0','Accept-Encoding':'identity','Cache-Control':'no-cache'}
    try:
        q = Request(base + quote(rel), headers=headers, method='HEAD' if mode in ('exists','size') else 'GET')
        with urlopen(q, timeout=30) as r:
            if r.status != 200 or r.url != q.full_url:
                return 'unexpected status or redirect (%d)' % r.status
            if mode == 'text':
                expected = path.read_bytes().replace(b'\r\n',b'\n')
                if r.read(2 * path.stat().st_size + 1024).replace(b'\r\n',b'\n') != expected:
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
    downloads, pages, changed = targets()
    tasks = {page:'exists' for page in pages}
    tasks.update({page:'text' if Path(page).suffix in {'.js','.html','.txt','.svg','.css','.json','.mjs','.md'} else 'hash' for page in changed})
    tasks.update({item:'hash' if args.full else 'size' for item in downloads})
    print('GitHub Pages' if args.published else 'Local HTTP', len(pages),'landing URLs,',
          len(changed),'version comparisons,',len(downloads),'downloads')
    failures = 0
    with server(args.published, tasks, args.local_dir.resolve(strict=True)) as base, ThreadPoolExecutor(max_workers=4) as pool:
        def run(rel):return rel, check(base, rel, tasks[rel])
        for rel, error in pool.map(run, sorted(tasks)):
            if error:
                print(error,'-',rel)
                failures += 1
    print(len(tasks)-failures,'passed,',failures,'need attention')
    return int(failures != 0)

if __name__ == '__main__':
    raise SystemExit(main())
