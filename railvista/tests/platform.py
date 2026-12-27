"""Walk the full length of a 17-car unit, hold an automatic departure and board."""

from playwright.sync_api import sync_playwright
from browser import create, READY, wait_frames


def main(browser):
    errors = []
    p = create(
        browser,
        errors,
        1280,
        720,
        True,
        "?route=city&train=cr400bfb&view=1&mode=0&start=1&hour=9",
    )
    key = p.keyboard.press
    wait = p.wait_for_function
    expr = p.evaluate
    p.locator("#disembark").tap()
    wait("railApp.view.walk && document.getElementById('hud').hidden")
    hold = expr("railApp.trip.dwell")
    assert hold >= 5.98
    for w, h in [(1280, 720), (390, 844), (815, 371)]:
        p.set_viewport_size(dict(width=w, height=h))
        for i in range(17):
            p.locator('[data-vehicle="' + str(i) + '"]').tap()
            wait_frames(p, 3)
            assert expr("railApp.view.walk.cached") == i, (
                i,
                w,
                expr("railApp.view.walk.cached"),
            )
            assert expr("railApp.view.walk.nearest.index") == i, (
                i,
                w,
                expr("railApp.view.walk.nearest.index"),
            )
            if i > 0:
                assert expr("railApp.view.walk.hotspot?.index") == i, (
                    i,
                    w,
                    expr("railApp.view.walk.hotspot?.index"),
                )
                assert p.locator("#walkDoor").is_visible()
                assert expr(
                    """()=>{const b=document.querySelector('#walkDoor'),k=b.getBoundingClientRect()
                return b.contains(document.elementFromPoint(k.x+k.width/2,k.y+k.height/2))}"""
                )
    key("o")
    key("a")
    wait("railApp.trip.elapsed>8.65")
    assert expr(
        "railApp.trip.v===0&&railApp.trip.d===0&&railApp.trip.open&&railApp.trip.auto"
    )
    assert expr("railApp.trip.dwell") == hold
    p.locator("#walkDoor").tap()
    wait("!railApp.view.walk&&railApp.view.effective===2")
    assert expr("railApp.view.car===16&&railApp.view.flip&&railApp.trip.open")
    key("F4")
    wait("railApp.view.walk?.cached===16")
    start = expr("railApp.view.walk.at")
    p.keyboard.down("w")
    wait("s=>railApp.view.walk.at>s+1.1", arg=start)
    p.keyboard.up("w")
    back = expr("railApp.view.walk.at")
    p.locator('[data-stroll="-1"]').tap()
    wait("s=>railApp.view.walk.at<s", arg=back)
    key("q")
    key("h")
    wait("railApp.book.data.shots===1")
    key("F4")
    wait("!railApp.view.walk&&railApp.view.effective===1")
    wait("railApp.trip.v>0")
    key("F4")
    assert expr("!railApp.view.walk&&!railApp.trip.open")
    key("3")
    wait("railApp.view.effective===2")
    p.goto(p.url.split("?")[0])
    wait(READY)
    assert expr("railApp.view.car===16&&railApp.view.effective===2")
    print(
        "17 cars at three sizes, dwell hold, boarding, walk, photo and resume passed",
        flush=True,
    )
    p.close()
    for name, car, seat in [("night", 2, 2), ("freight", 1, 0), ("crh2e", 5, 5)]:
        p = create(
            browser,
            errors,
            393,
            830,
            True,
            "?route=mist&train=" + name + "&mode=2&start=1&view=1",
        )
        p.keyboard.press("F4")
        p.locator('[data-vehicle="' + str(car) + '"]').tap()
        wait_frames(p)
        p.locator("#walkBoard").tap()
        p.wait_for_function("railApp.view.effective===2")
        assert p.evaluate("railApp.view.car") == seat, (
            name,
            seat,
            p.evaluate("railApp.view.car"),
        )
        p.close()
    assert not errors, errors
    print("Steam, cargo crew and sleeper boarding passed", flush=True)


if __name__ == "__main__":
    with sync_playwright() as pw:
        browser = pw.chromium.launch(channel="chromium")
        main(browser)
        browser.close()
