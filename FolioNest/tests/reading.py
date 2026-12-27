"""Regression tests for continuous reading, real screen pages and an unbounded plane."""
from stage import *
from playwright.sync_api import expect
import json,math

def button(p,name):
    p.get_by_role('button',name=name,exact=True).first.click()
def download(p,index):
    button(p,'阅读工具')
    p.locator('.toolTiles button').filter(has_text='导出笔记').click()
    with p.expect_download() as dl:p.locator('.exportList button').nth(index).click()
    file=qa/('plane-'+dl.value.suggested_filename)
    dl.value.save_as(file)
    p.wait_for_selector('dialog',state='detached')
    return file
def mobile(p,url):
    p.goto(url+'FolioNest/')
    button(p,'导入书籍')
    with p.expect_file_chooser() as c:p.click('dialog .actions button')
    data='\n'.join('第%d章 海岸\n'%i+('风吹过海面，行人沿着岸边的小路走向远处。'*5+'\n\n')*9 for i in range(1,33))
    c.value.set_files(dict(name='海岸随笔.txt',mimeType='text/plain',buffer=data.encode()))
    p.locator('.bookCard').filter(has_text='海岸随笔').first.click()
    p.wait_for_selector('.flowPage p')
    def settle():p.wait_for_timeout(160)
    def shot(name):settle();p.screenshot(path=qa/('reading-'+name+'.png'))
    def tap(x=190,y=280):p.touchscreen.tap(x,y);settle()
    def chapter(i):expect(p.locator('.leafInfo').first).to_contain_text('第%d章'%i)
    stage=p.locator('.leafStage')
    def pos():return stage.evaluate('e=>e.scrollTop')
    def advance(i):
        p.locator('[data-page="%d"]'%i).evaluate('e=>e.closest(".leafStage").scrollTop+=e.getBoundingClientRect().top-e.closest(".leafStage").getBoundingClientRect().top+80')
        settle()
        chapter(i+1)
        y=p.locator('[data-page="%d"]'%i).evaluate('e=>e.getBoundingClientRect().top-e.closest(".leafStage").getBoundingClientRect().top')
        assert abs(y+80)<3,(i,y)
    chapter(1)
    for i in range(1,17):advance(i)
    assert p.locator('.flowPage').count()<=15
    for i in range(15,10,-1):advance(i)
    shot('text')
    tap();button(p,'设置');shot('settings')
    button(p,'仿真');settle();tap()
    column=p.locator('.words')
    def left():return column.evaluate('e=>e.scrollLeft')
    assert column.evaluate('e=>e.scrollWidth>2*e.clientWidth')
    gestures=p.context.new_cdp_session(p)
    for i,x in enumerate((344,300,245,190,120,60)):
        gestures.send('Input.dispatchTouchEvent',dict(type='touchStart' if i==0 else 'touchMove',touchPoints=[dict(x=x,y=280)]))
        p.wait_for_timeout(24)
    gestures.send('Input.dispatchTouchEvent',dict(type='touchEnd',touchPoints=[]))
    settle()
    assert left()>0
    shot('turn')
    p.wait_for_timeout(300)
    tap(32);p.wait_for_timeout(300);assert left()==0
    tap(32);p.wait_for_timeout(300);chapter(11);assert left()>0
    tap(356);p.wait_for_timeout(300);chapter(12);assert left()==0
    for mode in ('覆盖','简约'):
        tap();button(p,'设置');button(p,mode);tap();tap(355);p.wait_for_timeout(300);assert left()>0
        tap(32);p.wait_for_timeout(280);assert left()==0
    tap();button(p,'设置');button(p,'上下');tap()
    tap();p.locator('.chapterSeek input').press('Home');settle();chapter(1)
    button(p,'目录');button(p,'倒序');shot('outline')
    p.locator('.outlineList button').first.click();chapter(32);settle()
    tap();button(p,'上一章');chapter(31)
    tap();button(p,'阅读工具');button(p,'添加书签');p.wait_for_selector('.leafInfo svg')
    tap();button(p,'亮度');p.locator('.leafMenu input[type=range]').press('Home')
    expect(p.locator('.leaf')).to_have_css('filter','brightness(0.3)')
    p.locator('.leafMenu input[type=checkbox]').check()
    tap();tap();button(p,'设置');button(p,'开启自动阅读');y=pos();p.wait_for_timeout(700)
    assert pos()>y
    button(p,'停止自动阅读')
    stage.evaluate('e=>e.scrollBy(0,342)');settle()
    def anchor():return p.locator('[data-page="30"]').bounding_box()['y']
    y=anchor()
    tap();button(p,'返回书架');p.wait_for_timeout(400);p.reload();p.click('.heroActions .btn')
    p.wait_for_selector('.flowPage p');settle();chapter(31)
    assert abs(y-anchor())<3,(y,anchor())
    assert not p.errors,p.errors
    print('PASS long book continuous forward/backward, bounded window, four modes, cross-page gestures, directory, bookmark, brightness, auto reading and resume',flush=True)
