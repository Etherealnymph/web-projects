"""Open the actual sight cards, local assets and (optionally) all station guide links offline.
Run python -B portal/tests/sights.py --guides from web-projects.
Use --flights for the 60 flight starts, 60 walks and 31 building links.
Combine both options to exercise all destinations, with duplicates removed.
Use --scene zhuhai-no1 to restrict visits after checking the portal itself.
"""

import argparse
from pathlib import Path
import re
import sys
from urllib.parse import parse_qsl, urljoin, urlsplit

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[2]
ASSETS = ROOT.parent / "web-assets"
SCENES = ["uestc-campus", "zhuhai-no1", "hust-coaster", "uestc-shahe", "zju-zijingang", "zju-yuquan", "virworld"]
SITE = (ROOT / "portal" / "sights.html").as_uri()
ROOMS = {
    ("jiangshan", 1): "临江亭",
    ("jiangshan", 2): "云水桥亭",
    ("jiangshan", 3): "水磨坊",
    ("jiangshan", 4): "青岚书斋",
    ("fuchun", 1): "富春山居",
    ("fuchun", 4): "江上草亭",
    ("luoshen", 2): "洛水赋馆",
    ("luoshen", 5): "洛川水榭",
    ("qingming", 5): "孙羊正店",
    ("qingming", 6): "赵太丞家",
}


def deep_links():
    for page in [ASSETS / folder / "README_cn.md" for folder in SCENES[:-1]] + [
        ROOT / "README_CN.md",
        ASSETS / "campus-ride" / "README_cn.md",
        ASSETS / "virworld" / "SCROLLS.md",
        ROOT / "portal" / "docs" / "sections" / "sights" / "README_CN.md",
    ]:
        for link in re.findall(r"\]\(([^)\r\n]+)\)", page.read_text(encoding="utf-8")):
            url = urljoin(page.as_uri(), link).replace("https://etherealnymph.github.io/web-assets/", ASSETS.as_uri() + "/")
            parts = urlsplit(url)
            if parts.scheme != "file" or not parts.path.endswith(".html"):
                continue
            folder = parts.path.split("/")[-2]
            if folder not in SCENES or (
                folder == "virworld" and not parts.path.endswith("paintings.html")
            ):
                continue
            yield url


