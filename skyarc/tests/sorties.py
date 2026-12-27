"""Fly both shareable presets offline to the results screen.

Only read the simulation. Controls come through normal keyboard and
touchscreen input and hit detection runs over the preset's actual terrain.
"""

from pathlib import Path
from playwright.sync_api import sync_playwright

URL = (Path(__file__).resolve().parents[1] / "index.html").as_uri()
OBSERVE = """() => {
    const build = window.SkyView
    window.SkyView=(flight,...args)=>{
        window.f=flight
        window.e=flight.exercise
        return build(flight,...args)
    }
}"""


def complete(browser, preset):
    phone = preset == "strike"
    page = browser.new_page(
        offline=True,
        has_touch=phone,
        is_mobile=phone,
        viewport=dict(width=390, height=844) if phone else dict(width=1440, height=810),
    )
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.on("console", lambda e: errors.append(e.text) if e.type == "error" else None)
    page.set_default_timeout(35000)
    page.goto(URL + "#" + preset)
    page.evaluate(OBSERVE)
    go = page.locator("#go")
    if phone:
        go.tap()
    else:
        go.click()
    page.locator("#hud").wait_for()
    if phone:
        assert page.evaluate('f.task===6 && f.home.code==="HND" && e.sight')
        for n in range(4):
            page.wait_for_function(
                """id => e.aim && e.targets.some(t =>
                t.id===id && Air.distance(t,e.aim)< Math.min(t.radius*.54,83))""",
                arg=n,
            )
            page.locator("#bomb").tap()
            page.wait_for_function("n=>e.drops===n", arg=n + 1)
        page.locator("#menu").wait_for()
        assert page.evaluate("e.drops===4 && e.hits===4 && f.job===4")
    else:
        assert page.evaluate('f.task===5 && f.home.code==="PVG" && e.intercept')
        page.keyboard.press("p")
        page.keyboard.down("Space")
        for _ in range(28):
            page.wait_for_function(
                """
              f.done || (f.lock>.99 && e.missiles>0 && e.missileWait<=0)
                || (e.flareWait<=0 && f.shots.some(p=>p.missile&&p.enemy&&!p.decoy))
            """,
                timeout=52000,
            )
            if page.evaluate("f.done"):
                break
            if page.evaluate(
                "e.flareWait <= 0 && f.shots.some(p=>p.enemy&&p.missile&&!p.decoy)"
            ):
                page.keyboard.press("x")
            if page.evaluate("f.lock>.99 && e.missiles>0 && e.missileWait<=0"):
                page.keyboard.press("f")
            page.wait_for_timeout(70)
        page.keyboard.up("Space")
        page.locator("#menu").wait_for()
        assert page.evaluate("e.squad===3 && e.kills===6 && e.guns>0 && f.job===6")
    assert page.evaluate("f.done && f.winner")
    assert page.evaluate("""()=>{const b=JSON.parse(localStorage.getItem('skyarc.book'))
        return b.runs.length===1 && b.credits>0 && b.runs[0].trail.length>1}""")
    assert not errors, errors
    print(preset, page.locator("#report").inner_text(), flush=True)
    page.locator("#quit").click()
    assert not page.locator("#restore").is_visible()
    page.close()


if __name__ == "__main__":
    with sync_playwright() as api:
        b = api.chromium.launch(channel="chromium")
        try:
            for name in ["intercept", "strike"]:
                complete(b, name)
        finally:
            b.close()
