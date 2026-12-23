"""Check the chamber through its actual WebGL viewport during automatic observation."""
import json
import os
from pathlib import Path

from playwright.sync_api import sync_playwright
from observer_actions import CLOCK, ROOT, URL

OUT = Path(os.environ.get('WAFERLAB_OUTPUT',ROOT/'outputs'/'20261223-motion'))
# One example of each hardware type, including both probe sweeps and the Si/SiGe stack.
CASES = [('hemt',k,0) for k in 'stock growth wash expose develop etch deposit strip anneal probe'.split()] + [
    ('hemt','probe',1),('mos','well',0),('mos','oxide',0),('mos','poly',0),
    *[('gaa',k,0) for k in 'clean stack fine stiFill cmp sd release ald plug wireFilm'.split()]
]
HOOK = """()=>{
    if(lab.plan)throw Error('WebGL required by this suite')
    const build=buildMachine
    buildMachine=(cycle,tool,...args)=>{
        window.toolUnderTest=tool
        const rig=build(cycle,tool,...args)
        const root=tool.children.at(-1)
        const m=cycle.kind==='air'?root:root.getObjectByProperty('isMesh',true)
        const before=m.onBeforeRender
        m.onBeforeRender=function(renderer,scene,camera,...rest){
            window.chamberCamera=camera
            return before.call(this,renderer,scene,camera,...rest)
        }
        return rig
    }
}"""
ENTER = """async ([family,mode,tab])=>{
    if(activeRun)document.querySelector('#abort').click()
    if(modal.open)dismiss()
    document.querySelector('#toast').hidden=true
    if(family==='mos')await ensureRF()
    selectFamily(family)
    state.stage=journey.findIndex(n=>n.mode===mode)
    state.step=node().step
    state.pose=null;state.scans=tab?1:0
    lab.reset();hud();stepWatch(125)
    document.querySelector('#observe').click()
    for(let i=0;!activeRun&&i<160;i++)stepWatch(250)
    if(!watch.on||!activeRun||activeRun.cycle.tab!==tab)throw Error('not observing '+mode)
    document.querySelector('#pause').click()
    return activeRun.cycle.kind
}"""
SHOWER = """()=>{
    const rig=shower
    const {width,height,top}=activeRun.layout,view=document.querySelector('#view')
    const counts=[0,0]
    let gap=Infinity
    for(const side of [-1,1])for(const y of rig.rows){
        const xs=[]
        for(const z of rig.banks){
            const p=toolUnderTest.localToWorld(new THREE.Vector3(side*rig.outlet,y,z)).project(chamberCamera)
            const x=(1+p.x)*view.clientWidth*.5,b=(1-p.y)*view.clientHeight*.5
            if(Math.abs(p.z)<1&&x>=9&&x<=width-9&&b>top+6&&b<top+height-6)counts[(side+1)/2]++
            xs.push(x)
        }
        gap=Math.min(gap,Math.abs(xs[0]-xs[1]))
    }
    return {counts,gap,clearance:lab.walker.actor.z-doors[1].z,view:state.camera}
}"""
# Only read pixels from the hardware window. Changing text, progress and the separate
# microscope view must not make a motionless machine pass this check.
COMPARE = """(times)=>{
    const cv=document.querySelector('#view'),buf=document.createElement('canvas')
    const view=cv.getBoundingClientRect(),g=buf.getContext('2d',{willReadFrequently:true})
    const panel=document.querySelector('#microPanel').getBoundingClientRect()
    const controls=document.querySelector('.controls').getBoundingClientRect()
    const banner=document.querySelector('.run-name').getBoundingClientRect()
    const air=activeRun.cycle.kind==='air',stock=activeRun.cycle.kind==='stock'
    let prev,roi
    const changes=[]
    for(const u of times){
        const run=activeRun
        run.elapsed=run.cycle.guard+run.cycle.seconds*u
        run.render()
        const point=(x,y,z=1.287)=>{
            const p=stock?new THREE.Vector3(x,y+1.418,1.384):new THREE.Vector3(x-.34,y+1.76,z)
            const v=toolUnderTest.localToWorld(p).project(chamberCamera)
            return [(1+v.x)*view.width/2,(1-v.y)*view.height/2]
        }
        if(!roi){
            const area=run.layout
            const [x,y]=air?[area.width/2,area.top+area.height/2]:point(0,0)
            const w=air?area.width*.97:point(.63,0)[0]-point(-.63,0)[0]
            const h=air?area.height*.95:point(0,-.52)[1]-point(0,.52)[1]
            const left=x-w/2,top=y-h/2
            const right=left+w+view.x,bottom=top+h+view.y
            roi={left,top,w,h,clear:left>0&&top+view.y>=banner.bottom&&right<=view.right&&
                bottom<=controls.top&&(air||right<=panel.left||bottom<=panel.top)}
            buf.width=256;buf.height=212
        }
        const sx=cv.width/view.width,sy=cv.height/view.height
        g.drawImage(cv,roi.left*sx,roi.top*sy,roi.w*sx,roi.h*sy,0,0,buf.width,buf.height)
        const px=g.getImageData(0,0,buf.width,buf.height).data
        if(prev){
            let sum=0,changed=0
            for(let i=0;i<px.length;i+=4){
                const d=Math.abs(px[i]-prev[i])+Math.abs(px[i+1]-prev[i+1])+Math.abs(px[i+2]-prev[i+2])
                sum+=d
                if(d>=42)changed++
            }
            changes.push([+(sum/(px.length*.75)).toFixed(2),changed])
        }
        prev=px
    }
    return {changes,roi}
}"""


