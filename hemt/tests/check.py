"""Real-time offline observation and controls in Chromium. Run without arguments to cover every course."""
import argparse
import json
import os
import time
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
OUT = Path(os.environ.get('WAFERLAB_OUTPUT',ROOT/'outputs'/'20261223-motion'))
OUT.mkdir(parents=True, exist_ok=True)
URL = (ROOT / 'index.html').as_uri()
AUTHOR = 'https://etherealnymph.github.io/web-projects/index.html'


def shot(page, name):
    page.wait_for_timeout(330)
    page.screenshot(path=OUT / (name+'.jpg'), quality=92)


def energize(p):
    """Enter the lab using the same controls as the player, without changing a saved recipe."""
    if p.evaluate("state.power.main&&state.power.lights"):return
    p.click('#power')
    if not p.evaluate("state.power.main"):p.click('#breaker')
    if not p.evaluate("state.power.lights"):p.click('#lightSwitch')
    p.click('#powerClose')
    assert p.evaluate("state.power.main&&state.power.lights")


def set_up(b, errors, cold=False, **kwargs):
    p=b.new_page(**kwargs)
    p.context.set_offline(True)
    p.set_default_timeout(30000)
    p.on('pageerror',lambda e:errors.append(e.stack or str(e)))
    p.on('console',lambda m:errors.append(m.text) if m.type=='error' else None)
    p.goto(URL)
    p.wait_for_function("lab && near")
    if not cold:energize(p)
    return p


def preferences(p):
    p.click('#settings')
    assert p.get_attribute('#body a','href') == AUTHOR
    p.select_option('#theme','light')
    p.emulate_media(color_scheme='dark')
    assert p.get_attribute('html','data-theme') == 'light'
    p.select_option('#theme','dark')
    p.emulate_media(color_scheme='light')
    assert p.get_attribute('html','data-theme') == 'dark'
    p.select_option('#theme','auto')
    p.wait_for_selector('html[data-theme=light]')
    p.emulate_media(color_scheme='dark')
    p.wait_for_selector('html[data-theme=dark]')
    p.select_option('#font','18')
    p.select_option('#size','compact')
    p.select_option('#cameraMode','first')
    p.select_option('#arrows','move')
    p.reload()
    assert p.evaluate("document.documentElement.style.fontSize==='18px' && room.offsetWidth===1120 && state.camera==='first'")
    p.click('#settings')
    p.select_option('#size','fit')
    p.select_option('#font','16')
    p.select_option('#arrows','look')
    p.keyboard.press('Escape')
    p.keyboard.press('v')
    p.wait_for_function("state.camera==='third'")
    p.click('#price')
    assert p.locator('details').count()==23
    p.keyboard.press('Escape')
    print('PASS settings persistence, author link and live system theme')


