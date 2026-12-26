from stage import *
import json,hashlib
from playwright.sync_api import expect
w=qa
file=project/'build/fixtures/scan-library.pdf'
def button(p,n):p.get_by_role('button',name=n,exact=True).first.click()
def save(p,name):
    p.wait_for_timeout(250)
    p.screenshot(path=w/(name+'.png'))
def test(p,url):
    digest=hashlib.sha256(file.read_bytes()).digest()
    links=[]
    p.on('request',lambda r:links.append(r.url))
    p.goto(url+'FolioNest/')
    button(p,'导入书籍')
    with p.expect_file_chooser() as c:p.click('dialog .actions button')
    c.value.set_files(file)
    p.wait_for_selector('button[title*="scan-library"]')
    p.click('.bookCard .cardCore');p.wait_for_selector('.words canvas')
    assert not [r for r in links if '/ocr/' in r]
    p.click('.ocrEntry')
    button(p,'开始识别')
    button(p,'停止识别')
    p.wait_for_selector('.scanFields [role=status]:has-text("已停止")')
    p.get_by_label('结束页').fill('3')
    p.get_by_label('页面排版').select_option('6')
    button(p,'开始识别')
    p.wait_for_selector('.scanFields [role=status]:has-text("已识别")',timeout=90000)
    info=p.inner_text('.scanFields')
    print('Recognized',info[-170:],p.errors,flush=True)
    if p.locator('.warn:visible').count():print(p.locator('.warn:visible').first.inner_text())
    assert '已识别 2 页' in info and '已跳过 1 页' in info
    edit=p.get_by_label('校对识别文字')
    print('First page',edit.input_value(),flush=True)
    assert 'Night Garden' in edit.input_value()
    assert '图书馆' in edit.input_value().replace(' ','')
    save(p,'ocr-review')
    button(p,'下一条识别结果')
    assert 'Glass Field' in edit.input_value()
    edit.fill(edit.input_value().replace('Glass Field','Quartz Tide'))
    p.set_viewport_size(dict(width=340,height=655))
    save(p,'ocr-phone')
    with p.expect_download() as dl:button(p,'导出 TXT')
    target=w/'scan-copy.txt'
    dl.value.save_as(target)
    assert 'Quartz Tide' in target.read_text('utf8') and 'Night Garden' in target.read_text('utf8')
    button(p,'关闭窗口');button(p,'继续校对')
    button(p,'保存 2 页')
    p.wait_for_selector('dialog',state='hidden')
    p.set_viewport_size(dict(width=1350,height=820))
    button(p,'返回书架')
    p.reload()
    p.click('.askBox')
    p.fill('.chatInput textarea','Quartz Tide')
    button(p,'发送问题')
    p.wait_for_selector('.hit')
    assert '打开第 3 页' in p.locator('.hit').first.inner_text()
    p.locator('.hitAction button').first.click()
    p.wait_for_selector('.words canvas')
    assert p.input_value('.jump input')=='3'
    assert 'Quartz Tide' in p.inner_text('.ocrEntry')
    save(p,'ocr-page')
    p.click('.ocrEntry')
    assert 'Quartz Tide' in edit.input_value()
    edit.fill(edit.input_value().replace('Quartz Tide','River Bank'))
    button(p,'保存 1 页')
    p.wait_for_selector('dialog',state='hidden')
    button(p,'阅读工具')
    p.locator('.toolTiles button').filter(has_text='导出笔记').click()
    with p.expect_download() as dl:p.locator('.exportList button').nth(4).click()
    notes=w/'scan.folio.json'
    dl.value.save_as(notes)
    record=json.loads(notes.read_text('utf8'))
    assert 'River Bank' in record['notes']['ocr']['2']
    assert '1' not in record['notes']['ocr'] and 'Quartz Tide' not in notes.read_text('utf8')
    button(p,'返回书架');button(p,'搜索书库')
    p.fill('dialog input[type=search]','Quartz Tide')
    p.wait_for_selector('dialog .empty')
    p.fill('dialog input[type=search]','Silent Harbor')
    p.wait_for_selector('dialog .hit')
    assert '打开第 2 页' in p.locator('.hit').first.inner_text()
    assert not p.errors,p.errors
    assert hashlib.sha256(file.read_bytes()).digest()==digest
    assert not [r for r in links if not r.startswith((url,'blob:','data:'))]
    print('PASS local OCR, cancellation, text preservation, manual correction, TXT and JSON export, indexed source jump after restart and no remote requests')
with browser() as (b,url):
    p=page(b,1280,820,'light')
    try:test(p,url)
    except Exception:
        save(p,'ocr-failed')
        print('Page:',p.locator('body').inner_text()[-400:],p.errors)
        raise