def check_visit(p, url):
    args = dict(parse_qsl(urlsplit(url).query))
    gallery = "paintings.html" in url
    mode = args.get("mode", "orbit" if gallery else "intro")
    school = "/zhuhai-no1/" in url
    shot = urlsplit(url).fragment if school else ""
    if school and "stair" in args:
        mode = "inside"
    touring = mode == "air" and not gallery and args.get("trail") == "sky"
    p.goto(url, wait_until="domcontentloaded")
    if gallery:
        p.wait_for_function("!document.querySelector('#unroll')")
        ready = "document.querySelector('#frame').dataset.view"
        expect = {"air": "fly", "inside": "walk"}.get(mode, mode)
        assert p.evaluate("document.body.dataset.paint") == args.get(
            "scroll", "jiangshan"
        )
    else:
        p.wait_for_selector("[data-ready=true]")
        ready = "document.querySelector('[data-ready=true]').dataset.mode"
        if shot:
            camera = p.evaluate("""key=>{
                const dir=site.directory
                const v=key.startsWith("pin=")?dir.byKey.get(key.slice(4)):ZhCampus.camera(dir,'#'+key)
                return v&&{inside:!!v.owner,label:v.label||v.name}
            }""",shot)
            assert camera, shot
            mode="inside" if camera["inside"] else "walk"
            if mode=="inside":
                p.wait_for_function("label=>document.querySelector('#landmark').textContent.includes(label.split(' · ').pop())",arg=camera["label"])
        expect = mode
    p.wait_for_function(ready + "===" + repr(expect))
    assert not p.locator("#fatal:visible,#retry:visible").count()
    assert p.evaluate("document.documentElement.scrollWidth<=innerWidth+1")
    if not gallery and args.get("trail") in ("rooms", "grounds", "courts", "life"):
        assert p.locator("#directions").is_visible()
        assert p.locator("#stroll").inner_text() == "下一站"
    if not gallery and "season" in args:
        assert p.evaluate("TourUI.state.season") == ["spring","summer","autumn","winter"].index(args["season"])
        if "time" in args:
            assert p.evaluate("TourUI.state.daypart") == ["dawn","day","dusk","night"].index(args["time"])
        if "weather" in args:
            assert p.evaluate("TourUI.state.weather") == int(args["weather"])
    if mode == "ride":
        control = "#go" if gallery else "#play"
        flag = "data-state" if gallery else "aria-pressed"
        start = "true" if args.get("play") == "1" else "false"
        p.wait_for_function(
            f"document.querySelector('{control}').getAttribute('{flag}')==='{start}'"
        )
        position = (
            "Number(document.querySelector('"
            + ("#track" if gallery else "#time")
            + "').value)"
        )
        if not gallery:
            t = float(args.get("t", 0))
            if start == "true":
                p.wait_for_function(position + ">" + str(t + 0.12))
                p.keyboard.press("Space")
            else:
                assert abs(p.evaluate(position) - t) < 0.06, (p.evaluate(position), t)
        elif start == "true":
            p.wait_for_function(position + ">0")
            p.keyboard.press("Space")
    elif mode == "inside":
        if gallery:
            target = (args.get("scroll", "jiangshan"), int(args.get("stop", 1)))
            label = p.locator("#door span").text_content().strip()
            assert label == "离开" + ROOMS[target], (target, label)
            p.keyboard.press("i")
            p.wait_for_function(
                "!document.getElementById('door').innerText.startsWith('离开')"
            )
        else:
            if "kind" in args:
                assert p.locator("[data-ready=true]").get_attribute("data-room") == args["kind"]
            if "room" in args:
                landmark = p.locator("#landmark").text_content()
                if school:
                    assert landmark.startswith(args["room"]), (args, landmark)
                    if "at" in args:
                        assert args["at"] in landmark, (args, landmark)
                else:
                    assert landmark == args["room"]
            if "sample" in args:
                alternate = {"single": "看双人间", "triple": "看六人间", "six": "看四人间"}
                assert p.locator("#hall-floor").inner_text() == alternate[args["sample"]]
            p.keyboard.press("i")
            p.wait_for_function(ready + "==='walk'")
    elif mode == "air":
        if not gallery and args.get("orbit") == "1":
            p.wait_for_function(
                "document.getElementById('orbit').getAttribute('aria-pressed')==='true'"
            )
        if touring:
            p.wait_for_function("document.getElementById('cruise').getAttribute('aria-pressed')==='true'")
            p.wait_for_function(
                "i=>document.getElementById('landmark').textContent===site.chapters.concat(site.places)[i][0]",
                arg=int(args["stop"]),
            )
        p.keyboard.press("u")
        p.wait_for_function(ready + "===" + repr("walk" if gallery or touring else "ride"))
    if mode in ("walk", "inside") or (mode == "air" and gallery) or touring:
        p.keyboard.press("g")
        p.wait_for_function(ready + "==='ride'")
    if mode in ("inside", "walk", "air"):
        stop = int(args.get("stop", 1 if gallery else 0))
        if not gallery and mode != "inside" and not shot:
            p.wait_for_function(
                "i=>Math.abs(Number(document.getElementById('time').value)-site.chapters.concat(site.places||[])[i][1])<.07",
                arg=stop,
            )
        elif gallery and stop > 1:
            p.wait_for_function("Number(document.getElementById('track').value)>0")


def flight_links(page):
    """Read the actual air, walking and indoor links for each selected photo."""
    found = []
    cards = page.locator("#flight-cards article")
    assert cards.count() == 3
    for i in range(cards.count()):
        card = cards.nth(i)
        menu = card.locator("select")
        values = menu.locator("option").evaluate_all("opts=>opts.map(o=>o.value)")
        for stop in values:
            menu.select_option(stop)
            links = card.locator(".fly-actions a:visible").evaluate_all(
                "as=>as.map(a=>a.href)"
            )
            params = [dict(parse_qsl(urlsplit(url).query)) for url in links]
            assert params[0] == {"mode": "air", "trail": "sky", "stop": stop}
            assert params[1] == {"mode": "walk", "stop": stop}
            if len(params) == 3:
                assert params[2]["mode"] == "inside" and params[2]["room"]
            found.extend(links)
    assert len(found) == len(set(found)) == 151, (len(found), len(set(found)))
    return found


