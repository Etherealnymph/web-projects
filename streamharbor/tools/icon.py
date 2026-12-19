"""Generate original vector artwork and application resources."""
from pathlib import Path
import os,re
import numpy as np
from PIL import Image,ImageDraw
base=Path(__file__).resolve().parents[1]
out=base/'assets'
wing='M 31 13 C 31 9 34 6 38 6 L 62 6 C 66 6 69 9 69 13 L 69 37 L 81 37 C 87 37 89 43 85 47 L 55 75 C 52 78 48 78 45 75 L 15 47 C 11 43 13 37 19 37 L 31 37 Z'
play='M 44 22 C 42 21 40 22 40 25 L 40 47 C 40 50 42 51 44 50 L 62 39 C 65 37 65 35 62 33 Z'
tray='M 6 69 C 6 61 18 61 18 69 L 18 75 C 18 80 20 82 25 82 L 75 82 C 80 82 82 80 82 75 L 82 69 C 82 61 94 61 94 69 L 94 76 C 94 87 87 94 76 94 L 24 94 C 13 94 6 87 6 76 Z'
svg=f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
<defs><linearGradient id="blue" gradientUnits="userSpaceOnUse" x1="6" y1="6" x2="101.84" y2="84.42">
<stop stop-color="#009AE4"/><stop offset=".5" stop-color="#6C78D2"/><stop offset="1" stop-color="#9F50A3"/></linearGradient></defs>
<path fill-rule="evenodd" fill="url(#blue)" d="{wing} {play} {tray}"/></svg>'''
(out/'mark.svg').write_text(svg,encoding='utf8')
def path(cmd):
    fields=iter(cmd.split())
    def point():return np.array([float(next(fields)),float(next(fields))])*20.48
    pts=[]
    for op in fields:
        if op in ['M','L']: pts.append(point())
        if op=='C':
            a=pts[-1]; b,c,d=point(),point(),point()
            for t in np.linspace(0,1,64):
                pts.append(a*(1-t)**3+3*b*t*(1-t)**2+3*c*t**2*(1-t)+d*t**3)
    return list(map(tuple,pts))
mask=Image.new('L',(2048,2048))
draw=ImageDraw.Draw(mask)
for cmd,val in [(wing,255),(play,0),(tray,255)]:draw.polygon(path(cmd),fill=val)
def layer(n):
    y,x=np.mgrid[0:n,0:n]/(n-1)
    t=np.clip((.55*x+.45*y-.06)/.88,0,1)
    rgb=np.stack([np.interp(t,[0,.5,1],chan) for chan in [(0,108,159),(154,120,80),(228,210,163)]],axis=-1)
    im=Image.fromarray(rgb.round().astype('uint8'))
    im.putalpha(mask.resize((n,n),Image.Resampling.LANCZOS))
    for i in (0,n-1):
        for j in (0,n-1):im.putpixel((i,j),(0,0,0,0))
    return im
sizes=[(n,n) for n in [256,128,64,48,32,16]]
layers=[layer(n) for n,_ in sizes]
layers[0].save(out/'app.ico',sizes=sizes,append_images=layers[1:])
layers[0].save(out/'mark.png')
layer(192).save(base/'android/res/mipmap-xxxhdpi/harbor.png')
(base/'android/res/drawable/status.xml').write_text(f'<vector xmlns:android="http://schemas.android.com/apk/res/android" android:width="24dp" android:height="24dp" android:viewportWidth="100" android:viewportHeight="100"><path android:fillColor="#FFFFFFFF" android:fillType="evenOdd" android:pathData="{wing} {play} {tray}"/></vector>',encoding='utf8')
ico=Image.open(out/'app.ico').ico
assert ico.sizes()==set(sizes)
for n,_ in sizes:
 im=ico.getimage((n,n))
 assert im.mode=='RGBA'
 assert all(im.getpixel((x,y))[-1]==0 for x in (0,n-1) for y in (0,n-1))
assert ico.getimage((256,256)).getpixel((128,90))[-1]==0
if os.getenv('ICON_REF'):
    folder=Path(os.environ['ICON_REF'])
    img=Image.new('RGB',(800,200),'#72F0DE')
    for i,file in enumerate([folder/'app.ico',folder/'deepseek.ico',folder/'perm_tool.ico',out/'app.ico']):
        thumb=Image.open(file).convert('RGBA').resize((156,156))
        img.paste(thumb,(i*200+22,22),thumb)
    img.save(base/'.work/icons.png')
print('Icon RGBA verified',ico.sizes())