def main():
    issues=[];readings={}
    OUT.mkdir(exist_ok=True,parents=True)
    with sync_playwright() as pw:
        browser=pw.chromium.launch(channel='chrome',args=['--use-angle=swiftshader','--enable-unsafe-swiftshader'])
        p=browser.new_page(viewport=dict(width=1280,height=720))
        p.context.set_offline(True)
        p.add_init_script(CLOCK)
        p.on('pageerror',lambda e:issues.append(e.stack or str(e)))
        p.goto(URL)
        p.evaluate(HOOK)
        for item in CASES:
            kind=p.evaluate(ENTER,item)
            result=p.evaluate(COMPARE,[.54,.62,.706])
            roi=result['roi']
            name=item[1]+('-out' if item[2] else '')
            readings[name]=result
            print(name,kind,'area',round(roi['w']),round(roi['h']),'visible',roi['clear'],'motion',result['changes'],flush=True)
            if not roi['clear']:issues.append(name+' blocked')
            if min(c[1] for c in result['changes'])<80:issues.append(name+' has almost no visible chamber motion')
            if name in ('stock','wash','well','expose','ald','anneal','cmp','deposit','probe-out','stiFill','stack','release','strip'):
                p.screenshot(path=OUT/('watch-'+name+'.jpg'),quality=90)
        for w,h in [(390,844),(568,320),(768,1024),(320,568),(844,390),(1024,600),(750,1150)]:
            p.set_viewport_size(dict(width=w,height=h))
            p.evaluate(ENTER,['gaa','ald',0])
            p.wait_for_timeout(260)
            r=p.evaluate(COMPARE,[.54,.63])
            readings[f'ald-{w}x{h}']=r
            print(w,h,r,flush=True)
            if not r['roi']['clear'] or r['changes'][0][1]<80:issues.append(f'blocked at {w}x{h}')
            p.screenshot(path=OUT/(f'ald-{w}x{h}.jpg'),quality=89)
            if w in (390,844):
                p.evaluate(ENTER,['hemt','air',0])
                for part,times in [('jet',[.35,.39,.44]),('return',[.614,.637,.668])]:
                    data=p.evaluate(COMPARE,times)
                    label=f'air-{part}-{w}'
                    readings[label]=data
                    if not data['roi']['clear'] or min(x[1] for x in data['changes'])<35:issues.append(label)
                    data['banks']=p.evaluate(SHOWER)
                    if data['banks']['counts']!=[10,10] or data['banks']['gap']<9 or data['banks']['clearance']<2:
                        issues.append((label,data['banks']))
                    p.screenshot(path=OUT/(label+'.jpg'),quality=90)
        browser.close()
    (OUT/'visibility.json').write_text(json.dumps(readings,indent=2),encoding='utf-8')
    assert not issues,issues
    print('PASS',len(readings),'hardware motion checks independent of labels and progress')


if __name__=='__main__':main()
