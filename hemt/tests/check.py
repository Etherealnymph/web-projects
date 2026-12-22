"""Run from the repository root. Browser traffic stays local."""
import csv
import platform
from pathlib import Path
from importlib.metadata import version
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / "hemt/outputs/20261222-journey"
HOME = (ROOT / "index.html").as_uri()
LAB = (ROOT / "hemt/index.html").as_uri()


def capture(page, name):
    page.wait_for_timeout(350)
    page.screenshot(path=OUT / (name + ".jpg"), quality=90)


def run_machine(page, check_controls=False):
    before=page.evaluate("[state.stage,state.scans]")
    page.click("#confirm")
    page.wait_for_selector("#run")
    assert page.evaluate("activeRun && !modal.open")
    if check_controls:
        page.click("#pause")
        elapsed=page.evaluate("activeRun.elapsed")
        page.wait_for_timeout(230)
        page.keyboard.press("e")
        page.keyboard.press("m")
        assert page.evaluate("activeRun.elapsed") == elapsed
        assert not page.is_visible("#modal")
        page.click("#abort")
        assert page.is_visible("#section")
        assert page.evaluate("[state.stage,state.scans]")==before
        page.click("#confirm")
        print("PASS pause, input lock, stop without committing, restart")
    page.evaluate("document.querySelector('#speed').click();document.querySelector('#speed').click()")
    assert page.evaluate("activeRun.speed") == 4
    assert page.evaluate("[state.stage,state.scans]")==before
    if before[0] in (1,4,6,12,19) and page.evaluate("!!lab"):
        page.evaluate("""()=>{
          activeRun.elapsed=activeRun.cycle.length*.42
          document.querySelector('#pause').click()
        }""")
        capture(page, 'stage-'+str(before[0]+1)+'-'+str(before[1]))
        page.click('#pause')
    # Exercise both ends of each cycle without requiring real-time rendering on CI.
    if before[0] not in (1,4) or not page.evaluate("!!lab"):
        page.evaluate("activeRun.elapsed=activeRun.cycle.length-.15")
    page.wait_for_selector("#run",state="hidden",timeout=40000)
    assert page.evaluate("[state.stage,state.scans]")!=before
    assert page.evaluate("activeRun===null")


def run_process(page):
    real=page.evaluate('!!lab')
    for index in range(23):
        if real:
            page.wait_for_function("lab && near && !document.querySelector('#target').hidden")
        key=page.evaluate('node().key')
        print(index+1,page.text_content('#task'),page.text_content('#shift'))
        assert page.evaluate("state.stage")==index
        if index in (0,2,20,22) and real:
            capture(page,'station-'+str(index+1))
        page.keyboard.press('e')
        page.wait_for_selector('dialog[open]')
        if key=='pc':
            break
        if key in ['suit','change']:
            for k in range(5):
                assert page.evaluate("state.kit")==k
                if k==3 and real:
                    capture(page,key)
                    page.reload()
                    page.wait_for_function("near")
                    page.click('#action')
                    assert page.evaluate('state.kit')==3
                page.click('#confirm')
        elif key in ['stock','exit']:
            page.click('#confirm')
        elif key=='probe':
            run_machine(page)
            page.click("#confirm")
            run_machine(page)
            assert page.evaluate("state.scans")==3
            page.click('#confirm')
        else:
            if index==9:page.locator('#offset').fill('0')
            run_machine(page,index==3 and real)
        if key!='exit':
            page.wait_for_selector("#walk")
            page.click("#confirm")
        assert page.evaluate("state.stage")==index+1
        if index==12:
            page.reload()
            page.click('#sample')
            assert '0 µm' in page.text_content('#body')
            page.keyboard.press('Escape')
    assert page.evaluate('shift()').startswith('17:00')
    page.click("#wrong")
    assert "光刻" in page.text_content("#reason")
    page.click("#right")
    assert page.evaluate("state.step") == 8
    if not real:return
    page.click("[data-tab='1']")
    capture(page, "report")
    with page.expect_download() as downloaded:
        page.click("#csv")
    downloaded.value.save_as(OUT / "example.csv")
    with (OUT / "example.csv").open(encoding="utf-8-sig") as f:
        rows = list(csv.reader(f))
    pos=next(j for j,row in enumerate(rows) if row and row[0]=='栅源电压(V)')
    assert len(rows[pos+1:pos+102])==101 and len(rows[-1])==5
    assert len(rows)==pos+205
    assert 0<float(rows[pos+1][1])<float(rows[pos+101][1])
    assert all(float(a)>=float(b) for a,b in zip(rows[-1][1:],rows[-1][2:]))
    print("PASS 23 steps, two locker reloads, mid-fab reload, quiz, 101 points x 5, 5V on-current",rows[pos+101][1])
    page.click("#again")
    page.click("#confirm")
    assert page.evaluate("state.step===0 && state.previous.offset===0 && state.scans===0")
    page.click("#settings")
    page.click("#reset")
    page.click("#confirm")
    assert page.evaluate("state.previous===null && state.p.offset===.5")


