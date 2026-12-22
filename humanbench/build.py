"""Build the portable HTML. With --icon also render the six ICO layers."""
from pathlib import Path
from base64 import b64encode
import sys

root = Path(__file__).resolve().parent
out = root / 'outputs' / '20261222-humanbench'
out.mkdir(exist_ok=True, parents=True)
logo = (root / 'icon.svg').read_bytes()
if '--icon' in sys.argv:
    from playwright.sync_api import sync_playwright
    import io
    from PIL import Image
    with sync_playwright() as p:
        browser = p.chromium.launch()
        tab = browser.new_page(viewport={'width':1024,'height':1024})
        tab.set_content('<style>body{margin:0}</style>'+logo.decode())
        data = tab.screenshot(omit_background=True)
        browser.close()
    im = Image.open(io.BytesIO(data)).convert('RGBA')
    im.save(root / 'favicon.ico', sizes=[(s,s) for s in (256,128,64,48,32,16)])
if '--icon-only' not in sys.argv:
    html = (root / 'index.html').read_text(encoding='utf-8')
    html = html.replace('<link rel="stylesheet" href="style.css">','<style>\n'+(root/'style.css').read_text(encoding='utf-8')+'\n</style>')
    for name in ('questions.js','app.js'):
        html = html.replace(f'<script src="{name}"></script>', '<script>\n'+(root/name).read_text(encoding='utf-8')+'\n</script>')
    for name, mime in [('icon.svg','svg+xml'),('brain.png','png')]:
        uri = f'data:image/{mime};base64,' + b64encode((root / name).read_bytes()).decode()
        html = html.replace('"'+name+'"','"'+uri+'"')
    (out / 'Humanbench.html').write_text(html, encoding='utf-8')
