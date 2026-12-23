"""Offline control, outage, fitting, and course regression tests. No user profile is used."""
import json
import os
from pathlib import Path
from playwright.sync_api import sync_playwright
from check import ROOT, URL, energize

OUT = Path(os.environ.get('WAFERLAB_OUTPUT',ROOT/'outputs'/'20261223-suite'))
OUT.mkdir(parents=True,exist_ok=True)
REPORT = {}


def photo(p,name,element='',delay=390):
    p.wait_for_timeout(delay)
    obj = p.locator(element) if element else p
    obj.screenshot(path=OUT/(name+'.jpg'),quality=95)


def open_lab(b,errors,plan=False,width=1366,height=768,reduce=False):
    p=b.new_page(viewport=dict(width=width,height=height),reduced_motion='reduce' if reduce else 'no-preference')
    p.context.set_offline(True)
    p.set_default_timeout(10000)
    p.on('pageerror',lambda e:errors.append(e.stack or str(e)))
    def console(m):
        if m.type=='error' and not(plan and 'WebGL' in m.text):
            errors.append(m.text[:1200])
    p.on('console',console)
    p.goto(URL)
    p.wait_for_function("lab&&near")
    assert p.evaluate('!!lab.plan')==plan
    assert p.evaluate("!state.power.main&&!state.power.lights&&state.camera==='first'&&!paid()")
    return p


def idle(p):
    p.wait_for_timeout(620)
    frame=p.evaluate("lab.stats().frame")
    p.wait_for_timeout(360)
    assert p.evaluate("lab.stats().frame")==frame,'unexpected redraws after lights settled'
    return p.evaluate("lab.stats()")


def panel(p):
    photo(p,'emergency')
    assert p.text_content('#phase').startswith('准备 00')
    p.keyboard.press('m')
    assert p.is_visible('#routePower.now') and p.text_content('#return')=='前往配电箱'
    assert '$0.00' in p.text_content('#routePower')
    p.keyboard.press('Escape')
    p.keyboard.press('l')
    assert p.is_disabled('#lightSwitch') and p.get_attribute('#breaker','aria-checked')=='false'
    p.keyboard.press('p')
    assert not p.evaluate('modal.open')
    p.mouse.click(932,365)
    p.wait_for_function("state.power.main&&!state.power.lights&&room.dataset.power==='dim'")
    photo(p,'equipment-only')
    p.mouse.click(1008,360)
    p.wait_for_function("state.power.lights&&room.dataset.power==='lit'")
    REPORT['firstPerson']=idle(p)
    p.keyboard.press('m')
    assert p.text_content('#return')=='前往更衣柜'
    p.click('#routePower')
    p.wait_for_selector('#breaker')
    assert p.get_attribute('#breaker','aria-checked')==p.get_attribute('#lightSwitch','aria-checked')=='true'
    photo(p,'supply')
    p.click('#breaker')
    assert p.is_disabled('#lightSwitch') and p.get_attribute('#lightSwitch','aria-checked')=='false'
    assert p.evaluate('!state.power.main&&state.power.lights')
    p.click('#powerClose')
    p.reload()
    p.wait_for_function("lab&&near")
    assert p.evaluate('!state.power.main&&state.power.lights&&state.stage===0&&!paid()')
    p.keyboard.press('e')
    p.locator('#breaker').press('Space')
    assert p.get_attribute('#lightSwitch','aria-checked')=='true'
    p.keyboard.press('l')
    assert p.evaluate("state.power.main&&!state.power.lights")
    p.keyboard.press('Escape')
    p.click('#quickLight')
    p.wait_for_function("state.power.lights&&room.dataset.power==='lit'")
    photo(p,'lit',delay=2750)
    p.add_init_script("""(()=>{const old=JSON.parse(localStorage.getItem('waferlab.v3'))
      delete old.power;old.kit=2;old.volume=42;old.camera='third';old.cameraChosen=false
      localStorage.setItem('waferlab.v3',JSON.stringify(old))})()""")
    p.reload()
    p.wait_for_function('lab&&near')
    assert p.evaluate("state.kit===2&&state.volume===42&&state.camera==='first'&&state.power.main&&state.power.lights")
    p.keyboard.press('p')
    p.click('#breaker')
    p.click('#powerClose')
    p.keyboard.down('s')
    p.wait_for_function('!near&&lab.walker.actor.z>13')
    p.keyboard.up('s')
    assert '配电箱' in p.text_content('#director')
    p.click('#director')
    p.wait_for_function('lab.walker.moving')
    p.wait_for_function('!lab.walker.moving&&near')
    assert p.evaluate("dist(lab.walker.actor,panelStop)<.01&&!state.power.main&&state.kit===2")
    p.keyboard.press('e')
    assert p.is_visible('#breaker')
    print('PASS physical breaker, lamp, no-power lockout, idle rendering, keyboard, reload, navigation and legacy saves')
    p.close()


