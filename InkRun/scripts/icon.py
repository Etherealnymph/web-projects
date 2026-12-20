"""Rasterize the original SVG using local Chrome, then sample the three-stop palette."""
from pathlib import Path
from io import BytesIO
import base64
from PIL import Image
from playwright.sync_api import sync_playwright
import numpy as np

svg=Path('art/inkrun.svg').read_text(encoding='utf-8-sig')
url='data:image/svg+xml;base64,'+base64.b64encode(svg.encode()).decode()
with sync_playwright() as pw:
    browser=pw.chromium.launch(channel='chrome',headless=True)
    page=browser.new_page()
    data=page.evaluate("""async url=>{
      const img=new Image();img.src=url;await img.decode();
      const canvas=document.createElement('canvas');canvas.width=canvas.height=2048;
      canvas.getContext('2d').drawImage(img,0,0,2048,2048);
      return canvas.toDataURL('image/png').split(',')[1];
    }""",url)
    browser.close()
mask=Image.open(BytesIO(base64.b64decode(data))).getchannel('A')
def icon(size):
    y,x=np.mgrid[:size,:size]
    t=(.55*x+.45*y)/(size-1)
    stops=[[0,154,228],[108,120,210],[159,80,163]]
    rgb=np.stack([np.interp(t,[0,.5,1],c) for c in zip(*stops)],axis=-1)
    result=Image.fromarray(np.rint(rgb).astype('uint8'))
    result.putalpha(mask.resize((size,size),Image.Resampling.LANCZOS))
    return result
def save(image,path,**kw):
    p=Path(path)
    p.parent.mkdir(parents=True,exist_ok=True)
    image.save(p,**kw)
save(icon(1024),'art/inkrun.png')
sizes=[16,32,48,64,128,256]
save(icon(256),'art/inkrun.ico',sizes=[(s,s) for s in sizes],append_images=[icon(s) for s in sizes[:-1]])
base='app/src/main/res/'
save(icon(432),base+'drawable-nodpi/inkrun_foreground.png')
for density,size in zip(['mdpi','hdpi','xhdpi','xxhdpi','xxxhdpi'],[48,72,96,144,192]):
    # Legacy launchers ignore the adaptive background layer.
    badge=Image.new('RGBA',(size,size),'white')
    badge.alpha_composite(icon(size))
    save(badge,base+'mipmap-'+density+'/ic_launcher.png')
if Path('.work/reference.png').exists():
    ref=Image.open('.work/reference.png').convert('RGBA')
    compare=Image.new('RGBA',(ref.width+150,ref.height),'#72F0DE')
    compare.paste(ref,(0,0))
    compare.alpha_composite(icon(130),(ref.width+10,10))
    compare.save('.work/comparison.png')
print('ICO sizes',sorted(Image.open('art/inkrun.ico').ico.sizes()))