def run(browser, guides, mobile, all_flights=False, scene=None):
    ctx = browser.new_context(
        offline=True,
        viewport=(
            {"width": 390, "height": 844} if mobile else {"width": 1280, "height": 720}
        ),
        is_mobile=mobile,
        has_touch=mobile,
    )
    page = ctx.new_page()
    page.set_default_timeout(45000)
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)[:300]))
    page.on(
        "console",
        lambda msg: errors.append(msg.text[:220]) if msg.type == "error" else None,
    )
    page.goto(SITE)
    urls = page.locator("#cardsGrid a").evaluate_all(
        "list=>list.filter(el=>!el.href.endsWith('.zip')).map(el=>el.href)"
    )
    assert len(urls) == 67, len(urls)
    walks = page.locator("#seasonWalks a").evaluate_all("els=>els.map(a=>a.href)")
    assert len(walks) == 4
    urls += walks
    page.locator("#campusFlights").click()
    page.wait_for_function("document.querySelectorAll('#flight-cards a.go').length===3")
    flights = page.locator("#flight-cards a.go").evaluate_all("els=>els.map(a=>a.href)")
    assert len(set(flights)) == 3 and all("trail=sky" in u for u in flights)
    assert page.locator("#flight-cards option").count() == 60
    page.wait_for_selector("#flights[data-previews]")
    assert page.evaluate(
        """async()=>{
        const image = new Image()
        image.src = 'flights.webp'
        await image.decode()
        return image.naturalWidth * 10 * 9 === image.naturalHeight * 6 * 16
        }"""
    )
    options = flight_links(page) if all_flights else []
    urls += flights
    page.go_back()
    page.locator("#campusWalks").click()
    page.wait_for_function("document.querySelectorAll('#walk-cards a').length===3")
    walks = page.locator("#walk-cards a").evaluate_all("els=>els.map(a=>a.href)")
    assert len(set(walks)) == 3 and all("trail=rooms" in u for u in walks)
    urls += walks
    courtyards = page.locator("#ground-cards a").evaluate_all("els=>els.map(a=>a.href)")
    assert len(set(courtyards)) == 3 and all("trail=grounds" in u for u in courtyards)
    urls += courtyards
    courts = page.locator("#court-cards a").evaluate_all("els=>els.map(a=>a.href)")
    assert len(set(courts)) == 3 and all("trail=courts" in u for u in courts)
    urls += courts
    life = page.locator("#life-cards a").evaluate_all("els=>els.map(a=>a.href)")
    assert len(set(life)) == 3 and all("trail=life" in u for u in life)
    urls += life
    page.go_back()
    page.locator("#campusBuildings").click()
    page.wait_for_function("document.querySelector('#number')?.textContent === '166 处'")
    page.select_option("#kind", "library")
    assert page.locator("#build-list li:visible").count() == 7
    page.fill("#q", "观通堂")
    assert page.locator("#build-list li:visible").count() == 1
    assert page.evaluate("document.documentElement.scrollWidth<=innerWidth+1")
    page.go_back()
    page.locator("#campusVisits").click()
    page.wait_for_selector("#views a")
    assert page.evaluate("document.documentElement.scrollWidth<=innerWidth+1")
    photos = page.locator("#views a").evaluate_all("els=>els.map(a=>a.href)")
    assert len(set(photos)) == len(photos) == 54
    assert page.evaluate(
        """async()=>{
        const img = new Image()
        img.src = 'visits.webp'
        await img.decode()
        return img.naturalWidth*18*9===img.naturalHeight*3*16
        }"""
    )
    counts = {
        "沙河": [1, 5, 3, 1, 3, 3, 1],
        "紫金港": [2, 4, 3, 1, 6, 3, 1],
        "玉泉": [1, 4, 4, 1, 3, 3, 1],
    }
    keys = ["无人机", "步行", "教学楼", "报告厅", "图书馆", "宿舍样板间", "食堂"]
    for campus in ["玉泉", "沙河", "紫金港", ""]:
        page.select_option("#campus", campus)
        for view in keys + [""]:
            page.select_option("#view", view)
            n = sum(
                row[keys.index(view)] if view else sum(row)
                for place, row in counts.items()
                if not campus or place == campus
            )
            assert page.locator("#views a:visible").count() == n
            assert page.locator("#found").inner_text() == f"{n} 处"
    urls += photos
    if all_flights:
        urls = urls + options if guides else options
    if guides:
        urls = list(dict.fromkeys([*urls, *deep_links()]))
        entrances = set()
        for url in urls:
            query = dict(parse_qsl(urlsplit(url).query))
            if "paintings.html" in url and query.get("mode") == "inside":
                entrances.add((query.get("scroll", "jiangshan"), int(query.get("stop", 1))))
        assert entrances == set(ROOMS), entrances ^ set(ROOMS)
    if scene:
        urls = [url for url in urls if urlsplit(url).path.split("/")[-2] == scene]
        assert urls, scene
    for i, url in enumerate(urls, 1):
        try:
            check_visit(page, url)
            assert not errors, errors
            if not i % 10 or i == len(urls):
                print(f"Offline destinations {i}/{len(urls)}", flush=True)
        except Exception:
            print("Failed", url, errors, file=sys.stderr)
            raise
    ctx.close()


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--guides", action="store_true")
    parser.add_argument("--mobile", action="store_true")
    parser.add_argument("--flights", action="store_true")
    parser.add_argument("--scene", choices=SCENES)
    args = parser.parse_args()
    with sync_playwright() as pw:
        browser = pw.chromium.launch(
            channel="chromium", args=["--enable-gpu", "--ignore-gpu-blocklist"]
        )
        run(browser, args.guides, args.mobile, args.flights, args.scene)
        browser.close()
