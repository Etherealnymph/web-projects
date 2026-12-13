"""Exercise a whole siege, context actions, the full-screen maps and naval deployment."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import sys
root=Path(__file__).resolve().parents[1]
out=Path(sys.argv[1])
out.mkdir(parents=True,exist_ok=True)
with sync_playwright() as pw:
    browser=pw.chromium.launch(channel="chrome",headless=True,args=["--enable-unsafe-swiftshader"])
    p=browser.new_page(viewport={"width":1366,"height":768})
    errors=[]
    def problem(e):
        errors.append(str(e))
        print(str(e)[:500],flush=True)
    p.on('pageerror',problem)
    p.on('console',lambda m:problem(m.text) if m.type=="error" else None)
    p.set_default_timeout(18000)
    p.goto((root/(sys.argv[2] if len(sys.argv)>2 else '烽火山河.html')).as_uri())
    def shot(name):
        p.screenshot(path=str(out/(name+'.jpg')),quality=89)
        print(name,p.inner_text('#phase')[:25],flush=True)
    def click(q):p.locator(q).click()
    key=p.keyboard.press
    def wait(id,t):
        p.wait_for_function('a=>document.getElementById(a[0]).textContent.includes(a[1])',arg=[id,t])
    click('#enter')
    wait('phase','等待指令')
    shot('approach')
    key('m')
    p.wait_for_selector('#earth')
    shot('nation')
    click('#changeMap')
    assert p.inner_text('#blueCount')=='6,000'
    assert p.inner_text('#redCount')=='9,000'
    shot('army')
    click('#break')
    click('#close')
    key('t');key('t')
    wait('mission','4/4')
    key('g')
    click('[data-post="4"]')
    wait('interact','进入房屋')
    shot('residential')
    key('e')
    wait('phase','室内')
    shot('room')
    key('e')
    key('g')
    click('[data-post="0"]')
    p.keyboard.down('w')
    wait('interact','登上城墙')
    p.keyboard.up('w')
    key('e')
    wait('phase','城墙步道')
    shot('wall')
    key('e')
    key('q')
    p.wait_for_selector('#return')
    shot('report')
    click('#quit')
    click('#deploy')
    click('[data-city="17"]')
    click('#direct')
    wait('phase','等待指令')
    key('g')
    click('[data-launch="0"]')
    click('[data-launch="1"]')
    wait('planes0','在空 100')
    shot('orders')
    click('[data-board="0"]')
    wait('ride','舰桥')
    shot('bridge')
    for keynum,text in [('7','无人机'),('8','战斗机'),('9','轰炸机'),('0','防空车')]:
        key(keynum)
        wait('ride',text)
        if keynum=='7':shot('air')
    assert not errors,errors
    browser.close()
