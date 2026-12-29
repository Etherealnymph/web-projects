import os,threading,contextlib,sys
from pathlib import Path
from urllib.parse import urlsplit,unquote
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from playwright.sync_api import sync_playwright
project=Path(__file__).resolve().parents[1]
root=project.parent
qa=project/'build/qa'
qa.mkdir(parents=True,exist_ok=True)

class Pages(SimpleHTTPRequestHandler):
    def copyfile(self,src,target):
        try:super().copyfile(src,target)
        except (BrokenPipeError,ConnectionAbortedError,ConnectionResetError):pass # Worker cancellation
    def log_message(self, *_):pass
    def do_HEAD(self):return self.send_error(405)
    def do_GET(self):
        path=unquote(urlsplit(self.path).path)
        if not path.startswith('/web-projects/'):return self.send_error(404)
        path=path[len('/web-projects/'):]
        if not (path.startswith('FolioNest/public/') or path.startswith('FolioNest/build/fixtures/') or path in ('FolioNest/','FolioNest/index.html','FolioNest/build/bench.html','FolioNest/build/bench.js')):return self.send_error(404)
        if '\\' in path or any(i in path.split('/') for i in ('.','..')):return self.send_error(404)
        rel=path[len('FolioNest/'):]
        cur=project
        for part in Path(rel).parts:
            if part.startswith('.') or part not in os.listdir(cur):return self.send_error(404)
            cur=cur/part
        self.path='/'+rel
        return super().do_GET()
@contextlib.contextmanager
def browser(extra=()):
    os.chdir(project)
    with ThreadingHTTPServer(('127.0.0.1',0),Pages) as server,sync_playwright() as pw:
        t=threading.Thread(target=server.serve_forever,daemon=True);t.start()
        try:
            executable=os.environ.get('FOLIO_TEST_CHROMIUM') or None
            channel=None if executable else os.environ.get('CHROME_CHANNEL','chrome') or None
            with pw.chromium.launch(executable_path=executable,channel=channel,headless=True,args=['--enable-unsafe-swiftshader','--disable-background-networking','--no-first-run','--disable-breakpad',*extra]) as b:
                yield b,'http://127.0.0.1:%d/web-projects/'%server.server_address[1]
        finally:server.shutdown()
def page(b,w=1230,h=780,theme='dark',touch=False):
    p=b.new_page(viewport=dict(width=w,height=h),color_scheme=theme,has_touch=touch)
    p.set_default_timeout(6000)
    p.errors=[]
    p.on('pageerror',lambda e:p.errors.append(str(e)))
    p.on('response',lambda r:p.errors.append(str(r.status)+' '+r.url) if r.status>=400 else None)
    p.on('console',lambda m:print(m.type,m.text[:180]) if m.type=='error' else None)
    return p
