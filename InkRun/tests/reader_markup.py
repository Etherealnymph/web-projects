"""Check actual Markdown input, rendering, search and copy using the app bundle."""
import base64
from screen import local, launch, sync_playwright, do, act
from playwright.sync_api import expect

source = r"""# 笔记

正文==重点==和==**加粗**==。++补充++、~~删去~~、H~2~O、x^2^。

| 条目 | 说明 |
| --- | --- |
| 一 | ==表格== |

`==代码==` 与 a == b、a==b && c==d、x===y===z。转义 \==保留\==

~~~js
if (a == b) print("==原文==")
~~~

==未闭合

<img src="https://example.invalid/leak"> ![图片](https://example.invalid/leak)
"""

server, site = local()
try:
    with sync_playwright() as pw:
        page, browser, errors = launch(pw, site, width=360, height=760)
        outgoing = []
        page.on('request', lambda r: outgoing.append(r.url) if not r.url.startswith(site) else None)
        page.route('**/*', lambda r:r.continue_() if r.request.url.startswith(site) else r.abort())
        page.evaluate("""data=>{
          window.mockFiles=[{uri:'content://test/notes.md',name:'notes.md',data,hash:'md'}];
          const post=Ink.post;
          Ink.post=raw=>{const msg=JSON.parse(raw);if(msg.op==='copy')window.copied=msg.text;post(raw)};
        }""", base64.b64encode(source.encode()).decode())
        do(page,'open')
        expect(page.locator('#mdbar')).to_be_visible()
        expect(page.locator('.cm-content .md-highlight').filter(has_text='重点').first).to_be_visible()
        assert not page.locator('.cm-content .md-highlight').filter(has_text='原文').count()
        for theme in ('light','dark','system'):
            do(page,'menu')
            act(page,'settings')
            act(page,'theme-'+theme)
            do(page,'dismiss')
            do(page,'read')
            article=page.locator('#bookPage article')
            expect(article.locator('mark')).to_have_text(['重点','加粗','表格'])
            expect(article.locator('mark strong')).to_have_text('加粗')
            for tag,value in [('ins','补充'),('s','删去'),('sub','2'),('sup','2')]:
                expect(article.locator(tag)).to_have_text(value)
            expect(article.locator('code').first).to_have_text('==代码==')
            expect(article.locator('pre')).to_contain_text('==原文==')
            assert article.locator('img').count()==0
            for token in ('==保留==','==未闭合','a == b','a==b && c==d','x===y===z'):
                assert token in article.inner_text(), token
            page.click('#readCopy')
            assert page.evaluate('copied')==source
            page.click('#lookup')
            page.fill('#readerFind input','重点')
            expect(article.locator('mark mark.hit')).to_have_text('重点')
            page.click('#lookup')
            expect(article.locator('mark')).to_have_text(['重点','加粗','表格'])
            assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
            page.screenshot(path='.work/markup-'+theme+'.png')
            page.click('#toCode')
        page.locator('.cm-content').focus()
        page.keyboard.press('Control+End')
        page.keyboard.insert_text('\n\n待标注')
        page.keyboard.press('Shift+Home')
        page.locator('#mdbar button').filter(has_text='高亮').click()
        expect(page.locator('.cm-content')).to_contain_text('==待标注==')
        assert not errors and not outgoing,(errors,outgoing)
        print('PASS Markdown emphasis, toolbar, safe code, tables, original source, themes and search')
        browser.close()
finally:
    server.shutdown()
