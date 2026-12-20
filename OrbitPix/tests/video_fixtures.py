"""Build tiny deterministic videos with stereo tones for the video regression test (PyAV)."""
from pathlib import Path
import numpy as np, av
from fractions import Fraction
from PIL import Image, ImageDraw
import wave
out=Path(__file__).resolve().parents[1]/'build/video-test'
out.mkdir(parents=True,exist_ok=True)
def make(name,size,col,freq,dur,codec='libx264',sound=True):
    f=av.open(str(out/name),'w')
    v=f.add_stream(codec,rate=24)
    w,h=size
    v.width=w;v.height=h;v.pix_fmt='yuv420p'
    if sound:
        a=f.add_stream('libopus' if name.endswith('webm') else 'aac',rate=48000)
        a.layout='stereo'
    for i in range(int(24*dur)):
        pic=Image.new('RGB',size,col)
        d=ImageDraw.Draw(pic)
        dx=(i*12)%(w-34)
        d.ellipse((dx,h//3,dx+33,h//3+33),fill='white')
        d.rectangle((0,0,20+i*2,13),fill=(18,25,34))
        frame=av.VideoFrame.from_image(pic)
        frame.pts=i
        for packet in v.encode(frame):f.mux(packet)
        if sound:
            pcm=(np.sin(2*np.pi*freq*np.arange(i*2000,(i+1)*2000)/48000)*.32).astype(np.float32)
            frame=av.AudioFrame.from_ndarray(np.vstack([pcm,pcm]),'fltp','stereo')
            frame.pts=i*2000;frame.sample_rate=48000;frame.time_base=Fraction(1,48000)
            for packet in a.encode(frame):f.mux(packet)
    for packet in v.encode():f.mux(packet)
    if sound:
        for packet in a.encode():f.mux(packet)
    f.close()
make('ocean.mp4',(384,216),(36,90,186),440,3)
make('coral.webm',(216,384),(213,62,44),660,2,'libvpx')
make('silent.mp4',(384,216),(21,157,103),0,1,sound=False)
with wave.open(str(out/'tone.wav'),'wb') as f:
    f.setparams((1,2,48000,48000,'NONE',''))
    f.writeframes((np.sin(2*np.pi*880*np.arange(48000)/48000)*12000).astype('<i2').tobytes())
Image.new('RGB',(384,216),'#8853af').save(out/'frame.png')
(out/'test.srt').write_text('1\n00:00:00,000 --> 00:00:01,100\n你好，世界\nHello world\n\n2\n00:00:01,300 --> 00:00:02,800\n第二行\nSecond line\n',encoding='UTF-8')
