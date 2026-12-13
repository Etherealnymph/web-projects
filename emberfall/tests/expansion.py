"""Smoke checks for city profiles, three services, star power and old save import."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import sys
root=Path(__file__).resolve().parents[1]
out=Path(sys.argv[1])
out.mkdir(parents=True,exist_ok=True)
with sync_playwright() as pw:
    browser=pw.chromium.launch(channel='chrome',headless=True,args=['--enable-unsafe-swiftshader'])
    p=browser.new_page(viewport={'width':1440,'height':860})
    p.set_default_timeout(24000)
    errors=[]
    def problem(e):
        print(str(getattr(e,"stack",e))[:540],flush=True)
        errors.append(str(e))
    p.on('pageerror',problem)
    p.on('console',lambda m:problem(m.text) if m.type=='error' else None)
    p.goto((root/'烽火山河.html').as_uri())
    def click(s):p.locator(s).click()
    def wait(s,t):p.wait_for_function('a=>document.querySelector(a[0]).textContent.includes(a[1])',arg=[s,t])
    def shot(name):
        p.wait_for_timeout(250)
        p.screenshot(path=str(out/(name+'.jpg')),quality=90)
        print(name,p.inner_text('#location'),flush=True)
    key=p.keyboard.press
    def enter(i,category,city):
        click('#deploy')
        assert p.locator('[data-city]').count()==40
        click('[data-family="'+str(category)+'"]')
        shot('list-'+str(category))
        click('[data-city="'+str(i)+'"]')
        click('#direct')
        wait('#location',city)
        wait('#phase','等待指令')
        shot('arrival-'+str(i))
    def leave():
        key('p')
        click('#leave')
    for i,k,city in [(20,1,'敦煌市'),(25,2,'武汉市'),(30,3,'青岛市'),(35,4,'海口市')]:
        enter(i,k,city)
        if i==30:
            p.keyboard.down('w')
            p.wait_for_timeout(750)
            p.keyboard.up('w')
            p.wait_for_timeout(600)
            shot('squad-forward')
            p.keyboard.down('ArrowRight')
            p.wait_for_timeout(1850)
            p.keyboard.up('ArrowRight')
            shot('squad-behind')
        if i==20:
            key('r')
            wait('#starText','充能')
            shot('star')
            key('g')
            wait('#artState','炮兵待命')
            p.wait_for_timeout(1900)
            shot('command')
            key('g')
            wait('#feedback','星陨命中')
        key('g')
        click('#lookout')
        shot('landscape-'+str(i))
        if i==35:
            for j,title in enumerate(['陆军','空军','海军']):
                key('h')
                click('[data-base="'+str(j)+'"]')
                wait('#interact','基地整备')
                shot('base-'+str(j))
                key('e')
                wait('#heading',title)
                click('#staffStock')
                click('#supplyStock')
                wait('.baseList .active','6 人 · 120 物资')
                shot('stock-'+str(j))
                click('[data-gear="'+str([5,7,4][j])+'"]')
                wait('#ride',['坦克','战斗机','水陆艇'][j])
                key('1')
        leave()
    for name in ['敦煌市','高雄市','北京市','苏州市','重庆市','大理市','三亚市']:
        key('m')
        p.fill('#lookup',name)
        wait('#destination',name)
        click('#visitCity')
        wait('#location',name)
        wait('#phase','等待指令')
        shot('search-'+name)
        leave()
    click('#roam')
    wait('#phase','郊野远征')
    key('h')
    assert p.locator('[data-base]').count()==9
    shot('hub')
    click('[data-base="7"]')
    wait('#interact','基地整备')
    shot('hub-air')
    assert not errors,errors
    browser.close()
