"""Offline, real Chromium keyboard/mouse events and Chromium phone emulation."""

from pathlib import Path
from statistics import median
from playwright.sync_api import sync_playwright

URL = (Path(__file__).resolve().parents[1] / "index.html").as_uri()
PROBE = """() => {
 const original=SkyView, start=document.querySelector('#go')
 start.addEventListener('click',()=>window.launched=performance.now(),true)
 const originalScape=Scape
 window.Scape=(scene,s)=>{window.scene=scene;return window.land=originalScape(scene,s)}
 window.SkyView=(s,c,r)=>{
   window.f=s;window.e=s.exercise;window.graphics=r
   const vw=original(s,c,r),draw=vw.draw
   let first=true
   vw.draw=(dt,keys)=>{window.inputFrame=keys;draw(dt,keys);if(first){window.firstFrame=performance.now()-launched;first=false}}
   return vw
 }
}"""
FLASH = """async () => {
  // Sample the lower third of successive real WebGL draws. Skip the HUD,
  // which is on a separate transparent canvas.
  const surface=document.createElement('canvas')
  surface.width=128;surface.height=36
  const ctx=surface.getContext('2d',{willReadFrequently:true})
  const values=[], src=graphics.renderer.domElement
  const saved=graphics.renderer.render.bind(graphics.renderer)
  return new Promise(resolve=>{
    graphics.renderer.render=(...args)=>{
      saved(...args)
      ctx.drawImage(src,0,src.height*.66,src.width,src.height*.34,0,0,128,36)
      const rgba=ctx.getImageData(0,0,128,36).data
      let l=0,white=0
      for(let i=0;i<rgba.length;i+=4){
        l+=rgba[i]*.2126+rgba[i+1]*.7152+rgba[i+2]*.0722
        if(Math.min(rgba[i],rgba[i+1],rgba[i+2])>235)white++
      }
      values.push([l/(128*36),white/(128*36)])
      if(values.length>=70){
         graphics.renderer.render=saved
         resolve({maxWhite:Math.max(...values.map(v=>v[1])),maxChange:Math.max(...values.slice(1).map((v,i)=>Math.abs(v[0]-values[i][0])))})
      }
    }
  })
}"""


def timing(browser):
    results = []
    for i in range(7):
        page = browser.new_page(offline=True, viewport=dict(width=1280, height=720))
        page.goto(URL)
        page.locator("#go").wait_for()
        page.wait_for_function(
            "typeof document.querySelector('#go').onclick==='function'"
        )
        results.append(
            round(
                page.evaluate(
                    "performance.getEntriesByType('navigation')[0].domContentLoadedEventEnd"
                ),
                1,
            )
        )
        page.close()
    print(
        "Offline menu DOMContentLoaded (ms)",
        results,
        "median",
        median(results),
        flush=True,
    )


def verify(browser, phone):
    size = dict(width=390, height=844) if phone else dict(width=1075, height=1057)
    page = browser.new_page(
        offline=True, has_touch=True, is_mobile=phone, viewport=size
    )
    errors = []
    page.on("pageerror", lambda err: errors.append(str(err)))
    page.on("console", lambda m: errors.append(m.text) if m.type == "error" else None)
    page.set_default_timeout(16000)
    page.goto(URL)
    page.evaluate(PROBE)
    page.locator("#startMode button").nth(1).click()
    page.locator("#go").click()
    page.locator("#hud").wait_for()
    page.wait_for_timeout(340)
    print(
        "Launch to first WebGL draw (ms)",
        page.evaluate("Math.round(firstFrame)"),
        flush=True,
    )
    left = page.locator("[data-key=KeyA]")
    point = left.bounding_box()
    x, y = point["x"] + 12, point["y"] + 12
    old = page.evaluate("f.heading")
    if phone:
        for _ in range(4):
            page.touchscreen.tap(x, y)
    else:
        page.mouse.click(x, y, click_count=4)
    page.wait_for_timeout(425)
    assert page.evaluate("f.heading") < old - 0.06
    assert page.evaluate(
        '!getSelection().toString() && document.activeElement.id==="world"'
    )
    page.mouse.move(x, y)
    page.mouse.down()
    page.keyboard.down("a")
    page.wait_for_timeout(300)
    page.mouse.up()
    old = page.evaluate("f.heading")
    page.wait_for_timeout(360)
    assert page.evaluate("f.heading") < old - 0.07
    page.keyboard.up("a")
    old = page.evaluate("f.heading")
    page.keyboard.press("d")
    page.wait_for_timeout(250)
    assert page.evaluate("f.heading") > old + 0.013
    page.keyboard.press("s")
    page.wait_for_timeout(160)
    assert page.evaluate("f.throttle<.65")
    page.keyboard.down("ArrowDown")
    page.wait_for_timeout(325)
    page.keyboard.up("ArrowDown")
    assert page.evaluate("f.pitch>.056")
    page.keyboard.press("r")
    page.keyboard.down("j")
    page.wait_for_timeout(440)
    page.keyboard.up("j")
    assert page.evaluate("e.guns>=3")
    page.locator("#bomb").tap()
    page.wait_for_function("e.bombs===5")
    page.keyboard.press("z")
    page.wait_for_function("e.follow")
    page.keyboard.press("z")
    page.locator("#encounter").tap()
    page.wait_for_function("e.intercept && f.enemies.length===2")
    page.keyboard.press("e")
    page.wait_for_function("!e.intercept && f.enemies.length===0")
    page.keyboard.press("Escape")
    page.locator("#quit").click()
    page.locator("#drills [data-scene=intercept]").click()
    page.locator("#go").click()
    page.locator("#hud").wait_for()
    page.wait_for_function("f.lock>.98")
    page.locator("#missile").tap()
    page.wait_for_function("e.missiles===5")
    page.keyboard.press("p")
    page.locator("#flares").tap()
    assert page.evaluate("e.assist && e.evade>0")
    page.wait_for_function("e.kills>0")
    page.locator("#pause").click()
    page.locator("#quit").click()
    page.locator("#drills [data-scene=strike]").click()
    page.locator("#go").click()
    page.locator("#hud").wait_for()
    page.wait_for_function(
        "e.aim && e.targets.length && Air.distance(e.targets[0],e.aim)<130"
    )
    if phone:
        page.locator("#bomb").tap()
    else:
        page.keyboard.press("b")
    page.wait_for_function("e.drops===1")
    page.locator("#auto").tap()
    page.wait_for_function("e.follow")
    page.wait_for_function("f.job===1 && !e.follow")
    page.locator("#pause").click()
    page.locator("#quit").click()
    page.locator("#restore").click()
    page.locator("#hud").wait_for()
    assert page.evaluate("f.job===1 && e.targets.length===3")
    assert not errors, errors
    print(
        "Flight controls, gun, bomb, assist, countermeasures and restored hits passed",
        size,
        flush=True,
    )
    page.close()


