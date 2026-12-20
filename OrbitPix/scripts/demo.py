"""Rebuild the built-in gallery with the same Three.js renderer as the app.
Run after changing the sample model. No user photos are read.
"""
from pathlib import Path
from playwright.sync_api import sync_playwright
import json
root=Path(__file__).resolve().parents[1]
with sync_playwright() as pw:
    browser=pw.chromium.launch(channel='chrome',headless=True,args=['--enable-unsafe-swiftshader'])
    page=browser.new_page()
    page.set_default_timeout(30000)
    page.goto((root/'build/OrbitPix.html').as_uri())
    page.wait_for_function('typeof stage!=="undefined" && stage?.model && results.length===3')
    data=page.evaluate("""async () => {
      const v=new Orbit.Stage(document.createElement('canvas'))
      const photos=[],thumbs=[]
      try {
        for(let i=0;i<3;i++){
          await v.set({kind:'demo',variant:i})
          if(i===0)for(let a=0;a<360;a+=60)photos.push({src:snap(v,576,a,3),angle:a})
          thumbs.push(snap(v,192,[25,327,12][i],9))
        }
        return {photos,thumbs}
      }finally{v.release()}
    }""")
    browser.close()
assert len(data['photos'])==6 and len(data['thumbs'])==3
for url in [x['src'] for x in data['photos']]+data['thumbs']:
    assert url.startswith('data:image/webp;base64,') and len(url)>1800
f=root/'app/assets/demo.json'
f.write_text(json.dumps(data,separators=(',',':'))+'\n',encoding='utf-8')
print('Baked sample views and gallery thumbnails',f.stat().st_size)
