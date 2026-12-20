"""Exercise both conversation UIs using simulated completions, including late replies.

Run with local Chrome and Python Playwright. Browser storage is isolated and
the mock never contacts an outside service.
"""
from contextlib import contextmanager
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread
from playwright.sync_api import sync_playwright, expect
import os

@contextmanager
def server():
    root = Path(__file__).resolve().parents[1]
    class Quiet(SimpleHTTPRequestHandler):
        def log_message(self, *args): pass
    with ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory=str(root))) as httpd:
        Thread(target=httpd.serve_forever,daemon=True).start()
        try: yield 'http://127.0.0.1:%d/' % httpd.server_address[1]
        finally: httpd.shutdown()

setup = r"""()=>{
  window.g=MW.game;
  document.querySelector('#start-screen')?.classList.add('hidden');
  window.disc=g.ui.discussions;
  Object.assign(g.settings,{apiBase:'https://example.invalid/v1',apiKey:'test-value',model:'test',webSearch:false});
  g.architect=new MW.Architect({ui:g.ui,settings:g.settings,player:{pos:{x:0,z:0},yaw:0},
    world:{surfaceAt:()=>2,meta:{},set:()=>{}},combat:{spark:()=>{}},saveLater(){}});
  window.requests=[];window.delayed=[];
  const actual=window.fetch;
  window.fetch=async(url,opts)=>{
    if (String(url).startsWith('data:image/'))return actual(url,opts);
    const wiki=String(url).includes('wikipedia.org');
    const item={messages:wiki?[]:JSON.parse(opts.body).messages,signal:opts.signal,cache:opts.cache};
    requests.push(item);
    const reply=()=>new Response(JSON.stringify(wiki?{query:{pages:{1:{title:'old',extract:'obsolete source'}}}}:{
      choices:[{message:{content:JSON.stringify({reply:'示例方案',ops:[{op:'fill',a:[0,0,0],b:[1,1,1]}],
      name:'装饰模型',parts:[{s:[.2,.2,.2],p:[0,0,0],c:'#415bee'}]})}}]}));
    if(wiki||item.messages.at(-1).content.includes('delay')){
      return new Promise(resolve=>delayed.push(()=>resolve(reply())));
    }
    return reply();
  };
  g.ui.openPanel('ai');
}"""

