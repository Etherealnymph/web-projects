"""Exercise the editing UI in mobile Chromium with an isolated, in-memory Android bridge."""
from screen import *
from playwright.sync_api import expect
import json
def active(page):
    # Cursor and scroll events have their own debounce in addition to text changes.
    page.wait_for_timeout(1100)
    return page.evaluate("()=>{const m=JSON.parse(localStorage.getItem('test'));return m.docs.find(d=>d.id===m.meta.active)}")
def new(page,name):
    do(page,'new')
    page.fill('#filename',name)
    act(page,'create')
    page.wait_for_timeout(250)
def check_fit(page):
    for sel in ['.top','.actions','.stats','#format:not([hidden])','.sheet-head']:
        elem=page.locator(sel)
        if elem.count() and elem.is_visible():
            diff=elem.evaluate('el=>el.scrollWidth-el.clientWidth')
            assert diff<=1,(sel,diff,page.viewport_size)
def run_tests(p):
    new(p,'多文件.abc')
    p.keyboard.insert_text('line 1\nline 2')
    p.wait_for_timeout(750)
    assert active(p)['text']=='line 1\nline 2'
    do(p,'tools');act(p,'store')
    assert p.input_value('#snippetBody')=='line 1\nline 2'
    p.fill('#snippetName','<img src=x onerror=alert(7)>')
    act(p,'keep')
    new(p,'other.js')
    do(p,'menu');act(p,'snippets')
    assert p.locator('#sheet img').count()==0
    act(p,'i0')
    p.wait_for_timeout(700)
    assert active(p)['text']=='line 1\nline 2'
    do(p,'undo')
    expect(p.locator('.cm-content')).to_have_text('')
    do(p,'redo')
    p.wait_for_timeout(750)
    assert active(p)['text'].endswith('line 2')
    do(p,'find');p.locator('input[name=search]').fill('line')
    p.locator('input[name=replace]').fill('var')
    p.locator('button[name=replaceAll]').click()
    p.keyboard.press('Escape');p.wait_for_timeout(750)
    assert active(p)['text']=='var 1\nvar 2',active(p)
    assert p.locator('#keys').is_visible()
    do(p,'tools');act(p,'keys')
    assert p.locator('#keys').is_hidden()
    do(p,'tools');act(p,'keys')
    p.locator('[data-key-index="1"]').click()
    p.locator('[data-key-index="2"]').click()
    assert active(p)['text']=='var 1\nvar 2'
    new(p,'doc.docx')
    p.keyboard.insert_text('你好 ABC')
    p.keyboard.press('Control+a')
    do(p,'bold')
    do(p,'color');act(p,'#165dd4')
    p.wait_for_timeout(600)
    marks=active(p)['marks']
    assert len(marks)==1 and marks[0]['b'] and marks[0]['color']=='#165dd4',marks
    do(p,'undo');p.wait_for_timeout(600);assert 'color' not in active(p)['marks'][0]
    do(p,'redo');p.wait_for_timeout(600);assert active(p)['marks'][0]['color']=='#165dd4'
    do(p,'save')
    p.wait_for_timeout(180)
    data=base64.b64decode(p.evaluate('window.lastSaved.data'))
    import docx,io
    r=docx.Document(io.BytesIO(data)).paragraphs[0].runs[0]
    assert r.bold and str(r.font.color.rgb)=='165DD4' and r.text=='你好 ABC'
    do(p,'saveAs') if p.locator('[data-do=saveAs]').count() else do(p,'run')
    p.fill('#filename','拷贝.md')
    act(p,'go')
    p.wait_for_timeout(450)
    assert base64.b64decode(p.evaluate('window.lastSaved.data')).decode()=='你好 ABC'
    assert p.inner_text('#type')=='Markdown'
    new(p,'cycle.js')
    do(p,'blank')
    p.keyboard.insert_text('while(true) {}')
    do(p,'run');p.wait_for_timeout(400);do(p,'run')
    assert '已停止' in p.inner_text('#progress')
    do(p,'dismissOutput')
    do(p,'menu');act(p,'settings')
    act(p,'theme-dark')
    p.locator('[data-option=ui]').evaluate("el=>{el.value='18';el.dispatchEvent(new Event('input'))}")
    act(p,'width-360')
    do(p,'dismiss')
    for width,height in [(320,640),(360,320),(412,420),(820,390),(1050,810)]:
        p.set_viewport_size(dict(width=width,height=height));p.wait_for_timeout(300)
        check_fit(p)
    p.set_viewport_size(dict(width=320,height=640))
    new(p,'page.html')
    check_fit(p)
    image(p,'small')
    p.wait_for_timeout(750)
    p.reload();p.locator('.cm-editor').wait_for()
    assert p.locator('html').get_attribute('data-theme')=='dark'
    expect(p.locator('.tab.active')).to_contain_text('page.html')
    labels=p.locator('.tab .label').all_text_contents()
    neighbor=labels[labels.index('page.html')+1]  # tabs are sorted by name
    p.locator('.tab.active .closeTab').click()
    act(p,'drop')
    expect(p.locator('.tab.active .label')).to_have_text(neighbor)
    expect(p.locator('.tab .label')).to_have_text([n for n in labels if n!='page.html'])
    print('PASS snippets, formatting, undo, replace, stop, narrow screens, restored theme and tabs',flush=True)
if __name__=='__main__':
    server,site=local()
    with sync_playwright() as pw:
        p,browser,errors=launch(pw,site,width=360,height=770)
        try:
            run_tests(p)
            assert not errors,errors
        except Exception:
            image(p,'ui-error')
            print(p.inner_text('body')[-375:],flush=True)
            raise
        finally:browser.close()
    server.shutdown()
