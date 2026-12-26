"""Build new Suite icons. Requires Pillow, resvg-py and numpy."""
from pathlib import Path
from io import BytesIO
import os
import numpy as np
import resvg_py
from PIL import Image
BASE=Path(__file__).resolve().parents[1]
DRAW={
'Update':'<path d="M81 31A36 36 0 1 0 85 63M83 12V34H61M49 26V68L32 51M49 68L66 51" fill="none" stroke="currentColor" stroke-width="11" stroke-linecap="round" stroke-linejoin="round"/>',
'FieldDrift':'<path d="M8 43L87 10Q95 7 91 16L67 86Q65 92 60 85L44 63L24 77L29 57L68 29L30 52L9 49Q2 46 8 43Z"/><path d="M9 69L22 61M16 89L39 75" fill="none" stroke="currentColor" stroke-width="6" stroke-linecap="round"/>',
'Starbloom':'<path fill-rule="evenodd" d="M50 6C63 6 66 28 66 29C75 20 93 24 94 37C95 50 77 54 73 55C89 67 83 86 68 86C58 86 52 75 50 70C46 81 32 94 21 84C10 74 19 61 27 55C10 54 2 42 7 31C13 20 26 22 34 29C34 16 40 6 50 6Z M50 28Q47 44 31 47Q46 50 50 66Q54 50 69 47Q53 44 50 28Z"/>',
'TaskHarbor':'<path fill-rule="evenodd" d="M50 5Q67 13 90 18V44Q90 76 50 95Q10 76 10 44V18Q32 13 50 5Z M16 46V54H34L40 44L51 72L63 46L68 54H84V46H73L62 28L51 51L41 24L29 46Z"/>',
'SakuraRoute':'<path fill-rule="evenodd" d="M50 11Q65 -1 70 17L65 33Q86 20 94 36L90 44L94 51Q91 64 70 57Q88 72 76 85L66 84L60 91Q48 88 50 69Q46 91 33 90L29 84L20 84Q10 72 31 57Q10 62 6 50L10 43L6 35Q16 21 35 33Q23 14 40 6Z M43 33A12 12 0 1 0 58 54L73 70L79 63L64 49A12 12 0 0 0 43 33Z"/>'
}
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
if __name__=='__main__':
    for name,folder in zip([n for n in DRAW if n!='Update'],['field-drift','starbloom','TaskHarbor','SakuraRoute']):
        draw(name,BASE/folder/'art')
    draw('Update',BASE/'SuiteKit/.work/update-dev')
    (BASE/'SuiteKit/updates/Update.ico').write_bytes((BASE/'SuiteKit/.work/update-dev/Update.ico').read_bytes())
