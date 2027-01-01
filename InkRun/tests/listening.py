"""Run from InkRun after node scripts/assets.mjs. All documents are synthetic."""
import base64, struct, wave
from screen import launch, local, sync_playwright, do

def exercise(page,site):
    text='第一章 阅读\n大家好，欢迎使用离线朗读。\n第二段测试，重庆银行。\n点击这里可以复制。'
    names=['z10.txt','Z2.txt','a.txt','重庆.txt','北京.txt','B.md']
    page.evaluate("""files=>{
      window.mockFiles=files;
      const post=Ink.post;Ink.post=raw=>{
        if(JSON.parse(raw).op==='copy')window.copied=JSON.parse(raw).text;
        post(raw);
      };
      window.audio=[];window.rates=[];
      const start=AudioBufferSourceNode.prototype.start;
      AudioBufferSourceNode.prototype.start=function(...args){
        rates.push(this.buffer.sampleRate);
        audio.push(Array.from(this.buffer.getChannelData(0).subarray(0,170000)));
        return start.apply(this,args);
      };
    }""",[dict(name=n,uri='content://synthetic/'+n,hash=n,data=base64.b64encode(text.encode()).decode()) for n in names])
    do(page,'open')
    labels=page.locator('#tabs .label').all_text_contents()
    assert labels==['a.txt','B.md','index.html','Z2.txt','z10.txt','北京.txt','重庆.txt'],labels
    page.get_by_role('tab',name='a.txt',exact=True).click()
    do(page,'copyAll')
    assert page.evaluate('copied')==text
    page.locator('.cm-line').nth(2).click()
    do(page,'copyParagraph')
    assert page.evaluate('copied')==text.splitlines()[2]
    do(page,'speak')
    page.locator('#talkPause:enabled').wait_for()
    pcm=page.evaluate('audio[0]')
    assert page.evaluate('rates[0]')==24000
    assert len(pcm)>12000 and max(pcm)>.12 and min(pcm)<-.12
    with wave.open('.work/mandarin.wav','wb') as wav:
        wav.setparams((1,2,24000,0,'NONE','not compressed'))
        wav.writeframes(struct.pack('<%dh'%len(pcm),*(max(-32768,min(32767,int(v*32767))) for v in pcm)))
    page.click('#talkPause')
    assert page.inner_text('#talkPause')=='继续'
    page.click('#talkPause')
    page.click('#talkStop')
    assert not page.is_visible('#talkBar')
    do(page,'read')
    page.get_by_text('第二段测试，重庆银行。',exact=True).last.click()
    page.click('#partCopy')
    assert page.evaluate('copied')==text.splitlines()[2]
    page.click('#readCopy')
    assert page.evaluate('copied')==text
    page.click('#listen')
    page.locator('#readPause').wait_for()
    assert page.evaluate('audio.length>1')
    assert '第二段' in page.inner_text('.activePart')
    for w,h in [(320,640),(375,850),(1280,800)]:
        page.set_viewport_size(dict(width=w,height=h))
        page.wait_for_timeout(100)
        assert page.evaluate('[...document.querySelectorAll(".read-head:not([hidden])")].every(a=>a.scrollWidth<=a.clientWidth+1)')
        page.screenshot(path='.work/reader-'+str(w)+'.png')
    page.click('#toCode')
    for w in [320,390,950]:
        page.set_viewport_size(dict(width=w,height=720))
        assert page.evaluate('document.querySelector(".top").scrollWidth<=innerWidth')
        page.screenshot(path='.work/editor-'+str(w)+'.png')
    print('A-Z order, full/paragraph copy, PCM, playback controls, reader position and widths passed.')
if __name__=='__main__':
    server,site=local()
    with sync_playwright() as pw:
        page,browser,errors=launch(pw,site)
        page.route('**/*',lambda r:r.continue_() if r.request.url.startswith(site) else r.abort())
        exercise(page,site)
        assert not errors,errors
        browser.close()
    server.shutdown()
