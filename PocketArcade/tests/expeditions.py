"""Exercise packaged frontiers in Chromium. No request leaves the test browser."""
from pathlib import Path
from zipfile import ZipFile
from playwright.sync_api import sync_playwright,expect
import os, sys, time

ROOT=Path(__file__).resolve().parents[1]
HOST='https://etherealnymph.github.io/web-projects/'
LIVE='--assets' in sys.argv
SAVE='PocketArcade.resume.v1.'
SIZES=[('web',390,844),('tablet/web',1080,755),('web',1250,770),('tablet/web',320,622)]
if '--quick' in sys.argv:SIZES=SIZES[:1]

def center(p,sel,num=1):
    b=p.locator(sel).bounding_box()
    assert b,sel
    return dict(id=num,x=round(b['x']+b['width']/2),y=round(b['y']+b['height']/2))

def touch(c,what,*points):
    c.send('Input.dispatchTouchEvent',{'type':'touch'+what,'touchPoints':list(points)})

def location(p,expr,num=1):
    b=p.locator('.ft').bounding_box()
    x,y=p.evaluate(expr)
    return dict(id=num,x=round(b['x']+x),y=round(b['y']+y))

def stroke(page,cdp,a,b):
    touch(cdp,'Start',a)
    touch(cdp,'Move',b)
    page.wait_for_timeout(75)
    touch(cdp,'End')

def assert_in_bounds(p):
    assert p.evaluate("document.documentElement.scrollWidth<=innerWidth")
    assert not p.evaluate("""Array.from(document.querySelectorAll('.ft .ft-act, .ft .ft-stick, #room-head button')).filter(b=>{
      let r=b.getBoundingClientRect();return r.width&&(r.right>innerWidth+1||r.left<-1||r.bottom>innerHeight+1)
    }).map(i=>i.outerHTML.slice(0,64))"""), p.viewport_size

