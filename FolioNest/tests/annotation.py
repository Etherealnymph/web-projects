from stage import *
from playwright.sync_api import expect
from PIL import Image
import pymupdf as pdf,json
w=qa
def action(p,n):p.get_by_role('button',name=n,exact=True).first.click()
def save(p,name,index):
    action(p,'阅读工具')
    p.locator('.toolTiles button').filter(has_text='导出笔记').click()
    with p.expect_download(timeout=24000) as dl:p.locator('.exportList button').nth(index).click()
    path=w/name;dl.value.save_as(path)
    p.wait_for_timeout(370)
    print('saved',dl.value.suggested_filename,path.stat().st_size,flush=True)
    return path
import hashlib
files=project/'build/fixtures'
def label(p,x):action(p,x)
def insert(p,names):
    label(p,'导入书籍')
    with p.expect_file_chooser() as c:p.click('dialog .actions button')
    c.value.set_files([files/n for n in names])
    p.wait_for_selector('dialog[aria-label*="收录"]',timeout=45000)
    print(p.inner_text('dialog')[:370],flush=True)
    label(p,'关闭窗口')
def test(p,url):
    p.goto(url+'FolioNest/')
    fixture=files/'science.pdf'
    digest=hashlib.sha256(fixture.read_bytes()).digest()
    with pdf.open(fixture) as doc:
        doc.save(files/'locked.pdf',encryption=pdf.PDF_ENCRYPT_AES_128,owner_pw='test',user_pw='demo')
    insert(p,['spectrum.doc','leaf.ppt','science.pdf','locked.pdf'])
    assert p.locator('.bookCard').count()==3
    for q,pg in [('蒸腾作用','2'),('棱镜','1'),('针孔成像','4')]:
        action(p,'搜索书库')
        p.fill('dialog input[type=search]',q)
        p.locator('.hitAction button').first.click()
        expect(p.locator('.jump input')).to_have_value(pg)
        print(q,p.locator('.readingName').inner_text(),flush=True)
        if q!='针孔成像': action(p,'返回书架')
    p.wait_for_selector('.textLayer span')
    action(p,'手写批注')
    p.wait_for_timeout(570)
    r=p.locator('canvas.liveInk').bounding_box()
    x,y=r['x']+55,max(220,r['y']+135)
    print('surface',r,x,y,p.evaluate('([x,y])=>document.elementFromPoint(x,y)?.outerHTML.slice(0,130)',[x,y]),flush=True)
    p.mouse.move(x,y);p.mouse.down();p.mouse.move(x+195,y+38,steps=19);p.mouse.up()
    p.wait_for_timeout(470)
    expect(p.get_by_role('button',name='撤销笔迹')).to_be_enabled()
    action(p,'手写批注')
    action(p,'读书笔记');p.locator('.rightPanel textarea').first.fill('山皂荚种子测试')
    action(p,'保存笔记');p.wait_for_timeout(640);action(p,'关闭侧栏')
    path=save(p,'wind-annotated.pdf',0)
    assert hashlib.sha256(fixture.read_bytes()).digest()==digest
    with pdf.open(path) as doc, pdf.open(fixture) as source:
        assert len(doc)==len(source)+1
        assert doc[3].get_text()==source[3].get_text()
        assert len(doc[3].get_images())>len(source[3].get_images())
    action(p,'返回书架')
    p.click('.askBox')
    p.fill('.chatInput textarea','山皂荚种子')
    p.click('[aria-label="发送问题"]')
    expect(p.locator('.hit').first).to_contain_text('读书笔记')
    p.locator('.hitAction button').first.click()
    expect(p.locator('.entry .noteText').first).to_contain_text('山皂荚种子测试')
    expect(p.locator('.jump input')).to_have_value('4')
    assert not p.errors,p.errors
    print('PASS DOC/PPT, encrypted PDF rejected, copied PDF with handwriting, notes, unchanged page text, AI note link')
with browser() as (b,url):
    p=page(b,1270,815,theme='dark')
    try:test(p,url)
    except Exception:
        p.screenshot(path=w/'anno-err.png');print(p.errors,p.inner_text('body')[-240:]);raise
