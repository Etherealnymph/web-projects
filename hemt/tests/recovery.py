"""Exercise exceptional paths, graph values, saved run IDs and browser-local links."""
from playwright.sync_api import sync_playwright
from check import set_up, shot, AUTHOR


def lose_context(p):
    p.evaluate("""async()=>{
        state.stage=3;state.pose=null;state.step=node().step;lab.reset();hud()
        await new Promise(r=>requestAnimationFrame(r))
        operate(node(),state.p,0,()=>{},()=>{})
        window.loss=document.querySelector('#view').getContext('webgl2').getExtension('WEBGL_lose_context')
    }""")
    p.wait_for_function('activeRun.elapsed>.2')
    p.click('#runSettings')
    before=p.evaluate('[state.stage,activeRun.elapsed,lab.walker.actor]')
    assert p.evaluate('!!window.loss')
    p.evaluate('loss.loseContext()')
    p.wait_for_function('lab.plan&&suspendedLab&&activeRun.paused')
    assert p.evaluate('lab.walker===suspendedLab.walker')
    assert p.evaluate("modal.open&&document.querySelector('#room').classList.contains('offline')")
    p.click('#close')
    assert p.is_visible('#schematic')
    p.wait_for_timeout(500)
    p.evaluate('loss.restoreContext()')
    p.wait_for_function('lab&&!suspendedLab')
    p.wait_for_timeout(550)
    assert p.evaluate('[state.stage,activeRun.elapsed,lab.walker.actor]')==before
    assert not p.is_visible('#schematic')
    p.click('#pause')
    p.wait_for_function('v=>activeRun.elapsed>v',arg=before[1])
    p.click('#abort')
    print('PASS lost and restored WebGL during settings, retained stage, timeline and position')


def lost_during_walk(p):
    p.click('#action')
    for _ in range(5):
        p.click('#confirm')
    p.click('#walk')
    p.click('#director')
    p.wait_for_function('lab.walker.moving && lab.walker.distance>.12')
    p.evaluate("""()=>{
        window.oldWalker=lab.walker
        window.loss=document.querySelector('#view').getContext('webgl2').getExtension('WEBGL_lose_context')
        loss.loseContext()
    }""")
    p.wait_for_function('lab.plan && lab.walker===oldWalker && suspendedLab')
    p.wait_for_function('!lab.walker.moving && near')
    assert p.evaluate('state.stage===1 && lab.walker.mask===1 && lab.walker.openness[1]===0')
    assert p.is_visible('#floorPlan')
    p.keyboard.down('w')
    p.wait_for_timeout(400)
    p.keyboard.up('w')
    assert p.evaluate('lab.walker.actor.z>doors[1].z+.34')
    p.click('#action')
    p.click('#confirm')
    p.wait_for_function('activeRun && activeRun.elapsed>.05')
    assert p.evaluate('dist(lab.walker.actor,approach[9])<.012')
    p.click('#speed')
    p.click('#speed')
    p.wait_for_selector('#walk')
    p.click('#walk')
    assert p.evaluate('state.stage===2 && lab.walker.mask===2')
    before=p.evaluate('[lab.walker.actor.x,lab.walker.actor.z]')
    p.evaluate('loss.restoreContext()')
    p.wait_for_function('lab && !lab.plan && !suspendedLab && lab.walker===oldWalker')
    assert p.locator('#floorPlan').count()==0
    assert p.evaluate('[lab.walker.actor.x,lab.walker.actor.z]')==before
    p.click('#director')
    p.wait_for_function('near && !lab.walker.moving')
    assert p.evaluate('state.stage===2 && lab.walker.actor.z<doors[1].z-.62 && lab.walker.mask===0')
    print('PASS 3D to plan mid-walk, locked entrance, 2D shower, back to 3D at same coordinates and walk to stock')


def complete_fixture(p,family):
    p.evaluate("""async(id)=>{
      if(id==='mos')await ensureRF()
      selectFamily(id)
      state.stage=journey.length-2;state.step=node().step;state.scans=3
      state.pose=null;lab.reset();hud()
      finishAnalysis(diagnosis(model(state.p)).correct)
    }""",family)
    p.wait_for_selector('#csv')


