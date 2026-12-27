"""Open the five offline launches through the portal and sample frame intervals.

Run from any directory with Python Playwright and its Chromium browser installed.
No pass/fail FPS target. Frame pacing depends on hardware and the display clock.
"""
import argparse
import json
from pathlib import Path

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[2]
GAMES = ["railvista", "breakwater", "skyarc", "signal-journey", "simquest"]

SAMPLE = """async ms=>{
  const canvas = document.getElementById('world')
  const gl = canvas.getContext('webgl2') || canvas.getContext('webgl')
  const dbg = gl.getExtension('WEBGL_debug_renderer_info')
  const next = () => new Promise(requestAnimationFrame)
  const intervals = []
  const t0 = await next()
  let prev = t0
  do {
    const now = await next()
    intervals.push(now - prev)
    prev = now
  } while (prev - t0 < ms)
  intervals.sort((a,b) => a - b)
  const n = intervals.length
  return {
    gpu: dbg && gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL),
    buffer: [canvas.width,canvas.height],
    frames:n,
    fps: +(n * 1000 / (prev-t0)).toFixed(1),
    p95_ms: +intervals[Math.ceil(n*.95)-1].toFixed(2),
    worst_ms: +intervals.at(-1).toFixed(2),
    over_33ms: intervals.filter(t=>t>33.34).length,
    interrupted: gl.isContextLost() || !!document.querySelector('dialog[open]')
  }
}"""


def launch(browser, game, args):
    errors = []
    page = browser.new_page(offline=True, viewport={"width": args.width, "height": args.height},
                            device_scale_factor=1, reduced_motion="no-preference")
    page.set_default_timeout(18000)
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.goto((ROOT / "index.html").as_uri())
    page.locator(f'.promos a.entry[href="{game}/index.html"]').click()
    page.wait_for_url((ROOT / game / "index.html").as_uri())
    if game == "railvista":
        page.wait_for_function("!!window.railApp && document.getElementById('boot').hidden")
    if game == "simquest":
        page.wait_for_function("!!window.Space && document.querySelector('#loading').hidden")
        page.keyboard.down("w")
        data = page.evaluate(SAMPLE, args.seconds * 1000)
        page.keyboard.up("w")
        print(game, json.dumps(data), flush=True)
        assert not data["interrupted"] and data["frames"] > 1, data
        page.keyboard.press("m")
        page.locator('.labLink').click()
        page.wait_for_url((ROOT / game / "lab.html").as_uri())
        page.locator('[data-lesson="steptran"]').click()
        assert ".step" in page.locator("#cmd").inner_text()
        assert ".tran" in page.locator("#cmd").inner_text()
        assert page.locator("#legend button").count() == 3
        print("simquest: combined transient sweep ready", flush=True)
    else:
        if args.quality != "auto":
            if game == "railvista":
                page.keyboard.press(",")
            else:
                page.locator("[data-settings]:visible").first.click()
            page.locator("[data-pref=quality]").select_option(args.quality)
            page.keyboard.press("Escape")
        if game == "railvista":
            # First launch waits at the platform for a human departure.
            page.wait_for_function("railApp.trip.open && !railApp.trip.auto")
            page.keyboard.down("w")
            page.wait_for_function("railApp.trip.effort===8 && railApp.trip.v>0.4")
            page.keyboard.up("w")
        if game == "skyarc":
            page.locator("#startMode button").nth(1).click()
        if game in ("breakwater", "skyarc"):
            page.locator("#go").click()
            page.locator("#hud").wait_for()
        page.wait_for_function('document.getElementById("world").width >= 640')
        page.wait_for_timeout(1800)
        if game == "breakwater":
            page.keyboard.down("w")
            page.keyboard.down("Enter")
            page.keyboard.press("q")
        elif game == "signal-journey":
            for key in "1 e 2 e 3 e 4 e".split():
                page.keyboard.press(key)
            page.keyboard.down("w")
        data = page.evaluate(SAMPLE, args.seconds * 1000)
        print(game, json.dumps(data), flush=True)
        assert not data["interrupted"] and data["frames"] > 1, data
    assert not errors, errors
    page.close()


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--seconds", type=float, default=10)
    parser.add_argument("--width", type=int, default=1280)
    parser.add_argument("--height", type=int, default=720)
    parser.add_argument("--quality", choices=["auto", "low", "high"], default="auto")
    parser.add_argument("--game", choices=GAMES)
    args = parser.parse_args()
    with sync_playwright() as pw:
        browser = pw.chromium.launch(channel="chromium")
        try:
            print("Chromium", browser.version, flush=True)
            for game in ([args.game] if args.game else GAMES):
                launch(browser, game, args)
        finally:
            browser.close()
