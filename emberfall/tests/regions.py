"""Check the regional entrances, orders, persistent results and character display."""
from pathlib import Path
from playwright.sync_api import sync_playwright
from tempfile import gettempdir
import sys
root=Path(__file__).resolve().parents[1]
out=Path(sys.argv[1]) if len(sys.argv)>1 else Path(gettempdir()) / 'emberfall-regions'
out.mkdir(parents=True,exist_ok=True)
with sync_playwright() as pw:
    browser=pw.chromium.launch(channel='chrome',headless=True,args=['--enable-unsafe-swiftshader'])
    p=browser.new_page(viewport={'width':1440,'height':900})
    p.set_default_timeout(25000)
    errors=[]
    p.on('pageerror',lambda e:errors.append(str(e)))
    p.on('console',lambda m:errors.append(m.text) if m.type=='error' else None)
    p.goto((root/(sys.argv[2] if len(sys.argv)>2 else '烽火山河.html')).as_uri())
    def shot(name):
        p.screenshot(path=str(out/(name+'.jpg')),quality=91)
        print(name,p.inner_text('#location')[:30],flush=True)
    def click(s):p.locator(s).click()
    def wait(s,t):p.wait_for_function('a=>document.querySelector(a[0]).textContent.includes(a[1])',arg=[s,t])
    key=p.keyboard.press
    click('#deploy')
    click('#regionsList')
    p.fill('#lookup','珠海')
    wait('#destination','双航母')
    port=p.inner_text('#destination').split(' · ')[0]
    shot('port-map')
    click('#visitCity')
    wait('#location',port)
    wait('#phase','等待指令')
    width=p.locator('#scene').evaluate('c=>c.width')
    assert width>=1440
    key('g')
    assert p.locator('[data-launch]').count()==2
    click('[data-launch="0"]')
    wait('#planes0','在空 100')
    click('#deployArtillery')
    wait('#artState','炮兵轰炸中')
    shot('port-orders')
    click('#break')
    click('#finishOrder')
    wait('#heading','已解放')
    click('#quit')
    assert '01 / 493' in p.inner_text('#score')
    key('m')
    p.fill('#lookup',port)
    wait('#destination','已解放')
    p.fill('#lookup','成都市')
    inland=p.inner_text('#destination').split(' · ')[0]
    assert inland!=port
    click('#visit')
    wait('#location','成都市')
    wait('#campaignMap','进入城池')
    key('m')
    wait('#toCityGate',inland)
    click('#toCityGate')
    wait('#location',inland)
    key('g')
    wait('#phase','等待指令')
    wait('#location',inland)
    shot('inland')
    key('g')
    assert p.locator('[data-launch]').count()==0
    assert p.locator('#groupOrder option').count()==7
    assert p.locator('#wallChoice option').count()==4
    assert p.locator('#deployArtillery').is_enabled()
    key('m')
    p.fill('#lookup','拉萨市')
    click('#visitCity')
    wait('#phase','等待指令')
    p.wait_for_function("!document.querySelector('#modal').open && document.querySelector('#loading').hidden")
    key('g')
    wait('#opStage','等待你的指令')
    shot('plateau-orders')
    key('m')
    for w,h in [(390,844),(844,390)]:
        p.set_viewport_size({'width':w,'height':h})
        p.fill('#lookup','珠海')
        for selector in ['#visitCity','#visit','#navigate']:
            el=p.locator(selector)
            box=el.bounding_box()
            assert box and box['x']>=0 and box['x']+box['width']<=w+.5 and box['y']+box['height']<=h+.5,(selector,box)
        shot('region-'+str(w))
    browser.close()
    assert not errors,errors
