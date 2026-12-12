"""Optional real-time Chrome test. Run from the project root with Python + Playwright."""
from pathlib import Path
import sys
from playwright.sync_api import sync_playwright

base = Path(__file__).resolve().parent.parent
with sync_playwright() as p:
    browser=p.chromium.launch(headless=True,channel='chrome')
    page=browser.new_page(viewport={'width':1920,'height':1080})
    errors=[]
    page.on('pageerror',lambda err:errors.append(str(err)))
    page.on('console',lambda message:errors.append(message.text) if message.type=='error' or 'CONTEXT_LOST' in message.text else None)
    page.add_init_script("""if(!localStorage.getItem('tide-rush-v1')) localStorage.setItem('tide-rush-v1',JSON.stringify({fps:true,sound:false}));""")
    page.goto((base/'index.html').as_uri())
    page.wait_for_selector('#loading',state='hidden')
    print(page.evaluate("""()=>{const gl=document.getElementById('lake').getContext('webgl2');return gl.getParameter(gl.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL)}"""),flush=True)
    page.evaluate("""()=>{
      window.framesSeen=[];window.prev=0;window.steering=0;
      const draw=Tide.View.prototype.draw;
      Tide.View.prototype.draw=function(r,menu,dt){
        draw.apply(this,arguments);
        if(menu||r.time<.3)return;
        let now=performance.now();
        if(prev)framesSeen.push([now-prev,this.renderer.domElement.width,this.renderer.domElement.height]);
        window.prev=now;
        const path=r.path;
        const next=path.ramps[r.nextRamp];
        const goal=next&&next.s-r.player.s<46?next:path.gates[r.gate];
        const dx=goal?goal.x-r.player.x-r.player.side*.17:0;
        const desired=dx>1?1:dx<-1?-1:0;
        if(desired!==steering){
          if(steering)window.dispatchEvent(new KeyboardEvent('keyup',{code:steering>0?'KeyD':'KeyA'}));
          if(desired)window.dispatchEvent(new KeyboardEvent('keydown',{code:desired>0?'KeyD':'KeyA'}));
          steering=desired;
        }
      };
    }""")
    if '--high' in sys.argv:
        page.locator('#config').click()
        page.locator('[data-mode=high]').click()
        page.locator('#back').click()
    page.locator('#play').click()
    page.keyboard.down('w')
    page.keyboard.down('Space')
    if '--snap' in sys.argv:
        page.wait_for_timeout(12000)
        page.screenshot(path=str(base/'tests'/'approach.png'))
        page.wait_for_timeout(2400)
        page.screenshot(path=str(base/'tests'/'jump.png'))
    page.wait_for_selector('#result',state='visible',timeout=150000)
    print(page.locator('#result').inner_text(),flush=True)
    result=page.evaluate("""()=>{
       const times=framesSeen.map(a=>a[0]).sort((a,b)=>a-b);
       const seconds=times.reduce((a,b)=>a+b,0)/1000;
       return {frames:times.length,seconds,avgFPS:times.length/seconds,p95ms:times[Math.floor(.95*times.length)],p99ms:times[Math.floor(.99*times.length)],maxms:times.at(-1),sizes:[...new Set(framesSeen.map(a=>a[1]+'x'+a[2]))]};
    }""")
    print(result,flush=True)
    if '--snap' in sys.argv:page.screenshot(path=str(base/'tests'/'finish.png'))
    page.locator('#home').click()
    best=page.locator('#best').text_content()
    page.reload()
    page.wait_for_selector('#loading',state='hidden')
    assert page.locator('#best').text_content()==best and best!='--:--.---'
    browser.close()
    assert not errors,errors

