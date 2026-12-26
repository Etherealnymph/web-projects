"""Open the exported portal's internal entries on a simulated Pages origin. No external responses."""
from argparse import ArgumentParser
import json
from pathlib import Path
from urllib.parse import urlsplit, urljoin, unquote
from playwright.sync_api import sync_playwright

BASE = 'https://etherealnymph.github.io/web-projects/'

def entries(root):
    src=(root/'portal/assets/catalog.js').read_text('utf-8-sig')
    catalog=json.JSONDecoder().raw_decode(src[src.index('['):])[0]
    starts={'PocketArcade/web/index.html','life-guide/book/index.html','portal/search.html',
            'portal/games.html','portal/books.html','portal/projects.html'}
    for section in catalog:
        for card in section['cards']:
            for link in card['entries']:
                url=urljoin(BASE,link['href']).split('#')[0]
                if url.startswith(BASE):
                    starts.add(url[len(BASE):])
    return sorted(starts)

def check(browser,root,assets,path,mobile):
    errors,requests=[],set()
    def serve(route):
        url=route.request.url
        if url.startswith(BASE):
            rel=unquote(urlsplit(url[len(BASE):]).path)
            if not rel or rel.endswith('/'):
                rel+='index.html'
            if rel in assets:
                return route.fulfill(path=root/rel)
            if rel+'/index.html' in assets:
                return route.fulfill(status=301,headers={'Location':url+'/'})
            errors.append('missing '+rel[:120])
            return route.fulfill(status=404,body='missing')
        if url.startswith(('blob:','data:')):
            return route.continue_()
        if urlsplit(url).netloc==urlsplit(BASE).netloc and not url.endswith('/favicon.ico'):
            errors.append('outside project path '+url[:120])
        return route.abort()
    def observe(response):
        if response.url.startswith(BASE):
            requests.add(response.url)
            if response.status>=400:
                errors.append('HTTP %d '%response.status+response.url[len(BASE):][:120])
    context=browser.new_context(viewport={'width':390,'height':844} if mobile else {'width':1250,'height':810},
                                color_scheme='dark',has_touch=mobile,accept_downloads=False,service_workers='block')
    context.route('**/*',serve)
    context.route_web_socket('**/*',lambda ws:ws.close())
    page=context.new_page()
    page.on('pageerror',lambda error:errors.append(str(error)[:140]))
    page.on('response',observe)
    try:
        page.goto(urljoin(BASE,path),wait_until='domcontentloaded',timeout=25000)
        page.wait_for_timeout(1600 if path.startswith(('FolioNest/','inkrun-online/','field-drift/','OrbitPix/','starbloom/')) else 550)
        if not page.evaluate("document.body && (document.body.innerText.length+document.querySelectorAll('img,svg,canvas,iframe').length)"):
            errors.append('blank page')
        if not page.url.startswith(BASE):
            errors.append('left the project')
    except Exception as exc:
        errors.append(str(exc).splitlines()[0][:148])
    finally:
        context.unroute_all(behavior='wait')
        context.close()
    return len(requests),list(dict.fromkeys(errors))

def main():
    parser=ArgumentParser(description=__doc__)
    parser.add_argument('export',type=Path,help='Directory created by pages.py --export')
    parser.add_argument('--mobile',action='store_true')
    parser.add_argument('--browser',default='chrome',choices=['chrome','msedge','chromium'])
    options=parser.parse_args()
    root=options.export.resolve(strict=True)
    if (root/'.git').exists() or not (root/'.nojekyll').is_file():
        parser.error('Expected a separate static export, outside a development checkout')
    assets={f.relative_to(root).as_posix() for f in root.rglob('*') if f.is_file() and
            not f.is_symlink() and f.resolve().is_relative_to(root) and
            not any(k.startswith('.') for k in f.relative_to(root).parts)}
    starts=entries(root)
    print('Checking',len(starts),'internal entries on simulated Pages host. External services blocked.',flush=True)
    bad=total=0
    with sync_playwright() as pw:
        with pw.chromium.launch(channel=options.browser,headless=True,
             args=['--enable-unsafe-swiftshader','--disable-background-networking','--no-first-run']) as b:
            for path in starts:
                n,errors=check(b,root,assets,path,options.mobile)
                total+=n
                if errors:
                    print('CHECK',path,errors[:5],flush=True)
                    bad+=1
                else:
                    print('PASS',path,n,'resources',flush=True)
    print(len(starts)-bad,'passed,',bad,'need attention,',total,'resource requests')
    return int(bool(bad))

if __name__=='__main__':
    raise SystemExit(main())