def interact(p):
    p.evaluate('document.activeElement.blur()')
    shot(p,'entry')
    p.keyboard.press('v')
    shot(p,'first-person')
    p.keyboard.press('v')
    p.keyboard.down('w')
    p.wait_for_function('lab.walker.actor.z<11.45')
    p.keyboard.up('w')
    p.mouse.move(747,453)
    p.mouse.down()
    p.mouse.move(789,446)
    p.mouse.up()
    p.wait_for_function('lab.walker.actor.yaw < .1')
    p.keyboard.press('m')
    assert p.locator('[data-step="2"]').is_disabled()
    p.click('[data-step="22"]')
    p.wait_for_function('lab.walker.moving')
    p.keyboard.down('s')
    p.wait_for_function('!lab.walker.moving')
    p.keyboard.up('s')
    p.keyboard.press('m')
    p.click('#return')
    p.wait_for_function('!lab.walker.moving && near')
    p.keyboard.press('e')
    for j in range(5):
        if j==4:shot(p,'dress')
        p.click('#confirm')
    p.click('#walk')
    p.click('#director')
    p.wait_for_function('!lab.walker.moving && near')
    assert p.evaluate('dist(lab.walker.actor,approach[9])<.012 && lab.walker.openness[0]>.96')
    shot(p,'airlock')
    p.keyboard.press('e')
    p.click('#confirm')
    p.wait_for_function('activeRun && activeRun.elapsed>.3')
    p.click('#runSettings')
    frozen=p.evaluate('activeRun.elapsed')
    p.wait_for_timeout(500)
    assert p.evaluate('modal.open && !activeRun.paused && activeRun.elapsed')==frozen
    p.select_option('#theme','light')
    p.keyboard.press('Escape')
    p.wait_for_function('v=>activeRun.elapsed>v',arg=frozen)
    p.click('#pause')
    p.click('#runSettings')
    p.select_option('#theme','dark')
    p.click('#close')
    assert p.evaluate('activeRun.paused')
    p.locator('#progress').fill('0.5')
    shot(p,'shower')
    third=p.evaluate('lab.stats().triangles')
    pose=p.evaluate('[lab.walker.actor.x, lab.walker.actor.z]')
    p.click('#runSettings')
    p.select_option('#cameraMode','first')
    p.click('#close')
    assert p.evaluate("activeRun.paused && state.camera==='first'")
    shot(p,'shower-first')
    assert p.evaluate('lab.stats().triangles')<third
    assert (OUT/'shower-first.jpg').read_bytes()!=(OUT/'shower.jpg').read_bytes()
    p.click('#runSettings')
    p.select_option('#cameraMode','third')
    p.click('#close')
    p.set_viewport_size({'width':390,'height':844})
    shot(p,'shower-phone')
    p.set_viewport_size({'width':1366,'height':768})
    p.locator('#progress').fill('0.9')
    assert p.evaluate('[lab.walker.actor.x, lab.walker.actor.z]')==pose
    assert p.evaluate('activeRun.cycle.frame(activeRun.elapsed).inner>0')
    shot(p,'shower-exit')
    p.click('#replay')
    assert p.evaluate('activeRun.elapsed===0')
    p.click('#speed')
    p.click('#speed')
    p.click('#pause')
    p.wait_for_selector('#walk')
    p.click('#walk')
    p.keyboard.down('w')
    p.wait_for_function('lab.walker.actor.z<doors[1].z-.70')
    p.keyboard.up('w')
    p.wait_for_function('lab.walker.openness[1]===0')
    assert p.evaluate('lab.walker.mask===0')
    p.click('#director')
    p.wait_for_function('!lab.walker.moving && near')
    p.click('#action')
    p.locator('#al').fill('26')
    shot(p,'sample')
    p.click('#confirm')
    p.wait_for_function("activeRun?.cycle.kind==='stock'")
    p.click('#pause')
    assert p.evaluate('state.stage===2 && !paid()')
    p.click('#abort')
    assert p.input_value('#al')=='26' and p.evaluate('!paid()')
    p.click('#confirm')
    p.wait_for_function("activeRun?.cycle.kind==='stock' && activeRun.elapsed>1.45")
    shot(p,'take-sample')
    p.wait_for_selector('#walk',timeout=30000)
    assert p.evaluate('state.stage===3 && paid()===quote(journey[2])')
    p.click('#walk')
    pose=p.evaluate('[lab.walker.actor.x,lab.walker.actor.z]')
    p.reload()
    p.wait_for_function('!!lab')
    assert p.evaluate('[lab.walker.actor.x,lab.walker.actor.z]')==pose
    assert p.evaluate("state.stage===3 && state.p.al===26")
    p.click('#observe')
    p.click('#watchPause')
    p.wait_for_timeout(300)
    assert p.evaluate('watch.paused')
    p.click('#takeover')
    assert p.evaluate('!watch.on && !lab.walker.moving')
    p.click('#family')
    p.click('[data-family=mos]')
    p.wait_for_function("state.family==='mos' && typeof RF018!=='undefined'")
    p.click('#family')
    p.click('[data-family=hemt]')
    assert p.evaluate("state.stage===3 && state.p.al===26")
    print('PASS movement, cancellation, locker, both door sensors, settings during run, scrub and reload, route switching')


