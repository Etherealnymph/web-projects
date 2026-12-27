"""Play a multi-section book without restarting the speech worker or requiring another tap."""
from stage import *
from playwright.sync_api import expect
with browser() as (b,url):
    for onward in [True,False]:
        p=page(b,390,824,'light',True)
        p.add_init_script("""localStorage.folioLook=JSON.stringify({readThrough:"""+str(onward).lower()+"""});
        Object.defineProperty(window,'speechSynthesis',{value:null});
        window.pieces=0;
        const real=AudioBufferSourceNode.prototype.start;
        AudioBufferSourceNode.prototype.start=function(...args){
          window.pieces++;
          this.playbackRate.value=16;
          return real.call(this,this.context.currentTime+.015)
        }""")
        requests=[]
        p.on('request',lambda r:requests.append(r.url) if 'mandarin.bin' in r.url else None)
        p.goto(url+'FolioNest/')
        p.click('.shelfTop .main')
        with p.expect_file_chooser() as c:p.click('dialog .actions button')
        data='\n'.join('第%d章 沿海\n'%i+('沿海岸散步。听到了海风。'*5+'\n')*2 for i in range(1,4))
        c.value.set_files(dict(name='海风测试.txt',mimeType='text/plain',buffer=data.encode()))
        p.locator('.bookCard').filter(has_text='海风测试').first.click()
        p.wait_for_selector('.flowPage p')
        p.touchscreen.tap(180,323)
        p.get_by_role('button',name='朗读或停止').click()
        expect(p.locator('.speechBar')).to_contain_text('正在朗读')
        expect(p.locator('.speechBar')).to_have_count(0,timeout=23000)
        expect(p.locator('.leafInfo').first).to_contain_text('第3章' if onward else '第1章')
        assert not p.errors and len(requests)==1,(p.errors,requests)
        print('PASS',onward,'continuous sections',p.evaluate('pieces'),'PCM buffers, one bank load')
        p.close()

