"""Check keyword, member and structured completions with the packaged editor."""
from pathlib import Path
import os
from screen import local, sync_playwright, launch, act, do, image
from playwright.sync_api import expect
os.chdir(Path(__file__).resolve().parents[1])
server,site=local()
with sync_playwright() as pw:
    p,browser,errors=launch(pw,site,width=360,height=610)
    try:
        body=p.locator('.cm-content')
        tips=p.locator('.cm-tooltip-autocomplete li')
        def new(k):
            do(p,'new');act(p,'ext-'+k);act(p,'create')
            p.wait_for_selector('#shade',state='hidden')
            if p.locator('#hintCode').is_visible():p.click('#hintCode')
        def text():
            return '\n'.join(p.locator('.cm-content .cm-line').all_text_contents())
        def expand(prefix,choice,result=None,shot=None):
            body.focus();p.keyboard.press('Control+a');p.keyboard.press('Backspace')
            p.keyboard.type(prefix,delay=18)
            p.wait_for_timeout(320)
            print(prefix,tips.all_text_contents()[:6],flush=True)
            if shot:image(p,shot)
            for index,item in enumerate(tips.locator('.cm-completionLabel').all_text_contents()):
                if item==choice:
                    tips.nth(index).tap(timeout=2200)
                    break
            else:raise AssertionError((prefix,choice,tips.all_text_contents()))
            if result is not None:assert text()==result,(prefix,text(),result)
        new('c')
        expand('ret','return','return')
        expand('fo','for','for','keywords')
        expand('fo','for (int i = 0; i < …; i++)','for (int i = 0; i < n; i++) {\n    \n}')
        p.keyboard.insert_text('100')
        p.keyboard.press('Tab')
        p.keyboard.insert_text('sum += i;')
        assert text()=='for (int i = 0; i < 100; i++) {\n    sum += i;\n}',text()
        expand('whi','while ( … ) { … }')
        p.keyboard.insert_text('1')
        expect(p.locator('.field-next')).to_be_in_viewport()
        image(p,'next-field')
        p.locator('.field-next').tap()
        expect(p.locator('.field-next')).to_be_hidden()
        p.keyboard.insert_text('break;')
        assert text()=='while (1) {\n    break;\n}',text()
        expand('if','if ( … ) { … }')
        p.keyboard.insert_text('ok');p.locator('[data-key-index="0"]').tap()
        p.keyboard.insert_text('break;')
        assert text()=='if (ok) {\n    break;\n}',text()
        expand('#inc','include <stdio.h>','#include <stdio.h>','headers')
        expand('strl','strlen()','strlen()')
        expand('uns','unsigned','unsigned')
        new('cpp')
        expand('names','namespace','namespace')
        expand('std::so','sort()','std::sort()')
        new('py')
        expand('imp','import','import')
        expand('ra','range()','range()')
        expand('items.ap','append()','items.append()')
        expand('def','def … (…):','def name():\n    ')
        new('java')
        expand('pub','public','public')
        expand('stat','static','static')
        new('js')
        expand('cons','const','const')
        expand('document.que','querySelector()','document.querySelector()')
        new('ts')
        expand('inter','interface','interface')
        new('sql')
        expand('sel','SELECT','SELECT')
        new('rs')
        expand('mat','match','match')
        new('kt')
        expand('sus','suspend','suspend')
        new('sh')
        expand('exp','export','export')
        new('css')
        expand('backg','background-color','background-color')
        new('json')
        expand('fal','false','false')
        assert not errors,errors
        print('PASS 12 language modes, statements, snippets, linked fields, methods and header insertion')
    except:
        image(p,'keywords-error');print('Document:',repr(text()),'Suggestions:',tips.all_text_contents()[:7])
        raise
    finally:
        browser.close()
server.shutdown()
