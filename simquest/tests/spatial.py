"""Exercise the board UI in an isolated browser, including 8 levels and free mode."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright,expect
root=Path(__file__).resolve().parents[1]
with sync_playwright() as pw:
    b=pw.chromium.launch(channel=os.environ.get('CHROME_CHANNEL','chrome') or None,headless=True,args=['--enable-unsafe-swiftshader','--disable-background-networking','--no-first-run'])
    p=b.new_page(viewport=dict(width=996,height=670),color_scheme='dark')
    errors=[]
    p.on('pageerror',lambda e:errors.append(str(e)))
    p.on('console',lambda m:errors.append(m.text[:600]) if m.type=='error' else None)
    p.set_default_timeout(13000)
    p.goto((root/'index.html').as_uri())
    def wait(js):p.wait_for_function(js)
    def act(s):p.locator('[data-do="'+s+'"]:visible').first.click()
    def go():p.locator('#go').click()
    def level(i):
        p.locator('.missionTitle').click()
        p.locator(f'#dialog [data-do="level-{i-1}"]').click()
        wait(f'Space.clock.level==={i-1}&&!Space.clock.paused')
    def tune(k,val):p.locator('select[data-circuit="'+k+'"]').select_option(value=str(val))
    def win(i):
        expect(p.locator('#dialog')).to_have_attribute('data-kind','finish')
        print('PASS',i,p.locator('h3').first.text_content(),p.evaluate('Math.round(Space.clock.elapsed*10)/10'),flush=True)
        act('close')
    def dock(id):
        wait(f'document.getElementById("panel").dataset.kind==="check"&&!Space.ctl.tracking&&Space.current.active==="{id}"')
    def solve(k,fail=False):
        if k=='short':
            if p.evaluate('Space.current.layer!=="heat"'):go()
            cap=p.locator('.hot[data-node^="C"]:visible').first
            label=cap.get_attribute('data-node')
            cap.click();dock(label)
        else:
            if k=='pll' and not p.evaluate('Space.current.die'):go()
            if k=='boot' and p.evaluate('Space.current.die'):go()
            go()
            dock(dict(fuse='F1',reg='U2',bus='J2',pll='PLL',logic='ALU',memory='SRAM',boot='D1')[k])
        if fail:
            act('test-'+k)
            assert p.evaluate('Space.clock.attempts')>0
        if k=='reg':
            tune('rt',2.2)
            expect(p.locator('#panel')).to_contain_text('3.30 V')
        if k=='bus':
            for row,end in enumerate([2,0,1]):act('in-'+str(row));act('out-'+str(end))
            assert p.locator('.wireBoard path').count()==3
        if k=='pll':tune('n',10)
        if k=='logic':tune('sum','XOR');tune('carry','AND')
        if k=='memory':
            index=p.locator('.matrix').evaluate('''e=>{const q=Array.from(e.querySelectorAll("strong")).map(el=>el.innerText);return q.slice(0,4).indexOf("奇")*4+q.slice(4).indexOf("奇")}''')
            act('flip-'+str(index))
            assert not p.locator('.matrix .odd').count()
        act('test-'+k)
    try:
        wait('document.documentElement.dataset.ready')
        act('view-1');wait('Space.ctl.mode===1')
        act('view-2');wait('Space.ctl.mode===2')
        x=p.evaluate('Space.player.x');p.keyboard.down('d');wait(f'Math.abs(Space.player.x-{x!r})>.15'.replace('--','- -'));p.keyboard.up('d')
        p.keyboard.down('e');wait('Space.player.y>1.65');p.keyboard.up('e')
        act('view-0');act('mode-layers');wait('Space.current.layer==="layers"')
        act('change-scale');wait('Space.current.die')
        act('parts');act('goto-U2');dock('U2');act('panel-close')
        p.keyboard.press('r')
        p.locator('[data-node=F1]').click();dock('F1');act('test-fuse')
        solve('reg',True);win(1)
        level(2);solve('short');win(2)
        level(3);go();dock('J2')
        for i in range(3):act('test-bus')
        expect(p.locator('#dialog')).to_have_attribute('data-kind','retry')
        act('reset');solve('bus');win(3)
        level(4);solve('pll');win(4)
        p.set_viewport_size(dict(width=390,height=844))
        level(5);solve('logic');win(5)
        p.set_viewport_size(dict(width=842,height=390))
        level(6);solve('memory');win(6)
        p.set_viewport_size(dict(width=1076,height=768))
        level(7)
        for action in ['fuse','short','reg','bus','pll','logic','memory','boot']:solve(action)
        assert p.evaluate('Space.current.reading.valid&&Space.current.reading.passed.boot')
        win(7)
        p.set_viewport_size(dict(width=390,height=844))
        level(8)
        # Operate the actual joystick in a portrait layout. The steering input
        # is computed from the same bearing displayed to the player.
        import math
        for i in range(3):
            if i:go()
            wait('document.getElementById("traceDial").hidden===false')
            go()
            for attempt in range(6):
                if p.evaluate('Space.current.distance<1.28'):break
                data=p.evaluate("""()=>{
                  const r=document.querySelector('#stick').getBoundingClientRect();
                  const a=parseFloat(document.querySelector('#traceDial i').style.transform.split('(')[1]);
                  return [r.left+r.width/2,r.top+r.width/2,r.width,a];
                }""")
                x,y,w,a=data
                p.mouse.move(x,y);p.mouse.down();p.mouse.move(x+w*.4*math.sin(a),y-w*.4*math.cos(a))
                p.wait_for_function('(d)=>Space.current.distance<1.1||Space.clock.t>d',arg=p.evaluate('Space.clock.t+1.4'))
                p.mouse.up();p.wait_for_timeout(180)
            assert p.evaluate('Space.current.distance<1.28')
            go()
        win(8)
        p.set_viewport_size(dict(width=1076,height=768))
        p.locator('.missionTitle').click();act('free')
        act('parts');act('goto-F1');dock('F1');act('test-fuse')
        assert p.evaluate('Space.current.reading.rail===0&&Space.current.reading.freq===0')
        act('test-fuse');assert p.evaluate('Space.current.reading.valid')
        act('panel-close');act('wires');assert p.locator('.wireList button').count()==11
        act('wire-OUT');act('wireplay');wait('Space.current.wire.t>.08');act('wireplay')
        p.locator('#wireRange').evaluate("(e)=>{e.value=740;e.dispatchEvent(new Event('input',{bubbles:true}))}")
        assert p.evaluate("Math.abs(Space.current.wire.t-.74)<.001 && Space.current.active==='U3'")
        p.keyboard.down('w');wait('!Space.current.wire');p.keyboard.up('w')
        act('change-scale');p.keyboard.press('b');assert p.locator('.wireList button').count()==5
        act('wire-CLK');act('wireend')
        act('parts');act('goto-SRAM');dock('SRAM');act('flip-1')
        assert p.evaluate('!Space.current.reading.memory')
        p.reload();wait('document.documentElement.dataset.ready')
        assert p.evaluate('Object.keys(Space.progress.scores).length')==8
        assert not errors,errors
        print('PASS views, movement, jump to node, 8 medals, retry, sandbox, portrait joystick, copper path inspection, persistence')
    except Exception:
        print('ERRORS',errors,p.inner_text('body')[-460:],flush=True)
        p.screenshot(path=str(Path(os.environ.get('TEMP','.'))/'simquest-test.png'));raise
    finally:b.close()

