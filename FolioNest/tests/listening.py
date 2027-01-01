"""The offline Chinese reader must schedule non-silent PCM without a plugin or a system voice."""
from stage import *
from playwright.sync_api import expect
with browser() as (b,url):
    for w,h in ((1280,860),(375,800)):
        p=page(b,w,h,'light',w<400)
        p.add_init_script("""window.pcm=[];let old=AudioBufferSourceNode.prototype.start;
        AudioBufferSourceNode.prototype.start=function(...args){
          let m=0;for(const a of this.buffer.getChannelData(0))m=Math.max(m,Math.abs(a));
          window.pcm.push([m,this.buffer.duration]);return old.apply(this,args)
        };Object.defineProperty(window,'speechSynthesis',{value:null})""")
        network=[]
        p.on('request',lambda r:network.append(r.url) if r.url.startswith('http') and not r.url.startswith(url) else None)
        p.goto(url+'FolioNest/')
        def click(name):p.get_by_role('button',name=name,exact=True).first.click(timeout=5500)
        def audible():
            for _ in range(70):
                if p.evaluate('window.pcm.some(([m,t])=>m>.05&&t>1)'):return
                p.wait_for_timeout(100)
            raise AssertionError((p.errors,p.locator('.toast').all_text_contents(),p.evaluate('pcm')))
        click('设置')
        p.get_by_label('试听内容').select_option('zh')
        click('试听语音');audible();click('停止试听');click('完成')
        p.evaluate("pcm.length=0")
        p.locator('.bookCard .cardCore').first.click()
        p.wait_for_selector('.leafStage')
        if w<400:p.touchscreen.tap(w//2,h//2);click('朗读或停止')
        else:click('从本页朗读')
        audible()
        expect(p.locator('.speechBar')).to_contain_text('正在朗读')
        p.screenshot(path=qa/f'voice-{w}.png')
        click('暂停');expect(p.locator('.speechBar')).to_contain_text('已暂停')
        click('继续');expect(p.locator('.speechBar')).to_contain_text('正在朗读')
        click('停止');expect(p.locator('.speechBar')).to_have_count(0)
        assert not p.errors and not network,(p.errors,network)
        print('PASS offline Mandarin, listen, pause/resume/stop',w,p.evaluate('pcm'))
        p.close()