def suite(browser,client,w,h):
    app='PocketArcade' if client=='web' else 'PocketArcadeTablet'
    src=ROOT/client
    if not src.exists():return
    base=HOST+'PocketArcade/'+client+'/'
    errors=[]
    if LIVE:
        data={p.relative_to(src).as_posix():p.read_bytes() for p in src.rglob('*') if p.is_file()}
    else:
        with ZipFile(src.parent/'release/PocketArcade.apk') as apk:
            data={k[7:]:apk.read(k) for k in apk.namelist() if k.startswith('assets/')}
        assert all((src/k).read_bytes()==value for k,value in data.items())
    releases=['bad','3.0.0','3.2.1']
    def serve(route):
        path=route.request.url.split('?')[0]
        if path==HOST+'portal/updates/'+app+'.json':
            v=releases.pop(0)
            doc={'app':app,'schema':1,'android':{'versionName':v},'notes':'战斗更新','published':'2026-12-29'}
            if app=='PocketArcade':doc['web']={'version':v}
            return route.fulfill(json=doc)
        k=path[len(base):]
        if not path.startswith(base) or k not in data:
            errors.append(path)
            return route.fulfill(status=404)
        types={'js':'text/javascript','css':'text/css','webp':'image/webp','mp3':'audio/mpeg','svg':'image/svg+xml','html':'text/html','png':'image/png'}
        return route.fulfill(body=data[k],content_type=types.get(k.split('.')[-1],'text/plain'))
    touch_device=w<1200
    p=browser.new_page(viewport=dict(width=w,height=h),is_mobile=touch_device,has_touch=touch_device,
                       device_scale_factor=1.25 if touch_device else 1)
    p.on('pageerror', lambda e:errors.append(str(e)))
    p.on('console', lambda e:errors.append(e.text[:200]) if e.type=='error' else None)
    p.set_default_timeout(10000)
    p.route('**/*',serve)
    if w==320:
        p.add_init_script("""const get=HTMLCanvasElement.prototype.getContext;
          HTMLCanvasElement.prototype.getContext=function(t,...args){
            if(t.includes('webgl'))return null;return get.call(this,t,...args)
          }""")
    def wait(expr):
        until=time.monotonic()+9
        while not p.evaluate('!!('+expr+')'):
            if errors or time.monotonic()>until:
                raise AssertionError((expr,errors,p.evaluate('[run.id,run.s?.t,run.mix.level,run.mix.active,run.mix.ctx?.state,run.mix.element?.error?.message]')))
            p.wait_for_timeout(45)
    p.goto(base+'index.html')
    p.evaluate("""() => {
       const M=Frontiers.Match;
       Frontiers.Match=class extends M {constructor(...args){super(...args);window.run=this}};
    }""")
    p.click('[data-action=settings]')
    expect(p.locator('[data-eth-update]')).to_have_attribute('data-installed','3.0.0')
    p.locator('#tuneMusic').press('Home')
    p.locator('#tuneMusic').press('ArrowRight')
    p.locator('#tuneMusic').press('End')
    p.click('[data-eth-update]')
    dialog=p.locator('[data-release-check]')
    dialog.get_by_text('重试',exact=True).click()
    expect(dialog).to_contain_text('已是最新版本')
    dialog.get_by_text('关闭',exact=True).click()
    p.click('[data-eth-update]')
    expect(dialog).to_contain_text('发现新版本 3.2.1')
    expect(dialog).to_contain_text('战斗更新')
    dialog.get_by_text('关闭',exact=True).click()
    assert not releases
    p.locator('#modal [data-action=close]').last.click()
    c=p.context.new_cdp_session(p)
    p.click('[data-group="4"]')
    assert p.locator('#catalog .card').count()==3
    for idx,title in enumerate(['mistport','frostblade','cloudbanner']):
        card='[data-game="'+title+'"]'
        p.click(card)
        p.click('[data-hard="1"]')
        p.click('[data-kit="0"]')
        if title=='cloudbanner':
            p.click('[data-edit]')
            assert p.locator('[data-idcard]').count()==14
            p.click('[data-idcard="7"]')
            assert p.locator('[data-applydeck]').is_disabled()
            p.click('[data-idcard="11"]')
            p.click('[data-applydeck]')
        p.click('[data-play=new]')
        wait("run.s.t>.22&&run.mix.current?.source.loop")
        assert p.evaluate('run.mix.level===1&&run.mix.ctx.state==="running"&&run.mix.current.source.buffer.duration>40')
        assert_in_bounds(p)
        if title=='mistport':
            hit=location(p,"[run.w-32,34]")
            p.mouse.click(hit['x'],hit['y'])
            wait('run.map&&run.bounds.W>run.mapSize')
            hit=location(p,"[run.bounds.x+run.bounds.W*.51,run.bounds.y+run.bounds.H*.49]")
            p.mouse.click(hit['x'],hit['y'])
            wait('run.s.pin&&run.path.length>1')
            if w==320:assert p.evaluate("run.world.hidden")
            if touch_device:
                stick=center(p,'.ft-stick')
                shoot=center(p,'[data-press=fire]',2)
                touch(c,'Start',stick,shoot)
                touch(c,'Move',{**stick,'y':stick['y']-33},shoot)
                wait('run.s.p.y<56.8&&run.s.p.ammo<27')
                touch(c,'End')
                wait('!run.held.fire&&run.padY===0')
            else:
                p.keyboard.down('w');p.keyboard.down('j')
                wait('run.s.p.y<56.8&&run.s.p.ammo<27')
                p.keyboard.up('j');p.keyboard.up('w')
            p.click('[data-press=scan]')
            wait('run.s.radar>0')
        elif title=='frostblade':
            if touch_device:
                touch(c,'Start',center(p,'[data-press=jump]'),center(p,'[data-press=attack]',2))
                wait('run.s.p.slashed>0&&run.s.p.y>0')
                touch(c,'End')
            else:
                p.keyboard.press('Space');p.keyboard.press('j')
                wait('run.s.p.slashed>0&&run.s.p.y>0')
        else:
            assert p.evaluate('run.s.custom[7]')==11
            a=location(p,'[run.lay.ox+run.lay.cw*.5,run.lay.bar+29]')
            b=location(p,'[run.w/2,run.lay.mid]')
            if touch_device:stroke(p,c,a,b)
            else:
                p.keyboard.press('1');p.keyboard.press('Space')
            wait("run.s.used===1&&run.s.units.some(e=>!e.team&&e.lane===1)")
            pos="(() => {const o=run.s.units.find(e=>!e.team),pt=run.point(o.x,LANE);return [pt.x,pt.y]})()"
            if touch_device:stroke(p,c,location(p,pos.replace('LANE','1')),location(p,pos.replace('LANE','0')))
            else:p.keyboard.press('z')
            wait('run.s.shifts===1&&run.s.units.some(e=>!e.team&&e.lane===0)')
        p.click('#room-head [data-action=pause]')
        wait("run.mix.ctx.state==='suspended'")
        before=p.evaluate('run.s.t')
        saved=p.evaluate('k=>JSON.parse(localStorage.getItem(k)).state.s',SAVE+title)
        p.wait_for_timeout(130)
        assert saved['mode']==1 and before==saved['t']==p.evaluate('run.s.t')
        p.locator('#modal [data-action=close]').last.click()
        wait("run.s.t>"+str(before)+"&&run.mix.ctx.state==='running'")
        p.click('#room-head [data-action=back]');p.click('#modal [data-action=leave]')
        wait("run.mix.ctx.state==='closed'")
        p.click(card);p.click('[data-play=load]')
        wait('run.s&&run.s.t>0')
        assert p.evaluate('run.s.t')>=before
        if title=='cloudbanner':assert p.evaluate('run.s.shifts===1&&run.s.custom[7]===11')
        if title=='mistport':assert p.evaluate('run.s.pin!==null')
        p.click('#room-head [data-action=back]');p.click('#modal [data-action=leave]')
        if title=='mistport' and w in (390,1250):
            p.click(card);p.click('[data-book]')
            assert p.locator('[data-trial]').count()==3
            p.click('[data-trial="2"]')
            p.click('[data-abort]')
            p.click('[data-trial="2"]');p.click('[data-confirm]')
            wait("run.s.trial===2&&run.s.air.length===2")
            wait("run.s.air.length===0")
            p.click('#room-head [data-action=back]');p.click('#modal [data-action=leave]')
        print(app,w,title,'audio + input + restore',flush=True)
        assert not errors,errors
    p.click('[data-tab=online]');p.click('[data-net="6"]')
    assert p.locator('.net-tile').count()==12
    p.click('[data-extra=frostblade]')
    p.wait_for_selector('[data-play=load]')
    assert not errors,errors
    p.close()

if __name__=='__main__':
    with sync_playwright() as pw:
        browser=pw.chromium.launch(channel=os.getenv('CHROMIUM_CHANNEL','chrome'),headless=True,
                                    args=['--disable-background-networking','--enable-unsafe-swiftshader'])
        for case in SIZES:suite(browser,*case)
        browser.close()
