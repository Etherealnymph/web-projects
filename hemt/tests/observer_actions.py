"""Exercise real watch controls with a reproducible frame clock, including slow renderers."""
from collections import Counter
from pathlib import Path

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
URL = (ROOT/'index.html').as_uri()

CLOCK = """(()=>{
    let queue = new Map(), num=0, time=0
    window.requestAnimationFrame=cb=>{queue.set(++num,cb);return num}
    window.cancelAnimationFrame=id=>queue.delete(id)
    window.stepWatch=ms=>{
        if(!time)time=performance.now()
        time+=ms
        const now=Array.from(queue.values())
        queue.clear()
        for(const cb of now)cb(time)
    }
})()"""
SAMPLE = """([family,mode,ms,speed,tab=0])=>{
    if(activeRun)document.getElementById('abort').click()
    if(watch.on)takeControl()
    if(modal.open)dismiss()
    selectFamily(family)
    state.stage=journey.findIndex(s=>s.mode===mode)
    state.step=node().step
    state.pose=null;state.scans=tab?1:0
    if(mode==='stack')state.p.sheets=4
    lab.reset();hud();stepWatch(ms)
    document.querySelector('#observe').click()
    for(let i=0;watch.speed!==speed&&i<3;i++)document.querySelector('#watchSpeed').click()
    const seq=[],transfer=[]
    let total=0
    for(let i=0;i<1200;i++){
        stepWatch(ms)
        if(!activeRun){
            if(seq.length)break
            continue
        }
        const run=activeRun,f=run.cycle.frame(run.elapsed)
        if(run.cycle.n.mode!==mode||run.cycle.tab!==tab||run.speed!==speed)throw Error('unexpected station or speed')
        if(!watch.on)throw Error('observer stopped')
        const c=document.querySelector(lab.plan?'#schematic':'#view')
        const style=getComputedStyle(c)
        if(style.display==='none'||style.visibility==='hidden'||!c.clientWidth)throw Error('machine hidden')
        if(f.processing){
            if(mode!=='air'&&mode!=='stock'&&(f.door!==0||f.load!==1))throw Error('unsafe process')
            const part=mode==='ald'||mode==='stack'?f.status+' / '+f.phase:
                mode==='probe'&&f.k===2?'sweep'+f.sweep:
                mode==='growth'&&f.k===2&&f.local<.2?'spacer':
                mode==='strip'&&f.u>=.9?'dry':f.k
            seq.push(part)
        }else transfer.push(f.phase)
        total++
    }
    if(activeRun||!watch.on)throw Error('observer did not complete this cycle')
    return {seq,transfer,total}
}"""


def camera_defaults(p,issues):
    if p.evaluate('state.camera')!='first':issues.append('Fresh session does not start in first person')
    # The former default was saved even when the user never touched the view control.
    p.evaluate("""()=>{
        state.stage=4;state.camera='third';state.volume=52
        delete state.cameraChosen
        save()
    }""")
    p.reload()
    if p.evaluate('[state.camera,state.stage,state.volume]')!=['first',4,52]:
        issues.append('Existing session should switch the old default without losing progress')
    p.evaluate("document.querySelector('#camera').click()")
    p.reload()
    if p.evaluate("state.camera")!='third':issues.append('Chosen third person was lost')
    p.evaluate("""()=>{
        document.querySelector('#settings').click()
        const input=document.querySelector('#cameraMode')
        input.value='first';input.dispatchEvent(new Event('change'))
        dismiss()
    }""")
    p.reload()
    if p.evaluate('state.camera')!='first':issues.append('Settings did not restore the chosen view')


def fallback_route(browser,issues,family,steps,cycles,cost):
    p=browser.new_page(viewport={'width':390,'height':844})
    p.context.set_offline(True)
    p.on('pageerror',lambda e:issues.append(e.message))
    p.add_init_script(CLOCK)
    p.goto(URL)
    if family=='mos':p.evaluate('ensureRF()')
    data=p.evaluate("""family=>{
        selectFamily(family)
        if(!lab.plan||state.camera!=='first')throw Error('Unexpected render mode')
        stepWatch(50)
        document.getElementById('observe').click()
        document.getElementById('watchSpeed').click()
        if(watch.speed!==4)throw Error('4x expected')
        const visits=new Set(),cycles=new Set()
        for(let i=0;i<12000;++i){
            const {x,z}=lab.walker.actor
            stepWatch(125)
            const a=lab.walker.actor
            if(Math.hypot(x-a.x,z-a.z)>.901)throw Error('Unexpected jump')
            visits.add(state.stage)
            if(activeRun){
                const c=activeRun.cycle,f=c.frame(activeRun.elapsed)
                if(!document.querySelector('#schematic').clientWidth)throw Error('No diagram')
                if(c.kind==='air'&&dist(a,approach[9])>.012)throw Error('Outside the shower mark')
                if(f.processing){
                    if(c.guard&&(f.door>0||f.load!==1))throw Error('Chamber not locked')
                    cycles.add(c.n.index+'-'+c.tab)
                }
            }
            if(document.querySelector('#csv'))return [state.stage,visits.size,cycles.size,paid(),
                                                       state.scans,state.history[0].observed,watch.on]
        }
        throw Error('Stalled at stage '+state.stage)
    }""",family)
    assert data==[steps,steps+1,cycles,cost,3,True,False],(family,data)
    p.close()
    print('PASS offline 2D at 4x',family,steps,'steps',cycles,'cycles and USD',cost)


def main():
    issues=[]
    with sync_playwright() as pw:
        b=pw.chromium.launch(channel="chrome",args=["--disable-webgl"])
        p=b.new_page(viewport={'width':1280,'height':720})
        p.context.set_offline(True)
        p.add_init_script(CLOCK)
        p.on('pageerror',lambda e:issues.append(e.message))
        p.goto(URL)
        camera_defaults(p,issues)
        for ms,speed in [(125,4),(250,4),(180,2),(250,1)]:
            for family,mode,tab,count in [
                ('gaa','ald',0,12),('hemt','wash',0,8),('hemt','deposit',0,4),('gaa','stock',0,4),
                ('hemt','air',0,4),('hemt','growth',0,5),('gaa','stack',0,10),
                ('hemt','probe',1,7),('hemt','strip',0,5)
            ]:
                res=p.evaluate(SAMPLE,[family,mode,ms,speed,tab])
                phases=Counter(res['seq'])
                transfer=Counter(res['transfer'])
                if len(phases)!=count or min(phases.values())<3:issues.append((mode,ms,speed,phases))
                if mode not in ('air','stock') and (len(transfer)!=8 or min(transfer.values())<3):
                    issues.append((mode,ms,speed,transfer))
                if mode=='ald':
                    print(ms,'ms per frame at',speed,'x','ALD samples per action',list(phases.values()))
        p.close()
        for row in [('hemt',23,20,1608.43),('mos',41,38,2290.15),('fin',44,41,2683.68),('gaa',49,46,3184.01)]:
            fallback_route(b,issues,*row)
        b.close()
    assert not issues,issues
    print('PASS 36 accelerated and low-frame-rate cycles, first person, migration and saved view')


if __name__=='__main__':main()
