from stage import *
import json
def click(n):p.get_by_role('button',name=n,exact=True).first.click(timeout=3500)
with browser() as (b,url):
    p=page(b,1170,785,'light',True)
    p.goto(url+'FolioNest/');p.click('.rail nav button:last-child')
    p.click('.shelfTop .main');p.click('dialog .actions .main')
    p.wait_for_selector('.liveInk')
    m=p.mouse
    m.move(260,300);m.down();m.move(380,307,steps=9);m.move(520,298,steps=10)
    p.wait_for_timeout(580);m.up()
    click('套索移动')
    m.move(215,255);m.down()
    for x,y in [(550,255),(550,350),(215,350),(215,255)]:m.move(x,y,steps=5)
    m.up();m.move(300,295);m.down();m.move(310,425,steps=6);m.up()
    click('最小化为悬浮岛')
    r=p.locator('.grip').bounding_box()
    m.move(r['x']+10,r['y']+10);m.down();m.move(180,220,steps=8);m.up()
    p.set_viewport_size(dict(width=785,height=1170));p.wait_for_timeout(240)
    assert p.locator('.island').bounding_box()['x']<240
    click('展开工具栏');click('阅读工具')
    p.locator('.toolTiles button').filter(has_text='导出笔记').click()
    with p.expect_download() as dl:p.locator('.exportList button').nth(3).click()
    a=json.loads(dl.value.path().read_text('utf8'))['notes']['ink']['0']
    assert len(a)==1 and a[0]['tool']=='line' and a[0]['points'][0][1]==a[0]['points'][1][1]>.32,a
    assert not p.errors,p.errors
    print('PASS hold and snap, lasso move, island drag, portrait rotation')
    p=page(b,1170,785,'light',True)
    p.add_init_script("""localStorage.folioLook=JSON.stringify({flip:'curl'})""")
    p.goto(url+'FolioNest/')
    click('导入书籍')
    with p.expect_file_chooser() as c:p.click('dialog .actions button')
    c.value.set_files(dict(name='双页.txt',mimeType='text/plain',buffer=('第1章 海岸\n'+('天空渐渐明亮，海面泛起微光。'*6+'\n')*75).encode()))
    p.locator('.bookCard').filter(has_text='双页').first.click()
    p.wait_for_selector('.spread .words p',timeout=5000)
    p.wait_for_timeout(320)
    el=p.locator('.words')
    assert el.evaluate("e=>getComputedStyle(e).columnCount==='2'")
    p.mouse.click(1030,320)
    p.wait_for_selector('.paperFold',timeout=1300)
    p.wait_for_timeout(540)
    assert el.evaluate('e=>Math.abs(e.scrollLeft-e.clientWidth-64)<2')
    p.set_viewport_size(dict(width=785,height=1170));p.wait_for_timeout(350)
    assert not p.locator('.spread').count()
    assert not p.errors,p.errors
    print('PASS landscape two columns, curl and portrait single column')

