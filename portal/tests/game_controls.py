"""Mobile regression test for every playable local entry and portable edition."""
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from pathlib import Path
from threading import Thread
import runpy
from playwright.sync_api import sync_playwright

projects = Path(__file__).resolve().parents[2]
root = projects.parent
controls = runpy.run_path(str(projects / 'SuiteKit/game-controls.py'))
controls['sync'](False)


class LocalSite(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kw):
        super().__init__(*args, directory=root, **kw)

    def do_GET(self):
        path = Path(self.translate_path(self.path)).resolve()
        if (not path.is_relative_to(root) or not path.is_file()
                or any(x.startswith('.') for x in path.relative_to(root).parts)):
            return self.send_error(404)
        super().do_GET()

    def log_message(self, *_):
        pass

    def copyfile(self, source, out):
        try:
            super().copyfile(source, out)
        except (ConnectionAbortedError, BrokenPipeError, ConnectionResetError):
            pass


probe = r"""() => {
  const assert=(v,msg)=>{if(!v)throw Error(msg)};
  const event=(el,name)=>el.dispatchEvent(new Event(name,{cancelable:true,bubbles:true}));
  const actual=[...document.querySelectorAll('button,[role=button],canvas')];
  for(const b of actual)assert(getComputedStyle(b).userSelect==='none',b.outerHTML.slice(0,120));
  const test=document.createElement('div');
  test.innerHTML='<button type="button"><span>按住操作</span></button><label><input value="可复制"></label>'+
    '<div role="button"><b>连发</b><span contenteditable="true">编辑</span></div>'+
    '<textarea>输入</textarea><button draggable="true">拖动</button><p>说明文字</p>';
  document.body.append(test);
  const find=s=>test.querySelector(s);
  for(const sel of ['button','button span','[role=button] b']){
    const target=find(sel);
    assert(getComputedStyle(target).userSelect==='none','CSS selection: '+sel);
    for(const type of ['selectstart','contextmenu','dragstart'])
      assert(!event(target,type),'default still allowed: '+sel+' '+type);
  }
  for(const sel of ['input','textarea','[contenteditable]','p']){
    const target=find(sel);
    for(const type of ['selectstart','contextmenu'])
      assert(event(target,type),'unexpected prevention: '+sel+' '+type);
  }
  assert(event(find('[draggable]'),'dragstart'),'intentional dragging blocked');
  const input=find('input');
  input.select();
  assert(input.selectionEnd-input.selectionStart===3,'input selection lost');
  let clicked=0;
  const btn=find('button');
  btn.onclick=()=>clicked++;
  btn.click();
  assert(clicked===1,'click blocked');
  test.remove();
  return actual.length;
}"""

def hold(page, selector=None, continuous=False):
    # Chromium may suppress the menu entirely when user-select is none.
    # Exercise a real menu/theme button when possible. Also test controls
    # created after page load, just like a freshly opened game.
    if selector:
        page.locator(selector).first.wait_for(state='visible', timeout=5000)
        page.locator(selector).first.scroll_into_view_if_needed()
    pos = page.evaluate("""selector => {
      const button=selector ? document.querySelector(selector) : document.createElement('button');
      if(!selector){
        button.type='button';
        button.style.cssText='position:fixed;left:12px;top:64px;z-index:2147483647;width:130px;height:60px;display:block;pointer-events:auto';
        button.innerHTML='<span>长按操作</span>';
        document.body.append(button);
      }
      window.pressEvents=[]; window.held=0;
      for(const type of ['pointerdown','pointerup','pointercancel','contextmenu','click'])
        button.addEventListener(type,e=>{
          if(type==='pointerdown')window.downTime=performance.now();
          if(type==='pointerup')window.held=performance.now()-downTime;
          pressEvents.push([type,e.defaultPrevented]);
        });
      const rect=button.getBoundingClientRect();
      const x=rect.x+rect.width/2, y=rect.y+rect.height/2;
      if(!button.contains(document.elementFromPoint(x,y)))throw Error('control obscured: '+selector);
      return {x,y};
    }""",selector)
    cdp=page.context.new_cdp_session(page)
    cdp.send('Input.dispatchTouchEvent', {'type':'touchStart','touchPoints':[pos]})
    page.wait_for_timeout(820)
    if continuous:
        assert page.locator(selector).evaluate("el=>el.classList.contains('pressed')"), selector
    cdp.send('Input.dispatchTouchEvent', {'type':'touchEnd','touchPoints':[]})
    if continuous:
        page.locator(selector+'.pressed').wait_for(state='detached', timeout=3000)
    events=page.evaluate("pressEvents")
    assert sum(e[0]=='click' for e in events)==1, events
    assert ['contextmenu',False] not in events and not page.evaluate("String(getSelection())"), events
    assert page.evaluate('held')>=700, events
    assert events[0][0]=='pointerdown' and any(e[0]=='pointerup' for e in events), events
    print('PASS native long press',selector or 'dynamic',events,flush=True)
    cdp.detach()


with ThreadingHTTPServer(('127.0.0.1', 0), LocalSite) as server, sync_playwright() as pw:
    Thread(target=server.serve_forever, daemon=True).start()
    base = f'http://127.0.0.1:{server.server_port}/'
    browser = pw.chromium.launch(headless=True, args=['--enable-unsafe-swiftshader'])
    failures = []
    count = 0
    for path, src in controls['targets']():
        rel = path.relative_to(root).as_posix()
        page = browser.new_page(viewport={'width':390,'height':844}, has_touch=True, is_mobile=True)
        page.route('**/*', lambda r: r.continue_() if r.request.url.startswith(base) else r.abort())
        try:
            page.goto(base + rel, wait_until='domcontentloaded', timeout=30000)
            actual = page.evaluate(probe)
            if rel in ('web-games/war-simulator/index.html','web-projects/portal/games.html','web-projects/PocketArcade/web/index.html'):
                hold(page)
            if rel=='web-education/number-sense-trainer/index.html':
                before = page.locator('#themeBtn').get_attribute('aria-pressed')
                hold(page, '#themeBtn')
                assert page.locator('#themeBtn').get_attribute('aria-pressed') != before
            if rel=='web-games/skyarc/index.html':
                hold(page, '#manual')
            if rel=='web-games/tide-rush/index.html':
                page.locator('#free').tap(timeout=15000)
                hold(page, '#touch button[data-key="ArrowLeft"]', continuous=True)
            if rel=='web-projects/PocketArcade/tablet/web/index.html':
                hold(page, 'button[data-action="settings"]')
            count += actual
            print('PASS', rel, actual, flush=True)
        except Exception as exc:
            print('FAIL', rel, str(exc)[:300], flush=True)
            failures.append(rel)
        finally:
            page.close()
    browser.close()
    server.shutdown()
    assert not failures, failures
    print('PASS', count, 'game buttons and canvases, dynamic controls, nested text, input and drag exceptions')
