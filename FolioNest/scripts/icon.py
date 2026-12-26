"""Build new Suite icons. Requires Pillow, resvg-py and numpy."""
from pathlib import Path
from io import BytesIO
import numpy as np
import resvg_py
from PIL import Image
here=Path(__file__).resolve().parents[1]
DRAW={}
def draw(name,out):
    out.mkdir(exist_ok=True,parents=True)
    shape=DRAW[name]
    svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><defs><linearGradient id="ink" gradientUnits="userSpaceOnUse" x2="108.91089" y2="89.10891"><stop stop-color="#009AE4"/><stop offset=".5" stop-color="#6C78D2"/><stop offset="1" stop-color="#9F50A3"/></linearGradient></defs><g fill="url(#ink)">'+shape.replace('currentColor','url(#ink)')+'</g></svg>'
    (out/'icon.svg').write_text(svg,encoding='utf8')
    hi=Image.open(BytesIO(resvg_py.svg_to_bytes(svg_string=svg,width=1536,height=1536))).convert('RGBA')
    alpha=hi.getchannel('A')
    size=512
    y,x=np.ogrid[:size,:size]
    t=(.55*x+.45*y)/(size-1)
    rgb=np.stack([np.interp(t,[0,.5,1],c) for c in [(0,108,159),(154,120,80),(228,210,163)]],axis=2)
    im=Image.fromarray(rgb.round().astype('uint8'))
    im.putalpha(alpha.resize((size,size),Image.Resampling.LANCZOS))
    im.save(out/'icon.png')
    im.save(out/(name+'.ico'),sizes=[(s,s)for s in (16,32,48,64,128,256)])
    assert len(Image.open(out/(name+'.ico')).ico.sizes())==6

DRAW['FolioNest']='''<path d="M6 26Q6 21 12 22C27 24 40 30 46 40V78C36 69 24 65 10 64Q6 64 6 60Z M94 26Q94 21 88 22C73 24 60 30 54 40V78C64 69 76 65 90 64Q94 64 94 60Z M8 71C22 71 39 76 50 86C61 76 78 71 92 71V79C77 80 64 84 55 92Q50 96 45 92C36 84 23 80 8 79Z M50 6C52 15 56 18 65 20C56 22 52 25 50 34C48 25 44 22 35 20C44 18 48 15 50 6Z"/>'''
draw('FolioNest',here/'art')
