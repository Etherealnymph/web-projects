from worker import local, sync_playwright
from pathlib import Path
import base64,subprocess
fixtures=['web-test.doc','web-test.docx']
mock="""(() => {
 const state=JSON.parse(localStorage.getItem('test') || '{"docs":[],"meta":null}');
 const store=new Map(state.docs.map(t=>[t.id,t]));
 window.Ink={post(raw){
   const r=JSON.parse(raw);
   const done=v=>queueMicrotask(()=>inkReceive({...v,id:r.id}));
   if(r.op==='init')return done(state);
   if(r.op==='session'){
     r.docs.forEach(t=>store.set(t.id,t));state.meta=r.meta;
     state.docs=r.meta.order.map(k=>store.get(k));localStorage.setItem('test',JSON.stringify(state));return done({});
   }
   if(r.op==='save'){window.lastSaved=r;return done({name:r.name,uri:'content://test/'+encodeURIComponent(r.name),hash:'test'});}
   if(r.op==='open')return done({files:window.mockFiles||[]});
   if(r.op==='preview'||r.op==='browser')window.lastPreview=r;
   if(r.id)done({});
 }};
})();"""
def image(page,name): page.screenshot(path='.work/'+name+'.png')
def launch(pw,site,width=390,height=830):
    browser=pw.chromium.launch(channel='chrome',headless=True)
    page=browser.new_page(viewport=dict(width=width,height=height),is_mobile=True,has_touch=True)
    page.set_default_timeout(8500)
    errors=[]
    def err(e): print('UI ERROR',str(e)[:400],flush=True);errors.append(str(e))
    page.on('pageerror',err)
    page.on('console',lambda m:print('console',m.type,m.text[:170],flush=True) if m.type in ['error','warning'] else None)
    page.add_init_script(mock)
    page.goto(site)
    page.wait_for_timeout(700)
    return page,browser,errors
def do(page,a): page.locator('[data-do="'+a+'"]').first.click()
def act(page,a):page.locator('[data-a="'+a+'"]').first.click()
def test(page):
    image(page,'first')
    assert page.locator('.cm-line').count()
    do(page,'run')
    page.locator('#progress.ok').wait_for(timeout=35000)
    assert '总和 33' in page.inner_text('#output')
    image(page,'output')
    do(page,'dismissOutput')
    do(page,'new')
    act(page,'ext-html')
    page.check('#seed')
    image(page,'new')
    act(page,'create')
    do(page,'save')
    page.locator('#toast').wait_for()
    assert page.evaluate('window.lastSaved.name')=='index.html'
    do(page,'run')
    assert '<h1>' in page.evaluate('lastPreview.html')
    image(page,'html')
    do(page,'new')
    page.fill('#filename','草稿.custom')
    act(page,'create')
    page.keyboard.insert_text('这是未保存的草稿ABC')
    page.wait_for_timeout(1200)
    page.reload()
    page.wait_for_timeout(500)
    assert '这是未保存的草稿ABC' in page.inner_text('.cm-content')
    assert page.locator('#tabs .tab').count()==3
    do(page,'menu')
    act(page,'settings')
    act(page,'theme-dark')
    image(page,'settings')
    do(page,'dismiss')
    do(page,'select')
    page.wait_for_timeout(300)
    image(page,'night')
    do(page,'find')
    page.wait_for_timeout(300)
    image(page,'search')
    page.keyboard.press('Escape')
    if all(Path('.work',n).is_file() for n in fixtures):
        page.evaluate('data=>window.mockFiles=data',[dict(name=n,uri='content://test/'+n,hash='hash',data=base64.b64encode(Path('.work',n).read_bytes()).decode()) for n in fixtures])
        do(page,'open')
        page.wait_for_timeout(350)
        assert page.inner_text('#sheetTitle')=='Word 文档编辑',page.inner_text('#sheetBody')
        do(page,'dismiss')
        assert 'InkRun 文档样本' in page.inner_text('.cm-content')
        image(page,'docx')
        do(page,'save')
        act(page,'go')
        data=page.evaluate('lastSaved.data')
        Path('.work/copy.docx').write_bytes(base64.b64decode(data))
        page.locator('[role=tab]').nth(3).click()
        assert 'InkRun 编辑文档' in page.inner_text('.cm-content')
        do(page,'save')
        act(page,'go')
        Path('.work/copy.doc').write_bytes(base64.b64decode(page.evaluate('lastSaved.data')))
    print('UI tests passed',flush=True)
if __name__=='__main__':
    subprocess.run(['node','tests/documents.mjs'],check=True)
    server,site=local()
    with sync_playwright() as pw:
        page,browser,errors=launch(pw,site)
        try:
            test(page)
            assert not errors,errors
        except Exception:
            image(page,'error')
            print(page.inner_text('body')[:440],flush=True)
            raise
        finally:browser.close()
    server.shutdown()

