"""Offline browser regression suite for the real WebGL game.

Requires Python, Playwright and Chromium. Run from any directory.
Each case uses a fresh, offline browser profile; no player data is accessed.
"""

import argparse
import json
import statistics
import tempfile
from pathlib import Path

from playwright.sync_api import sync_playwright

GAME = Path(__file__).resolve().parents[1]
URL = (GAME / "index.html").as_uri()
READY = "!!window.railApp && document.getElementById('boot').hidden"


def create(browser, errors, w=1352, h=780, touch=False, params=""):
    p = browser.new_page(
        offline=True, has_touch=touch, viewport={"width": w, "height": h}
    )
    p.set_default_timeout(18000)
    p.on("pageerror", lambda e: errors.append(str(e)))
    p.on(
        "console", lambda m: errors.append(m.text[:700]) if m.type == "error" else None
    )
    p.goto(URL + params)
    p.wait_for_function(READY)
    return p


def wait_frames(p, count=3):
    p.evaluate(
        """n=>new Promise(resolve=>{
          function tick(){if(--n>0)requestAnimationFrame(tick);else resolve()}
          requestAnimationFrame(tick)
        })""",
        count,
    )


def state(p):
    return p.evaluate("""()=>{const a=railApp,t=a.trip,v=a.view
        return {d:t.d,mode:t.mode,v:t.v,effort:t.effort,route:t.routeId,train:t.trainId,
         paused:a.paused,target:t.cruise,view:v.view,active:v.effective,weather:t.weather,
         hour:t.hour,fov:v.cam.fov,shots:a.book.data.shots,step:a.rate}}""")


def controls(p):
    key = p.keyboard.press
    key("p")
    a = state(p)
    assert a["paused"]
    for i, code in enumerate("1234567890qu"):
        key(code)
        wait_frames(p)
        assert state(p)["view"] == i
        ok = p.evaluate("""()=>{const w=railApp.world,v=w.view
          const c=w.cam
          return Number.isFinite(c.matrixWorld.elements.reduce((n,m)=>n+m,0)) &&
           !w.renderer.getContext().isContextLost() &&
           w.renderer.info.render.triangles > 500 &&
           v.cab.root.visible===(v.effective===1) &&
           v.coach.root.visible===(v.effective===2) &&
           w.train.head.visible===(v.effective!==1)
        }""")
        assert ok, (i, state(p))
    key("c")
    assert state(p)["active"] == 1
    key("3")
    p.locator("[data-do=side]").click()
    assert p.evaluate("railApp.view.flip")
    key("1")
    a0 = p.evaluate("railApp.view.yaw")
    p.mouse.move(590, 275)
    p.mouse.down()
    p.mouse.move(822, 300, steps=6)
    p.mouse.up()
    p.mouse.wheel(0, 100)
    wait_frames(p)
    assert abs(p.evaluate("railApp.view.yaw") - a0) > 0.5
    assert p.evaluate("railApp.view.zoom") > 1
    key("t")
    for i in [*range(1, 12), 0]:
        p.locator(f'[data-weather="{i}"]').click()
        wait_frames(p)
        assert state(p)["weather"] == i
        assert state(p)["d"] == a["d"], "weather must not unpause a train"
        if i == 6:
            assert state(p)["hour"] > 19
    p.locator('[data-hour="11.8"]').click()
    p.locator("#timeScale").select_option("30")
    key("Escape")
    assert abs(state(p)["hour"] - 11.8) < 0.01
    key("d")
    assert p.locator("#hud").is_hidden() and p.evaluate("railApp.view.director")
    p.mouse.click(670, 380)
    assert p.locator("#hud").is_visible() and not p.evaluate("railApp.view.director")
    key("p")
    p.keyboard.down("s")
    p.wait_for_function("railApp.trip.cruise<90")
    p.keyboard.up("s")
    key("a")
    assert state(p)["mode"] == 2
    p.keyboard.down("w")
    p.wait_for_function("railApp.trip.effort>=3")
    p.keyboard.up("w")
    key("x")
    assert state(p)["effort"] == 0
    key("v")
    assert state(p)["effort"] == -8
    key("b")
    assert p.evaluate("railApp.trip.emergency")
    key("b")
    assert not p.evaluate("railApp.trip.emergency")
    p.keyboard.down("Space")
    wait_frames(p, 6)
    assert p.evaluate("railApp.sound.ringing && railApp.sound.enabled")
    p.keyboard.up("Space")
    assert not p.evaluate("railApp.sound.ringing")
    key("m")
    assert not p.evaluate("railApp.sound.enabled")
    key("a")
    p.locator("#station button").click()
    p.locator("[data-do=skip]").click()
    assert p.evaluate("railApp.trip.remaining<=560")
    for _ in range(3):
        key("g")
    assert state(p)["step"] == 8
    p.wait_for_function("railApp.trip.open", timeout=20000)
    key("p")
    assert p.evaluate("railApp.book.data.calls===1 && railApp.trip.calls===1")
    assert p.evaluate("Object.keys(railApp.book.data.stamps).length === 1")
    # Exercise preference changes without advancing time in a paused session.
    d = state(p)["d"]
    p.locator("#tools [data-settings]").click()
    p.locator("[data-pref=quality]").select_option("low")
    p.locator("[data-pref=theme]").select_option("light")
    p.locator("[data-pref=motion]").select_option("less")
    p.locator("#preferences [data-close]").click()
    p.wait_for_function("railApp.world.quality==='low'")
    wait_frames(p, 6)
    assert state(p)["d"] == d and state(p)["paused"]
    assert p.evaluate("prefs.calm && document.documentElement.dataset.theme==='light'")
    key("w")
    p.wait_for_function("railApp.trip.v>0.2")
    key("p")
    old = state(p)
    p.goto(URL)
    p.wait_for_function(READY)
    r = state(p)
    assert r["d"] >= old["d"] - 0.05 and abs(r["d"] - old["d"]) < 3
    assert p.evaluate("railApp.book.data.calls===1")
    print(
        "controls, twelve views, twelve weather states, horn, auto stop and restore passed",
        flush=True,
    )


