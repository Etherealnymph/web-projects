"""A complete offline run driven exclusively by click and keyboard events."""
from pathlib import Path
import os
import sys
import time

ROOT = Path(__file__).resolve().parents[1]
WORK = ROOT / ".work"
for name in ("tmp", "cache", "screens"):
    (WORK / name).mkdir(exist_ok=True, parents=True)
os.environ.update(TEMP=str(WORK / "tmp"), TMP=str(WORK / "tmp"))
sys.pycache_prefix = str(WORK / "cache")
from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    browser = pw.chromium.launch(channel="chrome", headless=True, args=[
        "--disable-background-networking", "--disable-sync", "--enable-unsafe-swiftshader",
        "--disk-cache-dir=" + str(WORK / "cache")])
    errors = []
    try:
        page = browser.new_page(viewport={"width": 1440, "height": 900}, offline=True)
        page.on("pageerror", lambda e: errors.append(e.stack))
        page.on("console", lambda m: errors.append(m.text) if m.type == "error" else None)
        page.goto((ROOT / "Riftwing.html").as_uri())
        page.click("#difficulty [data-value='0']")
        page.click("#start")
        start = time.monotonic()
        kb = page.keyboard
        stage = 1
        count = 0
        side = None
        while time.monotonic() < start + 165:
            state = page.locator("body").get_attribute("data-state")
            if state == "play":
                if count == 0:
                    kb.down("j")
                    kb.down("k")
                if count % 5 == 0:
                    if side:
                        kb.up(side)
                    side = "a" if (count // 5) % 2 else "d"
                    kb.down(side)
                kb.press("q")
                if count % 3 == 0:
                    kb.press("e")
                if count % 7 == 5:
                    kb.press("Space")
                if count == 3:
                    page.screenshot(path=WORK / "screens" / f"keyboard-{stage}.png")
                count += 1
                page.wait_for_timeout(365)
            elif state == "upgrade":
                kb.up("j")
                kb.up("k")
                if side:
                    kb.up(side)
                    side = None
                names = page.locator(".card strong").all_inner_texts()
                priorities = ["蜂群导弹", "超频炮管", "电弧弹链", "脉冲反应堆", "回收装甲", "相位引擎"]
                choice = next(name for name in priorities if name in names)
                print("Stage", stage, "cleared, upgrade", choice, flush=True)
                kb.press(str(names.index(choice)+1))
                stage += 1
                count = 0
                page.wait_for_timeout(180)
            elif state == "result":
                break
            elif state == "pause":
                page.click("#pause [data-action=resume]")
                count = 0
            else:
                raise RuntimeError(state)
            assert not errors, errors
        assert state == "result", "No result in 165 seconds"
        print(page.inner_text("#resultTitle"), page.inner_text("#points"), page.inner_text("#summary"))
        page.screenshot(path=WORK / "screens" / "keyboard-end.png")
        assert "任务完成" in page.inner_text("#resultTitle")
        assert not errors, errors
        print("PASS offline game won with only keyboard input after launch")
    finally:
        browser.close()