def graphs(p):
    complete_fixture(p,'hemt')
    p.click('#stepsLog')
    assert '#01' in p.text_content('#body strong')
    p.click('#course summary')
    assert p.locator('#course li').count()==10 and '余额 0 / 50' in p.text_content('#course summary')
    p.click('#close')
    complete_fixture(p,'mos')
    p.set_viewport_size({'width':320,'height':568})
    p.wait_for_function("document.getElementById('plot').height===754")
    p.click('[data-tab="1"]')
    p.locator('#plot').press('Home')
    assert '0 V' in p.text_content('#pointValue b')
    p.locator('#plot').press('End')
    assert '1.8 V' in p.text_content('#pointValue b')
    p.evaluate('document.activeElement.blur()')
    shot(p,'mobile-chart')
    p.set_viewport_size({'width':1280,'height':820})
    p.wait_for_function("document.getElementById('plot').height===484")
    assert '1.8 V' in p.text_content('#pointValue b')
    p.click('#close')
    p.click('#family')
    p.click('[data-family="hemt"]')
    p.click('#sample')
    assert '#01' in p.text_content('#body strong')
    p.click('#confirm')
    assert p.evaluate('state.history.length===2&&state.sampleId===1&&state.serial===3')
    p.click('#again')
    p.click('#confirm')
    p.evaluate('state.p.length=3')
    complete_fixture(p,'hemt')
    assert p.evaluate('state.history.length===3&&state.sampleId===3')
    assert p.input_value('#compareSample')=='1'
    p.select_option('#compareSample','')
    assert not p.is_visible('#compareNote')
    p.select_option('#compareSample','1')
    assert p.is_visible('#compareNote')
    p.click('[data-tab="1"]')
    p.locator('#plot').focus()
    p.keyboard.press('Home')
    assert 'VDS 0 V' in p.text_content('#pointValue')
    p.keyboard.press('ArrowRight')
    assert '0.05 V' in p.text_content('#pointValue')
    p.keyboard.press('End')
    assert '6 V' in p.text_content('#pointValue')
    assert p.locator('#pointValue span').count()==4
    p.click('#unit')
    assert 'mA' in p.text_content('#pointValue')
    shot(p,'compare')
    p.reload()
    p.wait_for_function('lab&&lab.walker.nearby(12)')
    p.click('#action')
    p.wait_for_selector('#csv')
    assert p.input_value('#compareSample')=='1'
    assert p.evaluate("state.sampleId===3 && state.unit==='mA' && state.history.length===3")
    print('PASS saved serial numbers across families, course ledger, chart cursor, previous sample and reload')


def scene_resources(p):
    p.set_viewport_size({'width':896,'height':560})
    counts=p.evaluate("""async()=>{
        const nextFrame=()=>new Promise(done=>requestAnimationFrame(done))
        const samples=[]
        state.quality='low'
        for(let pass=0;pass<3;pass++){
          for(const key of ['wash','expose','deposit','anneal','probe']){
            state.stage=journey.findIndex(n=>n.key===key)
            state.pose=null;state.step=node().step;lab.reset();hud()
            await nextFrame()
            const before=[state.stage,state.scans,paid()].join()
            operate(node(),state.p,0,()=>{},()=>{})
            activeRun.elapsed=.58*activeRun.cycle.length
            document.querySelector('#pause').click()
            await nextFrame()
            document.querySelector('#abort').click()
            await nextFrame()
            if(activeRun||before!==[state.stage,state.scans,paid()].join())throw Error('Abort committed a step')
          }
          const {geometries,textures}=lab.stats()
          samples.push([geometries,textures])
        }
        return samples
    }""")
    assert all(row==counts[0] for row in counts),counts
    print('PASS 15 machine entries and exits, steady Three.js geometry/texture counts',counts)


def links(p):
    assert len(p.context.pages)==1
    p.click('#settings')
    assert len(p.context.pages)==1
    # Fulfil with empty content inside the offline browser; no request leaves the machine.
    p.context.route(AUTHOR,lambda route:route.fulfill(status=200,body='<title>Local target verification</title>',content_type='text/html'))
    with p.context.expect_page() as pending:
        p.click('#body a')
    popup=pending.value
    popup.wait_for_load_state()
    assert popup.url==AUTHOR,popup.url
    popup.close()
    p.click('#close')
    p.click('#help')
    assert p.get_attribute('a.link','href')=='https://okumura-lab.github.io/hemt/'
    p.click('#close')
    print('PASS author button opens the declared address only on click, original site link available')


with sync_playwright() as pw:
    b=pw.chromium.launch(channel='chrome',args=['--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    errors=[]
    p=set_up(b,errors,viewport={'width':1280,'height':820})
    links(p)
    lose_context(p)
    graphs(p)
    p.close()
    p=set_up(b,errors,viewport={'width':1280,'height':820})
    lost_during_walk(p)
    scene_resources(p)
    assert not errors,errors
    print('PASS no browser errors')
    b.close()
