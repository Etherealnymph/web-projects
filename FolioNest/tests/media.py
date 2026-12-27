from stage import *
from playwright.sync_api import expect
import wave,io
with browser(['--use-fake-device-for-media-stream','--use-fake-ui-for-media-stream']) as (b,url):
    p=page(b,1170,785,'light',True)
    def click(t):p.get_by_role('button',name=t,exact=True).first.click()
    try:
        p.goto(url+'FolioNest/')
        click('快速新建');click('快速笔记');p.wait_for_selector('.boardPaper')
        click('随页音视频')
        data=io.BytesIO()
        with wave.open(data,'wb') as f:
            f.setparams((1,2,16000,0,'NONE','not compressed'));f.writeframes(bytes(64000))
        with p.expect_file_chooser() as c:click('本地音视频')
        c.value.set_files(dict(name='讲课测试.wav',mimeType='audio/wav',buffer=data.getvalue()))
        audio=p.locator('.mediaDock audio')
        audio.wait_for()
        p.wait_for_timeout(280)
        assert audio.evaluate('a=>a.duration')==2
        audio.evaluate('a=>a.currentTime=.75');click('标记到第 1 页')
        click('收起媒体');click('新建白板页');click('展开媒体')
        expect(p.get_by_label('跳转到页码')).to_have_value('2')
        p.locator('.pinList button').first.click();expect(p.get_by_label('跳转到页码')).to_have_value('1')
        click('录音');p.wait_for_timeout(1650);p.locator('.recording').click()
        expect(p.locator('.mediaDock option')).to_have_count(2)
        p.screenshot(path=qa/'notebook-media.png')
        with p.expect_download() as dl:click('另存媒体文件')
        assert dl.value.path().stat().st_size>128
        click('关闭媒体')
        click('章节目录');click('缩略图')
        expect(p.locator('.thumbBoard')).to_have_count(2)
        p.wait_for_timeout(300)
        assert p.locator('.thumbBoard').first.evaluate('c=>c.width')==264
        click('关闭侧栏');click('返回书架');p.wait_for_timeout(350)
        p.reload();p.click('.rail nav button:last-child');p.locator('.cardCore').first.click()
        click('随页音视频');expect(p.locator('.mediaDock option')).to_have_count(2)
        click('移除媒体');click('确认移除本机附件')
        expect(p.locator('.mediaDock option')).to_have_count(1)
        assert not p.errors,p.errors
        print('PASS attachment, jump to page/time, synthetic mic, playback, export, reload, remove and thumbnails')
    except Exception:
        p.screenshot(path=qa/'media-error.png')
        print('errors',p.errors,p.inner_text('body')[-260:]);raise
