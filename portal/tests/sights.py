"""Open the actual sight cards, local assets and (optionally) every guide link offline.
Run python -B portal/tests/sights.py --guides from the workspace root.
"""

import argparse
from pathlib import Path
import re
import sys
from urllib.parse import parse_qsl, urljoin, urlsplit

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[2]
ASSETS = ROOT.parent / "web-assets"
SCENES = ["uestc-campus", "zhuhai-no1", "hust-coaster", "virworld"]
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
    for page in [ASSETS / folder / "README.md" for folder in SCENES[:3]] + [
        ROOT / "README.md",
        ASSETS / "campus-ride" / "README.md",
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
        expect = mode
    p.wait_for_function(ready + "===" + repr(expect))
    assert not p.locator("#fatal:visible,#retry:visible").count()
    assert p.evaluate("document.documentElement.scrollWidth<=innerWidth+1")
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
            p.keyboard.press("i")
            p.wait_for_function(ready + "==='walk'")
    elif mode == "air":
        if not gallery and args.get("orbit") == "1":
            p.wait_for_function(
                "document.getElementById('orbit').getAttribute('aria-pressed')==='true'"
            )
        p.keyboard.press("u")
        p.wait_for_function(ready + "===" + repr("walk" if gallery else "ride"))
    if mode == "walk" or mode == "inside" or (mode == "air" and gallery):
        p.keyboard.press("g")
        p.wait_for_function(ready + "==='ride'")
    if mode in ("inside", "walk", "air"):
        stop = int(args.get("stop", 1 if gallery else 0))
        if not gallery and mode != "inside":
            p.wait_for_function(
                "i=>Math.abs(Number(document.getElementById('time').value)-site.chapters[i][1])<.07",
                arg=stop,
            )
        elif gallery and stop > 1:
            p.wait_for_function("Number(document.getElementById('track').value)>0")


def run(browser, guides, mobile):
    ctx = browser.new_context(
        offline=True,
        viewport=(
            {"width": 390, "height": 844} if mobile else {"width": 1280, "height": 720}
        ),
        is_mobile=mobile,
        has_touch=mobile,
    )
    page = ctx.new_page()
    page.set_default_timeout(25000)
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
    assert len(urls) == 40, len(urls)
    if guides:
        urls = list(dict.fromkeys([*urls, *deep_links()]))
        entrances = set()
        for url in urls:
            query = dict(parse_qsl(urlsplit(url).query))
            if "paintings.html" in url and query.get("mode") == "inside":
                entrances.add((query.get("scroll", "jiangshan"), int(query.get("stop", 1))))
        assert entrances == set(ROOMS), entrances ^ set(ROOMS)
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
    args = parser.parse_args()
    with sync_playwright() as pw:
        browser = pw.chromium.launch(
            channel="chromium", args=["--enable-gpu", "--ignore-gpu-blocklist"]
        )
        run(browser, args.guides, args.mobile)
        browser.close()
