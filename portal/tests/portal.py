"""Check the local portal with an isolated Chrome profile and a controlled clock."""
from datetime import datetime, timedelta
from hashlib import sha256
from pathlib import Path
from urllib.parse import unquote, urlsplit
from zipfile import ZipFile
import json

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
    historic = {name: digest for digest, name in (
        line.split("  ", 1) for line in (tools / "SHA256SUMS-archive").read_text().splitlines()
    )}
    assert not set(historic).intersection(checksums)
    assert set(checksums) <= archives <= set(checksums) | set(historic)
    hosted = json.loads((ROOT / ".github/releases.json").read_text(encoding="utf8"))
    for name, digest in historic.items():
        if name in archives:
            assert sha256((tools / name).read_bytes()).hexdigest() == digest, name
        else:
            record = hosted["tools/" + name]
            assert record["sha256"] == digest and record["url"].startswith(
                "https://github.com/Etherealnymph/web-projects/releases/download/"), name
    assert len(checksums) == 27
    assert links.count() == 48
    assert directory.locator('a[download][href="assets/downloads/SHA256SUMS"]').count() == 1
    listed = []
    android_apps = directory.locator("#android .packages li, #cross .packages li")
    assert android_apps.count() == 12
    channels = ROOT / "portal/updates"
    products = directory.locator("#android .packages li, #cross .packages li, #windows .packages li")
    assert products.count() == 23
    ids = set()
    for product in products.all():
        name = product.locator("strong").first.inner_text().replace(" ", "")
        assert name not in ids
        ids.add(name)
        release = json.loads((channels / (name + ".json")).read_text(encoding="utf8"))
        assert release["schema"] == 1 and release["app"] == name
        published = product.locator(".release").inner_text()
        if name == "PocketArcade":
            tablet = json.loads((channels / "PocketArcadeTablet.json").read_text(encoding="utf8"))
            assert tablet["schema"] == 1 and tablet["app"] == "PocketArcadeTablet"
            ids.add(tablet['app'])
            assert tablet["android"]["versionName"] == release["android"]["versionName"]
            assert published == "通用版 · 鸿蒙平板版 v" + release["android"]["versionName"]
            assert product.locator('#pocketarcade-tablet').get_attribute('href') == 'assets/downloads/' + tablet['android']['file']
            assert product.locator('a[download][href$=".apk"]').count() == 2
        if "android" in release:
            for doc in ([release, tablet] if name == "PocketArcade" else [release]):
                a = doc["android"]
                if name != "PocketArcade":
                    assert "v"+a["versionName"] == published
                apk = "assets/downloads/" + a["file"]
                assert product.locator(f'a[download][href="{apk}"]').count() == 1
                if "windows" in doc:
                    bundle = doc["windows"]["file"]
                else:
                    bundle = doc["app"] + "-" + a["versionName"] + ".zip"
                assert product.locator(f'a[download][href="../tools/{bundle}"]').count() == 1
                with ZipFile(tools / bundle) as archive:
                    member, = [n for n in archive.namelist() if n.endswith(".apk")]
                    data = archive.read(member)
                    assert data == (ROOT / "portal" / apk).read_bytes(), apk
                    assert sha256(data).hexdigest() == a["sha256"] and len(data) == a["size"]
        if "windows" in release:
            package = release["windows"]
            if name != "PocketArcade":
                assert published == "v" + package["version"]
            else:
                assert package["version"] == release["android"]["versionName"]
            assert package["sha256"] == checksums[package["file"]]
            assert product.locator('a[download][href="../tools/'+package['file']+'"]').count()==1
    assert ids == {p.stem for p in channels.glob("*.json")}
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
    assert len(packages) == android_apps.count() + 3 and packages == set(digests)
    assert sorted(listed) == sorted(checksums)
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
        cover = promo.locator("img")
        check_local_link(cover.get_attribute("src"))
        assert cover.evaluate("async image => { await image.decode(); return image.naturalWidth > 0 }"), key
    for width in (320, 360, 390, 680, 681, 710, 984, 1080, 1200, 1440):
        page.set_viewport_size({"width": width, "height": 812})
        assert page.evaluate("""() => {
            const rect = node => node.getBoundingClientRect();
            if (document.body.scrollWidth > innerWidth) return false;
            const cards = [...document.querySelectorAll(".promos .promo")];
            const columns = new Set(cards.map(card => Math.round(rect(card).left))).size;
            if (columns !== (innerWidth <= 680 ? 1 : innerWidth <= 1100 ? 2 : 5)) return false;
            return cards.every(card => {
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
    assert latest[:3] == ["portal/downloads.html#clipnest", "FolioNest/index.html", "inkrun-online/index.html"]
    assert latest[3:6] == [
        f"../web-games/{name}/index.html" for name in ("mistport", "frostblade", "cloudbanner")]
    assert latest[6:11] == ["../web-games/railvista/index.html", "../web-games/breakwater/index.html", "../web-games/skyarc/index.html", "../web-games/signal-journey/index.html", "../web-games/simquest/index.html"]
    assert latest[6:11] == page.locator(".promos .promo").evaluate_all("rows => rows.map(n => n.dataset.key)")
    assert latest[11:15] == ["../web-assets/uestc-campus/index.html", "../web-assets/zhuhai-no1/index.html", "../web-assets/zhuhai-no1/index.html#hd2Lecture", "../web-assets/hust-coaster/index.html"]
    assert latest[15:18] == [f"../web-assets/{key}/index.html" for key in ("uestc-shahe","zju-zijingang","zju-yuquan")]
    assert latest[18:22] == [f"../web-assets/virworld/paintings.html?scroll={key}" for key in ("jiangshan","fuchun","luoshen","qingming")]
    assert len(latest) == len(set(latest)) == 50
    # The offline nav also links into the classroom within the campus card.
    # The interactive list renders one card per project.
    latest.remove("../web-assets/zhuhai-no1/index.html#hd2Lecture")
    assert len(latest) == 49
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
    for word in ("变量名", "函数名", "自动配对", ".bat", "Shell", "Markdown", "分章"):
        page.fill("#filter", word)
        assert page.locator('#entries [data-key="inkrun-online/index.html"]').count() == 1, word
    for word, key in (("芯片漫游", "../web-games/simquest/index.html"), ("电位移", "../web-education/field-drift/index.html"),
                      ("ClipNest", "portal/downloads.html#clipnest"), ("剪贴板", "portal/downloads.html#clipnest"),
                      ("文件编码", "inkrun-online/index.html"), ("暗色启动", "portal/downloads.html#clipnest"),
                      ("更新源", "portal/downloads.html#clipnest"), ("编辑正文", "portal/downloads.html#clipnest"),
                      ("多音字", "FolioNest/index.html"), ("英文朗读", "inkrun-online/index.html"),
                      ("高亮", "inkrun-online/index.html"), ("绿豆 TTS", "inkrun-online/index.html"),
                      ("绿豆 TTS", "FolioNest/index.html"), ("段落复制", "inkrun-online/index.html"), ("离线听书", "FolioNest/index.html"),
                      ("AI 找书", "FolioNest/index.html"), ("双开", "FolioNest/index.html"),
                      ("内嵌浏览器", "portal/downloads.html#layerpin"), ("蒸汽", "../web-games/railvista/index.html"), ("敌机拦截", "../web-games/skyarc/index.html"),
                      ("100v100", "../web-games/breakwater/index.html"), ("进近", "../web-games/skyarc/index.html"),
                      ("清水河 无人机", "../web-assets/uestc-campus/index.html"), ("珠海一中 教室", "../web-assets/zhuhai-no1/index.html"),
                      ("华科 过山车", "../web-assets/hust-coaster/index.html"),
                      ("信号完整性", "../web-games/signal-journey/index.html"), (".step", "../web-games/simquest/index.html"),
                      ("氮化镓", "../web-education/hemt/index.html"), ("WaferLab", "../web-education/hemt/index.html"),
                      ("人脑算力", "humanbench/index.html"), ("HumanBench", "humanbench/index.html"),
                      ("青龙", "../web-games/starbloom/index.html"), ("月宫", "../web-games/starbloom/index.html"),
                      ("默认浏览器", "portal/downloads.html"), ("PocketArcade", "portal/downloads.html")):
        page.fill("#filter", word)
        assert page.locator(f'#entries [data-key="{key}"]').count() == 1, word
    assert page.locator('#entries a[href="portal/downloads.html#pocketarcade"]').count() == 1
    for word in ("视频剪辑", "配音", "双语字幕", "OrbitPix", "照片转文字", "视频转文字"):
        page.fill("#filter", word)
        movie = page.locator('#entries [data-key="OrbitPix/app/index.html"]')
        assert movie.count() == 1, word
        assert movie.locator('a[href="OrbitPix/app/index.html#video"]').count() == 1, word
    page.fill("#filter", "AnalogIC")
    # The download directory also indexes its AnalogIC skill package.
    analog_hits = page.locator("#entries a.entry").evaluate_all(
        "links => links.map(link => link.getAttribute('href'))")
    assert sorted(analog_hits) == sorted([ANALOGIC, "portal/downloads.html"])
    pages = ["index.html", "../web-education/courses/index.html", "portal/search.html", "portal/local-services.html", "portal/downloads.html"]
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
        page.goto((ROOT/"portal/sights.html").as_uri())
        assert page.locator("#cardsGrid .game-shot").count() == 10
        walks = page.locator("#seasonWalks")
        assert walks.is_visible() and walks.locator("a").count() == 4
        walks.scroll_into_view_if_needed()
        page.wait_for_function("Array.from(document.querySelectorAll('#seasonWalks img')).every(el=>el.naturalWidth>750)")
        page.wait_for_function("Array.from(document.querySelectorAll('.game-shot img')).every(el=>el.naturalWidth>750)")
        for width in (320,390,720,980,1440):
            page.set_viewport_size({"width":width,"height":800})
            assert walks.locator("a").evaluate_all("els=>els.every(a=>a.offsetHeight>96 && a.scrollWidth<=a.clientWidth+1 && a.getBoundingClientRect().right<=innerWidth+1)")
            assert page.locator("#cardsGrid .campus-links a").count()==58
            assert page.locator("#cardsGrid .card:not([data-tag=画境]) .campus-links a").count()==42
            assert page.locator("#cardsGrid .campus-links a").evaluate_all(
                """links=>links.every(a=>{let r=a.getBoundingClientRect();
                  return r.width>74 && r.height>=36 && r.x>=0 && r.right<=innerWidth+.5 && a.scrollWidth<=a.clientWidth+1
                })"""),width
        for kind in ("library", "dorm"):
            assert page.locator(f".campus-links [href$='mode=inside&kind={kind}']").count()==3
        assert page.locator(".campus-links [href*='mode=ride&t='][href*='play=1']").count()==12
        for term in ("思学苑", "水杉路", "歼五战机", "东九湖西岸", "喻家山", "欣苑", "启真湖", "玉泉田径场", "馆后花园", "方闻馆", "碧玉池", "青岚书斋","江湾草舍","春林回望","赵太丞家"):
            page.fill("#sectionSearch",term)
            assert page.locator("#cardsGrid .card").count()==1,term
        page.fill("#sectionSearch","画境 同屏对照")
        assert walks.is_hidden()
        assert page.locator("#cardsGrid .card").count()==4
        for key in ("jiangshan","fuchun","luoshen","qingming"):
            url="../../web-assets/virworld/paintings.html?scroll="+key
            assert page.locator(f'#cardsGrid a.entry[href="{url}"]').count()==1
            for mode in ("ride","walk","air","inside"):
                assert page.locator(f'#cardsGrid a[href^="{url}&mode={mode}"]').count()==1
        page.fill("#sectionSearch","进楼 无人机")
        assert page.locator("#cardsGrid .card").count()==6
        for term,folder in (("品学楼","uestc-campus"),("立德楼","zhuhai-no1"),("东九楼","hust-coaster"),("沙河主楼","uestc-shahe"),("求是大讲堂","zju-zijingang"),("永谦","zju-yuquan"),("四楼阅览区","uestc-shahe"),("观通堂","zju-zijingang"),("报刊阅览室","zju-yuquan")):
            page.fill("#sectionSearch",term)
            assert page.locator("#cardsGrid .card").count()==1
            for mode in ("inside","walk","air"):
                assert page.locator(f'#cardsGrid a[href="../../web-assets/{folder}/index.html?mode={mode}"]').count()==1
        assert not errors, errors
        browser.close()
        print("Portal checks passed: uptime, rollover, refresh, local entries and footer layouts.")
