"""Generate original stills and a two-card, four-second subtitle test clip."""
from pathlib import Path
from fractions import Fraction
from PIL import Image,ImageDraw,ImageFont
import av,numpy as np,os
base=Path(__file__).resolve().parents[1]
out=base/'build'/'text-test'
out.mkdir(parents=True,exist_ok=True)
font=os.environ.get('ORBIT_TEXT_FONT','C:/Windows/Fonts/msyh.ttc')
def still(name,fg,bg,rows):
    src=Image.new('RGB',(1080,420),bg)
    d=ImageDraw.Draw(src)
    for i,line in enumerate(rows):d.text((66,47+108*i),line,font=ImageFont.truetype(font,65),fill=fg)
    src.save(out/name)
still('library.png','#14232c','#fffbf3',['图书馆开放时间','OrbitPix Photo 12345','2026  READING'])
still('dark.png','#fbfcff','#17283a',['Star Ocean  2048','Reading Room','Gate 08'])
with av.open(str(out/'signs.mp4'),'w') as movie:
    v=movie.add_stream('libx264',rate=12);v.cctx.width=960;v.cctx.height=540;v.cctx.pix_fmt='yuv420p'
    a=movie.add_stream('aac',rate=48000);a.cctx.layout='stereo'
    for i in range(48):
        src=Image.new('RGB',(960,540),'#18314c')
        d=ImageDraw.Draw(src)
        d.ellipse((90+i*4,30,360+i*4,300),fill='#dda366')
        d.rectangle((0,347,960,540),fill='#0e1929')
        d.text((480,435),'River Station '+('2048' if i<24 else '2049'),font=ImageFont.truetype(font,58),fill='white',anchor='mm')
        img=av.VideoFrame.from_image(src)
        for packet in v.encode(img):movie.mux(packet)
        samples=np.arange(4000)+i*4000
        data=(np.sin(samples*2*np.pi*439/48000)*.053).astype('float32')
        tone=av.AudioFrame.from_ndarray(np.vstack([data,data]),'fltp','stereo')
        tone.pts=i*4000;tone.sample_rate=48000;tone.time_base=Fraction(1,48000)
        for packet in a.encode(tone):movie.mux(packet)
    for s in (v,a):
        for packet in s.encode(None):movie.mux(packet)
print(out)