def board(p,url):
    p.goto(url+'FolioNest/');p.click('.rail nav button:last-child')
    p.click('.shelfTop .main');p.click('dialog .actions .main')
    live=p.locator('.liveInk');live.wait_for()
    def stroke(x,y,dx,dy):
        p.mouse.move(x,y);p.mouse.down();p.mouse.move(x+dx,y+dy,steps=8);p.mouse.up();p.wait_for_timeout(100)
    stroke(460,320,90,40)
    button(p,'拖动页面')
    for i in range(4):stroke(140,185,700,420)
    button(p,'钢笔');stroke(400,270,200,110)
    button(p,'拖动页面')
    for i in range(8):stroke(840,610,-700,-420)
    button(p,'钢笔');stroke(355,350,250,120)
    button(p,'查看全部笔迹')
    p.wait_for_timeout(300);p.screenshot(path=qa/'plane-fit.png')
    button(p,'笔色和粗细');p.screenshot(path=qa/'plane-tools.png');button(p,'关闭书写设置')
    path=download(p,3);record=json.loads(path.read_text('utf8'))
    actions=record['notes']['ink']['0']
    assert len(actions)==3 and actions[1]['points'][0][0]<-1 and actions[2]['points'][0][1]>1,actions
    button(p,'清空本页笔迹');p.click('dialog .actions .main')
    button(p,'阅读工具');p.locator('.toolTiles button').filter(has_text='导出笔记').click()
    with p.expect_file_chooser() as fc:p.get_by_role('button',name='合并已有的 .folio.json 笔记副本',exact=True).click()
    fc.value.set_files(path)
    p.wait_for_selector('dialog',state='detached')
    assert len(json.loads(download(p,3).read_text('utf8'))['notes']['ink']['0'])==3
    from PIL import Image
    im=Image.open(download(p,4)).convert('L')
    assert all(im.crop((x,0,x+600,2304)).getextrema()[0]<180 for x in (0,600,1200))
    button(p,'回到白板原点')
    client=p.context.new_cdp_session(p)
    def fingers(kind,points):
        client.send('Input.dispatchTouchEvent',dict(type=kind,touchPoints=[dict(x=x,y=310,id=i+1) for i,x in enumerate(points)]))
        p.wait_for_timeout(60)
    fingers('touchStart',[400,600]);fingers('touchMove',[300,700]);fingers('touchEnd',[])
    assert int(p.inner_text('.zoomValue').strip('%'))>=180
    assert len(json.loads(download(p,3).read_text('utf8'))['notes']['ink']['0'])==3
    with p.expect_file_chooser() as c:button(p,'插入图片')
    c.value.set_files(project/'art/icon.png')
    p.wait_for_timeout(380)
    assert json.loads(download(p,3).read_text('utf8'))['notes']['ink']['0'][-1]['tool']=='photo'
    button(p,'阅读工具')
    with p.expect_download() as dl:button(p,'白板截图')
    assert Image.open(dl.value.path()).width>900
    button(p,'阅读工具');button(p,'计时器');button(p,'开始计时')
    p.locator('.folioTimer').click()
    button(p,'阅读工具');button(p,'当前笔记双开')
    expect(p.locator('.boardPaper')).to_have_count(2)
    assert not p.errors,p.errors
    print('PASS board panning, negative and positive world coordinates, JSON merge, PNG framing',flush=True)
with browser() as (b,url):
    p=page(b,390,815,'dark',True)
    try:
        mobile(p,url)
        p=page(b,1170,785,'light',True)
        board(p,url)
    except Exception:
        p.screenshot(path=qa/'reading-fail.png');print(p.errors,p.inner_text('body')[-200:]);raise
