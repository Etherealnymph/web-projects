"""Decode public Terrarium elevation samples. Run offline game without this tool.
To regenerate, run python tools/terrain.py with Pillow installed and network access.
"""
import base64
import io
import json
import math
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from urllib.request import urlopen

from PIL import Image

ORIGINS = {"beijing": (39.9042, 116.4074), "washington": (38.9072, -77.0369),
           "tokyo": (35.6762, 139.6503)}
ZOOM = 10
N = 256 * (2 ** ZOOM)
R = 6371008.8


def sample_xy(origin, x, z):
    lat, lon = map(math.radians, origin)
    lon += x / (R * math.cos(lat))
    lat -= z / R
    return (int(N * (lon / (2 * math.pi) + .5)),
            int(N * (.5 - math.asinh(math.tan(lat)) / (2 * math.pi))))


def tile(key):
    x, y = key
    url = f"https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{ZOOM}/{x}/{y}.png"
    with urlopen(url, timeout=25) as response:
        data = Image.open(io.BytesIO(response.read()))
        if data.size != (256, 256) or data.mode != "RGB":
            raise ValueError(f"Unexpected height tile format at {url}")
        data.load()
    return key, data


def region(origin):
    points = [sample_xy(origin, i * 128, j * 128)
              for j in range(-128, 129) for i in range(-128, 129)]
    keys = {(x // 256, y // 256) for x, y in points}
    with ThreadPoolExecutor(max_workers=4) as pool:
        tiles = dict(pool.map(tile, sorted(keys)))
    out = bytearray()
    for x, y in points:
        red, green, blue = tiles[x // 256, y // 256].getpixel((x % 256, y % 256))
        height = round(red * 256 + green + blue / 256 - 32768)
        if height == -32768:
            raise ValueError("Missing elevation sample")
        out.extend(height.to_bytes(2, 'little', signed=True))
    print(origin, sorted(keys))
    return base64.b64encode(out).decode("ascii")


if __name__ == "__main__":
    regions = {name: region(origin) for name, origin in ORIGINS.items()}
    output = Path(__file__).resolve().parent.parent / "js" / "elevation.js"
    output.write_text("// Mapzen / USGS / NOAA. See DATA_SOURCES.md. Grid spacing 128 m.\n"
                      "window.MW.elevation = " + json.dumps(regions) + ";\n", encoding='utf8')
