"""A repeated paragraph prefix must never jump back to the chapter opening."""
from stage import *
from playwright.sync_api import expect
with browser() as (b,url):
    for mode in ("scroll","plain"):
        p=page(b,1050,680)
        p.add_init_script("""localStorage.folioLook=JSON.stringify({flip:'"""+mode+"""'});
        window.pieces=[];
        const send=Worker.prototype.postMessage;
        Worker.prototype.postMessage=function(m,...a){
          if(m?.lang&&m.text)pieces.push(m.text);
          return send.call(this,m,...a);
        }""")
        p.goto(url+'FolioNest/')
        p.click('.shelfTop .main')
        with p.expect_file_chooser() as c:p.click('dialog .actions button')
        same='这一段开头完全相同用来验证在翻到下一屏后朗读的第一句话究竟会从哪里开始'
        data='\n'.join(same+('开篇' if i<4 else '中段')+'。' for i in range(46))
        c.value.set_files(dict(name='朗读定位.txt',mimeType='text/plain',buffer=data.encode()))
        p.locator('.bookCard').filter(has_text='朗读定位').first.click()
        p.wait_for_selector('.flowPage p')
        p.wait_for_timeout(400)
        if mode=='scroll':p.eval_on_selector('.leafStage',"e=>e.scrollTop+=e.querySelectorAll('.flowPage p')[15].getBoundingClientRect().top-e.getBoundingClientRect().top")
        else:p.eval_on_selector('.flowBody','e=>e.scrollLeft=2*e.clientWidth')
        p.wait_for_timeout(200)
        p.get_by_role('button',name='从本页朗读',exact=True).click()
        expect(p.locator('.speechBar')).to_contain_text('正在朗读',timeout=18000)
        print(mode,p.evaluate('pieces[0]'))
        assert all("开篇" not in s for s in p.evaluate("pieces"))
        assert "中段" in p.evaluate("pieces.join('')")
        expect(p.locator('.flowPage .narrating')).to_have_count(1)
        expect(p.locator('.flowPage .narrating')).to_be_in_viewport()
        assert p.locator('.flowPage .narrating').evaluate("el=>Array.from(el.parentElement.children).indexOf(el)")>=4
        initial=p.locator('.flowPage .narrating').element_handle()
        p.locator('.speechBar').get_by_text('暂停').click()
        p.wait_for_timeout(400)
        assert initial.evaluate("el=>el.classList.contains('narrating')")
        p.locator('.speechBar').get_by_text('继续').click()
        p.wait_for_function("el=>!el.classList.contains('narrating')",arg=initial,timeout=18000)
        expect(p.locator('.flowPage .narrating')).to_have_count(1)
        p.locator('.speechBar').get_by_text('停止').click()
        expect(p.locator('.narrating')).to_have_count(0)
        assert not p.errors,p.errors
        p.close()
