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
def test(p,url):
    p.goto(url+'FolioNest/');p.click('.heroActions .btn');p.wait_for_selector('.words p')
    p.locator('.words p').first.evaluate("""el=>{let r=document.createRange();r.selectNodeContents(el);const s=window.getSelection();s.removeAllRanges();s.addRange(r)}""")
    p.wait_for_selector('.selectionTools')
    action(p,'摘录')
    p.fill('dialog textarea','我的潮汐笔记 Annual');p.click('dialog .actions .main')
    p.wait_for_timeout(670)
    action(p,'读书笔记');action(p,'编辑笔记')
    p.fill('[aria-label="编辑已有笔记"]','我的潮汐笔记 Annual 2026')
    action(p,'完成编辑');action(p,'关闭侧栏')
    path=save(p,'fnnote.md',0);assert 'Annual 2026' in path.read_text('utf8')
    data=save(p,'fnnote.json',3);assert len(json.loads(data.read_text('utf8'))['notes']['entries'])==1
    action(p,'读书笔记');action(p,'删除笔记');p.click('dialog .actions .main');action(p,'关闭侧栏')
    action(p,'阅读工具');p.locator('.toolTiles button').filter(has_text='导出笔记').click()
    with p.expect_file_chooser() as fc:p.get_by_role('button',name='合并已有的 .folio.json 笔记副本',exact=True).click()
    fc.value.set_files(data)
    p.wait_for_selector('dialog',state='detached')
    p.reload();p.click('.heroActions .btn')
    action(p,'读书笔记')
    expect(p.locator('.entry .noteText')).to_contain_text('Annual 2026');action(p,'关闭侧栏')
    path=save(p,'textnote.pdf',2)
    with pdf.open(path) as doc:assert len(doc)==1
    action(p,'双开');p.click('dialog .btn.pale')
    p.click('.paperTypes button:last-child');p.click('dialog .actions .main')
    p.wait_for_selector('.boardPaper.cornell')
    canvas=p.locator('.liveInk')
    rect=canvas.bounding_box();p.mouse.move(rect['x']+83,rect['y']+77);p.mouse.down()
    for j in range(20):p.mouse.move(rect['x']+83+j*15,rect['y']+80+((j+7)**2)%55)
    p.mouse.up();p.wait_for_timeout(350)
    action(p,'撤销笔迹');action(p,'重做笔迹')
    action(p,'文字');canvas.click(position={'x':133,'y':180})
    p.fill('dialog textarea','这是测试笔迹');p.click('.actions .main')
    action(p,'新建白板页');action(p,'切换当前纸张')
    p.click('dialog .paperTypes button:nth-child(2)');p.click('dialog .actions .main')
    p.wait_for_selector('.boardPaper.dots');p.locator('.readerPane.selected [aria-label="上一页"]').click()
    p.wait_for_selector('.boardPaper.cornell')
    p.screenshot(path=w/'read-board.png')
    ink=save(p,'fndraw.json',3);record=json.loads(ink.read_text('utf8'))
    assert record['book']['count']==2 and len(record['notes']['ink']['0'])==2
    im=Image.open(save(p,'fndraw.png',4));assert im.width==1800
    with pdf.open(save(p,'fndraw.pdf',2)) as doc:
        assert len(doc)==2
        doc[0].get_pixmap(matrix=pdf.Matrix(.58,.58)).save(w/'first-ink.png')
    print('PASS export notes/whiteboard, edits survive reload, JSON restores, two pages, undo redo, stylus/text',p.errors)
    assert not p.errors
with browser() as (b,url):
    p=page(b,1220,800,theme='light')
    try:test(p,url)
    except Exception:
        p.screenshot(path=w/'notes-err.png');print(p.errors,p.inner_text('body')[-130:]);raise
