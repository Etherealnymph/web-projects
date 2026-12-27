"""Run with Python and Playwright. No live network, backend or persisted profile required."""
from pathlib import Path

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[2]


def check(page):
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.set_default_timeout(6500)
    page.goto((ROOT / 'index.html').as_uri())
    for w in (320, 768, 861, 1101, 1201, 1280, 1366, 1600):
        page.set_viewport_size({'width': w, 'height': 860})
        assert page.evaluate("""() => {
          const mast=document.querySelector('.mast-inner')
          return mast.scrollWidth <= mast.clientWidth+1 && document.documentElement.scrollWidth <= innerWidth+1
        }"""), w
    page.set_viewport_size({'width': 1280, 'height': 880})
    for scene in ('silk', 'wave', 'orbit'):
        page.locator(f'[data-sky="{scene}"]').click()
        assert page.locator('.ocean').get_attribute('data-scene') == scene
        assert page.locator(f'[data-sky="{scene}"]').get_attribute('aria-pressed') == 'true'
    page.locator('.motion').click()
    assert page.locator('.ocean[data-rest]').count()
    page.locator('.motion').click()
    assert page.locator('.promos h3').all_inner_texts() == ['云岫列车', '潮汐战线', '远空航线', '信号之旅', '芯片漫游']
    for expected in ('FolioNest', 'Field Drift', '近月点', '云岫列车', 'FolioNest'):
        page.locator('.poster-nav button').last.click()
        assert page.locator('.promo h3').first.inner_text() == expected
        page.wait_for_function("Array.from(document.querySelectorAll('.promo img')).every(i=>i.naturalWidth)")
        if expected == 'Field Drift':
            page.locator('.promo .pin-btn').first.click()
            page.locator('.poster-nav button').first.click()
            page.locator('.poster-nav button').last.click()
            mark = page.locator('.promo .pin-btn').first
            assert mark.get_attribute('aria-pressed') == 'true'
            mark.click()
    tile = page.locator('.promo-humanbench')
    tile.hover()
    page.wait_for_selector('.promo-humanbench[data-rb-lit]')
    assert tile.evaluate("el=>getComputedStyle(el,'::before').backgroundImage.includes('radial-gradient')")
    page.locator('#paletteButton').click()
    page.wait_for_selector('#paletteModal.open')
    page.keyboard.press('Escape')
    page.locator('#paletteModal.open').wait_for(state='hidden')
    page.emulate_media(reduced_motion='reduce')
    tile.hover()
    assert not page.locator('[data-rb-lit]').count()
    assert page.locator('.ocean h1').evaluate("el=>getComputedStyle(el).animationName") == 'none'
    assert page.locator('.ocean[data-rest]').count()
    page.goto((ROOT / 'portal/workbench.html').as_uri())
    page.locator('.view-switch [value=list]').click()
    page.locator('#sectionSearch').fill('硅海图谱')
    assert page.locator('#cardsGrid[data-view=list] .card').count() == 1
    page.reload()
    assert page.locator('.view-switch [value=list]').get_attribute('aria-pressed') == 'true'
    page.locator('.view-switch [value=grid]').click()
    page.goto((ROOT / 'courses/circuits/index.html').as_uri())
    page.wait_for_selector('.course-hero canvas')
    assert page.locator('#material-folder').get_attribute('href').endswith('/materials/circuits/ppt/')
    assert page.locator('#course-tools a').count()
    page.locator('.course-glossary input').fill('电')
    assert page.locator('.course-glossary tbody tr').count()
    page.emulate_media(color_scheme='dark')
    assert page.locator('body').evaluate("el=>getComputedStyle(el).colorScheme") == 'dark'
    page.set_viewport_size({'width': 375, 'height': 780})
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
    page.goto((ROOT / 'ai-tools/index.html').as_uri())
    visible = page.locator('.link-item:visible')
    total = visible.count()
    page.locator('[data-use="代码"]').click()
    assert 0 < visible.count() < total
    page.locator('[data-use=""]').click()
    assert visible.count() == total
    page.locator('#tools-query').fill('kimi')
    assert visible.count() == 1 and 'Kimi' in visible.inner_text()
    page.locator('#tools-query').fill('nothing-matches-this')
    assert page.locator('#tools-empty').is_visible()
    page.locator('.tool-search button').click()
    assert visible.count() == total and total > 1
    assert not errors, errors


if __name__ == '__main__':
    with sync_playwright() as pw:
        browser = pw.chromium.launch(channel='chrome')
        check(browser.new_page(offline=True, reduced_motion='no-preference'))
        browser.close()
    print('UI checks passed')
