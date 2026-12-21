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
def check_upgrade(page):
    do(page,'menu')
    act(page,'templates')
    act(page,'py')
    old=page.locator('#hintCode').text_content()
    def restore(text,dirty):
        page.evaluate("""([text,dirty])=>{
          const data=JSON.parse(localStorage.test);
          const tab=data.docs.find(t=>t.id===data.meta.active);
          Object.assign(tab,{name:'hello.py',text,dirty,sample:!dirty,hint:false});
          data.docs=[tab];data.meta.order=[tab.id];
          // Prevent the outgoing page's visibilitychange flush replacing the fixture.
          Ink.post=()=>{};
          localStorage.test=JSON.stringify(data);
        }""",[text,dirty])
        page.reload()
        page.locator('.cm-editor').wait_for()
    restore(old+'print(123)',True)
    assert page.inner_text('.tab.active .label')=='hello.py'
    assert 'print(123)' in page.inner_text('.cm-content')
    restore(old,False)
    assert page.inner_text('.tab.active .label')=='index.html'
    hint=page.locator('#hintCode')
    assert hint.is_visible()
    image(page,'night')
    sample=hint.text_content()
    do(page,'save')
    page.locator('#toast').wait_for()
    assert base64.b64decode(page.evaluate('lastSaved.data')).decode()==sample
    assert hint.is_hidden()
    do(page,'new')
    act(page,'ext-html')
    act(page,'create')
    assert hint.is_visible()
    do(page,'blank')
    assert hint.is_hidden() and page.inner_text('#measure')=='0 字符 · 0 B'
    do(page,'run')
    assert page.evaluate('lastPreview.html')==''

def test(page):
    image(page,'first')
    assert page.inner_text('.tab.active .label')=='index.html'
    assert page.inner_text('#run')=='运行'
    assert page.inner_text('#measure')=='0 字符 · 0 B'
    hint=page.locator('#hintCode')
    sample=hint.text_content()
    do(page,'run')
    assert page.evaluate('lastPreview.html')==sample
    assert hint.is_visible() and not page.locator('.tab.dirty').count()
    doc=page.evaluate("JSON.parse(localStorage.test).docs[0]")
    assert doc['hint'] and not doc['text']
    preview=page.context.browser.new_page(viewport=page.viewport_size,is_mobile=True,has_touch=True)
    preview.set_content(sample)
    assert preview.inner_text('h1')=='你好，世界！'
    image(preview,'postcard')
    for width,height in [(320,568),(760,320),(390,780)]:
        preview.set_viewport_size(dict(width=width,height=height))
        for button,mode in [('月夜','night'),('晨光','dawn'),('落日','')]:
            preview.get_by_role('button',name=button).tap()
            assert preview.evaluate('document.body.className')==mode
            assert preview.inner_text('[aria-pressed=true]')==button
            assert preview.evaluate('document.documentElement.scrollHeight<=innerHeight && document.documentElement.scrollWidth<=innerWidth')
    preview.close()
    # Tap deep in the scrolled example, then type at that exact offset.
    x,y=hint.evaluate("""e=>{
      const i=e.textContent.indexOf('日落时');
      const r=document.createRange();
      r.setStart(e.firstChild,i);r.setEnd(e.firstChild,i+1);
      e.scrollTop=r.getBoundingClientRect().top-innerHeight/2;
      const b=r.getBoundingClientRect();
      return [b.x+2,b.y+b.height/2];
    }""")
    page.touchscreen.tap(x,y)
    assert hint.is_hidden()
    page.keyboard.insert_text('测试')
    do(page,'run')
    edited=sample.replace('日落时','测试日落时',1)
    assert page.evaluate('lastPreview.html')==edited
    page.reload()
    page.locator('.cm-editor').wait_for()
    assert hint.is_hidden()
    do(page,'save')
    page.locator('#toast').wait_for()
    assert page.evaluate('window.lastSaved.name')=='index.html'
    assert base64.b64decode(page.evaluate('lastSaved.data')).decode()==edited
    image(page,'html')
    do(page,'new')
    act(page,'ext-py')
    image(page,'new')
    act(page,'create')
    do(page,'run')
    page.locator('#progress.ok').wait_for(timeout=35000)
    assert '总和 33' in page.inner_text('#output')
    image(page,'output')
    do(page,'dismissOutput')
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
    check_upgrade(page)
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

