"""Measure browser input dispatch to return from the first draw of a changed camera.

This is a software timing test, not a physical input-to-photon measurement.
The probe exists only in this Playwright page. It does not run in the game.
"""
from math import ceil
from pathlib import Path
import json

from playwright.sync_api import sync_playwright


URL = (Path(__file__).resolve().parents[1] / "index.html").as_uri() + "#manhattan"
COUNT = 64

PROBE = """() => {
  const original = window.SkyView
  const times = window.cameraTimes = []
  let launch
  document.querySelector('#go').addEventListener('click', () => {launch = performance.now()}, true)
  window.SkyView = (flight, cam, screen) => {
    const view = original(flight, cam, screen)
    const draw = view.draw
    let pending = null, lastDrawn = flight.view
    function mark() {
      if (pending) throw Error('Previous camera change has not been drawn')
      pending = {start:performance.now(), expected:(lastDrawn+1)%4}
    }
    window.addEventListener('keydown', e => {
      if (e.code === 'KeyV' && !e.repeat) mark()
    }, true)
    document.getElementById('camera').addEventListener('pointerdown', mark, true)
    view.draw = (dt, keys) => {
      const before = pending ? performance.now() : 0
      draw(dt, keys)
      lastDrawn = flight.view
      if (launch !== undefined) {
        window.initialDraw = performance.now() - launch
        launch = undefined
      }
      if (!pending || pending.expected !== flight.view) return
      const ms = performance.now() - pending.start
      const {triangles,calls} = screen.renderer.info.render
      times.push({ms,waiting:before - pending.start,view:flight.view,triangles,calls})
      pending = null
    }
    return view
  }
}"""


def check(browser, touch):
    errors = []
    size = dict(width=844, height=390) if touch else dict(width=1920, height=1080)
    page = browser.new_page(offline=True, viewport=size, device_scale_factor=2 if touch else 1,
                            has_touch=touch, is_mobile=touch)
    page.set_default_timeout(8000)
    page.on('pageerror', lambda error: errors.append(str(error)))
    page.goto(URL)
    page.locator('[data-settings]:visible').first.click()
    page.locator('[data-pref=quality]').select_option('high')
    page.keyboard.press('Escape')
    page.evaluate(PROBE)
    page.locator('#go').click()
    page.locator('#hud').wait_for()
    page.wait_for_timeout(1800)
    assert 'JFK' in page.locator('#origin').text_content()
    target = page.locator('#camera').bounding_box()
    for i in range(COUNT):
        if touch:
            page.touchscreen.tap(target['x'] + target['width']/2, target['y'] + target['height']/2)
        else:
            page.keyboard.press('v')
        page.wait_for_function('(n) => window.cameraTimes.length === n', arg=i+1)
        # Vary spacing so the events do not all have the same frame phase.
        page.wait_for_timeout(29 + (i * 13) % 43)
    samples = page.evaluate('window.cameraTimes')
    buffer = page.locator('#world').evaluate('c => [c.width,c.height]')
    assert [s['view'] for s in samples] == [(i+1) % 4 for i in range(COUNT)]
    assert min(s['triangles'] for s in samples) > 0
    assert not errors, errors
    times = sorted(s['ms'] for s in samples)
    peak = max(range(COUNT), key=lambda i: samples[i]['ms'])
    slowest = samples[peak]
    print(json.dumps(dict(
        device='emulated touch' if touch else 'keyboard', buffer=buffer, draws=len(samples),
        initial_draw_ms=round(page.evaluate('window.initialDraw'), 1),
        median_ms=round((times[COUNT//2 - 1] + times[COUNT//2]) / 2, 2),
        p95_ms=round(times[ceil(COUNT * .95)-1], 2), max_ms=round(times[-1], 2),
        peak_sample=peak+1, peak_view=slowest['view'],
        peak_until_draw_ms=round(slowest['waiting'], 2),
        peak_draw_ms=round(slowest['ms'] - slowest['waiting'], 2),
        over_33ms=sum(t > 33.34 for t in times),
        max_triangles=max(s['triangles'] for s in samples),
        max_draw_calls=max(s['calls'] for s in samples),
    )), flush=True)
    page.close()


if __name__ == '__main__':
    with sync_playwright() as pw:
        browser = pw.chromium.launch(channel='chromium')
        try:
            print('Chromium', browser.version, flush=True)
            for mobile in (False, True):
                check(browser, mobile)
        finally:
            browser.close()
