"""Flight interface, save/resume and routes over the same terrain used in play."""
import argparse
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
ROUTES = [
    ("PVG", "SHA", 0, 0, 2), ("SHA", "PVG", 3, 1, 2),
    ("JFK", "LGA", 1, 0, 2), ("LAX", "SFO", 0, 1, 2),
    ("LXA", "CTU", 3, 0, 2), ("CTU", "LXA", 0, 0, 2),
    ("SFO", "HND", 2, 1, 2), ("SYD", "JFK", 3, 1, 2),
    ("PVG", "SHA", 0, 1, 1), ("PVG", "SHA", 1, 0, 1),
    ("PVG", "SHA", 2, 0, 1), ("JFK", "LGA", 3, 1, 1),
]

FLY = """([o,d,plane,start,task,weather=0,manual=false])=>{
 const idx=code=>Air.hubs.findIndex(h=>h.code===code);
 const s=new Air.Flight({from:idx(o),to:idx(d),plane,start,task,weather});
 const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(60,1,.3,120000);
 const land=Scape(scene,s);
 if(!manual)s.toggleAP();
 for(let i=0;i<14500&&!s.done;i++){
   if(s.auto&&s.time>22&&s.alt>350&&Air.distance(s,s.target)>15000&&s.task===2&&s.autoLeg===0)s.rate=1024;
   s.tick(.12,{},land.groundAt);
   land.update(cam);
 }
 Kit.dispose(scene);
 return [s.winner,s.reason,s.job,s.phase,Math.round(s.alt),s.touchdown];
}"""


# Free exploration permits diversions. Exercise both an abandoned arrival and
# the same flight with a different airport selected while the previous one is ready.
DIVERT = """() => {
 const hub=code=>Air.hubs.find(h=>h.code===code)
 const s=new Air.Flight({from:hub('SFO').idx,to:hub('HND').idx,plane:2,start:1,task:0,weather:0})
 const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(60,1,.3,120000)
 const land=Scape(scene,s)
 function step(dt) {
   s.tick(dt,{},land.groundAt)
   land.update(cam)
 }
 s.toggleAP()
 s.rate=64
 for(let i=0;i<18;i++)step(.05)
 s.toggleAP()
 step(.02)
 const resumed=Air.distance(s,land.origin)<1 && !s.auto && s.rate===1
 s.toggleAP()
 s.rate=64
 for(let i=0;i<195;i++)step(.03)
 const diverted=s.setDestination(hub('LAX'))
 for(let i=0;i<10000 && !s.done;i++){
   if(s.autoLeg===0 && Air.distance(s,s.target)>27000)s.rate=64
   step(.1)
 }
 const visible=land.runways.some(h=>h.hub.code==='LAX')
 const result = {resumed,diverted,visible,landed: s.winner && Air.distance(s,hub('LAX')) < 2500,reason:s.reason}
 Kit.dispose(scene)
 return result
}"""


def check(page, all_airports):
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.set_default_timeout(18000)
    page.goto((ROOT / "index.html").as_uri() + "#manhattan")
    for key, codes, task in [("manhattan", ("JFK", "LGA"), 0), ("pacific", ("SFO", "HND"), 2),
                             ("haneda", ("NRT", "HND"), 4), ("sunset", ("PVG", "SHA"), 0)]:
        if key != "manhattan":
            page.locator("#manual").click()
            page.locator(f'[data-scene="{key}"]').click()
        assert codes[0] in page.locator("#origin").inner_text()
        assert codes[1] in page.locator("#arrival").inner_text()
        assert page.locator("#mission").evaluate("e => e.selectedIndex") == task
        assert not page.locator("#hud").is_visible()
    assert page.evaluate("localStorage.getItem('skyarc.options')") is None
    page.locator("#weather").select_option(index=0)
    page.locator("#arrival").click()
    page.locator("#find").fill("HND")
    page.locator("#locations button").first.click()
    page.locator("#fit").click()
    assert "航向" in page.locator("#mapStats").inner_text()
    page.locator("#mapDone").click()
    assert "HND" in page.locator("#arrival").inner_text()
    page.locator("#hangarBtn").click()
    page.locator("#airList button").nth(1).click()
    assert "轻型" in page.locator("#specs").inner_text()
    page.keyboard.press("Escape")
    page.locator("#startMode button").nth(1).click()
    page.locator("#go").click()
    page.locator("#hud").wait_for()
    page.keyboard.press("v")
    page.keyboard.press("p")
    page.keyboard.press("t")
    page.wait_for_function("document.querySelector('#speed').textContent.includes('4')")
    with page.expect_download() as dl:
        page.locator("#capture").click()
    assert dl.value.suggested_filename.endswith("HND.jpg")
    assert dl.value.path().stat().st_size > 20000
    page.locator("#toggleMap").click()
    assert "已飞" in page.locator("#mapStats").inner_text()
    assert page.locator("#trackKey").is_visible()
    page.locator("#mapDone").click()
    page.locator("#pause").click()
    page.locator("#playback").click()
    page.locator("#rollTape").click()
    page.wait_for_function('Number(document.getElementById("scrub").value) < 1000')
    page.locator("#profile").click()
    assert "播放" in page.locator("#rollTape").inner_text()
    assert "km/h" in page.locator("#trackData").inner_text()
    page.keyboard.press("Escape")
    page.locator("#quit").click()
    page.reload()
    page.locator("#restore").click()
    page.locator("#hud").wait_for()
    page.locator("#pause").click()
    assert "HND" in page.locator("#flightInfo").inner_text()
    page.locator("#quit").click()
    diversion = page.evaluate(DIVERT)
    assert all(diversion[key] for key in ("resumed", "diverted", "visible", "landed")), diversion
    print("Manual takeover and SFO to LAX diversion:", diversion["reason"], flush=True)
    failures = []
    routes = list(ROUTES)
    if all_airports:
        codes = page.evaluate("Air.hubs.map(h=>h.code)")
        for i, code in enumerate(codes):
            # Manual entry on a fixed glide path and a separate AP demonstration.
            for manual in [False, True]:
                routes.append((codes[(i+1) % len(codes)], code, i % 4, 1, 4, 0, manual))
    for spec in routes:
        result = page.evaluate(FLY, spec)
        if not result[0]:
            failures.append((spec, result))
            print("Failure", spec, result, flush=True)
    print(len(routes), "routes and approaches,", len(failures), "failures")
    assert not errors, errors
    assert not failures, failures


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--all-airports", action="store_true")
    args = parser.parse_args()
    with sync_playwright() as pw:
        browser = pw.chromium.launch(channel="chromium")
        try:
            check(browser.new_page(offline=True), args.all_airports)
        finally:
            browser.close()
