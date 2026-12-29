"""Regression for a very short chapter heading leading into a long sentence.
Use --scalar to exercise the second WebAssembly implementation.
"""
from stage import *
from playwright.sync_api import expect
import sys

sample="""序章。
On a quiet morning, I opened the window and listened to the rain, wondering what the rest of this unusually beautiful day might bring.
这是我第一次来到这里，街上的行人不多，远处传来的音乐声在河面上轻轻回荡。"""
with browser() as (b,url):
    p=page(b,1100,835,'light')
    p.add_init_script("""Object.defineProperty(window,'speechSynthesis',{value:null});
    window.buffers=[];
    const old=AudioBufferSourceNode.prototype.start;
    AudioBufferSourceNode.prototype.start=function(at,...rest){
        buffers.push({at,ms:performance.now(),duration:this.buffer.duration});
        return old.call(this,at,...rest)
    }""")
    if '--scalar' in sys.argv:
        # Simulate a browser unable to compile the SIMD module.
        p.route('**/voice.wasm',lambda r:r.fulfill(body=b'no-simd',content_type='application/wasm'))
    p.goto(url+'FolioNest/')
    p.click('.shelfTop .main')
    with p.expect_file_chooser() as c:p.click('dialog .actions button')
    c.value.set_files(dict(name='标题与长句测试.txt',mimeType='text/plain',buffer=sample.encode()))
    p.locator('.bookCard').filter(has_text='标题与长句测试').first.click()
    p.wait_for_selector('.flowPage p')
    p.evaluate('window.initial=performance.now()')
    p.get_by_role('button',name='从本页朗读',exact=True).click()
    expect(p.locator('.speechBar')).to_contain_text('正在朗读',timeout=30000)
    expect(p.locator('.speechBar')).to_have_count(0,timeout=46000)
    start,items=p.evaluate('[initial,buffers]')
    assert len(items)==3 and not p.errors,(items,p.errors)
    gaps=[next['at']-prev['at']-prev['duration'] for prev,next in zip(items,items[1:])]
    assert max(map(abs,gaps))<.01,gaps
    assert items[0]['duration']<1.6 and items[1]['duration']>5
    print('PASS short heading followed by English and Chinese long sentences, first audio at',
          round(items[0]['ms']-start),'ms, schedule gaps (ms)',[round(g*1000,2) for g in gaps])
    p.close()
