"""Build exact allowlists from the two clients and catch stale four-site URLs."""
from pathlib import Path
from urllib.parse import urlsplit
import re,sys
root=Path(__file__).resolve().parents[1]
sites=root.parents[1]
base='https://etherealnymph.github.io/'
clients=[root/'web']
if (root/'tablet/web').is_dir():clients.append(root/'tablet/web')
for web in clients:
    tablet=web.parent.name=='tablet'
    paths=re.findall(r"^    \['[^']+','([^']+)'",(web/'online.js').read_text(encoding='utf8'),re.M)
    urls=[base+'web-projects/index.html']
    missing={'web-games/'+d.name for d in (sites/'web-games').glob('*') if d.is_dir() and (d/'index.html').is_file() and not d.name.startswith('.')}
    if tablet:missing.discard('web-games/lucky-slots')
    for i,path in enumerate(paths):
        assert re.fullmatch('[A-Za-z0-9./_-]+',path) and '..' not in path
        if '.' not in path.split('/')[0]:
            missing.discard(path)
            target=path if path.endswith('.html') else path+'/index.html'
            assert path.split('/')[0] in ('web-games','web-projects','web-assets','web-education')
            if (sites/'web-games').exists():
                assert (sites/target).is_file(),target
                assert all(p.name in {v.name for v in p.parent.iterdir()} for p in [sites/target,*list((sites/target).parents)[:len(target.split('/'))-1]]),target
            url=base+target
        else:url='https://'+path
        urls.append(url)
        if path in ('web-games/mistport','web-games/frostblade','web-games/cloudbanner'):
            assert (web/'extra'/path.split('/')[1]/'keyart.webp').is_file()
        else:assert (web/'covers/web'/f'{i}.svg').is_file(),(i,path)
    assert not missing,'Online catalog lacks '+', '.join(sorted(missing))
    assert len(urls)==len(set(urls))
    links=('\n'.join(urls)+'\n').encode('ascii')
    if '--check' not in sys.argv:(web/'links.txt').write_bytes(links)
    assert (web/'links.txt').read_bytes()==links, web/'links.txt'
    hosts=sorted({'https://'+urlsplit(u).netloc for u in urls})
    html=web/'index.html'
    policy="frame-src 'self' "+' '.join(hosts)
    page=re.sub(r"(?:frame-src [^;]+; )?connect-src 'self'",policy+"; connect-src 'self'",html.read_text('utf8'))
    if '--check' not in sys.argv:html.write_text(page,encoding='utf8',newline='\n')
    assert page==html.read_text('utf8'),html
    print(web,len(paths),'entries',sum(u.startswith(base) for u in urls)-1,'first-party')
