"""Keep the 3D bundle pending until a real action has happened in the early UI."""
from playwright.sync_api import sync_playwright
from base64 import b64decode
from check import URL,OUT

def shot(p,name):
    # document.fonts.ready waits for the deliberately stalled script.
    p.wait_for_timeout(240)
    cdp=p.context.new_cdp_session(p)
    data=cdp.send("Page.captureScreenshot",{"format":"jpeg","quality":90})
    (OUT/(name+'.jpg')).write_bytes(b64decode(data['data']))
    cdp.detach()

def delayed(browser,phone=False,saved=False):
    p=browser.new_page(viewport=dict(width=390,height=844) if phone else dict(width=1366,height=768),
                       is_mobile=phone,has_touch=phone)
    p.context.set_offline(True)
    p.set_default_timeout(12000)
    p.on('pageerror',lambda error:errors.append(error.stack or str(error)))
    pending=[]
    p.route('**/three.lab.min.js',lambda r:pending.append(r))
    if saved:
        p.add_init_script("localStorage.setItem('waferlab.v3',JSON.stringify({family:'gaa',stage:29,power:{main:true,lights:true}}))")
    p.goto(URL,wait_until='commit')
    p.wait_for_selector('#room.plan:not([inert]) #floorPlan')
    assert len(pending)==1 and p.evaluate("!window.THREE&&lab.plan&&near")
    if not saved:
        assert p.evaluate("document.querySelector('#action').textContent.includes('打开配电箱')")
    p.evaluate("window.initialWalker=lab.walker")
    return p,pending[0]

def ready(p,bundle):
    bundle.continue_()
    p.wait_for_function("!lab.plan&&lab.stats().frame>0")
    assert p.evaluate("lab.walker===initialWalker&&state.camera==='first'")
    assert p.locator('#floorPlan').count()==0 and not p.is_visible('#fallback')
    assert not p.evaluate("performance.getEntriesByType('resource').some(r=>r.name.endsWith('/room.jpg'))")

with sync_playwright() as pw:
    errors=[]
    b=pw.chromium.launch(channel='chrome')
    p,r=delayed(b,True)
    shot(p,'early-mobile')
    p.tap('#action')
    p.tap('#breaker')
    p.tap('#lightSwitch')
    ready(p,r)
    assert p.is_visible('#powerClose') and p.evaluate("state.power.main&&state.power.lights&&paid()===0")
    p.tap('#powerClose')
    shot(p,'ready-mobile')
    p.close()
    print('PASS touch power controls during download and 3D activation with panel open')

    p,r=delayed(b)
    shot(p,'early-desktop')
    p.click('#observe')
    p.wait_for_function('watch.startup&&lab.walker.moving&&lab.walker.distance>0')
    p.click('#watchPause')
    start=p.evaluate('[lab.walker.actor,watch.startup,lab.walker.path]')
    ready(p,r)
    assert p.evaluate('[lab.walker.actor,watch.startup,lab.walker.path]')==start
    p.click('#watchPause')
    p.wait_for_function('state.power.main&&state.power.lights')
    assert p.evaluate('watch.on&&dist(lab.walker.actor,panelStop)<.02')
    p.close()
    print('PASS paused observer keeps path and completes power-on')

    p,r=delayed(b)
    p.keyboard.down('s')
    p.wait_for_function('lab.walker.actor.z>12.1')
    r.continue_()
    p.wait_for_load_state('load')
    p.wait_for_timeout(120)
    assert p.evaluate('lab.plan')
    p.keyboard.up('s')
    p.wait_for_function('!lab.plan&&lab.stats().frame>0')
    assert p.evaluate('lab.walker===initialWalker&&lab.walker.actor.z>12.1')
    p.close()
    print('PASS active steering is not interrupted by 3D handoff')

    p,r=delayed(b)
    p.click('#action')
    p.click('#breaker')
    p.click('#powerClose')
    p.click('#action')
    p.click('#confirm')
    ready(p,r)
    assert p.evaluate('state.kit===1&&modal.open')
    p.click('#close')
    p.click('#action')
    assert p.evaluate('state.kit===1&&!scope().startedInPlan')
    p.close()
    print('PASS early fitting survives upgrade and subsequent previews use WebGL')

    p,r=delayed(b,saved=True)
    p.click('#observe')
    p.wait_for_function("activeRun?.cycle.n.mode==='ald'&&activeRun.elapsed>.2")
    p.click('#pause')
    p.click('#microTabs [data-angle="side"]')
    before=p.evaluate('[state.stage,paid(),activeRun.elapsed,scope().view.angle]')
    ready(p,r)
    assert p.evaluate('[state.stage,paid(),activeRun.elapsed,scope().view.angle]')==before
    assert p.evaluate('activeRun.paused&&watch.paused&&!scope().startedInPlan')
    assert p.is_visible('#microMount canvas') and not p.is_visible('#schematic')
    shot(p,'saved-ald')
    p.click('#pause')
    p.wait_for_function('v=>activeRun.elapsed>v',arg=before[2])
    p.close()
    print('PASS saved GAA run upgrades in place with paused time, section and bill intact')

    p,r=delayed(b)
    r.abort()
    p.wait_for_load_state('load')
    p.click('#action')
    p.click('#breaker')
    assert p.evaluate("state.power.main&&lab.plan&&document.querySelector('#fallback').textContent.includes('不可用')")
    p.close()
    b.close()
    assert not errors,errors
    print('PASS no 3D download, working floor plan and no page errors')
