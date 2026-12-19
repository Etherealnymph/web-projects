"""Offline UI and real WebGL smoke tests. Python 3, Playwright, installed Chrome."""
import argparse
import os
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
WORK = ROOT / ".work"
OUT = WORK / "screens"
for path in (WORK / "tmp", WORK / "cache", OUT):
    path.mkdir(parents=True, exist_ok=True)
os.environ.update(TEMP=str(WORK / "tmp"), TMP=str(WORK / "tmp"))
sys.pycache_prefix = str(WORK / "cache")
from playwright.sync_api import sync_playwright

# Test-only reference to the most recently constructed simulation.
HOOK = """
Object.defineProperty(window,'RW',{
    get(){return this._api},
    set(value){
        this._api=value;
        const Original=value.Battle;
        value.Battle=class extends Original{
            constructor(opts){super(opts);window.sim=this;}
        };
    }
});
"""
ERRORS = []


def check(page, expr, msg):
    result = page.evaluate(expr)
    if not result:
        raise AssertionError(f"{msg} ({result})")


def screen(page, name):
    page.screenshot(path=OUT / f"{name}.png")


def attach(page):
    page.set_default_timeout(15000)
    page.add_init_script(HOOK)
    page.on("pageerror", lambda e: ERRORS.append(e.stack))
    page.on("console", lambda m: ERRORS.append(m.text) if m.type == "error" else None)
    page.on("request", lambda r: ERRORS.append(r.url) if r.url.startswith(("http:", "https:")) else None)


def desktop(page, url):
    attach(page)
    page.goto(url)
    page.wait_for_selector("#start")
    check(page, "document.body.dataset.state==='home'", "home")
    screen(page, "hangar")
    page.click("#mode [data-value=endless]")
    page.click("#difficulty [data-value='2']")
    page.click("#hangar [data-action=settings]")
    page.select_option("#theme", "auto")
    for scheme, tone in [("light", "day"), ("dark", "night")]:
        page.emulate_media(color_scheme=scheme)
        page.wait_for_function(f"document.documentElement.dataset.tone==='{tone}'")
    page.select_option("#theme", "day")
    page.emulate_media(color_scheme="dark")
    page.select_option("#font", "1.3")
    page.select_option("#windowSize", "1600x900")
    page.select_option("#quality", "high")
    page.uncheck("#shake")
    page.wait_for_timeout(90)
    check(page, "document.documentElement.dataset.tone==='day'", "day must stick")
    screen(page, "day-settings")
    page.reload()
    page.wait_for_selector("#start")
    check(page, "document.documentElement.dataset.tone==='day' && sim.endless && sim.difficulty===2", "restore")
    screen(page, "day-menu")
    page.click("#hangar [data-action=settings]")
    assert page.input_value("#font") == "1.3"
    assert page.input_value("#windowSize") == "1600x900"
    assert not page.is_checked("#shake")
    page.select_option("#theme", "night")
    page.emulate_media(color_scheme="light")
    page.wait_for_timeout(90)
    check(page, "document.documentElement.dataset.tone==='night'", "night must stick")
    page.click("#settings [data-action=reset]")
    page.click("#settings .boxfoot [data-action=back]")
    page.click("#mode [data-value=campaign]")
    page.click("#difficulty [data-value='1']")
    page.click("#hangar [data-action=manual]")
    screen(page, "guide")
    page.keyboard.press("Escape")
    page.click("#start")
    page.wait_for_function("!!document.pointerLockElement")
    page.wait_for_function("sim.lock===1")
    page.mouse.down()
    page.mouse.down(button="right")
    page.wait_for_function("sim.stats.rockets===1 && sim.stats.shots>0")
    page.mouse.up(button="right")
    page.wait_for_function("sim.stats.kills>0")
    page.mouse.up()
    check(page, "sim.stats.rockets===1", "right button up")
    screen(page, "first-shot")
    page.mouse.move(660, 480, steps=9)
    page.wait_for_function("Math.abs(sim.player.yaw)>.1")
    page.keyboard.press("q")
    page.keyboard.down("a")
    page.keyboard.press("Space")
    page.wait_for_function("sim.player.dashCD>0")
    page.keyboard.up("a")
    page.keyboard.press("p")
    page.wait_for_selector("#pause")
    page.wait_for_function("!document.pointerLockElement")
    t = page.evaluate("sim.totalTime")
    page.wait_for_timeout(200)
    assert page.evaluate("sim.totalTime") == t, "pause advanced combat"
    page.click("#pause [data-action=settings]")
    page.select_option("#theme", "day")
    page.click("#settings .boxfoot [data-action=back]")
    screen(page, "day-pause")
    page.click("#pause [data-action=resume]")
    page.wait_for_function("!!document.pointerLockElement && sim.totalTime>" + str(t))
    # Trigger normal progression with test damage. The deterministic pilot in combat.test.cjs
    # separately clears all stages using only legal controls and no damage injection.
    for level in (0, 1):
        page.evaluate("""() => {
            const current=sim.enemies.filter(e=>!e.dead);
            sim.destroyed=sim.total-current.length;sim.spawned=sim.total;
            for (let e of current) sim.hit(e,9999);
        }""")
        page.wait_for_selector("#upgrade")
        page.wait_for_function("!document.pointerLockElement")
        page.wait_for_timeout(450)
        assert page.locator(".card").count() == 3
        screen(page, f"upgrade-{level}")
        if level == 0:
            page.keyboard.press("1")
        else:
            page.click(".card:nth-child(2)")
        page.wait_for_function(f"sim.level==={level+1} && document.body.dataset.state==='play'")
        page.wait_for_timeout(440)
        screen(page, f"zone-{level+2}")
    check(page, "sim.shielded", "boss shield")
    page.evaluate("sim.enemies.filter(e=>e.kind==='node').forEach(e=>sim.hit(e,9999))")
    page.wait_for_function("!sim.shielded")
    page.evaluate("sim.hit(sim.enemies.find(e=>e.kind==='core'),9999)")
    page.wait_for_selector("#result")
    assert "任务完成" in page.inner_text("#resultTitle")
    screen(page, "victory")
    page.click("#result [data-action=retry]")
    page.wait_for_function("sim.level===0 && sim.stats.kills===0 && document.body.dataset.state==='play'")
    page.evaluate("sim.player.invuln=0;sim.hurt(900,sim.enemies[0].pos)")
    page.wait_for_selector("#result")
    assert "被击毁" in page.inner_text("#resultTitle")
    screen(page, "defeat")
    page.click("#result [data-action=home]")
    check(page, "Number(document.getElementById('record').textContent)>0", "high score")
    page.reload()
    page.wait_for_selector("#start")
    check(page, "Number(document.getElementById('record').textContent)>0", "persisted record")
    page.evaluate("document.body.requestPointerLock=undefined")
    page.click("#start")
    page.mouse.move(650, 360)
    page.mouse.down()
    page.wait_for_function("sim.stats.shots>0")
    page.mouse.up()
    page.keyboard.press("p")
    page.wait_for_selector("#pause")
    page.click("#pause [data-action=home]")
    page.click("#difficulty [data-value='2']")
    page.click("#start")
    page.wait_for_selector("#result", timeout=42000)
    original = page.evaluate("[sim.totalTime, sim.stats.score, sim.player.hull]")
    page.click("#watch")
    page.wait_for_selector("#replay")
    page.click("#rate")
    assert page.inner_text("#rate") == "0.5×"
    page.keyboard.press("Space")
    page.evaluate("""()=>{let field=document.getElementById('progress');field.value=Number(field.max)*.63;
        field.dispatchEvent(new Event('input',{bubbles:true}));}""")
    page.wait_for_timeout(160)
    screen(page, "replay")
    page.click("#rate")
    page.click("#replayToggle")
    page.wait_for_function("document.getElementById('replayToggle').textContent==='重播'")
    page.click("#replayToggle")
    page.keyboard.press("Escape")
    page.wait_for_selector("#result")
    assert original == page.evaluate("[sim.totalTime, sim.stats.score, sim.player.hull]")
    print("PASS desktop, themes, saves, both buttons, pause, upgrade, victory, defeat, free cursor, replay")


