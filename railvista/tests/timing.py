"""Offline camera-flight frame timing. Test the actual game at real speed,
with scripted starting points and fresh profiles. No graphics score implied.
"""

import argparse
import json
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
SHOTS = [
    ("express", "route=city&train=cr400bfb&hour=15&weather=0&long=1&view=2", 7740),
    ("river", "route=mist&train=night&hour=7&weather=0&view=1", 532),
    ("platform", "route=city&train=cr400bfb&weather=9&view=1", 1625),
    ("windscreen", "route=delta&train=express&weather=5&view=2", 1622),
    ("window", "route=hainan&train=crh3c&weather=11&view=3", 265),
    ("tunnel", "route=xicheng&train=cr300bf&hour=12&weather=0&view=10", 1152),
    ("frost", "route=alpine&train=crh5a&weather=4&view=2", 255),
]

SAMPLER = """async ({ms,dist})=>{
    const {trip:t,world:w,view:v}=railApp
    const r=w.renderer
    const gl=r.getContext(), ext=gl.getExtension('WEBGL_debug_renderer_info')
    const frame=()=>new Promise(requestAnimationFrame)
    const begin=performance.now()
    t.d=dist;t.reverseD=t.d+580;t.v=t.long?t.targetSpeed():Math.min(t.v,t.targetSpeed())
    w.tiles.ensure(true)
    await frame()
    const prep=performance.now()-begin
    const warm=performance.now()
    while(performance.now()-warm<1000)await frame()
    const start=await frame()
    const dt=[]
    let last=start,draws=0,tri=0
    do {
      const now=await frame()
      dt.push(now-last); last=now
      tri=Math.max(tri,r.info.render.triangles)
      draws=Math.max(draws,r.info.render.calls)
    }while(last-start<ms)
    dt.sort((a,b)=>a-b)
    const n=dt.length
    return {
       renderer:ext&&gl.getParameter(ext.UNMASKED_RENDERER_WEBGL),
       resolution:[w.canvas.width,w.canvas.height],quality:w.quality,
       train:t.train.code, route:t.route.name,view:v.view,
       setup_ms:Math.round(prep),frames:n,elapsed_ms:Math.round(last-start),
       fps:+(1000*n/(last-start)).toFixed(1),
       p95_ms:+dt[Math.ceil(n*.95)-1].toFixed(2),
       worst_ms:+dt[n-1].toFixed(2), over33:dt.filter(d=>d>33.34).length,
       draws,triangles:tri,travelled:Math.round(t.d-dist),
       missed:t.missed,valid:t.missed===0&&!gl.isContextLost()&&t.d>dist&&!document.querySelector('dialog[open]')
    }
}"""


def main(args):
    results = []
    with sync_playwright() as pw:
        b = pw.chromium.launch(channel="chromium")
        errors = []
        print("Chromium", b.version)
        for shot, query, dist in SHOTS:
            if args.scene and shot not in args.scene:
                continue
            p = b.new_page(
                offline=True,
                viewport={"width": args.width, "height": args.height},
                device_scale_factor=1,
                reduced_motion="no-preference",
            )
            p.on("pageerror", lambda e: errors.append(str(e)))
            p.on(
                "console",
                lambda m: errors.append(m.text[:600]) if m.type == "error" else None,
            )
            p.add_init_script(
                "localStorage.setItem('railvista.preferences',"
                + json.dumps(json.dumps({"quality": args.quality}))
                + ")"
            )
            p.goto(
                (ROOT / "index.html").as_uri()
                + "?mode=0&"
                + query
                + ("&long=0" if "long=" not in query else "")
            )
            p.wait_for_function(
                "!!window.railApp&&document.getElementById('boot').hidden"
            )
            result = p.evaluate(SAMPLER, dict(ms=args.seconds * 1000, dist=dist))
            assert result["quality"] == args.quality and result["valid"], result
            assert not errors, errors[:3]
            data = dict(scene=shot, browser=b.version, **result)
            results.append(data)
            print(json.dumps(data, ensure_ascii=False), flush=True)
            p.close()
        b.close()
    if args.report:
        Path(args.report).write_text(
            json.dumps(results, ensure_ascii=False, indent=2) + "\n", encoding="utf8"
        )


if __name__ == "__main__":
    a = argparse.ArgumentParser(description=__doc__)
    a.add_argument("--width", type=int, default=1920)
    a.add_argument("--height", type=int, default=1080)
    a.add_argument("--quality", choices=["auto", "high", "low"], default="high")
    a.add_argument("--seconds", type=float, default=12)
    a.add_argument("--report")
    a.add_argument("--scene", nargs="+", choices=[i[0] for i in SHOTS])
    main(a.parse_args())