def run(p):
    p.evaluate(setup)
    a='#architectThreads '
    m='#modelWorkshopThreads '
    def shot(name):
        target=os.environ.get('TEST_SCREENSHOTS')
        if target:
            p.wait_for_timeout(350)
            p.screenshot(path=Path(target)/('world-'+name+'.png'))
    def send(prompt):
        p.fill('#ai-text',prompt);p.click('#ai-send')
        p.wait_for_function("!g.architect.busy")
    def generate(prompt):
        p.fill('#model-ai-input',prompt);p.click('#btn-ai-weapon')
        p.wait_for_function("!disc.model.current.pending")
    def erase(bar):
        p.click(bar+'.conversation-delete')
        expect(p.locator('.conversation-keep')).to_be_focused()
        p.click('.conversation-remove')
        expect(p.locator('.conversation-confirm')).to_have_count(0)
    def arrival():
        p.wait_for_function('delayed.length===1')
        assert p.evaluate('requests.at(-1).signal.aborted')
        p.evaluate('delayed.pop()()')
        p.wait_for_timeout(180)
    def messages():
        return p.evaluate('requests.at(-1).messages')
    send('图书馆甲')
    assert len(messages())==2 and p.evaluate('g.architect.queue.length')==8
    send('用蓝色窗框')
    assert len(messages())==4 and messages()[1]['content']=='图书馆甲'
    p.fill('#ai-text','未发送草稿')
    shot('build')
    p.click(a+'.conversation-new')
    assert p.evaluate('g.architect.queue.length===0 && !g.architect.lastOps')
    expect(p.locator('#ai-text')).to_have_value('')
    send('独立广场')
    assert len(messages())==2
    p.select_option(a+'select','1')
    expect(p.locator('#ai-text')).to_have_value('未发送草稿')
    p.click(a+'.conversation-delete')
    p.keyboard.press('Escape')
    assert p.locator(a+'option').count()==2
    expect(p.locator('#panel-ai')).to_be_visible()
    p.evaluate("window.victim=disc.build.current;g.ui.aiImage('data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///ywAAAAAAQABAAACAUwAOw==')")
    p.wait_for_function("g.ui.referenceURL?.startsWith('blob:')")
    p.fill('#ai-text','delay architect');p.click('#ai-send')
    p.wait_for_function('delayed.length===1')
    p.set_viewport_size({'width':360,'height':640})
    p.click(a+'.conversation-delete')
    shot('confirm')
    p.click('.conversation-remove')
    arrival()
    assert p.evaluate("Object.keys(victim).join(',')==='messages'&&!victim.messages.length")
    assert not p.locator('#ai-image').get_attribute('src')
    assert p.evaluate('!g.ui.referenceURL && !g.ui.imageLoad')
    assert not p.evaluate('g.architect.queue.length')
    assert '图书馆甲' not in p.locator('#panel-ai').text_content()
    send('加一棵树')
    assert len(messages())==4 and messages()[1]['content']=='独立广场'
    p.evaluate('g.settings.webSearch=true')
    p.fill('#ai-text','建一座图书馆');p.click('#ai-send')
    p.wait_for_function('delayed.length===1')
    erase(a)
    arrival()
    p.evaluate('g.settings.webSearch=false')
    assert not p.evaluate('g.architect.queue.length')
    assert p.locator(a+'option').count()==1
    assert p.locator('#ai-log .msg').count()==0
    send('长廊')
    assert len(messages())==2
    p.evaluate("g.ui.discussions.connectionChanged()")
    send('橙色屋顶')
    assert len(messages())==2
    p.evaluate("g.ui.openPanel('workshop')")
    p.click('#panel-workshop [data-tab=weapons]')
    generate('青蓝色图案')
    assert len(messages())==2
    generate('改成青色')
    assert len(messages())==4 and messages()[1]['content']=='青蓝色图案'
    p.fill('#model-ai-input','工坊新草稿')
    p.click(m+'.conversation-new')
    expect(p.locator('#model-ai-input')).to_have_value('')
    generate('紫色')
    assert len(messages())==2
    p.select_option(m+'select','1')
    expect(p.locator('#model-ai-input')).to_have_value('工坊新草稿')
    shot('models')
    before=p.evaluate('g.customWeapons.length')
    p.fill('#model-ai-input','delay model')
    p.click('#btn-ai-weapon')
    p.wait_for_function('delayed.length===1')
    erase(m)
    arrival()
    assert before==p.evaluate('g.customWeapons.length')
    assert '青蓝色图案' not in p.locator('#panel-workshop').text_content()
    assert p.locator('#btn-ai-weapon').is_enabled()
    assert '长廊' in p.locator('#ai-log').text_content()
    assert p.evaluate("requests.every(r=>r.cache==='no-store')")
    assert not p.evaluate("/图书馆甲|未发送草稿|青蓝色图案|delay model/.test(JSON.stringify(localStorage))")
    for w,h in [(320,490),(640,275),(940,660)]:
        p.set_viewport_size(dict(width=w,height=h))
        for name,bar in [('ai',a),('workshop',m)]:
            p.evaluate("panel=>g.ui.openPanel(panel)",name)
            p.locator(bar+'.conversation-delete').click()
            dialog=p.locator('.conversation-confirm')
            rect=dialog.bounding_box()
            assert 0<=rect['x'] and rect['x']+rect['width']<=w+1 and 0<=rect['y'] and rect['y']+rect['height']<=h+1,rect
            expect(p.locator('.conversation-remove')).to_be_in_viewport()
            p.click('.conversation-keep')
    p.evaluate("g.ui.openPanel('settings');MW.store.set('settings',g.settings)")
    p.click('#btn-erase-api');p.click('.conversation-remove')
    assert p.evaluate("!g.settings.apiKey&&!MW.store.get('settings').apiKey")
    assert p.evaluate('[disc.build,disc.model].every(c=>c.items.length===1&&!c.current.messages.length&&!c.current.draft)')
    assert before==p.evaluate('g.customWeapons.length')
    p.evaluate("g.ui.openPanel('ai')")
    send('一座木屋')
    assert p.evaluate('g.architect.queue.length>0')
    erase(a)
    assert p.evaluate('g.architect.queue.length===0')
    print('PASS two isolated channels, offline mode, context, drafts, cancellation, deletion, endpoint change, delayed generation/search, narrow and wide dialogs.')

if __name__=='__main__':
    with server() as base,sync_playwright() as pw:
        with pw.chromium.launch(channel='chrome',headless=True,args=['--enable-unsafe-swiftshader','--disable-background-networking']) as b:
            p=b.new_page(viewport={'width':1030,'height':740})
            p.set_default_timeout(7500)
            p.route('**/*',lambda r:r.continue_() if r.request.url.startswith(base) else r.abort())
            errors=[]
            p.on('pageerror',lambda e:errors.append(str(e)))
            p.goto(base+'index.html',wait_until='load')
            try:
                run(p)
                assert not errors,errors[:3]
            except:
                target=os.environ.get('TEST_SCREENSHOTS')
                if target:p.screenshot(path=Path(target)/'world-test-error.png')
                print('Page errors',errors[:4])
                raise