def challenge(p):
    key = p.keyboard.press
    key("r")
    p.locator("[data-tab=mode]").click()
    p.locator('[data-pick=mode][data-id="3"]').click()
    p.locator("#begin").click()
    assert state(p)["mode"] == 3
    key("a")
    assert state(p)["mode"] == 3
    key("g")
    key("g")
    p.wait_for_function(
        "railApp.trip.remaining-railApp.trip.stopDistance < 1.8", timeout=28000
    )
    key("v")
    p.locator("#result").wait_for(timeout=28000)
    result = p.evaluate("railApp.trip.result")
    assert (
        result["success"] and abs(result["offset"]) < 12 and result["score"] > 0
    ), result
    p.locator("[data-do=retry]").click()
    assert state(p)["mode"] == 3
    key("w")
    for _ in range(3):
        key("g")
    p.locator("#result").wait_for(timeout=26000)
    assert p.evaluate("!railApp.trip.result.success")
    assert p.evaluate("railApp.trip.retry().goal===railApp.trip.result.station")
    p.locator("[data-do=return]").click()
    assert state(p)["mode"] == 0
    print("precision stop and overshoot retry passed", result, flush=True)


def dispatch(p, report=None):
    key = p.keyboard.press
    key("r")
    p.locator("[data-tab=train]").click()
    p.locator('[data-pick=train][data-id="7"]').click()
    p.locator("[data-tab=mode]").click()
    p.locator('[data-pick=mode][data-id="4"]').click()
    assert p.locator("#startPoint").is_disabled()
    p.locator("#begin").click()
    assert p.evaluate("railApp.trip.service && railApp.trip.open")
    key("a")
    assert p.locator("#logPage .timetable tbody tr").count() == 5
    assert p.locator("#logPage [data-do=skip]").is_disabled()
    key("Escape")

    def fast():
        for _ in range(3):
            key("g")
        assert p.evaluate("railApp.rate===8")

    fast()
    for i in range(5):
        p.keyboard.down("w")
        p.wait_for_function("railApp.trip.effort===8")
        p.keyboard.up("w")
        p.wait_for_function(
            "railApp.trip.remaining-railApp.trip.stopDistance < 4", timeout=26000
        )
        key("v")
        p.wait_for_function(
            "railApp.trip.open || railApp.trip.missed || (railApp.trip.v<.02 && railApp.trip.effort<0)",
            timeout=20000,
        )
        assert p.evaluate("railApp.trip.open"), p.evaluate(
            "[railApp.trip.remaining,railApp.trip.missed]"
        )
        if i == 1:
            p.goto(URL)
            p.wait_for_function(READY)
            assert p.evaluate("railApp.trip.service && railApp.trip.reports.length===2")
            fast()
    p.locator("#result").wait_for()
    assert p.locator("#result .timetable .arrived").count() == 5
    result = p.evaluate("railApp.trip.result")
    assert result["service"] and result["success"] and result["score"] > 0
    assert p.evaluate("!railApp.book.last()")
    if report:
        p.wait_for_timeout(320)
        p.screenshot(path=report, quality=93)
    p.locator("[data-do=retry]").click()
    assert p.evaluate(
        "railApp.trip.open && railApp.trip.origin===0 && railApp.trip.reports.length===0"
    )
    print(
        "five real keyboard approaches, mid-service restore, report and retry passed",
        result,
        flush=True,
    )


