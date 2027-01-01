"""Interaction and layout regression cases for the reader and Windows shortcut."""
from playwright.sync_api import expect

SAMPLE="""# 阅读计划与摘记

本周重点是 **整理读书笔记**，把分散的摘录按主题收进收藏档。

## 阅读清单

- 梳理第一章的三个核心概念
- 对照笔记补充实例
- 摘录一段值得反复阅读的文字

> 写下自己的理解，再回头核对原文。

| 主题 | 进度 | 备注 |
| --- | --- | --- |
| 导论 | 已读 | 已归档 |
| 案例分析 | 在读 | 补充图示 |

```python
chapters = ["导论", "案例分析"]
for chapter in chapters:
    print(chapter)
```

[参考资料](https://example.org/guide)

![远程示例](https://example.org/private.png)
<img src="missing" onerror="window.injected=true">
"""

def check_reading(page,phone,save):
    L=page.locator
    def click(action):
        L('[data-act="'+action+'"]:visible').first.click()
    def check_layout():
        assert page.evaluate("""() => ['#readBar','#readStream','#readSide','.heading'].every(
          k=>{const s=document.querySelector(k);return s.scrollWidth<=s.clientWidth+2})""")
    if not phone:
        page.evaluate("window.receive({event:'summon',value:true})")
        expect(L('#search')).to_be_focused()
        page.keyboard.press('ArrowDown')
        expect(L('.pointed')).to_contain_text('设计规范参考')
        page.keyboard.press('Enter')
        expect(L('#quickTip')).to_be_hidden()
        assert page.evaluate("mock.log.filter(m=>m.op==='copy').pop().text")== 'https://example.org/design/system'
        assert page.evaluate("mock.log.some(m=>m.op==='dismiss')")
        click('settings')
        click('recordShortcut');page.keyboard.press('Control+Shift+J')
        expect(L('#shortcutText')).to_have_text('Ctrl+Shift+J')
        click('recordShortcut');page.keyboard.press('Escape')
        expect(L('#shortcutText')).to_have_text('Ctrl+Shift+J')
        click('disableShortcut')
        expect(L('#shortcutText')).to_have_text('已停用')
        click('resetShortcut')
        expect(L('#shortcutText')).to_have_text('Ctrl+Alt+V')
        click('close')
    else:
        click('navOpen');click('settings')
        expect(L('#shortcutText')).to_have_count(0)
        click('close');L('button[data-act=navClose]').click()
    page.evaluate("s=>ingest([{text:s,at:rows[0].at+901000}],false)",SAMPLE)
    click('read')
    expect(L('.markdown h1')).to_have_text('阅读计划与摘记')
    expect(L('.markdown table td')).to_have_count(6)
    expect(L('.markdown li')).to_have_count(3)
    expect(L('.markdown img')).to_have_count(0)
    assert not page.evaluate("!!window.injected")
    expect(L('#readPosition')).to_have_text('1 / 6')
    page.evaluate("document.querySelector('#toast').hidden=true")
    check_layout();save('reader')
    L('.mdLink').click()
    expect(L('#dialog')).to_contain_text('https://example.org/guide')
    assert not page.evaluate("mock.log.some(m=>m.op==='open')")
    click('close')
    L('#readFormat').select_option('plain')
    expect(L('.original').first).to_contain_text('**整理读书笔记**')
    L('#readFormat').select_option('auto')
    expect(L('.markdown h1')).to_be_visible()
    L('.sheet [data-act=copy]').first.click()
    assert page.evaluate("mock.log.filter(m=>m.op==='copy').pop().text")==SAMPLE
    click('readNext');expect(L('#readPosition')).to_have_text('2 / 6')
    click('readPrev');expect(L('#readPosition')).to_have_text('1 / 6')
    page.evaluate("document.querySelector('#readStream').scrollTop=document.querySelectorAll('.sheet')[2].offsetTop+5")
    expect(L('#readPosition')).to_have_text('3 / 6')
    if phone:click('readShow')
    expect(L('#readIndex .current')).to_contain_text('example.org')
    if phone:save('reader-index')
    L('#readSearch').fill('会议室 A302')
    expect(L('#readPosition')).to_have_text('1 / 1')
    expect(L('.sheet')).to_have_count(1)
    L('#readSearch').fill('找不到内容')
    expect(L('#readPosition')).to_have_text('0 / 0')
    L('#readSearch').fill('')
    L('#readIndex [data-act=jump]').nth(3).click()
    expect(L('#readPosition')).to_have_text('4 / 6')
    click('endRead')
    L('article').first.click()
    L('#dialog [data-act=read]').click()
    expect(L('#reader')).to_be_visible()
    click('endRead')
    page.evaluate("()=>mutate(d=>Clip.add(d,Array.from({length:145},(_,i)=>({text:'记录'+i,at:Date.now()+1e9+i}))))")
    click('read')
    page.evaluate("jumpRead(results[131].id)")
    expect(L('#readPosition')).to_have_text("132 / 151")
    first=page.evaluate("()=>{const s=document.querySelector('#readStream');s.scrollTop=0;return firstSheet}")
    expect(L('#readPosition')).to_have_text(f"{first+1} / 151")
    assert page.evaluate("firstSheet")<first
    page.evaluate("document.querySelector('#readStream').scrollTop=1e7")
    expect(L('.sheet').last).to_contain_text('整理会议记录')
    for w in (320,360,390,768,940,1120):
        page.set_viewport_size({'width':w,'height':720})
        check_layout()
    click('endRead')
    page.evaluate("()=>{localStorage.clear()}")
    page.set_viewport_size({'width':390,'height':820} if phone else {'width':1120,'height':760})
    page.reload()
    expect(L('article')).to_have_count(5)
    print('Reader OK', 'mobile' if phone else 'desktop')
