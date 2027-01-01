"""Install (with --write) or check long-press guards across the four sibling sites.

The main game site owns game-controls.js. Portable HTML, games with a private
HTTP root, and pages copied into separate app packages cannot rely on paths
outside their folder. Keep those pages self-contained.
"""
import argparse
from pathlib import Path
import re
from urllib.parse import urlsplit

projects = Path(__file__).resolve().parents[1]
games = projects.parent / 'web-games'
education = projects.parent / 'web-education'
assets = projects.parent / 'web-assets'
source = (games / 'game-controls.js').read_text(encoding='utf8').strip()
inline = '<script data-game-controls>\n' + source + '\n</script>'
marker = re.compile(r'<script data-game-controls(?: src="[^"]+")?>.*?</script>', re.S)


def targets():
    # Include standalone editions and the secondary lab/model pages.
    portable = {'breakwater', 'cat-playground', 'cellarium', 'emberfall',
                'lucky-slots', 'lunar-descent', 'mini-world', 'riftwing',
                'simquest', 'starbloom', 'war-simulator'}
    for page in sorted(games.glob('*/*.html')):
        if page.name == 'luoshen.html':  # redirect to Mini World
            continue
        yield page, None if page.parent.name in portable else '../game-controls.js'
    yield games / 'island-command/models/index.html', '../../game-controls.js'
    yield projects / 'portal/games.html', '../PocketArcade/web/game-controls.js'
    for name in ('web', 'tablet/web'):
        root = projects / 'PocketArcade' / name
        yield root / 'index.html', 'game-controls.js'
        for page in sorted((root / 'extra').rglob('*.html')):
            yield page, '../game-controls.js' if page.parent == root / 'extra' else None
    for site, folder in [('web-education', 'field-drift'), ('web-assets', 'virworld')]:
        for page in sorted((projects.parent / site / folder).glob('*.html')):
            yield page, None
    # The arcade also lists games and simulators outside the Games category.
    for name in ('number-sense-trainer', 'ecosystem-simulator', 'vocabulary-quiz-180', 'logic-loom'):
        yield education / name / 'index.html', None
    yield projects / 'stock-trading-simulator/stock-trading-simulator.html', None
    for name in ('hust-coaster', 'uestc-campus', 'uestc-shahe', 'zhuhai-no1', 'zju-zijingang', 'zju-yuquan'):
        yield assets / name / 'index.html', '../campus-ride/game-controls.js'


def check_entries(pages):
    playable = {page.resolve() for page, _ in pages}
    for folder in ('web', 'tablet/web'):
        links = (projects / 'PocketArcade' / folder / 'links.txt').read_text(encoding='utf8')
        for line in links.splitlines()[1:]:  # first entry is the author's home
            url = urlsplit(line)
            if url.hostname != 'etherealnymph.github.io':
                continue
            page = (projects.parent / url.path.lstrip('/')).resolve()
            if page == games / 'mini-world/luoshen.html':
                assert 'url=index.html?world=luoshen' in page.read_text(encoding='utf8')
                page = page.with_name('index.html')
            if page not in playable:
                raise ValueError(f'Unprotected arcade entry: {page}')


def sync(write):
    changed = []
    def update(path, content):
        if not path.exists() or path.read_text(encoding='utf8') != content:
            changed.append(str(path))
            if write:
                newline = '\r\n' if path.exists() and b'\r\n' in path.read_bytes() else '\n'
                path.write_text(content, encoding='utf8', newline=newline)

    for name in ('web', 'tablet/web'):
        update(projects / 'PocketArcade' / name / 'game-controls.js', source + '\n')
    update(assets / 'campus-ride/game-controls.js', source + '\n')
    pages = list(targets())
    check_entries(pages)
    # Keep the self-contained number trainer protected when rebuilt.
    templates = [(education / 'number-sense-trainer/shell.html', None)]
    for path, src in pages + templates:
        html = path.read_text(encoding='utf8')
        tag = f'<script data-game-controls src="{src}"></script>' if src else inline
        if marker.search(html):
            html = marker.sub(lambda _: tag, html)
        else:
            html = re.sub(r'([ \t]*)</head>', lambda m: m[1] + tag + '\n' + m[0], html, count=1)
        if html.count('<script data-game-controls') != 1:
            raise ValueError(path)
        update(path, html)
    if changed and not write:
        raise SystemExit('Stale game controls. Run with --write:\n' + '\n'.join(changed))
    print(f'Checked {len(pages)} game pages, updated {len(changed)} files.')


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--write', action='store_true')
    sync(parser.parse_args().write)
