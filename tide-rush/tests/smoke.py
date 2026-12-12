"""Exercise the local file in Chrome and optionally capture real game screens."""
from pathlib import Path
import sys
from playwright.sync_api import sync_playwright

base = Path(__file__).resolve().parent.parent
capture = '--preview' in sys.argv
url = (base / 'index.html').as_uri()

def check(page, errors):
    page.on('pageerror', lambda err: errors.append(str(err)))
    page.on('console', lambda msg: errors.append(msg.text) if msg.type == 'error' or 'CONTEXT_LOST' in msg.text else None)
    page.goto(url)
    page.wait_for_selector('#loading', state='hidden')
    assert page.locator('#play').is_visible()

def save(page, name):
    if capture:
        path = base / 'previews'
        path.mkdir(exist_ok=True)
        page.screenshot(path=str(path / (name + '.jpg')), quality=95)

with sync_playwright() as p:
    browser = p.chromium.launch(headless=True, channel='chrome')
    errors = []
    page = browser.new_page(viewport={'width': 1440, 'height': 810})
    check(page, errors)
    page.locator('#guide').click()
    assert page.locator('#help').is_visible()
    page.keyboard.press('Escape')
    for track in ['冰川海峡', '紫暮群岛', '落日峡湾']:
        page.locator('#next').click()
        assert page.locator('#name').inner_text() == track
    page.locator('#config').click()
    page.locator('[data-mode="high"]').click()
    page.locator('#music').uncheck()
    page.locator('#back').click()
    page.mouse.move(1, 1)
    page.wait_for_timeout(500)
    save(page, 'menu')
    page.locator('#play').click()
    page.keyboard.down('w')
    page.wait_for_function('parseInt(document.getElementById("speed").textContent)>118')
    save(page, 'race')
    page.keyboard.down('d')
    page.wait_for_timeout(270)
    page.keyboard.up('d')
    page.keyboard.down('Space')
    page.wait_for_selector('body.boost')
    page.keyboard.up('Space')
    page.keyboard.up('w')
    page.keyboard.press('Escape')
    assert page.locator('#paused').is_visible()
    race_time = page.locator('#time').text_content()
    page.locator('#pauseSettings').click()
    page.locator('[data-mode="eco"]').click()
    page.locator('#back').click()
    assert page.locator('#time').text_content() == race_time
    page.locator('#resume').click()
    page.wait_for_timeout(350)
    assert race_time != page.locator('#time').text_content()
    page.keyboard.press('Escape')
    page.locator('#restart').click()
    assert page.locator('#count').inner_text() == '3'
    page.keyboard.press('Escape')
    page.locator('#exit').click()
    page.reload()
    page.wait_for_selector('#loading', state='hidden')
    page.locator('#config').click()
    assert not page.locator('#music').is_checked()
    assert page.locator('[data-mode="eco"]').get_attribute('aria-pressed') == 'true'
    page.locator('#back').click()
    page.close()

    touch = browser.new_page(has_touch=True, viewport={'width':390, 'height':844},device_scale_factor=2)
    check(touch, errors)
    touch.locator('#prev').tap()
    assert touch.locator('#name').inner_text() == '紫暮群岛'
    touch.locator('#free').tap()
    assert touch.locator('#position').is_hidden()
    touch.wait_for_function('parseInt(document.getElementById("speed").textContent)>80')
    assert touch.locator('#touch').is_visible()
    touch.locator('[data-key="ArrowDown"]').tap()
    touch.locator('#pauseGame').tap()
    assert touch.locator('#paused').is_visible()
    touch.locator('#exit').tap()
    assert touch.locator('#play').is_visible()
    browser.close()
    assert not errors, errors
    print('Desktop and touch checks passed')

