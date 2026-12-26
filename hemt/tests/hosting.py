"""Serve the page on loopback, checking relative URLs, lazy loading and recovery."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from threading import Thread
from urllib.parse import urlsplit

from playwright.sync_api import sync_playwright
from check import ROOT, shot, energize


class LabRequest(SimpleHTTPRequestHandler):
    def log_message(self, fmt, *args):
        pass

    def send_head(self):
        path = urlsplit(self.path).path
        allow = {"/hemt/", "/hemt/data/rf018-dc.js", "/hemt/data/languages.js", "/hemt/three.lab.min.js"}
        allow.update('/hemt/' + f.name for f in ROOT.iterdir() if f.suffix in {'.js', '.css', '.html', '.ico', '.svg', '.jpg'})
        if path not in allow:
            self.send_error(404)
            return None
        return super().send_head()


def verify_host(url):
    with sync_playwright() as pw:
        b = pw.chromium.launch(channel='chrome', args=['--use-angle=swiftshader','--enable-unsafe-swiftshader'])
        page = b.new_page(viewport={'width':1366,'height':768})
        loads, external, errors = [], [], []

        def local_only(route):
            if route.request.url.startswith(url + '/'):
                loads.append(urlsplit(route.request.url).path)
                route.continue_()
            else:
                external.append(route.request.url)
                route.abort()

        page.route('**/*', local_only)
        page.on('pageerror', lambda err: errors.append(str(err)))
        page.on('response', lambda res: errors.append((res.url,res.status)) if res.status>=400 else None)
        page.goto(url + '/hemt/')
        page.wait_for_function("lab && near && !lab.plan")
        dataset = '/hemt/data/rf018-dc.js'
        assert dataset not in loads and '/hemt/three.lab.min.js' in loads
        page.click('#family')
        shot(page,'families')
        page.route('**/data/rf018-dc.js', lambda r:r.abort(), times=1)
        page.click('[data-family="mos"]')
        page.wait_for_function("document.querySelector('#loadNote').textContent.includes('rf018-dc.js')")
        assert page.evaluate("state.family==='hemt' && modal.open")
        page.click('[data-family="mos"]')
        page.wait_for_function("state.family==='mos' && near && !modal.open")
        assert loads.count(dataset)==1
        page.click('#price')
        assert page.locator('details').count()==41
        page.locator('details summary').nth(4).click()
        page.locator('details').nth(4).evaluate("d=>d.scrollIntoView({block:'center'})")
        assert 'albany.edu' in page.locator('details[open] a').get_attribute('href')
        shot(page,'prices')
        page.click('#close')
        page.reload()
        page.wait_for_function("lab && near && state.family==='mos' && RF018.traces.length===360")
        assert loads.count(dataset)==2
        assert abs(page.evaluate('model(state.p).on')-18.75353)<.0001
        phrases='/hemt/data/languages.js'
        assert phrases not in loads
        page.click('#settings')
        page.route('**/data/languages.js',lambda r:r.abort(),times=1)
        page.select_option('#language','en')
        page.wait_for_function("!document.querySelector('#language').disabled && document.querySelector('#language').value==='zh-CN'")
        assert page.evaluate("state.language==='zh-CN'&&state.family==='mos'&&modal.open")
        page.select_option('#language','ja')
        page.wait_for_function("ui.code==='ja'&&state.language==='ja'")
        assert loads.count(phrases)==1
        page.select_option('#language','zh-CN')
        page.select_option('#language','en')
        page.wait_for_function("ui.code==='en'")
        assert loads.count(phrases)==1
        print('PASS HTTP subdirectory, lazy RF data and language pack, retry, reload and price list')
        page.close()
        p=b.new_page(viewport={'width':1024,'height':768})
        p.route('**/*',local_only)
        p.on('pageerror', lambda err:errors.append(str(err)))
        p.add_init_script("""Object.defineProperty(window,'localStorage',{
              get(){throw new DOMException('Disabled by browser','SecurityError')}
            })""")
        p.goto(url+'/hemt/index.html')
        p.wait_for_function("lab && near && !storage")
        p.click('#settings')
        assert '进度仅在本次会话中有效' in p.text_content('#body')
        p.click('#close')
        energize(p)
        p.click('#action')
        p.click('#confirm')
        assert p.evaluate("state.kit===1")
        b.close()
        assert not errors, errors
        assert not external, external
        print('PASS blocked local storage and no automatic external requests')


if __name__=='__main__':
    handler=partial(LabRequest, directory=str(ROOT.parent))
    with ThreadingHTTPServer(('127.0.0.1',0),handler) as server:
        thread=Thread(target=server.serve_forever,daemon=True)
        thread.start()
        try:
            verify_host('http://127.0.0.1:%d' % server.server_port)
        finally:
            server.shutdown()
            thread.join()
