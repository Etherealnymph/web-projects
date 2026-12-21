"""In-memory conversations and the native bridge, without a real API account."""
from pathlib import Path
import os
from screen import local, sync_playwright, launch, act, do, image
from playwright.sync_api import expect

os.chdir(Path(__file__).resolve().parents[1])
server,site=local()
with sync_playwright() as pw:
    p,browser,errors=launch(pw,site)
    try:
        p.evaluate("""()=>{
          const forward=Ink.post
          window.sent=[];window.cancelled=[]
          Ink.post=raw=>{
            const r=JSON.parse(raw)
            if(r.op==='cancelChat'){cancelled.push(r.request);return}
            if(r.op!=='chat')return forward(raw)
            sent.push(r)
            if(!r.messages.at(-1).content.startsWith('slow'))
               queueMicrotask(()=>inkReceive({id:r.id,content:'reply to '+r.messages.at(-1).content.slice(0,22)}))
          }
        }""")
        q=p.locator('#aiQuestion')
        sel=p.locator('.conversation-picker')
        confirm=p.locator('.conversation-confirm')
        def send(text):
            q.fill(text);act(p,'send')
            if not text.startswith('slow'):expect(q).to_have_value('')
        def choose(at):
            sel.select_option(index=at)
        def new():
            p.locator('.conversation-new').click()
        def erase():
            p.locator('.conversation-delete').click()
            expect(confirm).to_be_visible()
        def yes():
            p.locator('.conversation-remove').click()
            expect(confirm).to_have_count(0)
        def body():
            return p.evaluate("""document.querySelector('#sheet').innerHTML + '\\n'+
              [...document.querySelectorAll('#sheet input,#sheet textarea')].map(e=>e.value).join(' ')""")
        do(p,'menu');act(p,'chat')
        p.fill('#aiURL','https://api.example.invalid/v1')
        p.fill('#aiModel','sample')
        p.fill('#aiKey','private-in-test')
        act(p,'save')
        p.check('#includeCode')
        send('first-hidden-text')
        assert '<!doctype html>' in p.evaluate('sent[0].messages.at(-1).content')
        q.fill('draft-of-first')
        p.select_option('#aiLang','cpp')
        new()
        expect(q).to_have_value('')
        assert not p.is_checked('#includeCode')
        send('second-public-test')
        assert 'first-hidden-text' not in p.evaluate('JSON.stringify(sent[1].messages)')
        assert '<!doctype html>' not in p.evaluate('JSON.stringify(sent[1].messages)')
        q.fill('second draft')
        image(p,'threads')
        choose(0)
        expect(q).to_have_value('draft-of-first')
        assert p.locator('#aiLang').input_value()=='cpp'
        erase()
        assert p.evaluate("document.activeElement.classList.contains('conversation-keep')")
        p.keyboard.press('Escape')
        expect(q).to_have_value('draft-of-first')
        erase()
        for w,h in [(320,568),(568,195),(750,400),(390,770)]:
            p.set_viewport_size(dict(width=w,height=h))
            p.wait_for_timeout(120)
            assert confirm.evaluate("""d=>{
              const r=d.getBoundingClientRect(),a=[...d.querySelectorAll('button')]
              return r.top>=0&&r.left>=0&&Math.abs(r.left+r.right-innerWidth)<2&&Math.abs(r.top+r.bottom-innerHeight)<2&&
                 d.scrollWidth<=d.clientWidth&&a.every(b=>{
                   const x=b.getBoundingClientRect()
                   return x.bottom<=innerHeight&&b.contains(document.elementFromPoint(x.x+x.width/2,x.y+x.height/2))
                 })
            }"""),(w,h)
        image(p,'thread-confirm')
        yes()
        assert 'first-hidden-text' not in body() and 'draft-of-first' not in body()
        expect(q).to_have_value('second draft')
        send('second follow-up')
        request=p.evaluate('sent.at(-1).messages')
        assert len(request)==4 and 'second-public-test' in str(request) and 'first-hidden-text' not in str(request)
        new()
        send('slow-should-disappear')
        expect(p.locator('#cancelAI')).to_be_visible()
        erase();yes()
        assert p.evaluate('cancelled[0]===sent.at(-1).id')
        p.evaluate("inkReceive({id:sent.at(-1).id,content:'late-must-not-render'})")
        send('after-late-reply')
        assert 'slow-should-disappear' not in body() and 'late-must-not-render' not in body()
        assert 'slow-should-disappear' not in p.evaluate('JSON.stringify(sent.at(-1).messages)')
        assert p.locator('.conversation-picker option').count()==1
        erase();yes()
        assert 'after-late-reply' not in body()
        assert 'second-public-test' not in body()
        send('final-only')
        assert len(p.evaluate('sent.at(-1).messages'))==2
        assert 'private-in-test' not in p.evaluate('JSON.stringify(localStorage)')
        assert 'final-only' not in p.evaluate('JSON.stringify(localStorage)')
        act(p,'config');act(p,'forget');yes()
        do(p,'menu');act(p,'chat')
        assert p.input_value('#aiKey')==p.input_value('#aiModel')==p.input_value('#aiURL')==''
        assert 'final-only' not in body()
        assert not errors,errors
        print('PASS thread isolation, attachments, drafts, deletion, cancellation, stale replies, empty chat, forget connection')
    finally:
        browser.close()
        server.shutdown()
