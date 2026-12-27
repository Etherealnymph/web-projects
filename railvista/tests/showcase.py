"""Offline screenshots of local gameplay used in the manual and game directory.

Reproduce a single file with e.g. python -B tests/showcase.py desk. Camera
placement and starting points can be scripted. All scenery, rolling stock,
lighting, text and instruments are rendered by the game, with no postprocessing.
"""

import argparse
from playwright.sync_api import sync_playwright
from browser import GAME, create, dispatch, wait_frames

# Query string, HUD command, optional camera or starting position
SHOTS = {
    "cover": (
        "route=mist&train=night&hour=7.31&view=1&long=0&mode=1",
        "z",
        "v.yaw=-.612;v.pitch=.115;v.zoom=.885;v.offset=.46",
    ),
    "preview": ("route=mist&train=steam&hour=7.14&view=1&long=0&mode=0", "", ""),
    "cab": ("route=city&train=cr400bfb&weather=9&view=2&long=1", "", "t.setNotch(6)"),
    "desk": ("route=mist&train=night&hour=7.06&view=2", "j", ""),
    "window": ("route=sea&train=express&weather=0&hour=10.2&view=3", "z", ""),
    "planner": ("route=alpine&train=crh5a&weather=4", "r", ""),
    "photo": (
        "route=guangshen&train=cr400bf&weather=11&view=1&long=0&mode=1",
        "h",
        "v.pitch=.155;v.yaw=-.66;v.zoom=1.39",
    ),
    "fireman": (
        "route=mist&train=night&hour=7.23&view=2",
        "F3",
        "v.dx=-.732;v.dy=.152",
    ),
    "instruments": (
        "route=city&train=cr400bfb&hour=9&weather=0&view=2&long=1",
        "F2",
        "t.d=7630;t.v=t.targetSpeed();t.reverseD=t.d+310;t.toggleHold()",
    ),
    "night": (
        "route=city&train=cr400bfb&weather=9&view=1&long=0&mode=1",
        "z",
        "v.yaw=-.54;v.pitch=.12;v.zoom=1.024;v.offset=-3.22",
    ),
    "station": (
        "route=delta&train=crh2a&view=2&hour=15.5",
        "",
        "t.d=t.interval-308;t.v=t.targetSpeed();t.setNotch(-8);t.reverseD=t.d+680;"
        "for(let i=0;i<5;i++)t.v*=Math.sqrt((t.remaining-1)/t.stopDistance)",
    ),
    "wheels": ("route=mist&train=night&hour=9.2&view=12", "z", ""),
    "scenery": (
        "route=chengkun&train=js&hour=9.38&weather=0&view=1&long=0&mode=1",
        "z",
        "t.d=260;v.yaw=-1.077;v.zoom=1.56;v.pitch=.258",
    ),
    "sleeper": ("route=mist&train=night&hour=8.3&view=3", "z", ""),
    "smoke": ("route=mist&train=night&hour=7.36&view=11", "z", ""),
    "departure": ("", "", ""),
    "platform": ("route=city&train=cr400bfb&hour=9&view=2&start=1", "F4", ""),
    "hold": ("route=mist&train=night&hour=7.38&view=2", "", "t.toggleHold()"),
    "approach": (
        "route=mist&train=night&hour=9&view=2&long=0",
        "",
        "t.d=t.interval-1045;t.v=20;t.setNotch(3)",
    ),
    "service": ("", "", ""),
    "crossing": (
        "route=hukun&train=cr400bfb&stop=25&reverse=1&start=0&view=1&long=3&hour=8&mode=0",
        "z",
        "",
    ),
    "viaduct": (
        "route=mist&train=night&view=1&hour=8.9&start=0&mode=1&long=1",
        "z",
        "const s=t.track.section(4160);t.d=4160+(s.bridge+s.bank)*.5;t.reverseD=t.d+998;v.yaw=-1.232;v.pitch=.046;v.zoom=1.916",
    ),
    "portrait": ("route=mist&train=night&hour=7.26&start=1&mode=2&view=2", "", ""),
}

PLACE = """async options=>{
    const {trip:t,world:w,view:v}=railApp
    await document.fonts.ready
    await Promise.all([RailSurface.moss,RailSurface.stone,RailSurface.cliff,RailSurface.grit]
           .map(map=>map.image?.decode?.().catch(()=>{})))
    if(options)eval(options)
    w.tiles.ensure(true)
    w.paint(0)
    w.paint(0)
}"""


def main(names):
    with sync_playwright() as pw:
        b = pw.chromium.launch(channel="chromium")
        for key, (query, action, pose) in SHOTS.items():
            if names and key not in names:
                continue
            out = GAME / "assets" / (key + ".jpg")
            errors = []
            if key == "service":
                p = create(b, errors, params="?mode=0&long=0&view=1")
                dispatch(p, out)
            else:
                width, height = (1280, 720) if key == "cover" else (1536, 864)
                if key == "portrait":
                    width, height = 390, 844
                p = create(b, errors, width, height, params="?new=1&" + query)
                p.keyboard.press("p")
                p.evaluate(PLACE, pose)
                p.keyboard.press("p")
                if action:
                    p.keyboard.press(action)
                if action == "r":
                    p.wait_for_function(
                        """()=>Array.from(document.querySelectorAll('#routePage img'))
                       .filter(i=>i.getBoundingClientRect().y < innerHeight)
                       .every(i=>i.complete&&i.naturalWidth>0)"""
                    )
                if action == "h":
                    p.locator("#message").wait_for(state="hidden")
                wait_frames(p, 5)
                p.wait_for_timeout(240 if key != "fireman" else 440)
                assert p.evaluate("""!railApp.paused &&
                    !railApp.world.renderer.getContext().isContextLost() &&
                    railApp.world.renderer.info.render.triangles > 1000""")
                p.screenshot(path=out, quality=91)
            print(
                key,
                p.evaluate(
                    "[railApp.trip.route.name, railApp.trip.train.code, railApp.trip.location, railApp.trip.goal]"
                ),
                out.stat().st_size,
                flush=True,
            )
            assert not errors and out.stat().st_size > 40000, errors
            p.close()
        b.close()


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("files", nargs="*")
    options = parser.parse_args()
    assert set(options.files) <= set(SHOTS)
    main(options.files)
