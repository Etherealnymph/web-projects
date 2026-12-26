"""Verify the portable web page, true-color icon pyramid and desktop resources."""
import base64
import re
import struct
import zlib
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
web = (ROOT / "Riftwing.html").read_bytes()
page = web.decode("utf-8")
exe = (ROOT / "windows/Riftwing.exe").read_bytes()
assert "版本号 <bdi>1.0.2</bdi>".encode() in web and b'2026-12-26' in web
assert web in exe, "Desktop must contain the latest web build."
assert b'MZ' == exe[:2]
for name in ("Microsoft.Web.WebView2.Core.dll", "Microsoft.Web.WebView2.WinForms.dll",
             "WebView2Loader.dll", "WebView2-LICENSE.txt", "WebView2-NOTICE.txt",
             "OFL.txt", "THREE-LICENSE.txt"):
    assert (ROOT / "windows" / name).stat().st_size > 0
assert not re.search(r'<(?:img|link|script)\b[^>]+(?:href|src)="(?!data:)', page, re.I)
assert '<template id="licenses">' in page
source = (ROOT / "index.html").read_text(encoding="utf-8")
for path in re.findall('<script src="([^"]+)">', source):
    expected = (ROOT / path).read_text(encoding="utf-8-sig").replace('</script', '<\\/script')
    assert expected in page, path
for asset in ("riftwing.ico", "riftwing.svg", "space-grotesk.woff2"):
    assert base64.b64encode((ROOT / "assets" / asset).read_bytes()) in web
print("PASS desktop embeds offline HTML, JS sources, font, icon and licenses")

ico = (ROOT / "assets/riftwing.ico").read_bytes()
assert struct.unpack_from("<HHH", ico) == (0, 1, 6)
stops = ((0, 154, 228), (108, 120, 210), (159, 80, 163))
for i, n in enumerate([256, 128, 64, 48, 32, 16]):
    w, h, _, _, planes, bits, size, off = struct.unpack_from("<4B2H2I", ico, 6 + i*16)
    assert (w or 256, h or 256, planes, bits) == (n, n, 1, 32)
    tile = ico[off:off + size]
    assert tile in exe, f"Missing executable icon {n}"
    assert tile[:8] == b"\x89PNG\r\n\x1a\n"
    assert struct.unpack_from(">IIBB", tile, 16) == (n, n, 8, 6)
    length = struct.unpack_from(">I", tile, 33)[0]
    assert tile[37:41] == b"IDAT"
    raw = zlib.decompress(tile[41:41 + length])

    def pixel(x, y):
        start = (4*n + 1) * y + x * 4 + 1
        return raw[start:start+4]

    for x, y in ((0, 0), (0, n - 1), (n - 1, 0), (n - 1, n - 1)):
        assert pixel(x, y)[3] == 0
    assert pixel(n//2, int(.41*n))[3] == 0
    translucent = opaque = 0
    for y in range(n):
        assert raw[y*(4*n + 1)] == 0
        for x in range(n):
            r, g, b, alpha = pixel(x, y)
            if 0 < alpha < 255:
                translucent += 1
            if alpha != 255:
                continue
            opaque += 1
            t = min(1, max(0, ((.55*x + .45*y + .5)*112/n - 6)/100))*2
            k = 0 if t < 1 else 1
            for j, channel in enumerate([r, g, b]):
                expected = stops[k][j] + (t - k)*(stops[k+1][j] - stops[k][j])
                assert abs(channel - expected) <= .501
    assert opaque and translucent
    print("PASS icon", n, "px, true alpha, antialiased cutouts, three-stop gradient")
