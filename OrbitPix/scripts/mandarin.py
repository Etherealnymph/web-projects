"""Prepare the offline Mandarin bank from @hanzikite/pinyin-mp3 (Unlicense).
The source files are individual, slow pronunciation examples. Trim room
silence and resample before packing them as short independently decodable clips.
"""
import argparse,io,json,struct
from pathlib import Path
import numpy as np
import av
root=Path(__file__).resolve().parent.parent
args=argparse.ArgumentParser(description=__doc__)
args.add_argument('--input',type=Path,default=root/'build/voice/node_modules/@hanzikite/pinyin-mp3')
args=args.parse_args()
out=root/'build/voice'
out.mkdir(exist_ok=True,parents=True)
data=bytearray()
index={}
rate=16000
def pcm(path):
    with av.open(str(path)) as f:
        rs=av.AudioResampler(format='flt',layout='mono',rate=rate)
        a=np.concatenate([s.to_ndarray()[0] for b in f.decode(audio=0) for s in rs.resample(b)])
    peak=np.max(np.abs(a))
    if peak<.00001:return
    # A short envelope keeps unvoiced initials instead of trimming to the vowel.
    a=a[:len(a)//80*80]
    energy=np.max(np.abs(a.reshape(-1,80)),axis=1)
    floor=np.percentile(energy,10)
    hit=np.argwhere(energy>max(.03*peak,min(3*floor,.12*peak))).flatten()
    if not len(hit):return
    x=a[max(0,hit[0]-5)*80:(hit[-1]+5)*80]
    x=x*min(.9/peak,.155/(np.mean(x*x)**.5+.00001))
    # Speed up each unit without transposing the tone contour.
    if len(x)>.32*rate:
        g=av.filter.Graph()
        source=g.add_abuffer(sample_rate=rate,format='flt',layout='mono')
        tempo=g.add('atempo','%.4f'%min(1.95,1+(len(x)/rate-.32)*1.85))
        sink=g.add('abuffersink')
        source.link_to(tempo);tempo.link_to(sink);g.configure()
        fr=av.AudioFrame.from_ndarray(x.reshape(1,-1).astype(np.float32),'flt','mono')
        fr.sample_rate=rate
        source.push(fr);source.push(None)
        chunks=[]
        while True:
            try:chunks.append(sink.pull().to_ndarray()[0])
            except (av.error.EOFError,av.error.BlockingIOError):break
        if chunks:x=np.concatenate(chunks)
    if len(x)>240:
        x[:80]*=np.linspace(0,1,80)
        x[-160:]*=np.linspace(1,0,160)
    return x
def encode(x):
    f=io.BytesIO()
    with av.open(f,'w',format='ogg',options={'serial_offset':'1'}) as sink:
        s=sink.add_stream('libopus',rate=rate)
        s.codec_context.layout='mono';s.bit_rate=22000
        s.options={'application':'voip'}
        fr=av.AudioFrame.from_ndarray(x.reshape(1,-1).astype(np.float32),'flt','mono')
        fr.sample_rate=rate;fr.pts=0
        for packet in s.encode(fr):sink.mux(packet)
        for packet in s.encode():sink.mux(packet)
    return f.getvalue()
dur=[]
paths=sorted((args.input/'mp3').glob('*.mp3'))
assert len(paths)>=1600
for file in paths:
    x=pcm(file)
    if x is None:continue
    dur.append(len(x)/rate)
    stem=file.stem
    if stem[-1] not in '12345':continue
    key=stem.replace('luu','lv').replace('nuu','nv').replace('nue','nve')
    b=encode(x)
    index[key]=[len(data),len(b)]
    data.extend(b)
header=json.dumps(index,separators=(',',':')).encode('ASCII')
(out/'mandarin.bin').write_bytes(struct.pack('<I',len(header))+header+data)
(out/'mandarin-license.txt').write_bytes((args.input/'LICENSE').read_bytes())
print('mandarin',len(index),len(header)+len(data),'bytes',np.percentile(dur,[0,10,50,90,100]))
