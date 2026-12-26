from stage import *
from playwright.sync_api import expect
w=qa
files=project/'build/fixtures'
def label(p,title):p.get_by_role('button',name=title,exact=True).first.click()
def img(p,name):
    p.wait_for_timeout(250)
    p.screenshot(path=w/(name+'.png'))
    print(name,p.errors[:3],flush=True)
def check(p,url):
    p.goto(url+'FolioNest/')
    p.click('.askBox');p.locator('.tip').first.click();p.locator('.hitAction button').first.click()
    p.wait_for_selector('.words p');p.wait_for_timeout(370)
    print('style',p.eval_on_selector('article','e=>[e.getAttribute("style"),e.clientWidth,e.clientHeight]'),flush=True)
    assert p.eval_on_selector('article','e=>e.clientWidth')==838
    assert p.input_value('.jump input')=='2'
    label(p,'添加书签');label(p,'双开')
    p.click('dialog .pairList button:nth-child(2)');p.wait_for_selector('.readerPane:nth-child(3) .words p')
    img(p,'duo')
    p.set_viewport_size({'width':390,'height':814});img(p,'dual-mobile')
    p.set_viewport_size({'width':1170,'height':785});label(p,'返回书架')
    label(p,'新建图书馆');p.fill('dialog input','自然科学');p.click('.actions .main')
    p.click('.subAdd');p.fill('dialog input','山与海');p.click('.actions .main')
    label(p,'导入书籍')
    with p.expect_file_chooser() as c:p.click('dialog .actions button')
    c.value.set_files([files/n for n in ['walk.epub','notes.docx','class.pptx','science.pdf','poems.md','sort-2.txt','sort-10.txt']])
    p.wait_for_selector('dialog[aria-label*="收录"]',timeout=45000)
    img(p,'report');print('Import',p.inner_text('dialog')[:280],flush=True)
    label(p,'关闭窗口')
    assert p.locator('.bookCard').count()==7
    for term,title,test in [('信天翁','沿海漫步','.words p'),('积雨云','山间讲义','.slide'),('针孔成像','Study on winds','.textLayer span'),('松针与松塔','Hello mountains','.words table'),('蝴蝶','poems','.words strong')]:
        label(p,'搜索书库')
        p.fill('dialog input[type=search]',term)
        p.wait_for_selector('.hitAction button',timeout=5500)
        print(term,p.locator('.hit').first.inner_text()[:122],flush=True)
        p.locator('.hitAction button').first.click()
        p.wait_for_selector(test,timeout=12000)
        assert title in p.inner_text('.readingName')
        p.wait_for_timeout(470)
        print('marks',p.evaluate("CSS.highlights.size"),p.locator('.words').inner_text()[:37],flush=True)
        img(p,'page-'+term)
        label(p,'返回书架')
    p.click('.rail nav button:last-child')
    p.click('.shelfTop .main');p.fill('dialog input[type=text]','试纸');p.click('.actions .main')
    p.wait_for_selector('.liveInk')
    r=p.locator('.liveInk').bounding_box();print(r)
    p.mouse.move(r['x']+74,r['y']+45);p.mouse.down()
    for j in range(12):p.mouse.move(r['x']+74+j*19,r['y']+32+(j*j)%42)
    p.mouse.up()
    p.wait_for_timeout(680)
    label(p,'新建白板页')
    expect(p.locator('.jump input')).to_have_value('2')
    label(p,'上一页');p.wait_for_timeout(530)
    img(p,'whiteboard')
    assert not p.errors,p.errors
with browser() as (b,url):
    p=page(b,1170,785,theme='light')
    try:check(p,url)
    except Exception:
        img(p,'ui-fail');print(p.inner_text('body')[-285:]);raise
