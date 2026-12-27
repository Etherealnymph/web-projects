"""Round trip an editable note plus media between two independent libraries."""
from stage import *
from playwright.sync_api import expect
import io,json,wave,zipfile
with browser() as (b,url):
    def click(name):p.get_by_role('button',name=name,exact=True).first.click()
    def create():
        p.goto(url+'FolioNest/')
        click('快速新建');click('快速笔记');p.wait_for_selector('.boardPaper')
    def exports():
        click('阅读工具');p.locator('.toolTiles button').filter(has_text='导出笔记').click()
    def duration():
        return p.locator('.mediaDock audio').evaluate('''a=>a.readyState>=1?a.duration:new Promise(resolve=>{
          a.addEventListener("loadedmetadata",()=>resolve(a.duration),{once:true});setTimeout(()=>resolve(0),4000)
        })''')
    def add(name,data):
        with p.expect_file_chooser() as c:click('本地音视频')
        c.value.set_files(dict(name=name,mimeType='audio/wav',buffer=data))
        expect(p.locator('.mediaDock select')).to_contain_text(name)
        assert duration()>1
    def load(buf):
        with p.expect_file_chooser() as c:click('恢复含附件的 .folio.zip 备份')
        c.value.set_files(dict(name='手写课件.folio.zip',mimeType='application/zip',buffer=buf))
    try:
        p=page(b,1220,824,'light',True)
        create();click('新建白板页')
        expect(p.get_by_label('跳转到页码')).to_have_value('2')
        click('随页音视频')
        data=io.BytesIO()
        with wave.open(data,'wb') as f:
            f.setparams((1,2,16000,0,'NONE','not compressed'));f.writeframes(bytes(2048*1024+32))
        add('课堂练习.wav',data.getvalue())
        p.locator('.mediaDock audio').evaluate('a=>a.currentTime=1.75');click('标记到第 2 页')
        expect(p.locator('.pinList button')).to_have_count(1)
        add('第二段.wav',data.getvalue())
        expect(p.locator('.mediaDock option')).to_have_count(2)
        click('关闭媒体');exports()
        backup=p.locator('.exportList button').filter(has_text='笔记与附件 ZIP')
        expect(backup).to_contain_text('2 个本机附件')
        with p.expect_download() as dl:backup.click()
        assert dl.value.suggested_filename.endswith('.folio.zip')
        dl.value.save_as(qa/'ClassNote.folio.zip')  # Also usable in the Android system picker test.
        archive=dl.value.path().read_bytes()
        with zipfile.ZipFile(io.BytesIO(archive)) as z:
            assert z.testzip() is None
            meta=json.loads(z.read('index.json'))
            assert len(meta['clips'])==2 and meta['clips'][0]['pins'][0]['p']==1
            assert z.read('media/0001.wav')==data.getvalue()
            assert json.loads(z.read('notes.folio.json'))['book']['count']==2
        assert not p.errors,p.errors
        p.close()
        p=page(b,392,823,'dark',True)
        create();exports()
        # Corruption in the last audio block must prevent all attachment writes.
        bad=bytearray(archive);bad[archive.rindex(b'RIFF')+151]^=13
        load(bytes(bad));expect(p.locator('dialog p.warn')).to_contain_text('备份不完整')
        expect(p.locator('.exportList button').filter(has_text='笔记与附件 ZIP')).to_contain_text('不包含书籍原件')
        load(archive);p.wait_for_selector('dialog',state='detached')
        exports();expect(p.locator('.exportList')).to_contain_text('2 个本机附件')
        load(archive);p.wait_for_selector('dialog',state='detached')
        p.set_viewport_size(dict(width=1170,height=785));p.wait_for_timeout(280)
        click('随页音视频');expect(p.locator('.mediaDock option')).to_have_count(2)
        p.locator('.mediaDock select').select_option(label='课堂练习.wav')
        assert duration()>65
        expect(p.locator('.pinList button')).to_have_count(1)
        p.locator('.pinList button').click()
        expect(p.get_by_label('跳转到页码')).to_have_value('2')
        assert abs(p.locator('.mediaDock audio').evaluate('e=>e.currentTime')-1.75)<.05
        assert not p.errors,p.errors
        print('PASS streaming ZIP, standard extraction, CRC rejection, phone restore, duplicate merge and page/time pins')
    except Exception:
        p.screenshot(path=qa/'bundle-error.png')
        print('errors',p.errors,p.inner_text('body')[-420:]);raise
