"""Check the local portal with an isolated Chrome profile and a controlled clock."""
from datetime import datetime, timedelta
from hashlib import sha256
from pathlib import Path
from urllib.parse import unquote, urlsplit
from zipfile import ZipFile

from playwright.sync_api import sync_playwright


ROOT = Path(__file__).resolve().parents[2]
LAUNCH = datetime.fromisoformat("2026-11-20T00:00:00+08:00")
ANALOGIC = "https://etherealnymph.github.io/analogic/index.html"


def check_timer(page):
    midnight = LAUNCH + timedelta(days=23)
    page.clock.install(time=midnight - timedelta(minutes=2))
    page.clock.pause_at(midnight - timedelta(seconds=1))
    page.goto((ROOT / "index.html").as_uri())
    fields = page.locator("#footerUptime .uptime-num")
    assert fields.all_text_contents() == ["22", "23", "59", "59"]
    page.clock.fast_forward(1000)
    assert fields.all_text_contents() == ["23", "00", "00", "00"]
    page.clock.fast_forward(65000)
    page.reload()
    assert fields.all_text_contents() == ["23", "00", "01", "05"]
    page.clock.resume()


def check_local_link(href, folder=ROOT):
    path = urlsplit(href)
    if path.scheme or path.netloc or not path.path:
        return
    target = folder / unquote(path.path)
    if target.is_dir():
        target = target / "index.html"
    assert target.is_file(), href


