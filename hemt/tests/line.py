"""Station identity, consistent appearance and inspection in offline Chrome."""
from playwright.sync_api import sync_playwright
from check import set_up,shot

def pose(p,id,index,aisle=False):
    p.evaluate("""async ([id,i,walk])=>{
        if(id==='mos')await ensureRF()
        if(activeRun)document.querySelector('#abort').click()
        if(modal.open)dismiss()
        selectFamily(id)
        state.stage=i
        state.step=node().step
        state.pose=null
        lab.reset()
        if(walk)Object.assign(lab.walker.actor,{x:3.4,yaw:0})
        hud()
    }""",[id,index,aisle])
    p.wait_for_function("lab.chamber?.root.parent.position.z===stations[locationId()][1] && lab.chamber.root.parent.position.x===stations[locationId()][0]")
    p.wait_for_timeout(150)

def pair(p,id,index,photo=True):
    pose(p,id,index)
    if photo:shot(p,id+str(index+1)+'-idle')
    before=p.evaluate("""()=>{
        const rig=lab.chamber
        window.prior=rig
        const objects=[rig.root,rig.root.parent,rig.carrier,...rig.gates.map(g=>g.gate)]
        window.signature=()=>objects.map(o=>[o.uuid,...o.position.toArray(),o.visible])
        const before=signature()
        operate(node(),state.p,0,()=>{},()=>{})
        activeRun.paused=true;activeRun.render()
        return before
    }""")
    assert p.evaluate('prior===lab.chamber&&prior.root.visible&&!!prior.root.parent')
    assert p.evaluate('signature()')==before
    if photo:shot(p,id+str(index+1)+'-load')
    p.evaluate("activeRun.elapsed=activeRun.cycle.guard+activeRun.cycle.seconds*.59;activeRun.render()")
    assert p.evaluate('lab.chamber===prior&&prior.root.visible&&prior.carrier.position.z<.55')
    if photo:shot(p,id+str(index+1)+'-run')
    p.click('#abort')
    assert p.evaluate('prior===lab.chamber&&prior.root.visible')
    assert before==p.evaluate('signature()')
    print('PASS',id,index+1,'same chassis, carrier and glass before, during and after operation',flush=True)

if __name__=='__main__':
    errors=[]
    with sync_playwright() as pw:
        b=pw.chromium.launch(channel='chrome')
        p=set_up(b,errors,viewport=dict(width=1280,height=720))
        p.on('pageerror',lambda e:print(e.stack,flush=True))
        try:
            pair(p,'hemt',3)
            pose(p,'hemt',3,True)
            shot(p,'aisle')
            pair(p,'hemt',4)
            pair(p,'hemt',11)
            pair(p,'mos',4)
            pair(p,'fin',20)
            pair(p,'gaa',29)
            pair(p,'gaa',45)
            pair(p,'hemt',19)
        finally:
            b.close()
        assert not errors,errors
