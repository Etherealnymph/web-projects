"""Input, camera and touch smoke checks. Uses an isolated Chrome profile."""
from pathlib import Path
from playwright.sync_api import sync_playwright
base=Path(__file__).resolve().parent.parent
with sync_playwright() as pw:
    b=pw.chromium.launch(headless=True,channel='chrome')
    errors=[]
    def prepare(width,height,touch):
        pg=b.new_page(viewport={'width':width,'height':height},has_touch=touch)
        pg.on("pageerror", lambda e:errors.append(str(e)))
        pg.goto((base/'index.html').as_uri())
        pg.wait_for_selector('#loading',state='hidden')
        pg.set_default_timeout(4500)
        return pg
    p=prepare(1440,860,False)
    p.mouse.click(386,500)
    p.locator('#focus').click()
    p.mouse.move(110,260)
    p.wait_for_timeout(1000)
    p.screenshot(path=str(base/'tests'/'follow.png'))
    p.keyboard.press('Escape')
    p.keyboard.press('r')
    p.wait_for_timeout(840)
    p.mouse.move(229,461)
    p.mouse.down()
    p.mouse.move(564,586,steps=12)
    p.mouse.up()
    assert '已选' in p.locator('#unitTitle').inner_text()
    p.locator('#post1').click()
    p.locator('#options').click()
    p.locator('#stats').check()
    p.locator('[data-q="low"]').click()
    p.keyboard.press('Escape')
    p.reload()
    p.wait_for_selector('#loading',state='hidden')
    assert p.locator('#fps').is_visible()
    p.close()
    t=prepare(390,844,True)
    t.wait_for_timeout(400)
    t.screenshot(path=str(base/'tests'/'phone.png'))
    t.get_by_text('士兵',exact=True).tap()
    t.locator('[data-unit="30"]').tap()
    t.locator('#post2').tap()
    t.locator('#start').tap()
    t.wait_for_timeout(1300)
    t.locator('#start').tap()
    assert int(t.locator('#population').inner_text())==7
    assert t.locator('#phase').inner_text()=='演习暂停'
    t.locator('#options').tap()
    t.locator('#guide').tap()
    assert t.locator('#helpPage').is_visible()
    b.close()
    assert not errors,errors
    print('Squad follow, selection box, preferences and touch checks passed')