def mobile(page, url):
    attach(page)
    page.goto(url)
    page.wait_for_selector("#start")
    screen(page, "portrait")
    page.set_viewport_size({"width": 844, "height": 390})
    page.wait_for_timeout(220)
    screen(page, "landscape")
    page.tap("#start")
    page.wait_for_selector("#fire")
    page.tap("#fire")
    page.wait_for_function("sim.stats.shots>0")
    page.tap("#dash")
    page.wait_for_function("sim.player.dashCD>0")
    page.tap("#track")
    page.wait_for_timeout(430)
    screen(page, "touch-play")
    page.tap("#pauseTouch")
    page.wait_for_selector("#pause")
    page.tap("#pause [data-action=manual]")
    page.wait_for_selector("#manual")
    screen(page, "touch-help")
    page.tap("#manual .boxhead button")
    page.tap("#pause [data-action=home]")
    page.wait_for_selector("#start")
    print("PASS touch layout and controls")


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--source", action="store_true")
    parser.add_argument("--channel", default="chrome")
    args = parser.parse_args()
    url = (ROOT / ("index.html" if args.source else "Riftwing.html")).as_uri()
    with sync_playwright() as p:
        browser = p.chromium.launch(channel=args.channel, headless=True, args=[
            "--disable-background-networking", "--no-first-run", "--disable-sync",
            "--enable-unsafe-swiftshader", "--disk-cache-dir=" + str(WORK / "cache")])
        try:
            ctx = browser.new_context(viewport={"width": 1280, "height": 720}, offline=True)
            desktop(ctx.new_page(), url)
            ctx.close()
            ctx = browser.new_context(viewport={"width": 390, "height": 844}, offline=True,
                                      is_mobile=True, has_touch=True)
            mobile(ctx.new_page(), url)
            ctx.close()
        finally:
            browser.close()
    assert not ERRORS, ERRORS
    print("PASS no browser errors or external requests")


if __name__ == "__main__":
    main()