def studio(p,plan=False):
    energize(p)
    p.keyboard.press('c')
    assert p.is_visible('#modelStage canvas')
    assert p.is_visible('#useCamera')!=plan
    if not plan:
        photo(p,'studio')
        photo(p,'dragon','#modelStage')
    hashes=[]
    for i,angle in enumerate(['0','.76','1.571','3.142']):
        p.click('[data-pose="'+angle+'"]')
        assert p.evaluate('v=>Math.abs(scope().view.yaw-Number(v))<.001',angle)
        if not plan and i in (1,2,3):photo(p,['','three-quarter','profile','back'][i],'#modelStage')
        hashes.append(p.locator('#modelStage').screenshot())
    assert len(set(hashes))==4
    p.keyboard.press('Escape')
    p.click('#action')
    p.click('#mirrorZoom')
    for k in (0,2,3,4,5):
        p.select_option('#lookKit',str(k))
        assert p.evaluate('x=>state.kit===0&&scope().view.kit===x&&state.stage===0',k)
    p.click('[data-pose=".76"]')
    p.click('#gait')
    p.wait_for_function("scope().view.walking&&scope().view.time>.2")
    if plan:
        photo(p,'fallback-mirror')
    else:
        photo(p,'suited','#modelStage')
    p.click('#turntable')
    p.wait_for_function("scope().view.yaw>1.03")
    r=p.locator('#modelStage').bounding_box()
    p.mouse.move(r['x']+r['width']/2,r['y']+r['height']/2)
    p.mouse.down()
    p.mouse.move(r['x']+r['width']/2-79,r['y']+r['height']/2,steps=6)
    p.mouse.up()
    assert p.get_attribute('#turntable','aria-pressed')=='false'
    p.click('#mirrorBack')
    assert p.is_visible('#fitting canvas') and p.evaluate('scope().view.kit===state.kit&&!scope().view.walking')
    p.click('#close')
    p.click('#settings')
    p.click('#viewDragon')
    p.click('#mirrorBack')
    assert p.is_visible('#cameraMode')
    p.click('#close')
    assert p.evaluate("state.stage===0&&state.kit===0&&state.camera==='first'&&!paid()")
    if not plan:
        p.keyboard.press('c')
        p.click('#useCamera')
        p.wait_for_function("state.camera==='third'&&!modal.open")
        REPORT['thirdPerson']=idle(p)
        photo(p,'third-person')
        p.reload()
        p.wait_for_function("lab&&near&&state.camera==='third'")
        p.keyboard.press('v')
    print('PASS', 'Canvas 2D' if plan else '3D', 'orbit, drag, gait, 5 outfits, settings and mirror return, no progress writes')
    p.close()


def outage(p,plan=False):
    energize(p)
    p.evaluate("""()=>{selectFamily('gaa');state.stage=journey.findIndex(n=>n.mode==='ald')
      state.step=node().step;state.pose=null;lab.reset();hud()}""")
    p.click('#observe')
    p.wait_for_function("activeRun?.cycle.n.mode==='ald'&&activeRun.elapsed>3.54",timeout=22000)
    def now():
        return p.evaluate('[activeRun.elapsed,state.stage,paid(),state.history.length,state.scans,state.p,lab.walker.actor]')
    p.keyboard.press('l')
    low=now()
    p.wait_for_function("t=>activeRun.elapsed>t+.3&&!state.power.lights",arg=low[0])
    p.keyboard.press('l')
    p.click('#runPower')
    frozen=now()
    assert p.evaluate("activeRun.cycle.frame(activeRun.elapsed).processing&&watch.on&&!watch.paused")
    p.click('#breaker')
    p.click('#powerClose')
    p.wait_for_timeout(580)
    assert now()==frozen
    assert p.text_content('#left')=='断电暂停'
    assert all(p.is_disabled('#'+x) for x in ['speed','progress','replay'])
    assert not p.is_visible('#toast')
    if not plan:photo(p,'outage')
    p.click('#runSettings')
    p.select_option('#theme','light')
    p.select_option('#font','18')
    p.select_option('#quality','low')
    p.select_option('#size','compact')
    p.click('#close')
    assert now()==frozen
    p.click('#pause')
    p.click('#breaker')
    p.wait_for_timeout(340)
    assert now()==frozen
    p.click('#powerClose')
    p.wait_for_function("t=>activeRun.elapsed>t+.25",arg=frozen[0])
    p.click('#pause')
    assert p.evaluate('activeRun.paused&&watch.paused')
    again=now()
    assert again[1:]==frozen[1:]
    p.keyboard.press('p')
    p.click('#breaker')
    p.click('#powerClose')
    p.wait_for_timeout(440)
    assert now()==again
    p.keyboard.press('p')
    p.click('#breaker')
    p.keyboard.press('p')
    p.wait_for_timeout(540)
    assert p.evaluate("state.power.main&&state.power.lights&&watch.paused&&activeRun.paused")
    assert now()==again
    assert p.evaluate("""()=>{const a=document.querySelector('.controls').getBoundingClientRect()
      const b=document.querySelector('#microPanel').getBoundingClientRect()
      return a.right<=b.left||a.top>=b.bottom}""")
    if not plan:photo(p,'resumed')
    p.click('#pause')
    p.wait_for_function("n=>state.stage>n",arg=again[1],timeout=15000)
    p.click('#takeover')
    assert p.evaluate('k=>state.stage===k+1&&Math.abs(paid()-paid(k)-quote(journey[k]))<.001',again[1])
    REPORT['outage2D' if plan else 'outage3D']=dict(frozenSeconds=round(frozen[0],4),before=again[2],after=p.evaluate("paid()"))
    print('PASS', '2D' if plan else '3D', 'ALD loss, settings, pause state, exact position and single billing on resume')
    p.close()


