"""Run the seven flight tasks from the offline HTML using the actual controls."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright,expect
root=Path(__file__).resolve().parents[1]
with sync_playwright() as pw:
    b=pw.chromium.launch(channel=os.environ.get('CHROME_CHANNEL','chrome') or None,headless=True,args=['--enable-unsafe-swiftshader','--disable-background-networking','--no-first-run'])
    p=b.new_page(viewport=dict(width=996,height=680),color_scheme='dark')
    errors=[]
    p.on('pageerror',lambda e:errors.append(str(e)))
    p.on('console',lambda m:errors.append(m.text[:600]) if m.type=='error' else None)
    p.set_default_timeout(14000)
    p.goto((root/'index.html').as_uri())
    def wait(js):p.wait_for_function(js)
    def act(s):p.locator('[data-do="'+s+'"]').first.click()
    def btn(x):p.get_by_role('button',name=x,exact=True).first.click()
    def fire():p.locator('#go').click()
    def level(i):
        act('map');p.locator(f'#dialog [data-do="level-{i-1}"]').click()
        wait(f'Space.clock.level==={i-1}&&!Space.clock.paused')
    def tune(k,val):
        p.locator('input[data-scope="'+k+'"]').evaluate('(e,v)=>{e.value=v;e.dispatchEvent(new Event("input",{bubbles:true}))}',str(val))
    def next_step(i):
        wait(f'document.querySelectorAll("#progress i.lit").length==={i+1}||Space.clock.won')
    def win(i):
        expect(p.locator('#dialog')).to_have_attribute('data-kind','finish')
        print('PASS',i,p.locator('h3').first.text_content(),p.evaluate('Math.round(Space.clock.elapsed*10)/10'),flush=True)
        act('close')
    def approach(k):
        act('field-'+str(k))
        fire()
        wait('!Space.ctl.tracking')
        p.wait_for_timeout(140)
    try:
        wait('document.documentElement.dataset.ready')
        # Confirm a real spatial move and an independent camera rotation.
        wait('Space.clock.t>.45');p.keyboard.down('w');wait('Space.player.z<3.07');p.keyboard.up('w')
        assert p.evaluate('Space.player.z<3.1')
        p.keyboard.down('e');wait('Space.player.y<0&&Space.player.y>-.74');p.keyboard.up('e')
        assert p.evaluate('Space.player.y>-.75')
        yaw=p.evaluate('Space.ctl.yaw')
        p.mouse.move(420,260);p.mouse.down();p.mouse.move(485,314,steps=4);p.mouse.up()
        assert p.evaluate('Space.ctl.yaw')!=yaw
        p.keyboard.press('v');wait('Space.ctl.mode===1')
        p.keyboard.press('v');wait('Space.ctl.mode===2')
        p.keyboard.press('c');wait('Space.ctl.mode===0')
        p.keyboard.press('p');t=p.evaluate('Space.clock.elapsed');p.wait_for_timeout(360)
        assert p.evaluate('Space.clock.elapsed')==t
        act('close');p.keyboard.press('r')
        act('slice');expect(p.locator('#sliceLegend')).to_contain_text('V/m')
        act('layers');p.locator('[data-scope="extra2"]').check()
        p.locator('[data-scope="anchor"]').check();act('panel-close')
        value=p.locator('#sliceLegend b').inner_text()
        p.keyboard.down('e');p.wait_for_timeout(220);p.keyboard.up('e')
        assert p.locator('#sliceLegend b').inner_text()==value
        act('inspect');act('record');assert p.locator('.stored').count()==1
        act('field-2');expect(p.locator('.stored')).to_contain_text('μT')
        act('recall-0');wait('!Space.ctl.tracking');act('field-0')
        p.keyboard.press('r')
        act('inspect');expect(p.locator('#vectorDetails')).to_contain_text('V/m');act('panel-close')
        for i in range(4):approach(i);fire();next_step(i)
        win(1)
        level(2)
        for i,er in enumerate([2,4,6]):approach(0);tune('er',er);fire();next_step(i)
        win(2);level(3)
        for i,mr in enumerate([3,2,5]):approach(2);tune('mr',mr);act('reverse');fire();next_step(i)
        win(3);level(4)
        for i in range(4):
            fire()
            wait(f'Space.clock.attempts==={i+1}')
        expect(p.locator('#dialog')).to_have_attribute('data-kind','retry')
        act('reset')
        assert p.evaluate('Space.clock.attempts===0&&!Space.clock.won')
        for i,(a,e) in enumerate([(-30,0),(40,12),(-54,-10)]):
            if i:act('polarity')
            tune('angle',a);tune('elevation',e)
            assert p.locator('#deviation').text_content().startswith('最近偏差 0.00')
            fire();next_step(i)
        win(4);level(5)
        for i,k in enumerate([0,2,3]):
            approach(k)
            wait('document.getElementById("phaseMeter").classList.contains("ok")')
            fire();next_step(i)
        win(5);level(6)
        for i,(e,m) in enumerate([(3,4),(6,2),(2,6)]):
            approach([0,2,0][i]);tune('er',e);tune('mr',m);act('reverse');fire();next_step(i)
        win(6);level(7)
        for i,k in enumerate([0,2,1,3,1,2,3,0]):
            act('field-'+str(k))
            fire()
            wait(f'''document.querySelectorAll('#progress i.lit').length>{i}||document.getElementById("go").dataset.title==="捕获信标"||Space.clock.won''')
            if p.locator('#progress i.lit').count()==i:fire()
            next_step(i)
        win(7);level(1);act('map');act('free')
        act('tune');act('addPlus');act('removeSource');act('panel-close')
        assert p.evaluate('Space.clock.sandbox')
        act('beam');act('force-B');tune('ionSpeed',2);act('emit')
        wait('parseFloat(document.getElementById("ionClock").textContent)>.5')
        for key in ('plusSpeed','minusSpeed'):
            assert p.locator('#'+key).inner_text().startswith('2.000')
        act('force-E');act('rerun')
        wait('parseFloat(document.getElementById("ionClock").textContent)>.4')
        assert p.locator('#plusSpeed').inner_text()!=p.locator('#minusSpeed').inner_text()
        act('panel-close');act('tune');tune('er',2);act('panel-close');act('beam');act('rerun')
        wait('parseFloat(document.getElementById("ionClock").textContent)>.25')
        act('clearBeam');assert p.evaluate("!Space.scene.getObjectByName('test-particles')")
        act('panel-close');p.keyboard.press('j');assert p.evaluate("!!Space.scene.getObjectByName('test-particles')")
        p.reload();wait('document.documentElement.dataset.ready')
        assert p.evaluate('Object.keys(Space.progress.scores).length')==7
        assert not errors,errors
        print('PASS directions, free view, field layers, pause, failure/retry, sandbox sources, particle replay and speed, all medals restored')
    except Exception:
        print('ERRORS',errors,p.inner_text('body')[-420:],flush=True)
        p.screenshot(path=str(Path(os.environ.get('TEMP','.'))/'field-drift-test.png'));raise
    finally:b.close()
