from playwright.sync_api import sync_playwright
from pathlib import Path
import os
os.chdir(Path(__file__).resolve().parent.parent)
with sync_playwright() as p:
 b=p.chromium.launch(channel="chrome")
 page=b.new_page()
 page.on("console",lambda msg:print(msg.text) if msg.type=='error' else None)
 page.on('pageerror',lambda msg:print(msg))
 page.set_viewport_size({"width":1300,"height":650})
 page.set_content('<body style="margin:0;background:#e8ecf6"><canvas></canvas><canvas></canvas></body>')
 page.add_script_tag(path='build/engine.js')
 page.evaluate("""async()=>{let i=0;for(const c of document.querySelectorAll('canvas')){
 const stage=new Orbit.Stage(c);await stage.set({kind:'demo',variant:0});stage.draw(650,650,i++?0:26,9,1)
 }}""")
 page.screenshot(path='build/demo.png')
 b.close()
