"""Check the local portal with an isolated Chrome profile and a controlled clock."""
from datetime import datetime, timedelta
from pathlib import Path
from urllib.parse import urlsplit

from playwright.sync_api import sync_playwright


ROOT = Path(__file__).resolve().parents[1]
LAUNCH = datetime.fromisoformat("2026-11-20T00:00:00+08:00")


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


def check_portal(page):
    groups = page.evaluate("window.PORTAL_DATA")
    entries = [entry for g in groups for card in g["cards"] for entry in card["entries"]]
    for entry in entries:
        path = urlsplit(entry["href"])
        if path.scheme:
            continue
        target = ROOT / path.path
        if target.is_dir():
            target = target / "index.html"
        assert target.is_file(), entry
    latest = page.locator("#recentAdditions a").evaluate_all(
        "links => links.map(link => link.getAttribute('href'))")
    page.locator('#filters [data-group="latest"]').click()
    assert page.locator("#entries .card").evaluate_all(
        "cards => cards.map(card => card.dataset.key)") == latest
    pages = ["index.html", "courses/index.html", "search.html", "local-services.html"]
    pages.extend(g["id"] + ".html" for g in groups)
    for path in pages:
        page.goto((ROOT / path).as_uri())
        for width in (1440, 320):
            page.set_viewport_size({"width": width, "height": 800})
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
