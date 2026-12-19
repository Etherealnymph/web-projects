"""Build the OrbitPix orbit-and-cube mark from geometry."""
from pathlib import Path
from PIL import Image, ImageDraw
import numpy as np
import os

os.chdir(Path(__file__).resolve().parent.parent)
unit = 10
alpha = Image.new('L', (256 * unit, 256 * unit))
draw = ImageDraw.Draw(alpha)

def stroke(points, width, color=255):
    draw.line([(round(x*unit), round(y*unit)) for x,y in points], fill=color,
              width=round(width*unit), joint='curve')
    for x,y in points:
        r = width*unit/2
        draw.ellipse((x*unit-r,y*unit-r,x*unit+r,y*unit+r),fill=color)

def orbit(a,b,w,c):
    t = np.linspace(np.deg2rad(a),np.deg2rad(b),240)
    u,v = 122*np.cos(t),40*np.sin(t)
    stroke(list(zip(128+.89*u+.456*v,132-.456*u+.89*v)),w,c)

stroke([(128,20),(215,69),(215,167),(128,216),(41,167),(41,69),(128,20)],21)
stroke([(41,69),(128,118),(215,69)],20)
stroke([(128,118),(128,215)],20)
orbit(-38,225,41,0)
orbit(-40,225,18,255)
alpha=alpha.crop(alpha.getbbox())
w,h=alpha.size
yy,xx=np.ogrid[:h,:w]
t=.55*xx/(w-1)+.45*yy/(h-1)
rgb=np.stack([np.interp(t,[0,.5,1],p).round().astype('uint8') for p in [(0,108,159),(154,120,80),(228,210,163)]],-1)
mark=Image.fromarray(rgb)
mark.putalpha(alpha)
side=round(max(w,h)/.89)
master=Image.new('RGBA',(side,side))
master.paste(mark,((side-w)//2,(side-h)//2))
out=Path('app/assets')
out.mkdir(parents=True,exist_ok=True)
sizes=[(n,n) for n in (16,32,48,64,128,256)]
icon=master.resize((256,256),Image.Resampling.LANCZOS)
icon.save(out/'icon-256.png',optimize=True)
icon.save(out/'icon.ico',sizes=sizes)
ico=Image.open(out/'icon.ico')
assert ico.ico.sizes()==set(sizes)
for sz in sizes:
    im=ico.ico.getimage(sz)
    assert all(im.getpixel((x,y))[3]==0 for x in (0,sz[0]-1) for y in (0,sz[1]-1))
base=Path('build/icons/reference.png')
if base.exists():
    compare=Image.new('RGB',(1024,256),'#72F0DE')
    compare.paste(Image.open(base))
    compare.paste(icon,(768,0),icon)
    compare.save(base.with_name('review.png'))