def settings(page):
    page.click("#settings")
    assert page.get_attribute("#body a", "href") == "https://etherealnymph.github.io/web-projects/index.html"
    page.select_option("#theme", "light")
    page.emulate_media(color_scheme="dark")
    assert page.get_attribute('html','data-theme') == 'light'
    page.select_option("#theme", "dark")
    page.emulate_media(color_scheme="light")
    assert page.get_attribute('html','data-theme') == 'dark'
    page.select_option("#theme", "auto")
    page.wait_for_selector('html[data-theme="light"]')
    page.emulate_media(color_scheme="dark")
    page.wait_for_selector('html[data-theme="dark"]')
    page.select_option("#font","18")
    page.select_option("#size","compact")
    page.reload()
    assert page.evaluate("getComputedStyle(document.documentElement).fontSize==='18px' && room.offsetWidth===1120")
    page.click("#settings")
    page.select_option("#font","16")
    page.select_option("#size","fit")
    page.keyboard.press("Escape")
    print("PASS manual and system themes, font and viewport persistence, author URL")


with sync_playwright() as pw:
    browser = pw.chromium.launch(channel="chrome",args=["--use-angle=swiftshader","--enable-unsafe-swiftshader"])
    print("Python",platform.python_version(),"Playwright",version("playwright"),"Chrome",browser.version)
    errors = []
    def open_page(**options):
        page=browser.new_page(reduced_motion="reduce", **options)
        page.context.set_offline(True)
        page.set_default_timeout(12000)
        page.on('pageerror',lambda err:errors.append(str(err)))
        page.on('console',lambda msg:errors.append(msg.text) if msg.type=='error' else None)
        return page

    p=open_page(viewport={"width":1366,"height":768})
    p.goto(HOME)
    promo=p.locator(".promo-hemt")
    promo.scroll_into_view_if_needed()
    p.locator("section.latest").screenshot(path=OUT/"home.jpg",quality=90)
    promo.locator(".pin-btn").click()
    p.wait_for_selector('#favorite-shelf a[href="hemt/index.html"]')
    promo.locator("a").click()
    p.wait_for_url(LAB)
    p.wait_for_selector("#target")
    capture(p,"desktop")
    old=p.text_content("#distance")
    p.keyboard.down("w")
    p.wait_for_function("old=>document.querySelector('#distance').textContent!==old",arg=old)
    p.keyboard.up("w")
    orig=p.locator("#target").bounding_box()
    p.mouse.move(710,530)
    p.mouse.down()
    p.mouse.move(750,530)
    p.mouse.up()
    p.wait_for_function("x=>Math.abs(document.querySelector('#target').getBoundingClientRect().x-x)>10",arg=orig['x'])
    p.keyboard.press("m")
    assert p.locator("[data-step='7']").is_disabled()
    p.click("[data-step='22']")
    p.wait_for_function("!near")
    p.click("#action")
    p.wait_for_function("near")
    print("PASS offline homepage, bookmark, first-person walk, look, route, return")
    settings(p)
    run_process(p)
    p.close()

    p=open_page(viewport={"width":390,"height":844},is_mobile=True,has_touch=True)
    p.goto(LAB)
    p.wait_for_selector('#target')
    capture(p,'phone')
    p.tap("#target")
    assert p.is_visible('.kit')
    p.tap("#confirm")
    assert p.evaluate('state.kit')==1
    p.tap("#close")
    old=p.text_content("#distance")
    session=p.context.new_cdp_session(p)
    pad=p.locator("#stick").bounding_box()
    for event,dy in [("touchStart",0),("touchMove",-30)]:
        session.send("Input.dispatchTouchEvent",{"type":event,"touchPoints":[{"x":pad["x"]+53,"y":pad["y"]+53+dy}]})
    p.wait_for_function("old=>document.querySelector('#distance').textContent!==old",arg=old)
    session.send("Input.dispatchTouchEvent",{"type":"touchEnd","touchPoints":[]})
    p.tap("#settings")
    p.select_option("#theme","light")
    p.select_option("#font","18")
    p.tap("#close")
    for width,height in [(320,568),(390,844),(844,390),(768,1024)]:
        p.set_viewport_size({"width":width,"height":height})
        assert p.evaluate("""() => {
            const a=document.querySelector('.brand').getBoundingClientRect()
            const b=document.querySelector('nav').getBoundingClientRect()
            return a.right<=b.left && document.querySelector('#action').getBoundingClientRect().right<=innerWidth
        }"""),width
    p.close()
    print("PASS touch entry, 4 viewport layouts, large text")
    p=open_page()
    p.add_init_script("""const original=HTMLCanvasElement.prototype.getContext;
      HTMLCanvasElement.prototype.getContext=function(type,...args){
        if(type.includes('webgl'))return null;
        return original.call(this,type,...args)
      }""")
    p.goto(LAB)
    assert p.is_visible('#fallback')
    run_process(p)
    print('PASS complete journey without WebGL')
    p.close()
    browser.close()
    errors=[e for e in errors if 'Error creating WebGL context' not in e]
    assert not errors,errors
    print("PASS WebGL fallback, 0 unexpected errors")