def desktop_layout(browser):
    """A desktop without touch can still turn using a mouse and fly by keyboard."""
    page = browser.new_page(offline=True, viewport=dict(width=1400, height=800))
    page.goto(URL)
    page.evaluate(PROBE)
    page.locator("#startMode button").nth(1).click()
    page.locator("#go").click()
    page.locator("#hud").wait_for()
    left = page.locator("[data-key=KeyA]")
    assert not left.is_visible() and page.locator("#keystrip").is_visible()
    page.keyboard.press("Escape")
    page.locator("#menu [data-settings]").click()
    page.select_option("[data-pref=input]", "touch")
    page.select_option("[data-pref=sensitivity]", "55")
    page.select_option("[data-pref=pitch]", "push")
    page.locator("#preferences [data-close]").click()
    page.locator("#resume").click()
    assert left.is_visible() and page.locator("#stick").is_visible()
    assert not page.locator("#keystrip").is_visible()
    assert not page.locator("#fire small").is_visible()
    old = page.evaluate("f.heading")
    left.click(click_count=5)
    page.wait_for_timeout(450)
    assert page.evaluate("f.heading") < old - 0.02
    assert not page.evaluate("getSelection().toString()")
    page.keyboard.press("r")
    page.keyboard.down("ArrowUp")
    page.wait_for_function("f.pitch>.025")
    assert page.evaluate("inputFrame.pitch===.55")
    page.keyboard.up("ArrowUp")
    page.keyboard.down("ShiftRight")
    page.wait_for_function("inputFrame.boost")
    page.keyboard.up("ShiftRight")
    page.mouse.move(500, 450)
    page.mouse.down(button="right")
    page.wait_for_function("e.guns>=3")
    page.mouse.up(button="right")
    page.wait_for_timeout(180)
    n = page.evaluate("e.guns")
    page.wait_for_timeout(180)
    assert page.evaluate("e.guns") == n
    page.keyboard.press("Escape")
    page.locator("#menu [data-settings]").click()
    page.select_option("[data-pref=input]", "keys")
    page.locator("#preferences [data-close]").click()
    page.locator("#resume").click()
    assert not left.is_visible() and page.locator("#keystrip").is_visible()
    page.reload()
    assert page.evaluate(
        "prefs.state.sensitivity===55 && prefs.state.pitch==='push' && prefs.state.input==='keys'"
    )
    print(
        "Desktop mouse, keyboard, forced joystick, pitch, sensitivity, persistence passed",
        flush=True,
    )
    page.close()


def frames(browser):
    p = browser.new_page(offline=True, viewport=dict(width=1075, height=1057))
    p.goto(URL)
    p.evaluate(PROBE)
    p.locator("#go").click()
    p.locator("#hud").wait_for()
    assert p.evaluate(
        "scene.getObjectsByProperty('name','airport-districts').some(m=>m.count>500)"
    )
    for m, alt, angle in [(1300, 155, 0), (2650, 301, 0.1), (5880, 360, 0.52)]:
        p.evaluate(
            """([m,y,a])=>Object.assign(f,Air.move(f.home,0,m-1230),{grounded:false,wasAirborne:true,
          alt:y,pitch:.146,gear:false,gearPosition:0,heading:a,speed:142,vs:22})""",
            [m, alt, angle],
        )
        p.wait_for_timeout(170)
        result = p.evaluate(FLASH)
        print(alt, "m, lower third, 70 frames", result, flush=True)
        assert result["maxWhite"] < 0.14 and result["maxChange"] < 25
    p.close()


if __name__ == "__main__":
    with sync_playwright() as pw:
        browser = pw.chromium.launch(channel="chromium")
        try:
            timing(browser)
            desktop_layout(browser)
            frames(browser)
            for phone in (False, True):
                verify(browser, phone)
        finally:
            browser.close()
