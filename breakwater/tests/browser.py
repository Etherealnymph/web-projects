"""Two independent browser clients on one ephemeral loopback game server."""
import json
from collections import deque
from pathlib import Path
from subprocess import PIPE, Popen
import subprocess

from playwright.sync_api import sync_playwright


ROOT = Path(__file__).resolve().parents[1]


def check_difficulty(page, address):
    page.goto(address)
    assert page.locator("#level [aria-pressed=true]").inner_text() == "轻松"
    page.locator("#level button").first.click()
    page.locator("#go").click()
    page.locator("#pause").click()
    assert page.locator("#pauseLevel [aria-pressed=true]").inner_text() == "训练"
    page.locator("#pauseLevel button").last.click()
    page.locator("#resume").click()
    page.locator("#pause").click()
    page.locator("#quit").click()
    page.reload()
    assert page.locator("#level [aria-pressed=true]").inner_text() == "挑战"


def check_presets(page, address):
    page.goto(address + "/#beach")
    for key, expected in [("beach", [0, 4, 1]), ("carrier", [1, 2, 0]),
                          ("saucer", [2, 3, 0]), ("barrage", [0, 5, 0])]:
        if key != "beach":
            page.locator("#manual").click()
            page.locator(f'[data-scene="{key}"]').click()
        assert page.evaluate("""['map','ride','night'].map(id =>
               document.getElementById(id).selectedIndex)""") == expected
        assert not page.locator("#hud").is_visible()
    page.locator("#network button").last.click()
    page.locator("#manual").click()
    assert not page.locator("#presets").is_visible()
    page.keyboard.press("Escape")


def check(browser, address):
    players = [browser.new_page(viewport=dict(width=992, height=650)) for _ in range(2)]
    received = [deque(maxlen=90), deque(maxlen=90)]
    errors = []
    seats = []
    invitation = ""

    for i, page in enumerate(players):
        page.set_default_timeout(15000)
        page.on("pageerror", lambda error: errors.append(str(error)))
        page.on("websocket", lambda ws, i=i: ws.on(
            "framereceived", lambda raw: received[i].append(json.loads(raw))))
        if i == 0:
            check_difficulty(page, address)
            check_presets(page, address)
            page.locator("#ride").select_option(index=0)
            page.locator("#code").fill("east-5")
        else:
            page.goto(invitation)
            assert page.locator("#code").input_value() == "EAST-5"
            assert page.locator("#roomBox").is_visible()
            assert not received[i], "invitation should wait for an explicit join"
        page.locator("#map").select_option(index=i)
        page.locator("#go").click()
        page.locator("#hud").wait_for()
        hello = next(m for m in received[i] if m["type"] == "welcome")
        assert hello["key"] == "EAST-5" and hello["options"]["map"] == 0
        assert hello["options"]["level"] == 2
        assert not page.locator("#inGameLevel").is_visible()
        seats.append(hello["id"])
        if i == 0:
            page.locator("#pause").click()
            invitation = page.locator("#inviteUrl").input_value()
            assert invitation == address + "/?room=EAST-5", invitation
            assert "仅限本机" in page.locator("#inviteHint").inner_text()
            page.locator("#resume").click()

    a, b = players
    assert seats[0] != seats[1]
    a.bring_to_front()
    a.locator("#camera").click()
    assert a.locator("#camera").get_attribute("aria-pressed") == "true"
    a.keyboard.press("v")
    assert a.locator("#camera").get_attribute("aria-pressed") == "false"
    a.keyboard.down("w")
    a.keyboard.down("Enter")
    a.keyboard.press("q")
    a.wait_for_timeout(650)
    a.keyboard.up("Enter")
    a.keyboard.up("w")
    b.bring_to_front()
    b.wait_for_timeout(300)
    # Validate data actually received by both players, independent of rendering rate.
    for log in received:
        snapshots = [m for m in log if m["type"] == "state"]
        assert len(snapshots[-1]["u"]) == 50
        assert sum(bool(row[24]) for row in snapshots[-1]["u"]) == 2
        shooter = [frame["u"][seats[0]] for frame in snapshots]
        assert min(u[9] for u in shooter) < 32, "no shots registered"
        assert max(u[2] for u in shooter) - min(u[2] for u in shooter) > 0.5
        assert any(m["m"] for m in snapshots), "no barrage received"
    results = []
    for page in players:
        page.locator("#chart").click()
        assert page.locator("#flagStatus > div").count() == 5
        assert "队内第" in page.locator("#personal").inner_text()
        page.locator("#rally").select_option(value="0" if page is a else "4")
        page.locator("#targets button").nth(2).click()
        page.locator("#pause").click()
        assert "继续" in page.locator("#menuTitle").inner_text()
        results.append(page.locator("#result").inner_text())
    assert "蓝军" in results[0] and "红军" in results[1], results
    assert all("白崖海岸" in text for text in results)
    a.locator("#quit").click()
    b.wait_for_timeout(380)
    assert sum(bool(row[24]) for row in received[1][-1]["u"]) == 1
    b.locator("#quit").click()
    assert not errors, errors
    print("Two browsers joined opposite teams, moved, fired, marked a point and left cleanly.")


if __name__ == "__main__":
    code = """const { server } = require('./server.cjs').host();
    server.listen(0, '127.0.0.1', () => console.log(server.address().port));"""
    host = Popen(["node", "-e", code], cwd=ROOT, stdout=PIPE, text=True,
                 creationflags=getattr(subprocess, "CREATE_NO_WINDOW", 0))
    try:
        port = int(host.stdout.readline())
        with sync_playwright() as pw:
            browser = pw.chromium.launch(channel="chromium")
            try:
                check(browser, f"http://127.0.0.1:{port}")
            finally:
                browser.close()
    finally:
        host.terminate()
        host.wait(timeout=10)
