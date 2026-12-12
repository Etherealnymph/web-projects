"""Run with Python, Playwright and local Chrome. Does not modify game data in the user's browser."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import sys
base=Path(__file__).resolve().parent.parent
shots=base/'previews'
shots.mkdir(exist_ok=True)
with sync_playwright() as pw:
    b=pw.chromium.launch(headless=True,channel='chrome')
    page=b.new_page(viewport={'width':1920,'height':1080})
    page.set_default_timeout(7000)
    errors=[]
    page.on('pageerror',lambda er:errors.append(str(er)))
    page.on('console',lambda m: errors.append(m.text) if m.type=='error' or 'CONTEXT_LOST' in m.text else None)
    page.goto((base/'index.html').as_uri())
    page.wait_for_selector('#loading',state='hidden')
    click=lambda query:page.locator(query).click()
    print(page.evaluate("""()=>{const gl=document.querySelector('#scene').getContext('webgl2');return gl.getParameter(gl.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL)}"""))
    if '--fine' in sys.argv:
        click('#options');click('[data-q=fine]');click('#close')
    page.wait_for_timeout(300)
    page.screenshot(path=str(shots/'islands.jpg'),quality=94)
    click('#post0')
    assert page.locator('#selection').is_visible()
    click('#post1')
    click('[data-unit="3"]');click('#post2')
    click('[data-unit="2"]');click('#post2')
    click('#tabs button:nth-child(4)')
    click('[data-unit="22"]');click('#post2')
    click('#tabs button:nth-child(6)')
    click('[data-unit="30"]');click('#post1')
    click('#airdrop');click('#post2')
    click('#start')
    page.wait_for_timeout(600)
    page.keyboard.press('Space')
    ts=page.locator('#time').inner_text()
    page.wait_for_timeout(610)
    assert page.locator('#time').inner_text()==ts
    page.keyboard.press('Space')
    page.wait_for_timeout(1700)
    page.mouse.move(847,591)
    page.screenshot(path=str(shots/'command.jpg'),quality=95)
    click('#speed')
    page.evaluate("""()=>{
      const screen=document.querySelector('#scene');
      window.data=[];let last=0;
      function sample(t){
        if(last)data.push([t-last,screen.width,screen.height]);
        last=t;if(document.querySelector('#end').hidden)requestAnimationFrame(sample);
      }
      requestAnimationFrame(sample);
    }""")
    click('#tabs button:nth-child(1)')
    for i in range(52):
        page.wait_for_timeout(2280)
        if page.locator('#end').is_visible():break
        credits=int(page.locator('#credits').inner_text())
        if i%7==1:
            click('#rally');click('#post2' if i%2 else '#post1')
        if i%10==6:
            click('#airdrop');click('#post2' if i%2 else '#post1')
        if credits>=145 and int(page.locator('#population').inner_text())<30:
            click('[data-unit="3"]');click('#post2' if i%2==0 else '#post1')
        if i==6:page.screenshot(path=str(shots/'exercise.jpg'),quality=94)
    page.wait_for_selector('#end',state='visible',timeout=90000)
    info=page.evaluate("""()=>{
      const dt=data.map(x=>x[0]).sort((a,b)=>a-b);
      const seconds=dt.reduce((a,b)=>a+b,0)/1000;
      return {frames:dt.length,seconds,avg:dt.length/seconds,p99_ms:dt[Math.floor(.99*dt.length)],longest_ms:dt.at(-1),sizes:[...new Set(data.map(a=>a[1]+'x'+a[2]))]};
    }""")
    print(info,page.locator('#end').inner_text(),flush=True)
    click('#again');assert page.locator('#phase').inner_text()=='部署阶段'
    click('#mission');click('#mapList button:nth-child(2)');click('#newGame')
    assert page.locator('#missionName').inner_text()=='赤沙港湾'
    page.wait_for_timeout(650)
    click('#mission');click('#mapList button:nth-child(3)');click('#newGame')
    assert page.locator('#missionName').inner_text()=='霜峰列岛'
    page.wait_for_timeout(700)
    page.screenshot(path=str(shots/'snow.jpg'),quality=94)
    b.close()
    assert not errors,errors
    print('Browser exercise and reset passed')