def itinerary(p):
    key = p.keyboard.press
    key("r")
    p.locator('[data-pick=route][data-id="7"]').click()
    p.locator("#nextTab").click()
    p.locator('[data-pick=train][data-id="3"]').click()
    p.locator("#nextTab").click()
    p.locator("#origin").select_option("3")
    p.locator("#startPoint").select_option("1")
    p.locator("#forecast").select_option("3")
    p.locator("#startHour").select_option("9")
    p.locator("#begin").click()
    key("p")
    b = state(p)
    assert [b["route"], b["train"], b["weather"], b["d"]] == [7, 3, 3, 3 * 2080], b
    assert p.evaluate("railApp.trip.open && railApp.trip.goal==='德州东'")
    key("h")
    p.locator("#filter").select_option("4")
    p.locator("[data-do=grid]").click()
    assert p.locator("#grid").is_visible()
    with tempfile.TemporaryDirectory() as tmp:
        with p.expect_download() as waiting:
            p.locator("[data-do=download]").click()
        file = Path(tmp) / "test.jpg"
        waiting.value.save_as(file)
        jpg = file.read_bytes()
        assert jpg[:2] == b"\xff\xd8" and len(jpg) > 11000
    key("h")
    memory = []
    for i in range(20):
        key("l")
        p.locator("[data-note=guide]").click()
        p.locator(f'[data-guide="{i}"]').click()
        p.wait_for_function(
            "FieldGuide.ready(railApp.trip,railApp.view)", timeout=18000
        )
        if i == 7:
            # The encounter is brief. Stop the moving train as soon as the
            # subject is in range, before waiting on a button locator.
            key("p")
        key("h")
        assert p.locator("#captureTip").is_visible(), (i, state(p))
        p.locator("#snap").click()
        p.wait_for_function("n=>railApp.book.data.shots===n", arg=i + 1)
        assert p.evaluate("Object.keys(railApp.book.data.captures).length") == i + 1
        key("h")
        memory.append(
            p.evaluate(
                """()=>{const r=railApp.world.renderer
         return [r.info.memory.geometries,r.info.memory.textures,r.info.programs.length]}"""
            )
        )
    assert all(g < 350 and t < 120 and m < 65 for g, t, m in memory), memory
    p.goto(URL)
    p.wait_for_function(READY)
    key("l")
    p.locator("[data-note=gallery]").click()
    p.locator('[data-picture="0"]').click()
    p.wait_for_function("document.getElementById('print').naturalWidth>600")
    assert p.locator("[data-picture]").count() == 20
    p.locator("#discard").click()
    p.locator("#discard").click()
    p.wait_for_function("document.querySelectorAll('[data-picture]').length===19")
    key("Escape")
    print(
        "itinerary, twenty photo missions, JPEG, persistent album and delete passed",
        memory,
        flush=True,
    )


def desk(p):
    assert p.evaluate(
        "railApp.view.view===1 && railApp.trip.mode===2 && railApp.trip.open && railApp.trip.interval===16640"
    )
    p.locator("[data-panel=desk]").tap()
    assert p.evaluate("railApp.view.atDesk")
    p.locator("[data-panel=desk]").tap()
    p.wait_for_function("!railApp.view.atDesk")
    session = p.context.new_cdp_session(p)
    for width, height in [
        (320, 568),
        (390, 844),
        (640, 360),
        (828, 390),
        (1075, 1057),
        (1500, 850),
        (1920, 780),
    ]:
        p.set_viewport_size({"width": width, "height": height})
        p.wait_for_timeout(258)
        for name, sign in [("Power", 1), ("Brake", -1)]:
            sel = "#master"
            knob = p.locator(sel)
            b = knob.bounding_box()
            x = b["x"] + b["width"] / 2
            y = b["y"] + b["height"] / 2
            assert p.evaluate(
                "([s,x,y])=>document.querySelector(s).contains(document.elementFromPoint(x,y))",
                [sel, x, y],
            ), (width, name)
            d = min(149, max(84, height * 0.165))
            if width < 900:
                for step in range(5):
                    session.send(
                        "Input.dispatchTouchEvent",
                        {
                            "type": "touchMove" if step else "touchStart",
                            "touchPoints": [
                                {"x": x, "y": y - step * d * sign / 4, "id": 2}
                            ],
                        },
                    )
                session.send(
                    "Input.dispatchTouchEvent", {"type": "touchEnd", "touchPoints": []}
                )
            else:
                p.mouse.move(x, y)
                p.mouse.down()
                p.mouse.move(x, y - sign * d, steps=4)
                p.mouse.up()
            p.wait_for_function(
                f"railApp.trip.mode===2 && railApp.trip.effort==={8*sign}"
            )
            assert not p.evaluate("getSelection().toString()")
        p.keyboard.press("x")
        assert state(p)["effort"] == 0
    p.locator("#master").focus()
    p.keyboard.press("End")
    p.wait_for_function("railApp.trip.effort===8")
    p.keyboard.press("Home")
    p.wait_for_function("railApp.trip.effort===0")
    p.keyboard.press("j")
    assert p.evaluate("railApp.view.atDesk")
    p.keyboard.press("Escape")
    assert p.evaluate("!railApp.view.atDesk && railApp.view.view===1")
    print(
        "cab desk, touch, mouse and keyboard master controller at seven sizes passed",
        flush=True,
    )


