"""Render the deterministically sampled film from the actual flight integrator.
Run from the project root. Set FFMPEG or provide ffmpeg on PATH to encode.
"""
from pathlib import Path
import json
import os
import shutil
import subprocess
import sys
ROOT=Path(__file__).resolve().parent.parent
os.chdir(ROOT)
WORK=Path('.work')
for folder in ('cache','tmp','frames'):
    (WORK/folder).mkdir(parents=True,exist_ok=True)
os.environ['TEMP']=os.environ['TMP']=str((WORK/'tmp').resolve())
from playwright.sync_api import sync_playwright
FPS=30
DURATION=36
def browser(p):
    return p.chromium.launch(channel=os.getenv('BROWSER','chrome'),headless=True,args=[
        '--disable-background-networking','--no-first-run','--disable-sync','--enable-unsafe-swiftshader',
        '--disk-cache-dir='+str((WORK/'cache').resolve())])
def capture(preview):
    w,h=(1280,720) if preview else (1920,1080)
    ticks=[0,6,11.5,15,16.7,24,26.3,31,34] if preview else [i/FPS for i in range(FPS*DURATION)]
    with sync_playwright() as p:
        b=browser(p)
        page=b.new_page(viewport={'width':w,'height':h})
        errors=[]
        page.on('pageerror',lambda e:errors.append(str(e)))
        page.on('console',lambda m:errors.append(m.text) if m.type=='error' else None)
        page.goto((ROOT/'tools/reel.html').as_uri()+'?capture')
        page.evaluate('document.fonts.ready')
        page.wait_for_timeout(650)
        timing=[]
        for i,t in enumerate(ticks):
            if errors: raise RuntimeError(errors)
            state=page.evaluate('(time)=>window.renderAt(time)',t)
            timing.append(state)
            base='sample' if preview else 'frame'
            dest=WORK/'frames'/f'{base}{i:04d}.jpg'
            if not dest.exists() or preview or '--replace' in sys.argv:
                page.screenshot(path=dest,type='jpeg',quality=95)
            if i%60==0: print(f'{i}/{len(ticks)}',flush=True)
        if not preview:
            (WORK/'timing.json').write_text(json.dumps(timing),encoding='utf8')
        b.close()
def ffmpeg():
    return os.environ.get('FFMPEG') or shutil.which('ffmpeg') or str(next(WORK.glob('video/**/ffmpeg*.exe')))
def encode():
    from score import compose
    compose(WORK,FPS)
    Path('media').mkdir(exist_ok=True)
    subprocess.run([ffmpeg(),'-hide_banner','-loglevel','error','-y','-framerate',str(FPS),
        '-i','.work/frames/frame%04d.jpg','-i','.work/score.wav','-c:v','libx264',
        '-crf','21','-preset','medium','-threads','6','-pix_fmt','yuv420p','-colorspace','bt709','-color_trc','bt709',
        '-color_primaries','bt709','-vf','scale=in_color_matrix=bt601:out_color_matrix=bt709:in_range=full:out_range=tv',
        '-c:a','aac','-b:a','192k','-shortest','-movflags','+faststart','media/rescue.mp4'],check=True)
if __name__=='__main__':
    if '--encode' not in sys.argv:
        capture('--preview' in sys.argv)
    if '--preview' not in sys.argv and '--frames' not in sys.argv:
        encode()
