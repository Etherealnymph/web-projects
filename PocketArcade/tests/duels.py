"""Verify identical scenario starts, saved duels, invitation links and personal records.

The result-screen fixture calls finish directly. The separate frontier-runs test
plays normal campaigns and trials to completion via combat inputs.
"""
from pathlib import Path
import mimetypes, os
from playwright.sync_api import sync_playwright, expect

ROOT=Path(__file__).resolve().parents[1]
ORIGIN='https://etherealnymph.github.io/'
GAMES=('mistport','frostblade','cloudbanner')
CODE='008321'
FIXTURE="""() => {
 const M=Frontiers.Match;
 Frontiers.Match=class extends M {constructor(...args){super(...args);window.run=this}};
 Object.defineProperty(navigator,'clipboard',{value:{writeText:async value=>{window.copied=value}},configurable:true});
}"""

def check(browser,client,w,h,slug,expected):
    base=ORIGIN+'web-projects/PocketArcade/'+client+'/'
    src=ROOT/client
    errors=[]
    p=browser.new_page(viewport={'width':w,'height':h},has_touch=w<1060,is_mobile=w<1060)
    p.set_default_timeout(12000)
    def serve(route):
        url=route.request.url.split('?')[0]
        if url.startswith(base):
            target=(src/url[len(base):]).resolve()
            if target.is_file() and src in target.parents:
                mime={'.js':'text/javascript','.mp3':'audio/mpeg','.webp':'image/webp'}.get(target.suffix) or mimetypes.guess_type(str(target))[0]
                return route.fulfill(body=target.read_bytes(),content_type=mime)
        errors.append(url)
        route.fulfill(status=404)
    p.route("**/*",serve)
    p.on('pageerror',lambda e:errors.append(str(e)))
    p.goto(base+'index.html')
    p.evaluate(FIXTURE)
    key='frontiers.stats.'+slug
    # A custom deck and different difficulty must not affect a challenge.
    p.evaluate("""k=>localStorage.setItem(k,JSON.stringify({mode:2,pick:2,squads:
      [[1,2,3,4,5,6,7,8],[1,2,3,4,5,6,7,8],[1,2,3,4,5,6,7,8]]}))""",key)
    p.click('[data-group="4"]')
    card='[data-game="'+slug+'"]'
    p.click(card)
    p.click('[data-duel]')
    code=p.locator('[data-code]')
    today=code.input_value()
    assert len(today)==6 and today.isnumeric()
    code.fill('12x45')
    expect(p.locator('[data-join]')).to_be_disabled()
    p.click('[data-today]')
    assert code.input_value()==today
    code.fill(CODE)
    p.click('[data-invite]')
    url=ORIGIN+'web-games/'+slug+'/index.html?duel='+CODE
    p.wait_for_function('url=>window.copied===url',arg=url)
    def paste(value):
        p.evaluate("""value=>{
          const e=new DataTransfer();e.setData('text/plain',value);
          document.querySelector('[data-code]').dispatchEvent(new ClipboardEvent('paste',{clipboardData:e,cancelable:true}))
        }""",value)
    paste(url.replace(slug,'wrong'))
    expect(p.locator('[data-hint]')).to_contain_text("本游戏")
    paste(url+'&goal=411')
    expect(p.locator('.ft-scenario')).to_contain_text('411')
    p.click('[data-join]')
    state=p.evaluate("""()=>JSON.parse(localStorage.getItem('PocketArcade.resume.v1.'+run.id)).state.s""")
    assert state['duel']=={'code':CODE,'goal':411}
    assert state['mode']==1 and not state.get('custom')
    assert 1<=state['trial']<=3
    if expected is not None:
        assert state==expected,(slug,set(k for k in state if state[k]!=expected.get(k)))
    p.evaluate('run.save()')
    p.reload()
    p.evaluate(FIXTURE)
    p.click(card)
    p.click('[data-duel]')
    code.fill('200008')
    p.click('[data-join]')
    p.click('[data-abort]')
    assert code.input_value()=='200008'
    p.click('[data-rack]')
    p.click('[data-play=load]')
    assert p.evaluate('run.s.duel')=={'code':CODE,'goal':411}
    p.evaluate("run.s.score=431;run.finish(true,'测试结算')")
    expect(p.locator('#summary')).to_contain_text('超出目标 20 分')
    expect(p.locator('#modal [data-action=again]')).to_have_text('同局再战')
    p.click('#modal [data-action=again]')
    assert code.input_value()==CODE
    p.click('[data-today]')
    if today!=CODE:p.click('[data-recent]')
    assert code.input_value()==CODE
    expect(p.locator('.ft-scenario')).to_contain_text('最佳 431 分')
    assert not p.evaluate("""[...document.querySelectorAll('.ft-duel, .ft-duel button, .ft-code input')].some(e=>{
      const r=e.getBoundingClientRect();return r.right>innerWidth+1||r.left<0||e.scrollWidth>e.clientWidth+2
    })""")
    p.click('[data-invite]')
    p.wait_for_function('url=>window.copied===url',arg=url+'&goal=431')
    p.evaluate("""Object.defineProperty(navigator,'clipboard',{value:null,configurable:true});document.execCommand=()=>false""")
    p.click('[data-invite]')
    expect(p.locator('[data-url]')).to_be_visible()
    assert p.locator('[data-url]').input_value()==url+'&goal=431'
    meta=p.evaluate("k=>JSON.parse(localStorage.getItem(k))",key)
    assert meta['mode']==2 and meta['pick']==2 and meta['squads'][0]==list(range(1,9))
    assert not errors,errors[:4]
    print('PASS',client,slug,'challenge, link, restore, target, private deck',flush=True)
    p.close()
    return state

with sync_playwright() as pw:
    browser=pw.chromium.launch(channel=os.getenv('ARCADE_BROWSER','chrome'),headless=True,args=['--enable-unsafe-swiftshader'])
    for slug in GAMES:
        saved=check(browser,'web',320,630,slug,None)
        if (ROOT/'tablet/web').is_dir():check(browser,'tablet/web',1040,690,slug,saved)
    browser.close()