def mobile(p):
    def tap(sel):
        p.locator(sel).first.tap()

    tap("#pause")
    p.locator("#viewsButton").tap()
    tap('[data-view="2"]')
    tap("[data-do=side]")
    assert p.evaluate("railApp.view.flip")
    tap("#viewsButton")
    tap('[data-view="0"]')
    tap("#drive")
    assert state(p)["mode"] == 2
    plus = p.locator("[data-do=more]").bounding_box()
    x, y = plus["x"] + plus["width"] / 2, plus["y"] + plus["height"] / 2
    session = p.context.new_cdp_session(p)
    session.send(
        "Input.dispatchTouchEvent",
        {"type": "touchStart", "touchPoints": [{"x": x, "y": y, "id": 1}]},
    )
    p.wait_for_function("railApp.trip.effort>=4")
    session.send("Input.dispatchTouchEvent", {"type": "touchEnd", "touchPoints": []})
    e = state(p)["effort"]
    p.wait_for_timeout(350)
    assert state(p)["effort"] == e
    for _ in range(6):
        tap("[data-do=less]")
    assert state(p)["effort"] == e - 6
    assert p.evaluate("!getSelection().toString()")
    tap("#pause")
    tap("#itinerary")
    tap('[data-pick="route"][data-id="1"]')
    tap("#begin")
    if state(p)["active"] == 1:
        p.keyboard.press("c")
    tap("#pause")
    assert state(p)["route"] == 1
    tap("#station button")
    tap("[data-note=guide]")
    assert p.locator("[data-guide]").count() == 20
    p.keyboard.press("Escape")
    for width, height in [
        (320, 568),
        (360, 800),
        (390, 844),
        (667, 375),
        (844, 390),
        (1024, 768),
    ]:
        p.set_viewport_size({"width": width, "height": height})
        wait_frames(p)
        clipped = p.evaluate(
            """()=>[...document.querySelectorAll('#hud button')].filter(b=>{
          const r=b.getBoundingClientRect()
          if(!r.width||getComputedStyle(b).visibility==='hidden')return false
          if(r.x<-.5||r.right>innerWidth+.5||r.top<0||r.bottom>innerHeight+.5)return true
          return !b.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))
        }).map(b=>b.outerHTML.slice(0,70))"""
        )
        assert not clipped, (width, height, clipped)
    print(
        "touch hold, repeated taps, no selection and six responsive sizes passed",
        flush=True,
    )


def benchmark(browser, errors, count):
    boot, first = [], []
    for i in range(count):
        p = create(browser, errors, 1450, 818)
        d = p.evaluate(
            """()=>[performance.now(), performance.getEntriesByType('paint').map(p=>p.startTime)]"""
        )
        boot.append(round(d[0], 1))
        if d[1]:
            first.append(round(d[1][-1], 1))
        p.close()
    print(
        "1450x818, offline, new profiles in one Chromium process",
        json.dumps(
            {
                "ready_ms": boot,
                "ready_p50_ms": statistics.median(boot),
                "paint_ms": first,
            }
        ),
        flush=True,
    )


def run(args):
    with sync_playwright() as pw:
        b = pw.chromium.launch(channel="chromium")
        errors = []
        print("Chromium", b.version, flush=True)
        if args.benchmark:
            benchmark(b, errors, args.benchmark)
        else:
            for name, cb in [
                ("desktop", controls),
                ("challenge", challenge),
                ("dispatch", dispatch),
                ("album", itinerary),
                ("mobile", mobile),
                ("desk", desk),
            ]:
                if args.case and args.case != name:
                    continue
                # Legacy sightseeing tests use an explicit assisted short trip.
                options = "" if name == "desk" else "?mode=0&view=1&long=0"
                p = (
                    create(b, errors, 390, 844, True, options)
                    if name in ["mobile", "desk"]
                    else create(b, errors, params=options)
                )
                cb(p)
                p.close()
                assert not errors, errors[:5]
        b.close()
        assert not errors, errors[:5]


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument(
        "--case",
        choices=["desktop", "challenge", "dispatch", "album", "mobile", "desk"],
    )
    parser.add_argument("--benchmark", type=int, default=0, metavar="SAMPLES")
    run(parser.parse_args())
