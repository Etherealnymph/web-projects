"""Verify embedded product icons and create same-size previews on the reference background."""
from pathlib import Path
from io import BytesIO
from zipfile import ZipFile
import os, sys, hashlib, json, re, struct, gc, xml.etree.ElementTree as xml
from html import escape
from PIL import Image, ImageDraw, ImageFont
import numpy as np
import pefile,resvg_py

home=Path(__file__).resolve().parents[1]
work=home/'SuiteKit/.work'
stage=Path(sys.argv[1] if len(sys.argv)>1 else home/'tools').resolve()
dest=Path(sys.argv[2] if len(sys.argv)>2 else work/'icons').resolve()
dest.mkdir(parents=True,exist_ok=True)
refs=Path(os.environ.get('SUITE_REF',home.parent/'AnalogIC/docs/skill/icon_palette/reference'))
colors=['009AE4','6C78D2','9F50A3']
targets={16,32,48,64,128,256}
rows=[]
def executable(src):
    pe=pefile.PE(data=src,fast_load=True)
    try:
        pe.parse_data_directories(directories=[pefile.DIRECTORY_ENTRY['IMAGE_DIRECTORY_ENTRY_RESOURCE']])
        roots={i.id:i.directory.entries for i in pe.DIRECTORY_ENTRY_RESOURCE.entries}
        def part(item):
            rec=item.directory.entries[0].data.struct
            return pe.get_data(rec.OffsetToData,rec.Size)
        group=part(roots[14][0])
        imgs={r.id:part(r) for r in roots[3]}
        n=struct.unpack_from('<H',group,4)[0]
        header=bytearray(group[:6])
        body=bytearray()
        for i in range(n):
            k=6+14*i
            rid=struct.unpack_from('<H',group,k+12)[0]
            img=imgs[rid]
            header+=group[k:k+8]+struct.pack('<II',len(img),6+n*16+len(body))
            body+=img
        return bytes(header+body)
    finally:pe.close()
def vector(name,data):
    assert all(bytes.fromhex('ff'+c)[::-1] in data for c in colors),name
    root=xml.parse(work/'remotes'/name/'app/src/main/res/drawable/app_mark.xml').getroot()
    def get(obj,k,base=''):
        return obj.attrib.get('{http://schemas.android.com/apk/res/android}'+k,base)
    shape=[]
    for path in root.findall('path'):
        d=get(path,'pathData')
        assert d.encode('utf8') in data or d.encode('utf-16le') in data
        gradient=path.find('.//gradient')
        color='url(#grad)'
        style='fill="'+color+'"'
        if get(path,'strokeWidth'):style='fill="none" stroke="'+color+'" stroke-width="'+get(path,'strokeWidth')+'" stroke-linecap="round" stroke-linejoin="round"'
        shape.append('<path d="'+escape(d)+'" '+style+' fill-rule="'+('evenodd' if get(path,'fillType')=='evenOdd' else 'nonzero')+'"/>')
    grad='<linearGradient id="grad" gradientUnits="userSpaceOnUse" x1="%s" x2="%s" y1="%s" y2="%s">'%tuple(get(gradient,k,'0')for k in ['startX','endX','startY','endY'])
    grad+=''.join('<stop offset="'+str(i*.5)+'" stop-color="#'+color+'"/>' for i,color in enumerate(colors))+'</linearGradient>'
    svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><defs>'+grad+'</defs>'+''.join(shape)+'</svg>'
    return resvg_py.svg_to_bytes(svg_string=svg,width=512,height=512)
def appmark(name,data):
    with ZipFile(BytesIO(data)) as z:
        resources=[n for n in z.namelist() if n.startswith('res/')]
        if 'res/drawable/app_mark.xml' in resources:
            return 'Vector',vector(name,z.read('res/drawable/app_mark.xml')+z.read('res/drawable/$app_mark__0.xml'))
        for part in ('brand.png','ic_foreground.png','inkrun_foreground.png','foreground.png','orbitpix.png','harbor.png','launcher.png','ic_launcher.png'):
            matches=[n for n in resources if n.endswith('/'+part)]
            if matches:return 'APK',z.read(max(matches,key=lambda n:z.getinfo(n).file_size))
        raise ValueError('No product icon in '+name)
