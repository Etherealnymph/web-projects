from stage import *
from playwright.sync_api import expect
from json import loads
release=loads((project/'release.json').read_text('utf8'))
with browser() as (b,url):
    for w,h in ((1380,886),(810,1080),(360,715),(320,568)):
        p=page(b,w,h,'dark')
        p.add_init_script('window.testOpen=[];window.open=(...args)=>{window.testOpen.push(args[0]);return null}')
        p.goto(url+'FolioNest/')
        def go():
            p.get_by_role('button',name='设置',exact=True).first.click()
            expect(p.locator('.settingsPage')).to_contain_text('版本号 '+release['version'])
            expect(p.locator('.settingsPage')).to_contain_text('更新日期 '+release['date'])
        def theme(name):
            expect(p.locator('html')).to_have_class(name)
        go()
        assert not p.evaluate('window.testOpen')
        theme('night')
        p.click('.settingsPage button[title="日间"]');theme('day')
        p.emulate_media(color_scheme='light');p.emulate_media(color_scheme='dark');p.wait_for_timeout(100);theme('day')
        p.click('.settingsPage button[title="夜间"]');theme('night')
        p.emulate_media(color_scheme='light');p.wait_for_timeout(130);theme('night')
        p.click('.settingsPage button[title="跟随系统"]');theme('day')
        p.emulate_media(color_scheme='dark');theme('night')
        p.select_option('.settingsPage select','900')
        p.locator('.settingsPage input[type=range]').first.press('End')
        expect(p.locator('html')).to_have_css('font-size','20px')
        p.screenshot(path=qa/('settings-%d.png'%w))
        p.locator('.settingsPage button').filter(has_text='作者 Etherealnymph').click()
        assert p.evaluate('window.testOpen')==[release['home']]
        p.reload();go()
        theme('night')
        assert p.input_value('.settingsPage select')=='900'
        expect(p.locator('html')).to_have_css('font-size','20px')
        print('PASS theme, system change, settings persisted, author link, settings page overflow',w,p.eval_on_selector('.settingsPage','d=>[d.scrollWidth-d.clientWidth,d.getBoundingClientRect().x,d.getBoundingClientRect().y]'),flush=True)
        p.get_by_text('开源许可',exact=True).click()
        expect(p.locator('.termsPage')).to_contain_text('pdfjs-dist')
        assert not p.errors,p.errors
        p.close()
