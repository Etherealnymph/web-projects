"""Build the original transparent Cellarium mark and its Windows icon."""
from pathlib import Path
import re
import os
from PIL import Image, ImageDraw
import numpy as np

root = Path(__file__).resolve().parent.parent
out = root / 'assets'
out.mkdir(exist_ok=True)
# Separate wing tiles share a single gradient in drawing coordinates.
wing = 'M 12 12 C 31 12 43 26 43 44 C 43 47 41 49 38 49 C 16 49 6 36 6 18 C 6 14 8 12 12 12 Z'
tail = 'M 37 54 C 41 54 43 56 43 60 C 43 77 32 88 16 88 C 12 88 10 86 10 82 C 10 65 19 54 37 54 Z'
core = 'M 50 39 C 56 39 56 72 50 72 C 44 72 44 39 50 39 Z'
dot = 'M 50 26 C 56 26 56 35 50 35 C 44 35 44 26 50 26 Z'
svg = f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
  <defs>
    <linearGradient id="sky" gradientUnits="userSpaceOnUse" x1="6" y1="12" x2="94" y2="88">
      <stop stop-color="#009AE4"/><stop offset=".5" stop-color="#6C78D2"/><stop offset="1" stop-color="#9F50A3"/>
    </linearGradient>
  </defs>
  <path fill="url(#sky)" d="{wing} {tail} {core} {dot}
  {re.sub(r'(\d+) (\d+)',lambda m: str(100-int(m[1]))+' '+m[2],wing+" "+tail)}"/>
</svg>'''
(out / 'mark.svg').write_text(svg, encoding='utf-8')

def sample(path):
    coords = np.array([int(v) for v in re.findall(r'\d+', path)]).reshape(-1, 2)
    result = []
    for j in range(0, len(coords)-1, 3):
        a, b, c, d = coords[j:j+4]
        for t in np.linspace(0, 1, 100):
            result.append(tuple((a*(1-t)**3 + 3*b*t*(1-t)**2 + 3*c*t**2*(1-t) + d*t**3)*20.48))
    return result

mask = Image.new('L', (2048, 2048))
draw = ImageDraw.Draw(mask)
for part in [wing, tail, core, dot]:
    pts = sample(part)
    draw.polygon(pts, fill=255)
    if part in (wing, tail):
        draw.polygon([(2048-x, y) for x, y in pts], fill=255)

def layer(size):
    y, x = np.mgrid[0:size, 0:size]/(size-1)
    t = np.clip(.55*(x-.06)/.88 + .45*(y-.12)/.76, 0, 1)
    rgb = np.stack([np.interp(t, [0, .5, 1], triple) for triple in
                    [(0,108,159), (154,120,80), (228,210,163)]], axis=-1)
    im = Image.fromarray(np.round(rgb).astype('uint8'))
    im.putalpha(mask.resize((size, size), Image.Resampling.LANCZOS))
    return im

sizes = [(n,n) for n in (256,128,64,48,32,16)]
images = [layer(s[0]) for s in sizes]
images[0].save(out/'app.ico', sizes=sizes, append_images=images[1:])
check = Image.open(out/'app.ico')
assert check.ico.sizes() == set(sizes)
for w,h in sizes:
    im = check.ico.getimage((w,h))
    assert im.mode == 'RGBA'
    assert all(im.getpixel((x,y))[3] == 0 for x in (0,w-1) for y in (0,h-1))
if os.getenv('ICON_REF'):
    refs = Path(os.environ['ICON_REF'])
    check_image = Image.new('RGB', (800, 200), '#72F0DE')
    for i, source in enumerate([refs/'app.ico', refs/'deepseek.ico', refs/'perm_tool.ico', out/'app.ico']):
        icon = Image.open(source).convert('RGBA').resize((156,156))
        check_image.paste(icon, (i*200+22,22), icon)
    (root/'.work').mkdir(exist_ok=True)
    check_image.save(root/'.work'/'icons.png')
print('Validated', check.ico.sizes())