def inspect(name,kind,data):
    item=Image.open(BytesIO(data))
    sizes=sorted({a[0]for a in item.ico.sizes()}) if hasattr(item,'ico') and item.format=='ICO' else []
    im=item.convert('RGBA')
    w,h=im.size
    arr=np.asarray(im)
    ys,xs=np.where(arr[:,:,3]>=170)
    keep=arr[ys,xs,3]>=242
    rgb=arr[ys[keep],xs[keep],:3].astype('float32')
    box=[int(xs.min()),int(ys.min()),int(xs.max()),int(ys.max())]
    corners=[im.getpixel((x,y))[3] for x in (0,w-1)for y in (0,h-1)]
    def residual(b):
        x0,y0,x1,y1=b
        t=.55*(xs[keep]-x0)/(x1-x0)+.45*(ys[keep]-y0)/(y1-y0)
        predicted=np.stack([np.interp(t,[0,.5,1],c) for c in [(0,108,159),(154,120,80),(228,210,163)]],-1)
        return round(float(np.mean(np.abs(rgb-predicted))),2)
    def coord(side):
        return [w*(1-side)/2,h*(1-side)/2,w*(1+side)/2-1,h*(1+side)/2-1]
    err=min(residual(b) for b in (coord(1),box,coord(.6),coord(2/3),coord(.72),coord(.65)))
    assert w==h and max(corners)==0 and np.any((arr[:,:,3]>0)&(arr[:,:,3]<255)), (name,kind,'alpha')
    assert np.isfinite(err) and err<=2.0, (name,kind,'gradient',err)
    assert min(box[0],box[1],w-1-box[2],h-1-box[3])>=w*.035, (name,kind,'padding',box)
    if sizes:
        assert targets.issubset(sizes), (name,kind,sizes)
        for edge in sorted(targets):
            frame=item.ico.getimage((edge,edge)).convert('RGBA')
            assert frame.size==(edge,edge) and frame.getchannel('A').getextrema()[0] < 4, (name,edge)
    key=name+'-'+kind
    path=dest/(key+'.png')
    im.save(path)
    print('%-20s %s  %4d %2d  %-18s  %s  %.2f'%(name,kind,w,max(corners),str(box),'all' if set(sizes)>=targets else str(sizes),err),flush=True)
    rows.append(dict(name=name,kind=kind,sizes=sizes,alpha=max(corners),width=w,box=box,mae=err,image=path.name))
for ref in ['app','deepseek','perm_tool']:
    inspect(ref,'Ref',(refs/(ref+'.ico')).read_bytes())
apps=[]
for f in sorted(stage.glob('*.zip')):
    if f.name in ('analogic-skills.zip','icon-palette.zip','game.zip'):continue
    label=re.split(r'-\d[\d.]*|_WinEXE|-Windows',f.stem)[0]
    if label=='deploy-to-github':label='GitHub Deploy'
    apps.append(label)
    with ZipFile(f) as z:
        for n in z.namelist():
            if 'UpdateClient' in Path(n).parts:continue
            leaf=Path(n).name
            if leaf.endswith('.ico'):inspect(label,'ICO',z.read(n))
            if leaf.endswith('.apk'):inspect(label,*appmark(label,z.read(n)))
            if leaf.endswith('.exe') and leaf not in ['java.exe','javaw.exe','keytool.exe','kinit.exe','klist.exe','ktab.exe']:
                inspect(label,'EXE',executable(z.read(n)))
    gc.collect()
assert len(apps)==len(set(apps))==21
assert {r['name'] for r in rows[3:]}==set(apps)
assert len({r['name'] for r in rows if r['kind']=='EXE'})==15
assert len({r['name'] for r in rows if r['kind'] in ('APK','Vector')})==11
(dest/'icons.json').write_text(json.dumps(rows,indent=1,ensure_ascii=False),'utf8')
titles=sorted(set(r['name'] for r in rows[3:]),key=str.lower)
priority={'Ref':0,'EXE':1,'Local':1,'APK':2,'Vector':3,'ICO':4}
items=rows[:3]+[min([r for r in rows if r['name']==name],key=lambda r:priority[r['kind']]) for name in titles]
for group in (0,1):
    data=items if not group else rows
    cols=6 if not group else 7
    canvas=Image.new('RGB',(cols*176,((len(data)+cols-1)//cols)*147),'#72F0DE')
    draw=ImageDraw.Draw(canvas)
    font=ImageFont.truetype('C:/Windows/Fonts/segoeui.ttf',14 if not group else 12)
    for i,m in enumerate(data):
        x=(i%cols)*176;y=(i//cols)*147
        im=Image.open(dest/m['image']).convert('RGBA')
        for px,x0,y0 in ((91,31,13),(24,129,22),(16,133,61)):
            resized=im.resize((px,px),Image.Resampling.LANCZOS)
            canvas.paste(resized,(x+x0,y+y0),resized)
        draw.text((x+88,y+120),m['name']+((' / '+m['kind']) if group or i<3 else ''),font=font,fill='#19334c',anchor='mm')
    canvas.save(dest/('catalog.png' if not group else 'all.png'))