def check_portal(page):
    groups = page.evaluate("window.PORTAL_DATA")
    primary = set()
    for group in groups:
        cards = group["cards"]
        assert group["total"] == len(cards), group["id"]
        for category in group["sub_categories"]:
            items = [c for c in cards if c["tag"] == category["tag"]]
            assert category["count"] == len(items), category["tag"]
            assert all(p["title"] in {c["title"] for c in items} for p in category["preview"]), category["tag"]
        for card in cards:
            primary.add(card["entries"][0]["href"])
            for entry in card["entries"]:
                check_local_link(entry["href"])

    downloads = page.locator('.actions a[href="portal/downloads.html"]')
    assert downloads.count() == 1
    directory = page.context.browser.new_page()
    directory.set_default_timeout(5000)
    directory.route("https://**/*", lambda route: route.abort())
    directory.goto((ROOT / downloads.get_attribute("href")).as_uri())
    links = directory.locator("a[download]")
    tools = ROOT / "tools"
    archives = {p.name for p in tools.glob("*.zip")}
    checksums = {name: digest for digest, name in (
        line.split("  ", 1) for line in (tools / "SHA256SUMS").read_text().splitlines()
    )}
    assert set(checksums) == archives
    listed = []
    android_apps = directory.locator("#android .packages li, #cross .packages li")
    assert android_apps.count() == 10
    assert directory.locator("#inkrun a[download][href$='.apk']").get_attribute("href").endswith("InkRun-1.2.0.apk")
    assert directory.locator("#inkrun a[download][href$='.zip']").get_attribute("href").endswith("InkRun-1.2.0.zip")
    for app in android_apps.all():
        apk = app.locator('a[download][href$=".apk"]').get_attribute("href")
        bundle = app.locator('a[download][href$=".zip"]').get_attribute("href")
        with ZipFile(ROOT / "portal" / bundle) as archive:
            member, = [name for name in archive.namelist() if name.endswith(".apk")]
            assert archive.read(member) == (ROOT / "portal" / apk).read_bytes(), apk
    assert directory.locator('#materials a[download][href$=".pdf"]').count() >= 4
    digests = directory.locator("details dt").evaluate_all(
        "rows => Object.fromEntries(rows.map(n => [n.textContent, n.nextElementSibling.textContent]))"
    )
    packages = set()
    for link in links.all():
        href = link.get_attribute("href")
        check_local_link(href, ROOT / "portal")
        file = (ROOT / "portal" / unquote(urlsplit(href).path)).resolve()
        # The full and portable DSH archives share a filename, but have different contents.
        if file.parent == tools and file.suffix == ".zip":
            listed.append(file.name)
            assert sha256(file.read_bytes()).hexdigest() == checksums[file.name], file
        elif file.suffix in {".apk", ".msi"} or file.name.startswith("DshPetHud-"):
            download_name = link.get_attribute("download") or file.name
            assert sha256(file.read_bytes()).hexdigest() == digests[download_name], file
            packages.add(download_name)
    assert len(packages) == android_apps.count() + 2 and packages == set(digests)
    assert sorted(listed) == sorted(archives)
    for card in primary:
        if card.startswith("portal/downloads.html#"):
            assert directory.locator("#" + urlsplit(card).fragment).count() == 1, card
    for image in directory.locator(".packages img").all():
        assert image.evaluate("img => img.naturalWidth > 0")
    for width in (320, 768, 1440):
        directory.set_viewport_size({"width": width, "height": 800})
        assert directory.evaluate("document.documentElement.scrollWidth <= innerWidth"), width
    directory.click("#messageFab")
    assert directory.locator("#messageForm input:required").count() == 0
    requests = []

    def accept(route):
        requests.append(route.request.post_data_json)
        route.fulfill(json={"success": True})

    directory.route("https://formsubmit.co/ajax/7fd10ed1b226ce28de8b72ec224c1932", accept)
    directory.fill("#messageBody", "这是一条测试留言")
    directory.click("#messageSubmit")
    directory.wait_for_selector("#formStatus.success")
    assert requests[0]["_subject"] == "[留言] 观澜 / 下载中心"
    assert requests[0]["留言来源"] == "观澜 / 下载中心"
    assert not {"name", "contact"}.intersection(requests[0])
    directory.reload()
    directory.set_viewport_size({"width": 375, "height": 760})
    directory.click("#footerMessage")
    directory.wait_for_selector("#messageName:focus")
    directory.fill("#messageName", "  小林  ")
    directory.fill("#messageContact", " visitor@example.com ")
    directory.fill("#messageBody", "希望收到回复")
    directory.click("#messageSubmit")
    directory.wait_for_selector("#formStatus.success")
    assert requests[1]["name"] == "小林"
    assert requests[1]["contact"] == "visitor@example.com"
    assert directory.input_value("#messageContact") == ""
    directory.close()

    # The homepage highlights and no-script navigation are authored separately.
    for promo in page.locator(".promos .promo").all():
        key = promo.get_attribute("data-key")
        assert key in primary and promo.locator("a.entry").get_attribute("href") == key, key
        check_local_link(promo.locator("img").get_attribute("src"))
    for width in (320, 360, 390, 680, 681, 710, 984, 1080, 1200, 1440):
        page.set_viewport_size({"width": width, "height": 812})
        assert page.evaluate("""() => {
            const rect = node => node.getBoundingClientRect();
            if (document.body.scrollWidth > innerWidth) return false;
            return [...document.querySelectorAll(".promos .promo")].every(card => {
                const box = rect(card), title = rect(card.querySelector("h3"));
                const detail = rect(card.querySelector("p")), pin = rect(card.querySelector(".pin-btn"));
                return card.querySelector("img").naturalWidth && box.left >= 0 && box.right <= innerWidth + 1 &&
                    detail.bottom <= box.bottom && title.top > pin.bottom;
            });
        }"""), width
    offline = page.context.browser.new_page(java_script_enabled=False)
    for name in ["index", "portal/search", "portal/local-services", *("portal/" + g["id"] for g in groups)]:
        offline.goto((ROOT / (name + ".html")).as_uri())
        for href in offline.locator("a[href]").evaluate_all("a => a.map(el => el.getAttribute('href'))"):
            check_local_link(href, (ROOT / name).parent)
    offline.close()
    routes = page.evaluate("window.PORTAL_ROUTES")
    for old, new in routes.items():
        assert old not in primary and "/" not in old, old
        check_local_link(new)
    latest = page.locator("#recentAdditions a").evaluate_all(
        "links => links.map(link => link.getAttribute('href'))")
    assert latest[:3] == page.locator(".promos .promo").evaluate_all("rows => rows.map(n => n.dataset.key)")
    assert len(latest) == len(set(latest)) == 28
    page.locator('#filters [data-group="latest"]').click()
    visible = []
    next_page = page.locator('#paging [aria-label="下一页"]')
    while True:
        cards = page.locator("#entries .card")
        visible.extend(cards.evaluate_all("cards => cards.map(card => card.dataset.key)"))
        assert visible == latest[:len(visible)]
        for link in cards.locator('a.entry[href^="https://"]').all():
            assert link.get_attribute("target") == "_blank"
            assert {"noopener", "noreferrer"} <= set(link.get_attribute("rel").split())
        if not next_page.count() or next_page.is_disabled():
            break
        next_page.click()
    assert visible == latest
    for word in ("变量名", "函数名", "自动配对", ".bat", "Shell"):
        page.fill("#filter", word)
        assert page.locator('#entries [data-key="portal/downloads.html#inkrun"]').count() == 1, word
    for word, key in (("氮化镓", "hemt/index.html"), ("WaferLab", "hemt/index.html"),
                      ("人脑算力", "humanbench/index.html"), ("HumanBench", "humanbench/index.html"),
                      ("青龙", "starbloom/index.html"), ("月宫", "starbloom/index.html"),
                      ("默认浏览器", "portal/downloads.html"), ("PocketArcade", "portal/downloads.html")):
        page.fill("#filter", word)
        assert page.locator(f'#entries [data-key="{key}"]').count() == 1, word
    assert page.locator('#entries a[href="portal/downloads.html#pocketarcade"]').count() == 1
    for word in ("视频剪辑", "配音", "双语字幕", "OrbitPix"):
        page.fill("#filter", word)
        movie = page.locator('#entries [data-key="OrbitPix/app/index.html"]')
        assert movie.count() == 1, word
        assert movie.locator('a[href="OrbitPix/app/index.html#video"]').count() == 1, word
    page.fill("#filter", "AnalogIC")
    assert page.locator("#entries a.entry").get_attribute("href") == ANALOGIC
    pages = ["index.html", "courses/index.html", "portal/search.html", "portal/local-services.html", "portal/downloads.html"]
    pages.extend("portal/" + g["id"] + ".html" for g in groups)
    for path in pages:
        page.goto((ROOT / path).as_uri())
        subsite = page.locator("#mainNav .subsite")
        assert subsite.get_attribute("href") == ANALOGIC, path
        assert subsite.get_attribute("target") == "_blank"
        for width in (1440, 320):
            page.set_viewport_size({"width": width, "height": 800})
            if width == 320:
                page.locator("#openNav").click()
            assert subsite.is_visible(), (path, width)
            if width == 320:
                page.locator("#openNav").click()
            timer = page.locator("#footerUptime")
            assert timer.is_visible() and "本站已运行" in timer.text_content(), path
            assert timer.evaluate("""el => [...el.querySelectorAll('span')].every(s => {
                const r = s.getBoundingClientRect();
                return r.width > 0 && r.left >= 0 && r.right <= innerWidth;
            })"""), (path, width)


if __name__ == "__main__":
    with sync_playwright() as pw:
        browser = pw.chromium.launch(channel="chrome", headless=True)
        page = browser.new_page(timezone_id="America/Los_Angeles", reduced_motion="reduce")
        page.set_default_timeout(5000)
        errors = []
        page.on("pageerror", lambda error: errors.append(str(error)))
        check_timer(page)
        check_portal(page)
        assert not errors, errors
        browser.close()
        print("Portal checks passed: uptime, rollover, refresh, local entries and footer layouts.")
