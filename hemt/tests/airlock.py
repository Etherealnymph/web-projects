"""Exercise both shower views, the linked door sensors and walking back to the grate."""
import json
from playwright.sync_api import sync_playwright
from check import energize
from visibility import CLOCK, ENTER, HOOK, OUT, SHOWER, URL


DOORS = """()=>{
    // Count frames at body height inside each threshold, independent of path substeps.
    const crossings=doors.map(()=>({before:0,after:0,threshold:0,opening:0,offset:0}))
    let longest=0
    stepWatch(125)
    for(const entry of [true,false]){
        if(!entry){
            if(activeRun)document.getElementById('abort').click()
            if(watch.on)takeControl()
            dismiss()
            state.stage=journey.findIndex(n=>n.key==='exit')
            state.pose=null;lab.reset();hud();stepWatch(125)
        }
        document.getElementById('observe').click()
        if(watch.speed!==4)document.getElementById('watchSpeed').click()
        const w=lab.walker
        for(let i=0;i<480;i++){
            const prev={...w.actor},gated=w.mask||w.openness.some(Boolean)
            stepWatch(125)
            if(activeRun?.cycle.kind==='stock'||node().key==='pc')break
            if(activeRun){
                const {inner}=activeRun.cycle.frame(activeRun.elapsed)
                if(inner>0&&inner<1)crossings[1].opening++
                continue
            }
            if(gated)longest=Math.max(longest,dist(w.actor,prev))
            for(const [j,d] of doors.entries()){
                if(entry!==(j<2)||Math.abs(w.actor.x-d.x)>1.5)continue
                const travel=(w.actor.z-d.z)*(entry?-1:1),door=crossings[j]
                if(!door.after&&w.openness[j]>0&&w.openness[j]<1)door.opening++
                if(travel<-.34&&travel>=-1.3)door.before++
                if(travel>.34&&travel<=1.3)door.after++
                if(Math.abs(travel)<=.34){
                    if(w.openness[j]<.96)throw Error('entered a locked door')
                    door.offset=Math.max(door.offset,Math.abs(w.actor.x-d.x))
                    if(door.offset>.015)throw Error('did not cross the centre of the doorway')
                    door.threshold++
                }
            }
        }
    }
    return {crossings,longest}
}"""


MANUAL = """()=>{
    if(activeRun)document.querySelector('#abort').click()
    if(modal.open)dismiss()
    if(watch.on)takeControl()
    selectFamily('hemt')
    state.stage=1;state.step=node().step;state.camera='first'
    state.pose={x:3.99,z:doors[1].z+.38,yaw:0,pitch:0}
    lab.reset();hud();stepWatch(80)
    const a=lab.walker.actor,start=a.z
    if(!near||Math.abs(a.z-start)>.01||a.z-doors[1].z>.42)throw Error('fixture did not reach the locked door')
    document.getElementById('action').click()
    document.getElementById('confirm').click()
    let frames=0,longest=0
    while(!activeRun&&frames++<100){
        const previous={...a}
        stepWatch(80)
        longest=Math.max(longest,dist(previous,a))
        if(lab.walker.openness[1]>0)throw Error('inner door opened before cycle')
    }
    if(!activeRun||activeRun.cycle.kind!=='air'||longest>.273||dist(a,approach[9])>.012)
        throw Error('did not walk to the marked spot')
    document.getElementById('pause').click()
    return {start,standing:a.z,frames,longest}
}"""


def check_views(p):
    readings={}
    p.evaluate(HOOK)
    p.evaluate(ENTER,['hemt','air',0])
    for w,h in [(1280,720),(1024,600),(768,1024),(390,844),(320,568),(844,390),(568,320)]:
        p.set_viewport_size({'width':w,'height':h})
        p.wait_for_timeout(210)
        for camera in ['first','third']:
            for part,u in [('jets',.385),('filter',.625)]:
                p.evaluate("""([camera,u])=>{
                    state.camera=camera
                    activeRun.elapsed=activeRun.cycle.length*u
                    activeRun.render()
                }""",[camera,u])
                row=p.evaluate(SHOWER)
                key=f'{w}-{camera}-{part}'
                readings[key]=row
                assert row['view']==camera and row['counts']==[10,10] and row['gap']>=6 and row['clearance']>=2.5,(key,row)
                if w in (1280,390) and (part=='jets' or camera=='first'):
                    p.screenshot(path=OUT/f'shower-{key}.jpg',quality=93)
        print('PASS',w,h,'both views and both phases, 10 outlets each side')
    return readings


def main():
    OUT.mkdir(parents=True,exist_ok=True)
    errors=[]
    with sync_playwright() as pw:
        for plan in [False,True]:
            args=['--disable-webgl'] if plan else ['--use-angle=swiftshader','--enable-unsafe-swiftshader']
            b=pw.chromium.launch(channel='chrome',args=args)
            p=b.new_page(viewport={'width':1280,'height':720})
            p.context.set_offline(True)
            p.add_init_script(CLOCK)
            p.on('pageerror',lambda e:errors.append(e.stack or str(e)))
            p.goto(URL)
            if not plan:
                readings=check_views(p)
                p.set_viewport_size({'width':820,'height':560})
            if plan:energize(p)
            info=p.evaluate(MANUAL)
            print('PASS walking back to the grate',info)
            readings['manual-plan' if plan else 'manual-webgl']=info
            p.evaluate("""()=>{
                document.querySelector('#pause').click()
                for(let i=0;activeRun&&i<150;i++)stepWatch(100)
                if(state.stage!==2||lab.walker.openness[0]||lab.walker.openness[1]!==1)throw Error('interlock fault')
                document.querySelector('#confirm').click()
                for(let i=0;lab.walker.moving&&i<160;i++){
                    stepWatch(100)
                    if(lab.walker.openness[0]&&lab.walker.openness[1])throw Error('both doors open')
                }
                if(lab.walker.mask!==0||!lab.walker.nearby(10))throw Error('failed to reach wafer cabinet')
            }""")
            p.close()
            p=b.new_page(viewport={'width':390,'height':844})
            p.context.set_offline(True)
            p.add_init_script(CLOCK)
            p.on('pageerror',lambda e:errors.append(e.stack or str(e)))
            p.goto(URL)
            row=p.evaluate(DOORS)
            assert row['longest']<=.325,row
            for j,gate in enumerate(row['crossings']):
                assert min(gate['before'],gate['after'],gate['threshold'])>=2,(j,gate)
                assert gate['opening']>=4,(j,gate)
            readings['doors-plan' if plan else 'doors-webgl']=row
            print('PASS each door at 4x and 8 fps',row)
            b.close()
    assert not errors,errors
    (OUT/'shower-views.json').write_text(json.dumps(readings,indent=2),encoding='utf-8')
    print('PASS airlock and movement in both WebGL and 2D')


if __name__=='__main__':main()
