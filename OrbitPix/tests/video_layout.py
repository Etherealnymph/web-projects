"""Verify a Pages-style #video deep link, two themes, keyboard sizes and narrow panels."""
import os,json
from pathlib import Path
from playwright.sync_api import sync_playwright
os.chdir(Path(__file__).resolve().parents[1])
out=Path('build/video-test/layout')
out.mkdir(exist_ok=True,parents=True)
url='https://etherealnymph.github.io/web-projects/OrbitPix/app/index.html'
with sync_playwright() as w:
    browser=w.chromium.launch(channel='chrome',args=['--enable-unsafe-swiftshader'])
    page=browser.new_page(viewport={'width':1340,'height':830},color_scheme='dark')
    page.set_default_timeout(5000)
    errors=[];remote=[]
    page.on('pageerror',lambda e:errors.append(str(e)[:165]))
    def local(r):
        if r.request.url==url:return r.fulfill(path='app/index.html',content_type='text/html; charset=utf-8')
        remote.append(r.request.url[:120]);r.abort()
    page.route('https://**/*',local)
    page.goto(url+'#video',timeout=60000)
    app=page.locator('#videoRoot')
    print('ready',errors,page.url,flush=True)
    app.wait_for(state='visible',timeout=7500)
    app.locator('#demo').click()
    result=[]
    for width,height,font in [(1340,830,14),(1920,1080,16),(1024,680,18),(880,615,14),(825,385,14),(720,480,18),(460,820,16),(390,844,14),(360,735,18),(320,568,14),(375,420,14)]:
        page.set_viewport_size({'width':width,'height':height})
        page.emulate_media(color_scheme='light' if width%3==0 else 'dark')
        page.evaluate('(size)=>document.documentElement.style.fontSize=size+"px"',font)
        for name in ('edit','title','subs','voice','output'):
            app.locator('nav [data-tab='+name+']').click()
            page.wait_for_timeout(45)
            report=app.evaluate("""root=>{
            const el=id=>root.shadowRoot.getElementById(id);
            const over=['movie','inspector','monitor','timeline'].filter(k=>el(k).scrollWidth>el(k).clientWidth+2)
            const elems=root.shadowRoot.querySelectorAll('header button,nav button,.tools button,section button:not(.cue),section label,input,select');
            const cut=[];
            for(const e of elems){
              const r=e.getBoundingClientRect()
              if(!r.width || !r.height || e.closest('[hidden]'))continue;
              if(r.x<-1||r.right>innerWidth+2 || (e.tagName==='BUTTON'&&e.scrollWidth>e.clientWidth+3))
                cut.push([e.id||e.textContent.slice(0,10),Math.round(r.left),Math.round(r.right),e.scrollWidth-e.clientWidth])
            }
            return {over,cut,box:[el('inspector').clientWidth,el('inspector').scrollWidth]}
            }""")
            if report['cut'] or report['over']:result.append([width,height,font,name,report])
            if name in ('voice','edit','output') and width in (320,360,390,720,825,1024,1340):
                page.screenshot(path=out/f'{width}-{name}.png')
        app.locator('#filesMenu').click()
        d=app.locator('#projectDialog').bounding_box()
        assert d['width']<=width and d['height']<=height and d['x']>=0 and d['y']>=0
        page.keyboard.press('Escape')
        assert app.is_visible()
    (out/'overflow.json').write_text(json.dumps(result,ensure_ascii=False,indent=1),encoding='utf8')
    print(len(result),'overflow checks flagged',result[:3])
    assert not result,result[:3]
    assert not errors,errors
    assert not remote,remote
    browser.close()