def mobile(p):
    p.tap('#target')
    assert p.is_visible('#fitting canvas')
    p.tap('#close')
    r=p.locator('#stick').bounding_box()
    cdp=p.context.new_cdp_session(p)
    for event,dy in [('touchStart',0),('touchMove',-33)]:
        cdp.send('Input.dispatchTouchEvent',{'type':event,'touchPoints':[{'x':r['x']+r['width']/2,'y':r['y']+r['height']/2+dy}]})
    p.wait_for_function('lab.walker.actor.z<11.6')
    cdp.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]})
    p.tap('#settings')
    p.wait_for_timeout(500)
    assert p.evaluate('modal.open')
    p.select_option('#font','18')
    p.tap('#close')
    for w,h in [(320,568),(360,740),(390,844),(844,390),(768,1024),(1024,768)]:
        p.set_viewport_size({'width':w,'height':h})
        p.wait_for_timeout(240)
        assert p.evaluate("""()=>{
          const a=document.querySelector('.brand').getBoundingClientRect()
          const b=document.querySelector('nav').getBoundingClientRect()
          const s=document.querySelector('.mission')
          return a.right<=b.left && s.scrollWidth<=s.clientWidth+1 && s.getBoundingClientRect().right<=innerWidth
        }"""), (w,h)
        if w==390:shot(p,'mobile')
    print('PASS mobile tap, joystick -> settings, 6 viewport sizes and reduced motion')


