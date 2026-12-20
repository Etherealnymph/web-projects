"""Test the two online launch paths, preferences and offline games without contacting third parties."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import mimetypes, os

web = Path(__file__).resolve().parents[1] / "web"
origin = "https://pocketarcade.local/"
links = (web / "links.txt").read_text("utf-8-sig").splitlines()[1:]
assert len(links) == len(set(links)) == 38
assert all(url.startswith("https://") for url in links)


def serve(route):
    url = route.request.url
    if url.startswith(origin):
        p = (web / url[len(origin):]).resolve()
        if web not in p.parents or not p.is_file():
            return route.fulfill(status=404)
        kind = {".js": "text/javascript", ".webp": "image/webp"}.get(p.suffix) or mimetypes.guess_type(p.name)[0]
        return route.fulfill(body=p.read_bytes(), content_type=kind)
    assert url in links, url
    route.fulfill(body="<title>Test game</title><p id='loaded'>Play</p>", content_type="text/html")


def online(page, width):
    find = page.locator
    find("button[data-tab=online]").click()
    assert find(".net-tile a").evaluate_all("a=>a.map(x=>x.href)") == links
    assert find("button[data-via=inside]").count() == find("button[data-via=outside]").count() == 38
    assert find("button[data-extra]").count() == 4
    for fontsize in (14, 16, 18):
        page.evaluate("n=>document.documentElement.style.fontSize=n+'px'", fontsize)
        issues = page.evaluate("""[...document.querySelectorAll('.net-tile,.net-tile button,.net-tile a,.net-tabs,#netMode')]
            .filter(e=>e.scrollWidth>e.clientWidth+1||e.getBoundingClientRect().right>innerWidth+1)
            .map(e=>e.innerText.slice(0,18))""")
        assert not issues, (width, fontsize, issues)
    find('[data-id="0"] a').click()
    inner = page.frame_locator("#netRoom iframe")
    inner.locator("#loaded").wait_for()
    assert find("#netTitle").inner_text() == "围棋 · OGS"
    find("#netReload").click()
    inner.locator("#loaded").wait_for()
    with page.expect_popup() as opened:
        find("#netBrowser").click()
    opened.value.wait_for_load_state()
    assert opened.value.url == links[0]
    opened.value.close()
    find("#netExit").click()
    assert not find("#netRoom").is_visible() and not find("#netRoom iframe").count()
    find("#top [data-action=settings]").click()
    find("[data-pref=webMode][data-value=outside]").click()
    find("#modal [data-action=close]").last.click()
    page.reload()
    find("button[data-tab=online]").click()
    assert find("#online").get_attribute("data-mode") == "outside"
    with page.expect_popup() as opened:
        find('[data-id="1"] a').click()
    opened.value.wait_for_load_state()
    assert opened.value.url == links[1]
    opened.value.close()
    find('[data-id="8"] [data-via=inside]').click()
    inner.locator("#loaded").wait_for()
    assert find("#netRoom iframe").get_attribute("src") == "https://etherealnymph.github.io/web-projects/starbloom/index.html"
    find("#netExit").click()
    find("[data-extra=runes]").click()
    page.frame_locator("#extra iframe").locator("#puzzle .avatar").wait_for()
    find("#extra button").click()


def local_flight(page):
    page.locator('[data-extra="starbloom/index"]').click()
    game = page.frame_locator("#extra iframe")
    game.locator("#sky").wait_for()
    game.locator("#loading").wait_for(state="hidden")
    game.locator("[data-act=places]").click()
    game.locator("[data-act=tab-wild]").click()
    assert game.locator(".postcard").count() == 12
    game.locator("[data-act=visit-panda]").click()
    game.locator("[data-act=meet]").click()
    game.locator('[data-travel="riding"]').wait_for()
    assert game.locator("#who").inner_text() == "熊猫"
    game.locator("[data-act=pilot]").click()
    game.locator('[data-ride="free"]').wait_for()
    assert game.locator("#joy").is_visible()
    game.locator("#throttle").evaluate("el=>{el.value=16;el.dispatchEvent(new Event('input'))}")
    game.locator("#velocity").filter(has_text="16.0").wait_for()
    game.locator("#brake").click()
    game.locator("#velocity").filter(has_text="0.0").wait_for()
    game.locator("[data-act=view]").click()
    game.locator("[data-act=follow]").click()
    game.locator('[data-ride="follow"]').wait_for()
    assert game.locator("#power").is_hidden()
    assert game.locator("#range").inner_text() == "第一人称"
    game.locator("[data-act=meet]").click()
    page.locator("#extra button").click()
    assert not page.locator("#extra").is_visible()


with sync_playwright() as api:
    browser = api.chromium.launch(channel=os.environ.get("ARCADE_BROWSER", "chrome"), headless=True,
                                  args=["--enable-unsafe-swiftshader", "--disable-background-networking"])
    for w, h in [(1384, 840), (930, 690), (390, 814), (320, 536), (768, 390)]:
        errors = []
        p = browser.new_page(viewport={"width": w, "height": h}, has_touch=w < 800)
        p.on("pageerror", lambda e: errors.append(str(e)))
        p.context.route("**/*", serve)
        p.set_default_timeout(22000)
        p.goto(origin + "index.html")
        online(p, w)
        if w in (1384, 390, 768):
            local_flight(p)
        assert not errors, errors
        print("PASS", w, h, "two launch modes and local play", flush=True)
        p.close()
    browser.close()
