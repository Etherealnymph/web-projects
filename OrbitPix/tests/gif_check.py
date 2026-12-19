"""从工程根目录执行 python tests/gif_check.py。依赖 Pillow、Playwright 及 Chromium。"""
import base64
import os
from pathlib import Path

from PIL import Image, ImageChops, ImageStat
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
out = root / "build" / "gif"
out.mkdir(parents=True, exist_ok=True)
os.environ["TMP"] = os.environ["TEMP"] = str(out)

draw = """
async ({w, h, frames, kind, mode}) => {
  let workers = 0, replies = 0;
  const Original = window.Worker;
  if (mode === "sync") window.Worker = undefined;
  else if (mode === "blocked") window.Worker = class {
    postMessage() { setTimeout(() => this.onerror(new Event("error")), 10); }
    terminate() {}
  };
  else window.Worker = class extends Original {
    constructor(url) {
      super(url); workers++;
      this.addEventListener("message", () => { replies++; });
    }
  };
  const start = performance.now();
  const enc = OrbitGif.create(w, h, 1000/24);
  for (let frame=0;frame<frames;frame++) {
    const rgba = new Uint8ClampedArray(4*w*h);
    let seed = 37;
    for (let i=0;i<w*h;i++) {
      const x=i%w, y=i/w|0, p=i*4;
      let r=frame*15,g=76,b=192,a=255;
      if (kind === "palette") {
        seed = (Math.imul(seed,1664525) + 1013904223) >>> 0;
        r = (seed >>> 24) % 255; g = 255-r; b = frame*64;
      } else if (kind === "gradient") {
        r=Math.floor(x*256/w); g=Math.floor(y*256/h); b=frame*48;
      } else if (kind === "gray") {
        r=g=b=x;
      } else if (kind === "cutout") {
        a = (x + frame * 9) % w < w/2 ? 0 : 255;
      } else if (kind === "mixed") {
        a = frame % 2 === 0 ? 255 : 0;
      } else if (kind === "empty") a = 0;
      rgba[p]=r; rgba[p+1]=g; rgba[p+2]=b; rgba[p+3]=a;
    }
    await enc.add(rgba);
  }
  const file = await enc.finish();
  if (file.type !== 'image/gif') throw new Error("Incorrect MIME");
  window.Worker = Original;
  const data = await new Promise(resolve => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result.split(",")[1]);
    reader.readAsDataURL(file);
  });
  return {data, workers, replies, ms:Math.round(performance.now()-start)};
}
"""


def verify(page, mode, kind, w, h, frames):
    r = page.evaluate(draw, dict(mode=mode, kind=kind, w=w, h=h, frames=frames))
    if mode == "worker":
        assert r["workers"] == 1 and r["replies"] == frames, r["replies"]
    payload = base64.b64decode(r["data"])
    path = out / f"{kind}-{mode}.gif"
    path.write_bytes(payload)
    assert payload.startswith(b"GIF89a") and payload[-1:] == b";"
    with Image.open(path) as gif:
        assert gif.size == (w, h) and gif.n_frames == frames
        assert gif.info["loop"] == 0
        elapsed = 0
        for f in range(frames):
            gif.seek(f)
            frame = gif.convert("RGBA")
            elapsed += gif.info["duration"]
            if kind == "gradient":
                expected = Image.new("RGB", (w, h))
                expected.putdata([(x*256//w, y*256//h, f*48) for y in range(h) for x in range(w)])
                error = ImageStat.Stat(ImageChops.difference(frame.convert("RGB"), expected))
                assert max(error.mean) < 6, error.mean
            elif kind == "palette":
                seed = 37
                for pixel in frame.getdata():
                    seed = (seed * 1664525 + 1013904223) & 0xffffffff
                    red = (seed >> 24) % 255
                    assert pixel == (red, 255-red, f*64, 255)
            elif kind == "gray":
                for i, (red, green, blue, alpha) in enumerate(frame.getdata()):
                    assert red == green == blue and abs(red - (i % w)) <= 1 and alpha == 255
            elif kind == "empty" or (kind == "mixed" and f % 2):
                assert frame.getbbox() is None
            else:
                for i, pixel in enumerate(frame.getdata()):
                    if kind == "cutout" and (i % w + f * 9) % w < w / 2:
                        assert pixel[3] == 0
                    else:
                        assert pixel == (f*15, 76, 192, 255)
        assert abs(elapsed - frames * 1000 / 24) <= 5
    print(f"{path.name}  {w}x{h} x {frames}  {len(payload)} bytes  {r['ms']} ms")
    return payload


if __name__ == "__main__":
    with sync_playwright() as p:
        browser = p.chromium.launch(
            headless=True, channel=os.environ.get(
                "BROWSER_CHANNEL", None if Path(p.chromium.executable_path).exists() else "msedge"
            ), downloads_path=str(out)
        )
        page = browser.new_page()
        page.add_script_tag(path=root / "app" / "gif.js")
        for kind, w, h, frames in [
            ("solid", 1, 1, 2), ("empty", 100, 50, 3), ("mixed", 33, 33, 6),
            ("cutout", 153, 87, 7), ("palette", 351, 247, 4),
            ("gray", 256, 16, 1), ("gradient", 512, 512, 5)
        ]:
            data = verify(page, "worker", kind, w, h, frames)
            assert verify(page, "sync", kind, w, h, frames) == data
        assert verify(page, "blocked", "gradient", 512, 512, 5) == data
        assert page.evaluate("""async () => {
            const e = OrbitGif.create(32, 32, 50);
            const wait = e.add(new Uint8ClampedArray(4096));
            e.abort();
            try { await wait; return false; } catch (err) { return err.name === 'AbortError'; }
        }""")
        browser.close()
    print("GIF OK")
