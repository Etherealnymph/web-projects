from screen import *
from playwright.sync_api import expect
server,site=local()
with sync_playwright() as pw:
    p,browser,errors=launch(pw,site)
    try:
        def new(k):
            do(p,'new')
            act(p,'ext-'+k)
            act(p,'create')
            p.wait_for_selector('#hintCode')
        new('c');image(p,'sample')
        do(p,'menu');act(p,'convert')
        act(p,'local')
        expect(p.locator('.cm-content')).to_contain_text('range(1, 10 + 1)')
        do(p,'run')
        p.locator('#progress.ok').wait_for(timeout=30000)
        assert '55' in p.inner_text('#output')
        do(p,'dismissOutput')
        for k,part in [('sql','Sky'),('ts','16')]:
            new(k);do(p,'run');p.locator('#progress.ok').wait_for(timeout=30000)
            assert part in p.inner_text('#output')
            do(p,'dismissOutput')
        new('java');do(p,'menu');act(p,'input')
        p.fill('#stdin','InkRun\n');do(p,'run')
        p.locator('#progress.ok').wait_for(timeout=10000)
        assert '你好，InkRun' in p.inner_text('#output')
        do(p,'dismissOutput')
        p.click('#hintCode')
        p.keyboard.insert_text('你好😀')
        expect(p.locator('#measure')).to_have_text('3 字符 · 10 B')
        image(p,'size')
        p.evaluate("""()=>{
          window.chats=[];
          const old=Ink.post;
          Ink.post=raw=>{
            const r=JSON.parse(raw);
            if(r.op==='chat'){
              window.chats.push(r);queueMicrotask(()=>inkReceive({id:r.id,content:'\\x60\\x60\\x60python\\nprint(42)\\n\\x60\\x60\\x60'}));
            }else old(raw)
          }
        }""")
        do(p,'menu');act(p,'chat')
        p.fill('#aiURL','https://service.invalid/v1')
        p.fill('#aiModel','mock-v1')
        p.fill('#aiKey','session-key')
        act(p,'save')
        p.fill('#aiQuestion','Write a short example')
        assert not p.is_checked('#includeCode')
        act(p,'send')
        p.wait_for_selector('[data-a="code1"]')
        req=p.evaluate('window.chats[0]')
        assert req['url']=='https://service.invalid/v1/chat/completions'
        assert '你好' not in req['messages'][-1]['content']
        p.fill('#aiQuestion','Please review')
        p.check('#includeCode');act(p,'send')
        p.wait_for_selector('[data-a="code3"]')
        assert '你好' in p.evaluate('window.chats[1].messages.at(-1).content')
        assert 'session-key' not in p.evaluate("JSON.stringify(localStorage)")
        image(p,'chat')
        act(p,'code3')
        expect(p.locator('.cm-content')).to_have_text('print(42)')
        assert not errors,errors
        print('Studio OK')
    except Exception:
        image(p,'studio-failed')
        print(p.locator('body').inner_text()[-285:])
        raise
    finally:
        browser.close()
server.shutdown()
