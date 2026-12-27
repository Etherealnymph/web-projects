"""Exercise shelf, paper recipes, vector erasure, layer visibility and exports."""
from stage import *
from playwright.sync_api import expect
import json
from PIL import Image
with browser() as (b,url):
    p=page(b,1230,860,'light',True)
    def click(x):p.get_by_role('button', name=x,exact=True).first.click()
    def wait():p.wait_for_timeout(180)
    def shot(n):wait();p.screenshot(path=qa/f'kit-{n}.png')
    def export(i):
        click('阅读工具');p.locator('.toolTiles button').filter(has_text='导出笔记').click()
        with p.expect_download() as dl:p.locator('.exportList button').nth(i).click()
        p.wait_for_selector('dialog',state='detached')
        return dl.value.path()
    def record():return json.loads(export(3).read_text('utf8'))['notes']
    try:
        p.goto(url+'FolioNest/')
        click('批量管理')
        p.locator('.cardCore').first.click();p.locator('.cardCore').nth(1).click();shot('multi')
        p.locator('.batchBar button').filter(has_text='收藏').click()
        p.click('dialog .main');p.wait_for_selector('.batchBar',state='detached')
        assert p.locator('.fav').count()>=2
        click('快速新建');click('新建笔记本')
        click('A4 横向');p.locator('.paperColors button').nth(2).click();click('方格');shot('paper')
        click('开始书写');p.wait_for_selector('.liveInk');wait()
        click('最小化书写工具栏')
        assert not p.locator('.penLine').count()
        click('展开书写工具栏');click('管理图层');click('新建图层')
        inp=p.get_by_label('图层 4 名称',exact=True);inp.fill('手稿');inp.blur();shot('layers')
        click('关闭书写设置')
        def stroke(x,y,a,b):
            p.mouse.move(x,y);p.mouse.down();p.mouse.move(a,b,steps=13);p.mouse.up()
        stroke(235,354,857,354)
        click('擦除');click('局部擦除');click('关闭书写设置')
        stroke(508,307,508,415)
        click('贴纸');p.locator('.stampGrid button').nth(2).click();click('关闭书写设置');p.mouse.click(630,428)
        click('直线');p.locator('.penSettings select').first.select_option('zigzag')
        p.get_by_label('强制水平').check();click('关闭书写设置');stroke(267,487,777,525)
        click('激光笔');stroke(350,510,500,563)
        n=record();assert n['papers']['0']['format']=='landscape' and n['layers']['0'][3]['name']=='手稿',n
        ink=n['ink']['0']
        assert [s['tool'] for s in ink]==['pen','pen','stamp','line'],ink
        assert ink[-1]['points'][0][1]==ink[-1]['points'][1][1] and ink[-1]['pattern']=='zigzag',ink[-1]
        assert all(a['layer']==4 for a in ink)
        click('管理图层');click('隐藏手稿');click('关闭书写设置');wait()
        hidden=Image.open(export(4)).convert('RGB')
        assert hidden.size==(1800,1273),hidden.size
        click('管理图层');click('显示手稿');click('关闭书写设置');wait()
        drawn=Image.open(export(4)).convert('RGB')
        assert drawn.tobytes()!=hidden.tobytes()
        click('添加页面选项');click('复制当前页')
        expect(p.get_by_label('跳转到页码')).to_have_value('2')
        shot('board')
        click('添加页面选项')
        fixture=project/'build/fixtures/science.pdf'
        p.locator('dialog input[type=file]').set_input_files(fixture)
        click('添加为新页面');expect(p.get_by_label('跳转到页码')).to_have_value('3')
        click('返回书架');wait();p.reload();p.click('.rail nav button:last-child')
        p.locator('.cardCore').first.click();p.wait_for_selector('.liveInk')
        n=record()
        assert n['ink']['1']==ink and n['ink']['2'][0]['tool']=='photo'
        assert not p.errors,p.errors
        print('PASS multi-select, A4 landscape, layers, erasure, sticker, underline, laser, collapse, duplicate and PDF page')
        p.close()
        for w in (320,390,780,1170):
            p=page(b,w,800,'light',True);p.goto(url+'FolioNest/');p.wait_for_selector('.books')
            shot('shelf'+str(w));click('快速新建');click('新建白板');click('开始书写');p.wait_for_selector('.liveInk')
            click('笔色和粗细');shot('options'+str(w))
            ps=p.locator('.penSettings').bounding_box()
            assert ps['x']>=-1 and ps['x']+ps['width']<=w+1 and ps['y']+ps['height']<805,ps
            click('关闭书写设置');click('最小化书写工具栏');click('展开书写工具栏')
            assert not p.errors,p.errors
            p.close()
        print('PASS shelf and stationary tools 320/390/780/1170')
    except Exception:
        print(p.errors,p.inner_text('body')[-200:]);p.screenshot(path=qa/'kit-error.png');raise
