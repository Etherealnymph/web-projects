# Off-line, rendered in the actual WebGL game. One scene per route or train.
# Run from the project with "python -B tests/previews.py" to refresh cards.
import argparse
import base64
from pathlib import Path

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
# train, metres, camera, yaw, pitch, zoom, hour, weather
ROUTES = [
    [6, 656, 0, -0.61, 0.152, 1.04, 7.26, 0],
    [3, 592, 0, 1.43, 0.443, 1.918, 10.78, 0],
    [22, 262, 0, -0.452, 0.054, 1.132, 9.11, 8],
    [23, 285, 0, -0.824, 0.227, 1.076, 7.67, 0],
    [2, 663, 5, 0, 0, 1.45, 16.51, 0],
    [4, 357, 0, -0.718, 0.126, 1.239, 15.873, 0],
    [15, 249, 0, 0.585, 0.163, 1.226, 11.19, 0],
    [38, 669, 0, -0.918, 0.137, 1.279, 18.74, 0],
    [9, 708, 5, 0, 0, 1.14, 10.48, 1],
    [27, 289, 0, -0.677, 0.066, 1.031, 17.628, 11],
    [31, 514, 0, -0.93, 0.074, 1.374, 8.31, 0],
    [19, 286, 0, -0.906, 0.123, 1.212, 10.62, 0],
    [26, 283, 5, 0, 0, 0.909, 14.38, 1],
    [25, 363, 0, -0.933, 0.273, 1.284, 8.731, 0],
    [30, 1457, 9, 0, 0, 0.974, 10.66, 0],
    [28, 699, 0, -0.673, 0.187, 1.726, 17.637, 11],
    [26, 283, 0, 0.811, 0.135, 1.145, 9.26, 8],
    [3, 639, 0, -0.753, 0.243, 2.218, 13.51, 0],
    [31, 315, 0, 0.726, 0.207, 1.645, 16.13, 0],
    [28, 651, 0, -0.677, 0.145, 1.141, 7.46, 2],
]
SCENES = [
    0,
    0,
    1,
    1,
    5,
    3,
    0,
    9,
    5,
    8,
    3,
    4,
    0,
    1,
    5,
    6,
    8,
    4,
    9,
    1,
    0,
    9,
    2,
    3,
    3,
    13,
    12,
    1,
    15,
    0,
    14,
    10,
    3,
    1,
    3,
    5,
    0,
    13,
    9,
    15,
]

# Render immediately before readback. The game never relies on preserved
# WebGL buffers, external imagery or an active internet connection.
DRAW = """cfg => {
    const w=railApp.world
    const [tID,d,view,yaw,pitch,zoom,hour,weather]=cfg.shot
    const t=new Rail.Trip({route:cfg.route,train:tID,hour,weather})
    t.d=d;t.next=1;t.reverseD=d+1087;t.elapsed=3.32
    w.load(t)
    const v=w.view
    v.change(view)
    if(!view)Object.assign(v,{yaw,pitch})
    v.zoom=zoom
    if(cfg.offset!=null)v.offset=cfg.offset
    w.tiles.ensure(true)
    w.paint(0)
    w.paint(0)
    const s=w.renderer.info
    return {image:w.canvas.toDataURL('image/jpeg',.924).split(',')[1],
      name:cfg.key, model:t.train.code,route:t.route.name,
      size:[w.canvas.width,w.canvas.height],
      memory:[s.memory.geometries,s.memory.textures,s.programs.length]}
}"""


def capture(cfg):
    asset_dir = ROOT / "assets"
    errors = []
    with sync_playwright() as pw:
        browser = pw.chromium.launch(channel="chromium")
        p = browser.new_page(offline=True, viewport=dict(width=780, height=430))
        p.on("pageerror", lambda e: errors.append(str(e.stack)))
        p.on(
            "console",
            lambda m: (
                errors.append(m.text[:600])
                if m.type == "error" and "ERR_FILE_NOT_FOUND" not in m.text
                else None
            ),
        )
        p.goto((ROOT / "index.html").as_uri() + "?new")
        p.wait_for_function("window.railApp && document.querySelector('#boot').hidden")
        p.keyboard.press("p")
        p.evaluate("""async ()=>{await document.fonts.ready;
           await Promise.all([RailSurface.moss,RailSurface.stone,RailSurface.cliff,RailSurface.grit]
             .map(map=>map.image?.decode?.().catch(()=>{}))) }""")
        trains = p.evaluate("Rail.trains.map(o=>[o.type,o.shape,o.length])")
        assert len(trains) == len(SCENES)
        queue = [
            dict(key=f"route{i}", route=i, shot=shot) for i, shot in enumerate(ROUTES)
        ]
        for i, (kind, shape, length) in enumerate(trains):
            line = SCENES[i]
            field = line in [2, 3, 4, 5, 6, 8, 9, 10, 12, 13, 14]
            d = 248 if field else 688
            yaw = -0.502 if field else -0.598
            angle = 0.12 if field else 0.134
            if kind == "steam":
                yaw = -0.607
            zoom = (length * 0.0422 + 0.255) * 0.724
            hour = 8.2 if i % 3 == 0 else 10.754 if i % 3 == 1 else 15.117
            weather = 8 if line == 2 else 0
            offset = -0.123 * length
            queue.append(
                dict(
                    key=f"train{i}",
                    route=line,
                    offset=offset,
                    shot=[i, d, 0, yaw, angle, zoom, hour, weather],
                )
            )
        for spec in queue:
            name = spec["key"]
            if cfg.cards and not any(
                name.startswith(x) if x in ("train", "route") else name == x
                for x in cfg.cards
            ):
                continue
            result = p.evaluate(DRAW, spec)
            data = base64.b64decode(result.pop("image"))
            assert not errors, errors[:3]
            assert result["size"] == [780, 430] and len(data) > 8500, result
            (asset_dir / (name + ".jpg")).write_bytes(data)
            print(result, flush=True)
        browser.close()


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("cards", nargs="*")
    capture(parser.parse_args())
