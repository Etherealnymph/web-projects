"""Switch from code before delayed completion runs. The next tab has no completion field."""
import base64
from screen import local, launch, sync_playwright, do
from playwright.sync_api import expect

server, site = local()
try:
    with sync_playwright() as pw:
        p,browser,errors = launch(pw,site,width=390,height=710)
        p.on('pageerror',lambda exc:print(exc.stack[:800],flush=True))
        p.evaluate('files=>{window.mockFiles=files}',[
            dict(uri='content://test/'+name,name=name,hash=name,data=base64.b64encode(text.encode()).decode())
            for name,text in [('draft.py','alpha = 1\n'),('notes.txt','保留我的内容'),('notes.md','==高亮==')]])
        do(p,'open')
        def tab(name):
            p.locator('[data-do=select]').filter(has_text=name).evaluate('b=>b.click()')
        for name in ('notes.txt','notes.md','notes.txt'):
            tab('draft.py')
            body=p.locator('.cm-content')
            body.focus()
            p.keyboard.press('Control+End')
            p.keyboard.insert_text('alp')
            tab(name)
            p.wait_for_timeout(145)
            expect(body).to_have_text('保留我的内容' if name=='notes.txt' else '==高亮==')
            assert p.locator('.cm-tooltip-autocomplete').count()==0
        assert not errors,errors
        print('PASS pending completion cancelled across code, plain text and Markdown tabs')
        browser.close()
finally:
    server.shutdown()
