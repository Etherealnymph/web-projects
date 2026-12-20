"""Draw the PocketArcade controller and export all launcher sizes."""
from pathlib import Path
from PIL import Image, ImageDraw
import numpy as np
import os
os.chdir(Path(__file__).resolve().parent.parent)
m = Image.new('L', (2000,2000))
pen=ImageDraw.Draw(m)
def outline(start,*arcs):
    pts=[]
    for a,b,c in arcs:
        for t in np.linspace(0,1,90):
            pts.append(tuple((np.array(start)*(1-t)**3 + np.array(a)*3*t*(1-t)**2 + np.array(b)*3*t*t*(1-t) + np.array(c)*t**3)*20))
        start=c
    return pts
half=outline((50,23),((40,23),(35,18),(25,19)),((10,20),(8,34),(4,51)),((1,67),(1,78),(9,81)),((19,86),(27,73),(34,67)),((36,65),(38,64),(41,64)),((43,64),(46,64),(50,64)))
pen.polygon(half+[(2000-x,y) for x,y in reversed(half)],255)
for rect in [(15,39,39,47),(23,31,31,55)]:
    pen.rounded_rectangle(tuple(q*20 for q in rect),46,0)
for x,y in [(66,48),(79,37)]:
    pen.ellipse(((x-6)*20,(y-6)*20,(x+6)*20,(y+6)*20),0)
m=m.crop(m.getbbox())
w,h=m.size
y,x=np.mgrid[0:h,0:w]
t=.55*x/(w-1)+.45*y/(h-1)
colors=np.array([[0,154,228],[108,120,210],[159,80,163]])
rgb=np.stack([np.interp(t,[0,.5,1],ch) for ch in colors.T],axis=-1)
im=Image.fromarray(np.dstack((rgb.round(),np.asarray(m))).astype('uint8'))
s=round(w/.88)
logo=Image.new('RGBA',(s,s))
logo.paste(im,((s-w)//2,(s-h)//2))
def resize(n): return logo.resize((n,n),Image.Resampling.LANCZOS)
sizes=[(i,i) for i in [256,128,64,48,32,16]]
resize(256).save('art/PocketArcade.ico',sizes=sizes)
resize(192).save('art/launcher.png')
resize(128).save('web/logo.png')
ico=Image.open('art/PocketArcade.ico')
assert ico.ico.sizes()==set(sizes)
for z in sizes:
    icon=ico.ico.getimage(z)
    assert icon.mode=='RGBA' and not any(icon.getpixel(pt)[3] for pt in [(0,0),(0,z[1]-1),(z[0]-1,0),(z[0]-1,z[1]-1)])
if Path('build/refs.png').exists():
    sample=Image.new('RGB',(640,160),'#72F0DE')
    sample.paste(Image.open('build/refs.png'))
    sample.paste(resize(128),(496,16),resize(128))
    sample.save('build/icons.png')
