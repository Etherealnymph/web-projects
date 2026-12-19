from playwright.sync_api import sync_playwright
from pathlib import Path
import os
os.chdir(Path(__file__).resolve().parent.parent)
with sync_playwright() as p:
 b=p.chromium.launch(channel="chrome")
 page=b.new_page()
 page.on('pageerror',lambda msg:print(msg))
 page.goto(Path('build/OrbitPix.html').resolve().as_uri())
 page.wait_for_selector('.choice')
 page.evaluate("""async()=>{
 const grid=canvas(900)
 grid.height=675
 const g=grid.getContext('2d')
 g.fillStyle='#e0e8f4';g.fillRect(0,0,900,675)
 await work.set({kind:'photos',images:photos,remove:true,strength:60,variant:0})
 for(let i=0;i<12;i++){
 work.draw(225,225,i*30,0,1)
 g.drawImage(work.canvas,i%4*225,Math.floor(i/4)*225)
 }
 grid.style.cssText='position:fixed;inset:0;z-index:99'
 document.body.append(grid)
 }""")
 page.screenshot(path='build/test/projection.png',clip={'x':0,'y':0,'width':900,'height':675})
 b.close()
