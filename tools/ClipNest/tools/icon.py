"""Build the application resources from our original SVG using the icon-palette color formula."""
import io, sys
from pathlib import Path
from playwright.sync_api import sync_playwright
from PIL import Image
import numpy as np
root=Path(__file__).resolve().parents[1]
with sync_playwright() as play:
    browser=play.chromium.launch()
    page=browser.new_page(viewport={"width":1024,"height":1024})
    page.set_content('<style>body{margin:0}svg{width:100%}</style>'+(root/'web/mark.svg').read_text())
    alpha=Image.open(io.BytesIO(page.screenshot(omit_background=True))).getchannel('A')
    browser.close()
alpha=alpha.crop(alpha.getbbox())
w,h=alpha.size
y,x=np.mgrid[0:h,0:w]
t=.55*x/(w-1)+.45*y/(h-1)
rgb=np.stack([np.interp(t,[0,.5,1],c) for c in [(0,108,159),(154,120,80),(228,210,163)]],axis=-1)
im=Image.fromarray(np.rint(rgb).astype('uint8')).convert('RGBA')
im.putalpha(alpha)
side=round(max(w,h)*1.12)
out=Image.new('RGBA',(side,side))
out.paste(im,((side-w)//2,(side-h)//2))
ico=root/'assets/ClipNest.ico'
frames=[]
for n in (16,32,48,64,128,256):
    small=out.resize((n,n),Image.Resampling.LANCZOS)
    small.putalpha(small.getchannel('A').point(lambda a: a if a>4 else 0))
    frames.append(small)
frames[-1].save(ico,append_images=frames[:-1],sizes=[f.size for f in frames])
out.resize((512,512),Image.Resampling.LANCZOS).save(root/'web/logo.png')
for size in (16,32,48,64,128,256):
    view=Image.open(ico).ico.getimage((size,size))
    assert all(view.getpixel((a,b))[3]==0 for a in (0,size-1) for b in (0,size-1))
if len(sys.argv)>1:
    sheet=Image.new("RGB",(720,180),"#72F0DE")
    for i,p in enumerate([*Path(sys.argv[1]).glob("*.ico"),ico]):
        icon=Image.open(p).convert("RGBA").resize((160,160))
        sheet.paste(icon,(i*180+10,10),icon)
    sheet.save(root/'build/compare.png')
