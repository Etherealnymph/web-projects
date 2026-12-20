"""Regenerate the site and download icons. Requires resvg-py, numpy and Pillow."""

from io import BytesIO
from pathlib import Path
from xml.etree import ElementTree

import numpy as np
import resvg_py
from PIL import Image, ImageColor


SITE = Path(__file__).resolve().parents[1]
SVG = SITE / "assets/icon.svg"
SIZES = (256, 128, 64, 48, 32, 16)


def render(size, stops):
    # Use the vector for coverage and the same diagonal gradient at every scale.
    png = resvg_py.svg_to_bytes(svg_path=str(SVG), width=size * 8, height=size * 8)
    mask = Image.open(BytesIO(png)).getchannel("A").resize((size, size), Image.Resampling.BOX)
    left, top, right, bottom = mask.point(lambda a: 255 if a > 10 else 0).getbbox()
    axis = np.arange(size)
    x = (axis - left) / (right - left - 1)
    y = (axis - top) / (bottom - top - 1)
    t = 0.55 * x + 0.45 * y[:, None]
    rgb = np.stack([np.interp(t, (0, 0.5, 1), channel) for channel in zip(*stops)], axis=-1)
    icon = Image.fromarray(np.rint(rgb).astype("uint8"))
    icon.putalpha(mask)
    return icon


if __name__ == "__main__":
    stops = [ImageColor.getrgb(s.get("stop-color")) for s in ElementTree.parse(SVG).iterfind(".//{*}stop")]
    icons = [render(size, stops) for size in SIZES]
    icons[0].save(SITE / "favicon.ico", sizes=[i.size for i in icons], append_images=icons[1:])
    render(180, stops).save(SITE / "assets/insight-book-180.png", optimize=True)
    preview = SITE.parent / "portal/assets/downloads/guanlaninsight.png"
    if preview.parent.exists():
        icons[0].save(preview, optimize=True)
