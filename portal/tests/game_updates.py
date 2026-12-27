"""Offline portal, initial access, paused-state and update-channel tests.

The network is intercepted for the release manifest. This never contacts a
published deployment, sends user data or installs anything on the machine.
"""

from pathlib import Path
import json
from playwright.sync_api import sync_playwright, expect

ROOT = Path(__file__).resolve().parents[2]
GAMES = ["railvista", "breakwater", "skyarc", "signal-journey", "simquest"]


def directory(b):
    p = b.new_page(offline=True, reduced_motion="reduce")
    p.goto((ROOT / "index.html").as_uri())
    urls = [g + "/index.html" for g in GAMES]
    entries = p.locator(".promos a.entry")
    assert entries.evaluate_all("ns => ns.map(n=>n.getAttribute('href'))") == urls
    assert (
        p.locator("#recentAdditions a").evaluate_all(
            "ns=>ns.map(n=>n.getAttribute('href')).slice(0,5)"
        )
        == urls
    )
    for width in (
        320,
        375,
        390,
        600,
        680,
        681,
        768,
        920,
        1040,
        1100,
        1101,
        1220,
        1360,
        1440,
        1920,
    ):
        p.set_viewport_size({"width": width, "height": 860})
        result = entries.evaluate_all("""async ns=>{
           const rect=n=>n.getBoundingClientRect()
           const columns=new Set(ns.map(n=>Math.round(rect(n).left))).size
           const ok = await Promise.all(ns.map(async n=>{
             const img=n.querySelector('img')
             await img.decode()
             const title=rect(n.querySelector('h3')), pin=rect(n.nextElementSibling)
             const tag=rect(n.querySelector('.cover-tag')), info=rect(n.querySelector('p'))
             const r=rect(n)
             return img.naturalWidth>0 && title.top>pin.bottom && tag.right<pin.left &&
                    info.bottom<=r.bottom && info.right<=r.right+1 && r.right<=innerWidth+1 &&r.left>=0
           }))
           return [columns,document.body.scrollWidth<=innerWidth,ok]
        }""")
        assert result == [
            1 if width <= 680 else (2 if width <= 1100 else 5),
            True,
            [True] * 5,
        ], (width, result)
    for key, game in zip(["蒸汽", "100v100", "敌机拦截", "信号完整性", ".step"], GAMES):
        p.fill("#filter", key)
        expect(p.locator(f'#entries [data-key="{game}/index.html"]')).to_have_count(1)
    p.goto((ROOT / "portal/games.html").as_uri())
    assert p.evaluate("PORTAL_DATA.find(s=>s.id==='games').cards.length===29")
    for game in GAMES:
        el = p.locator(f'a[href="../{game}/index.html"]').first
        expect(el).to_be_visible()
    p.close()
    print(
        "Five game links, covers and search on home and games pages passed at 15 widths.",
        flush=True,
    )


def releases(b, g):
    errors = []
    p = b.new_page()
    p.set_default_timeout(15000)
    p.on("pageerror", lambda error: errors.append(str(error)))
    p.route("https://**/*", lambda route: route.abort())
    p.goto((ROOT / "index.html").as_uri())
    p.locator(f'.promos a.entry[href="{g}/index.html"]').click()
    p.wait_for_url((ROOT / g / "index.html").as_uri())
    if g == "railvista":
        p.wait_for_function("!!window.railApp")
        p.keyboard.press("p")
        paused = p.evaluate("railApp.trip.d")
    else:
        p.locator("#go").click()
        p.locator("#hud").wait_for()
        p.locator("#pause").click()
        expect(p.locator("#menu")).to_be_visible()
    if g == "railvista":
        p.locator("[data-panel=desk]").click()
        p.locator("[data-panel=settings]").click()
    else:
        p.locator("[data-settings]:visible").last.click()
    d = p.locator("#preferences")
    expect(d).to_be_visible()
    local = json.loads((ROOT / g / "version.json").read_text(encoding="utf-8"))
    version = p.evaluate("edition")
    assert version["id"] == local["id"] == g
    assert version["version"] == local["version"]
    assert version["releases"][version["version"]]["date"] == local["date"]
    assert d.locator(".meta b").all_text_contents() == [local["version"], local["date"]]
    status = d.locator("[data-result]")
    button = d.locator("[data-update]")
    headers = {"access-control-allow-origin": "*", "cache-control": "no-store"}
    source = version["updateBase"] + "version.json"
    manifest = {**local, "version": "1.10.0", "date": "2026-12-28", "note": "测试说明"}
    responses = [
        manifest,
        local,
        {**manifest, "id": "other-app"},
        local,
        {**manifest, "channel": "insider"},
        local,
    ]
    checks = []

    def intercept(route):
        checks.append(route.request.url)
        route.fulfill(json=responses.pop(0), headers=headers)

    p.route(source, intercept)
    # Observe the disabled state in the same task as the click. A second
    # click while pending must not send another request.
    p.evaluate("window.edition.version='1.9.0'")
    started = button.evaluate(
        """el=>{el.click();el.click();return [el.disabled,el.textContent]}"""
    )
    assert started == [True, "检查中…"], started
    expect(status).to_contain_text("1.10.0")
    assert len(checks) == 1
    assert "2026-12-28" in status.inner_text() and "测试说明" in status.inner_text()
    assert (
        status.locator("a").get_attribute("href")
        == version["updateBase"] + "index.html"
    )
    p.evaluate("v=>window.edition.version=v", local["version"])
    button.click()
    expect(status).to_have_text("已是最新版本")
    for _ in range(2):
        button.click()
        expect(button).to_have_text("重试")
        expect(status).to_contain_text("检查失败")
        button.click()
        expect(status).to_have_text("已是最新版本")
    p.context.set_offline(True)
    button.click()
    expect(status).to_contain_text("当前离线")
    p.context.set_offline(False)
    responses.append(local)
    button.click()
    expect(status).to_have_text("已是最新版本")
    assert not responses and len(checks) == 7
    p.unroute(source, intercept)
    pending = []
    p.route(source, lambda route: pending.append(route))
    button.click()
    expect(status).to_contain_text("检查超时", timeout=10000)
    expect(button).to_be_enabled()
    for route in pending:
        route.abort()
    p.unroute(source)
    responses.append(local)
    p.route(source, intercept)
    button.click()
    expect(status).to_have_text("已是最新版本")
    d.locator("[data-close]").click()
    assert len(p.context.pages) == 1
    if g == "railvista":
        assert p.evaluate("railApp.paused") and p.evaluate("railApp.trip.d") == paused
    else:
        expect(p.locator("#menu")).to_be_visible()
        expect(p.locator("#resume")).to_be_visible()
    assert not errors, errors[:5]
    print(
        g,
        local["version"],
        local["date"],
        "update/idle/invalid/offline/timeout/retry/pause passed",
        flush=True,
    )
    p.close()


if __name__ == "__main__":
    with sync_playwright() as pw:
        b = pw.chromium.launch(channel="chromium")
        directory(b)
        for game in GAMES[:3]:
            releases(b, game)
        b.close()
