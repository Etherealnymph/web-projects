"""Write an offline, single-file copy of the browser app. Standard library only."""
from base64 import b64encode
from pathlib import Path
import re

ROOT = Path(__file__).resolve().parent.parent

def read(name):
    return (ROOT / name).read_text(encoding='utf-8')

def data(name, mime):
    return 'data:' + mime + ';base64,' + b64encode((ROOT / name).read_bytes()).decode('ascii')

def assemble():
    html = read('index.html')
    css = read('style.css')
    html = html.replace('<link rel="stylesheet" href="style.css">', '<style>\n' + css + '\n</style>')
    # The SVG serves as both the favicon and the header mark in this version.
    html = re.sub(r'  <link rel="icon" href="assets/app.ico" sizes="any">\s*', '', html)
    html = html.replace('assets/mark.svg', data('assets/mark.svg', 'image/svg+xml'))
    scripts = re.findall(r'<script defer src="(.*?)"></script>',html)
    assert scripts and scripts[-1] == 'app.js'
    js = '\n'.join(read(name) for name in scripts)
    assert '</script' not in js.lower()
    html = re.sub(r'  <script defer src=".*?"></script>\n', '', html)
    html = html.replace('</body>', '<script>\n'+js+'\n</script>\n</body>')
    assert not re.search(r'(?:src|href)="(?!data:)', html)
    return html

if __name__=='__main__':
    target = ROOT/'Cellarium.html'
    target.write_text(assemble(), encoding='utf-8',newline='\n')
    print(f'{target.name} · {target.stat().st_size:,} bytes')
