"""Offline browser tests using actual bundled update clients, local manifests and mocked failures."""
from pathlib import Path
import json, mimetypes, sys
from urllib.parse import unquote, urlsplit
from playwright.sync_api import sync_playwright, expect

ROOT=Path(__file__).resolve().parents[2]
ORIGIN='https://suite.test/web-projects/'
OFFICIAL='https://etherealnymph.github.io/web-projects/'
PAGES={'FieldDrift':('field-drift','field-drift'),'SimQuest':('simquest','simquest'),
       'InkRun':('inkrun-online','inkrun'),'FolioNest':('FolioNest','folionest')}

def check(browser,name):
    folder,anchor=PAGES[name]
    endpoint='portal/updates/'+name+'.json'
    active=json.loads((ROOT / endpoint).read_text(encoding='utf-8'))
    ver=active['web']['version']
    state='current'
    requests=[]
    errors=[]
    def respond(route):
        url=route.request.url
        if not url.startswith(ORIGIN):
            return route.abort()
        path=unquote(urlsplit(url).path).removeprefix('/web-projects/')
        if path==endpoint:
            requests.append(state)
            if state=='offline':return route.abort()
            if state=='invalid':return route.fulfill(json={**active,'app':'Invalid'})
            if state=='invalid-date':return route.fulfill(json={**active,'published':'2026-02-30'})
            if state=='older':return route.fulfill(json={**active,'web':{'version':'0.8.1'}})
            if state=='new':
                return route.fulfill(json={**active,'web':{'version':'10.3.1'},'published':'2026-12-28','notes':'Release <b>sample</b>'})
        f=(ROOT/path).resolve()
        if ROOT not in f.parents or not f.is_file():return route.fulfill(status=404)
        mime={'.js':'text/javascript','.mjs':'text/javascript','.css':'text/css','.json':'application/json','.wasm':'application/wasm'}.get(f.suffix)
        mime=mime or mimetypes.guess_type(f.name)[0] or 'application/octet-stream'
        if mime.startswith('text/'):mime+='; charset=utf-8'
        route.fulfill(body=f.read_bytes(),content_type=mime)
    p=browser.new_page(viewport={'width':390,'height':844},has_touch=True)
    p.set_default_timeout(8000)
    p.on('pageerror',lambda e:errors.append(str(e)))
    p.context.route('**/*',respond)
    p.add_init_script("window.openCalls=[];window.open=(...args)=>{openCalls.push(args);return null}")
    p.goto(ORIGIN+folder+'/index.html')
    if name=='InkRun':
        p.locator('[data-do="menu"]').first.click()
        p.locator('[data-a="settings"]').first.click()
    elif name=='FolioNest':
        p.get_by_role('button',name='设置',exact=True).first.click()
    else:
        p.locator('[data-do=settings]').first.click()
    start=p.locator(f'[data-eth-update="{name}"]')
    expect(start).to_be_visible()
    assert not requests
    assert start.get_attribute('data-installed')==ver
    dlg=p.locator('dialog[data-release-check]')
    def visible(phrase):
        expect(dlg).to_contain_text(phrase)
        expect(dlg).to_contain_text(ver)
        assert dlg.evaluate('d=>d.scrollWidth <= d.clientWidth + 2 && d.getBoundingClientRect().bottom <= innerHeight+1')
    def dismiss():
        dlg.get_by_role('button',name='关闭').click()
        expect(dlg).to_have_count(0)
    for state in ['current','older','invalid','invalid-date','offline','new']:
        start.click()
        if state in ('current','older'):
            visible('已是最新版本')
            assert '前往更新' not in dlg.inner_text()
        elif state=='new':
            visible('发现新版本 10.3.1')
            visible('2026-12-28')
            visible('Release <b>sample</b>')
            assert not dlg.locator('b').count() and not p.evaluate('openCalls.length')
            dlg.get_by_role('button',name='前往更新').click()
            assert p.evaluate('openCalls[0][0]')==OFFICIAL+'portal/downloads.html#'+anchor
            continue
        else:
            visible('检查更新失败')
            assert '前往更新' not in dlg.inner_text()
            state='current'
            dlg.get_by_role('button',name='重试').click()
            visible('已是最新版本')
        dismiss()
    assert len(requests)==9 and not errors,(requests,errors)
    p.close()
    print('PASS',name,ver,'current, older, invalid product/date, offline, retry, opt-in download',flush=True)

with sync_playwright() as pw:
    browser=pw.chromium.launch(channel='chrome',headless=True,args=['--disable-background-networking','--enable-unsafe-swiftshader'])
    try:
        for key in (sys.argv[1:] or PAGES):
            check(browser,key)
    finally:browser.close()