def startup(p):
    p.click('#observe')
    p.wait_for_function("watch.startup&&lab.walker.moving&&!state.power.main")
    p.wait_for_function("watch.startup?.part===1&&state.power.main&&!state.power.lights")
    assert p.evaluate("dist(lab.walker.actor,panelStop)<.01&&state.stage===0&&state.kit===0&&!paid()")
    p.wait_for_function("state.power.lights&&state.kit===2&&watch.fitting")
    p.click('#watchPause')
    assert p.is_visible('#liveKit canvas')
    p.click('#settings')
    p.select_option('#theme','light')
    p.click('#close')
    p.wait_for_selector('#liveKit canvas')
    p.keyboard.press('v')
    p.wait_for_function('watch.fitting&&document.querySelector("#watchFit").hidden')
    p.keyboard.press('v')
    p.wait_for_selector('#liveKit canvas')
    photo(p,'live-fitting')
    p.click('#watchPause')
    p.wait_for_function("state.stage===1&&lab.walker.moving")
    p.keyboard.press('p')
    frozen=p.evaluate('[watch.delay,lab.walker.actor,state.stage,paid()]')
    p.click('#breaker')
    p.click('#powerClose')
    p.wait_for_timeout(530)
    assert p.evaluate('[watch.delay,lab.walker.actor,state.stage,paid()]')==frozen
    assert p.text_content('#watchLabel')=='断电暂停'
    p.click('#watchPause')
    p.click('#breaker')
    p.click('#powerClose')
    p.wait_for_function("activeRun?.cycle.kind==='air'&&activeRun.elapsed>1")
    p.click('#pause')
    p.locator('#progress').fill('0.47')
    assert p.evaluate("!watch.fitting&&dist(lab.walker.actor,approach[9])<.012")
    photo(p,'air-first')
    p.click('#runSettings')
    p.select_option('#cameraMode','third')
    p.click('#close')
    p.locator('#progress').fill('0.5')
    photo(p,'air-third')
    print('PASS cold start walks to cabinet, fitting survives settings, power during walk, centred shower')
    p.close()


def compact(p):
    for w,h in [(390,844),(320,568),(568,320),(844,390)]:
        p.set_viewport_size(dict(width=w,height=h))
        p.keyboard.press('p')
        assert p.evaluate("""()=>{const m=modal.getBoundingClientRect()
          return m.left>=0&&m.right<=innerWidth&&m.top>=0&&m.bottom<=innerHeight&&modal.scrollWidth<=modal.clientWidth+1}"""), (w,h)
        if w==390:photo(p,'mobile-power')
        p.click('#powerClose')
        p.keyboard.press('c')
        p.click('[data-pose=".76"]')
        p.select_option('#lookKit','5')
        assert p.evaluate("modal.scrollWidth<=modal.clientWidth+1&&document.querySelector('#modelStage canvas').clientHeight>=160"),(w,h)
        if w==390:photo(p,'mobile-model')
        if w==568:photo(p,'landscape-model')
        p.keyboard.press('Escape')
    print('PASS 320 and 390 px portrait, 568 and 844 px landscape controls without horizontal overflow')
    p.close()