def observer(b, family, errors, native=False):
    w,h={'hemt':(1280,720),'mos':(768,1024),'fin':(1000,665),'gaa':(390,844)}[family]
    p=set_up(b,errors,cold=True,viewport={'width':w,'height':h},reduced_motion='reduce' if family=='fin' else 'no-preference')
    assert p.evaluate("state.camera==='first' && !lab.plan")
    p.click('#settings')
    p.select_option('#quality','auto' if native else 'low')
    p.click('#close')
    if family!='hemt':
        p.click('#family')
        p.click('[data-family="'+family+'"]')
        p.wait_for_function('id=>state.family===id',arg=family)
    start=time.monotonic()
    total=p.evaluate('journey.length-1')
    p.evaluate("""()=>{
      window.events=[]
      window.supply=[]
      window.fittings=[]
      window.gates=doors.map(()=>({frames:0,maxOffset:0}))
      let circuit=''
      window.captures={}
      const inspect=lab.inspect
      lab.inspect=(cycle,f)=>{
        inspect(cycle,f)
        if(!f.processing)return
        const id=cycle.n.index+'/'+cycle.tab
        const row=captures[id]??={kind:cycle.kind,frames:{},expected:cycle.kind==='ald'?12:cycle.phases.length}
        const part=cycle.kind==='ald'?Math.min(11,Math.floor(f.u*12)):f.k
        row.frames[part]=(row.frames[part]||0)+1
        if(!watch.on||state.camera!=='first'||cycle.guard&&(f.door!==0||f.load!==1))throw Error('Bad interlock or camera')
      }
      let lastStage=-1,lastRun=null,previous=null
      const monitor=()=>{
        const a=lab.walker.actor
        const powered=Number(state.power.main)+Number(state.power.lights)
        if(circuit!==powered){
          if(state.stage!==0||paid()||powered!==supply.length)throw Error('Unexpected startup order')
          if(powered&&dist(a,panelStop)>.012)throw Error('Switched without reaching panel')
          supply.push({main:state.power.main,lights:state.power.lights,x:a.x,z:a.z})
          circuit=powered
        }
        if(watch.fitting){
          const k=kitLevel()
          if(fittings.at(-1)!==k)fittings.push(k)
          if(document.getElementById('watchFit').hidden||microscope.view.kit!==k)
            throw Error('Wrong outfit in mirror')
        }
        doors.forEach((d,i)=>{
          if(Math.abs(a.z-d.z)>.34||Math.abs(a.x-d.x)>1)return
          if(lab.walker.openness[i]<.96)throw Error('Crossed a closed door')
          gates[i].frames++
          gates[i].maxOffset=Math.max(gates[i].maxOffset,Math.abs(a.x-d.x))
        })
        if(previous && Math.hypot(previous.x-a.x,previous.z-a.z)>(previous.gated?.325:.901))throw Error('Position jumped')
        previous={x:a.x,z:a.z,gated:lab.walker.mask||lab.walker.openness.some(Boolean)}
        if(state.stage!==lastStage||activeRun!==lastRun){
          lastStage=state.stage;lastRun=activeRun
          events.push([lastStage,node().title,Number(a.x.toFixed(2)),Number(a.z.toFixed(2)),!!lastRun])
        }
        if(!document.querySelector('#csv'))requestAnimationFrame(monitor)
      }
      monitor()
    }""")
    p.click('#observe')
    p.click('#watchSpeed')
    for j in range(total):
        try:
            p.wait_for_function('index=>state.stage>index',arg=j,timeout=100000)
        except Exception:
            print(family,p.evaluate('({events,pose:lab.walker.actor,path:lab.walker.path,watch,stage:state.stage})'))
            shot(p,'interrupted-'+family)
            raise
        if j%5==4:print(family,j+1,'/',total)
    p.wait_for_selector('#csv')
    shot(p,'report-'+family)
    info=p.evaluate('({events,captures,supply,fittings,gates,viewport:[innerWidth,innerHeight],scans:state.scans,observed:state.history[0].observed,stage:state.stage,paid:paid(),on:state.history[0].on,score:state.history[0].score,watch:watch.on})')
    assert info['stage']==total and info['scans']==3 and info['observed'] and not info['watch']
    assert len(info['supply'])==3 and info['supply'][-1]['lights']
    assert info['fittings']==[1,2,3,4,5,4,3,2,1,0],info['fittings']
    assert all(g['frames']>=2 and g['maxOffset']<.015 for g in info['gates']),info['gates']
    assert len(set(e[0] for e in info['events']))==total+1
    assert info['events'][-1][2:4]==[-3.36,10.94]
    assert len(info['captures'])==p.evaluate("journey.filter(n=>processPhases(n).length>0).length+1")
    for stage,item in info['captures'].items():
        frames=item['frames'].values()
        assert len(frames)==item['expected'] and min(frames)>=3, (family,stage,item)
    (OUT/(family+'-walk.json')).write_text(json.dumps(info,ensure_ascii=False,indent=1),encoding='utf-8')
    print('PASS',family,total,'steps at 4x, no time jumps',round(time.monotonic()-start,1),'seconds')
    p.close()


if __name__=='__main__':
    parser=argparse.ArgumentParser()
    parser.add_argument('--native',action='store_true',help='Use Chrome default WebGL backend and automatic quality')
    parser.add_argument('tasks',nargs='*',default=['controls','mobile','hemt','mos','fin','gaa'])
    args=parser.parse_args()
    with sync_playwright() as pw:
        b=pw.chromium.launch(channel='chrome',args=[] if args.native else ['--use-angle=swiftshader','--enable-unsafe-swiftshader'])
        errors=[]
        print('Chrome',b.version)
        if 'controls' in args.tasks:
            p=set_up(b,errors,viewport={'width':1366,'height':768})
            preferences(p)
            interact(p)
            p.close()
        if 'mobile' in args.tasks:
            p=set_up(b,errors,viewport={'width':390,'height':844},has_touch=True,is_mobile=True,reduced_motion='reduce')
            mobile(p)
            p.close()
        for fam in args.tasks:
            if fam not in ('mobile','controls'):
                observer(b,fam,errors,args.native)
        b.close()
        assert not errors,errors
        print('PASS no browser errors')
