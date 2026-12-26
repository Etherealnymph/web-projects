"""Offline end-to-end checks for placement, retry, four gates and progress."""
from pathlib import Path

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
RECIPES = [
    "1 e 2 e 3 e 4 e",
    "1 ] ] e 2 [ [ [ e 3 ] ] ] e 7 e",
    "1 e 2 ] e 3 ] e 4 ] e 5 e 7 e",
    "1 e 2 [ [ e 3 ] e 4 [ e",
]


def press(page, keys):
    for key in keys.split():
        page.keyboard.press(key)


def check(page):
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.set_default_timeout(25000)
    page.goto((ROOT / "index.html").as_uri())
    page.wait_for_function('document.querySelector("#inventory").childElementCount === 8')
    page.mouse.click(664, 460)
    assert "已接入" in page.locator("#mode").inner_text()
    page.keyboard.press("z")
    assert "已接入" not in page.locator("#mode").inner_text()
    page.locator("#inventory button").nth(1).drag_to(
        page.locator("#world"), target_position={"x": 645, "y": 390}
    )
    assert "FB" in page.locator("#name").inner_text()
    assert "已接入" in page.locator("#mode").inner_text()
    page.keyboard.press("x")
    # Excessive, uncompensated gain makes the amplifier oscillate.
    press(page, "3 ] ] ] e")
    page.locator("#menu").wait_for()
    assert "丢失" in page.locator("#menuTitle").inner_text()
    page.locator("#resume").click()
    assert page.locator("#hp").inner_text() == "100%"
    for index, recipe in enumerate(RECIPES):
        press(page, recipe)
        if index == 1:
            page.locator('[data-action="balance"]').click()
        page.keyboard.down("w")
        page.keyboard.down("Shift")
        page.locator("#verify").wait_for()
        page.keyboard.up("w")
        page.keyboard.up("Shift")
        if index == 2:
            page.wait_for_function('document.querySelector("#verify").innerText.includes("开启")')
            page.locator("#verify").click()
        else:
            page.keyboard.press("Enter")
        page.locator("#menu").wait_for()
        title = page.locator("#menuTitle").inner_text()
        print(title, page.locator("#report").inner_text(), flush=True)
        assert ("通过" if index < 3 else "链路闭合") in title, title
        if index < 3:
            page.locator("#resume").click()
    page.reload()
    saved = page.evaluate('JSON.parse(localStorage.getItem("signal-journey.best"))')
    assert len(saved) == 4 and min(saved) > 0
    assert not errors, errors


def check_narrow(page):
    page.set_default_timeout(9000)
    page.goto((ROOT / "index.html").as_uri())
    for width, height in [(320, 568), (390, 844)]:
        page.set_viewport_size({"width": width, "height": height})
        page.locator("#nextParts").wait_for()
        assert page.locator("#prevParts").is_disabled()
        for _ in range(3):
            if page.locator("#nextParts").is_disabled():
                break
            page.locator("#nextParts").tap()
            page.wait_for_timeout(480)
        assert page.locator("#nextParts").is_disabled()
        edge = page.locator("#inventory button").last.bounding_box()
        assert edge["x"] + edge["width"] <= width
        page.locator("#inventory button").last.tap()
        assert "耦合电容" in page.locator("#name").inner_text()
        page.locator("#build").tap()
        assert "已接入" in page.locator("#mode").inner_text()
        page.locator("#steps button").nth(1).tap()
        page.locator("#steps button").first.tap()
    page.set_viewport_size({"width": 1320, "height": 790})
    page.locator("#nextParts").wait_for(state="hidden")
    print("Both narrow displays reached and placed the last device.")


if __name__ == "__main__":
    with sync_playwright() as pw:
        browser = pw.chromium.launch(channel="chromium")
        try:
            check_narrow(browser.new_page(offline=True, has_touch=True, is_mobile=True))
            check(browser.new_page(offline=True, viewport={"width": 1320, "height": 790}))
        finally:
            browser.close()