def history(p):
    energize(p)
    p.evaluate("""()=>{state.stage=8;state.step=node().step;state.pose=null
        Object.assign(state.p,{al:27,depth:65,length:1});lab.reset();hud()}""")
    p.click('#preset')
    assert not p.locator('#al').count() and not p.locator('#depth').count()
    p.click('#coursePreset')
    assert p.input_value('#temp')=='775' and p.input_value('#length')=='2'
    p.click('#savePreset')
    assert p.evaluate('state.p.al===27&&state.p.depth===65&&state.p.temp===775&&state.p.length===2&&state.p.gateWidth===100')
    p.click('#sample')
    assert '6 / 50' in p.text_content('#course>summary')
    p.click('#course>summary')
    p.click('#course li:nth-child(3) summary')
    assert '65 nm' in p.text_content('#course li:nth-child(3)') and '¥10,000' in p.text_content('#course li:nth-child(3)')
    photo(p,'course')
    p.click('#close')
    def complete(family):
        p.evaluate("""async family=>{
          if(family==='mos')await ensureRF()
          selectFamily(family)
          state.stage=journey.length-2;state.step=node().step;state.scans=3
          state.pose=null;lab.reset();hud()
          finishAnalysis(diagnosis(model(state.p)).correct)
        }""",family)
        p.wait_for_selector('#csv')
    complete('hemt')
    p.click('#stepsLog')
    assert p.locator('#course li').count()==10 and '0 / 50' in p.text_content('#course>summary')
    p.click('#archive>details>summary')
    p.click('#archive .course>summary')
    assert p.locator('#archive .course li').count()==10
    assert '775 °C' in p.text_content('#archive .course')
    p.click('#archive button')
    p.click('#backArchive')
    assert p.evaluate('state.stage===23&&state.sampleId===1&&state.history.length===1')
    p.click('#archive>details>summary')
    p.click('#archive button')
    p.click('#confirm')
    assert p.evaluate('state.stage===0&&state.previous.depth===65&&state.p.al===27&&state.history.length===1')
    complete('mos')
    p.click('#close')
    p.evaluate("""()=>{selectFamily('hemt');state.stage=3;state.step=node().step;state.pose=null;lab.reset();hud();save()}""")
    p.reload()
    p.wait_for_function("!!lab")
    p.click('#sample')
    assert p.evaluate("typeof RF018==='undefined'&&state.history.length===2")
    assert p.evaluate("""()=>{const h=state.history[0]
      return document.querySelector('#archive summary').textContent.includes((h.on/32).toFixed(3)+' A/mm')}""")
    p.click('#archive>details:first-child>summary')
    p.click('#archive button')
    p.click('#confirm')
    p.wait_for_function("state.family==='mos'&&typeof RF018!=='undefined'&&state.stage===0")
    assert p.evaluate("state.previous.fingers===1&&state.history.length===2&&state.runs.hemt.stage===3")
    p.click('#sample')
    p.click('#archive>details:last-child>summary')
    p.click('#archive button')
    assert '替换' in p.text_content('#confirm')
    p.click('#backArchive')
    assert p.evaluate("state.runs.hemt.stage===3&&state.history.length===2")
    p.click('#archive>details:last-child>summary')
    p.click('#archive button')
    p.click('#confirm')
    assert p.evaluate("state.family==='hemt'&&state.p.depth===65&&state.stage===0&&state.runs.mos.previous.fingers===1&&state.history.length===2")
    print('PASS course preset preserves committed steps, ten-part cost journal, cancellation, cross-family reuse and lazy RF load')
    p.close()


if __name__=='__main__':
    import sys
    selected=sys.argv[1:]
    errors=[]
    with sync_playwright() as pw:
        b=pw.chromium.launch(channel='chrome')
        REPORT['browser']=b.version
        for fn in [panel,studio,startup,compact,history,outage]:
            if selected and fn.__name__ not in selected:continue
            p=open_lab(b,errors,reduce=fn==compact)
            try:fn(p)
            except Exception:
                print('FAIL',fn.__name__,errors,p.evaluate('({stage:state.stage,power:state.power,watch,kit:state.kit,modal:modal.className})'))
                raise
        b.close()
        if not selected or 'fallback' in selected:
            b=pw.chromium.launch(channel='chrome',args=['--disable-webgl'])
            for fn in [studio,outage]:fn(open_lab(b,errors,True),True)
            b.close()
    assert not errors,errors
    if not selected:(OUT/'controls.json').write_text(json.dumps(REPORT,indent=2),encoding='utf8')
    print('PASS no unexpected browser errors')
