"""Offline frame timing in SkyArc's accelerated SFO to HND preset.

Samples the beginning of each scenery update, which runs once per game frame.
Transitions out of cruise are reported separately from steady-state intervals.
"""
import json
from math import ceil
from pathlib import Path
from statistics import median

from playwright.sync_api import sync_playwright

URL = (Path(__file__).resolve().parents[1] / "index.html").as_uri() + "#pacific"

PROBE = """() => {
  const original = window.Scape
  const timing = window.cruiseTiming = {frames: [], tiles: [], transitions: []}
  window.Scape = (scene, flight) => {
    const start = performance.now()
    const scape = original(scene, flight)
    timing.first_ms = performance.now() - start
    const update = scape.update
    let previous = null
    scape.update = (camera) => {
      const origin = scape.origin
      const now = performance.now()
      const position = update(camera)
      const ms = performance.now() - now
      const fast = flight.rate >= 64
      if (previous !== null && fast) {
        timing.frames.push(now - previous)
        if (origin !== scape.origin) timing.tiles.push(ms)
      } else if (origin !== scape.origin) {
        timing.transitions.push(ms)
      }
      previous = fast ? now : null
      timing.rate = flight.rate
      timing.km = Math.round(flight.distance/1000)
      timing.approach = flight.autoLeg > 0
      timing.finished = flight.done
      return position
    }
    return scape
  }
}"""


def summary(samples):
    times = sorted(samples)
    return {
        "n": len(times),
        "median_ms": round(median(times), 2),
        "p95_ms": round(times[ceil(len(times) * .95)-1], 2),
        "maximum_ms": round(times[-1], 2),
        "over_33ms": sum(t > 33.34 for t in times),
    }


def check(page):
    errors = []
    page.on("pageerror", lambda exc: errors.append(str(exc)))
    page.set_default_timeout(20000)
    page.goto(URL)
    assert "SFO" in page.locator("#origin").inner_text()
    assert "HND" in page.locator("#arrival").inner_text()
    page.evaluate(PROBE)
    page.locator("#go").click()
    page.locator("#hud").wait_for()
    page.keyboard.press("p")
    page.wait_for_timeout(1200)
    for _ in range(5):
        page.keyboard.press("t")
    page.wait_for_function("cruiseTiming.rate === 1024")
    page.wait_for_function("cruiseTiming.approach || cruiseTiming.finished", timeout=120000)
    data = page.evaluate("cruiseTiming")
    assert not errors, errors
    assert data["approach"] and data["km"] > 8000, data["km"]
    assert data["frames"] and data["tiles"]
    print(json.dumps({
        "distance_km": data["km"], "initial_scene_ms": round(data["first_ms"], 1),
        "transition_builds_ms": [round(t, 1) for t in data["transitions"]],
        "cruise_intervals": summary(data["frames"]),
        "cruise_tile_builds": summary(data["tiles"]),
    }), flush=True)


if __name__ == "__main__":
    with sync_playwright() as pw:
        browser = pw.chromium.launch(channel="chromium")
        try:
            print("Chromium", browser.version, flush=True)
            check(browser.new_page(offline=True, viewport={"width": 1360, "height": 800}))
        finally:
            browser.close()
