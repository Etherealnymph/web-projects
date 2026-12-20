"""Vector artwork shared by the window, buttons and Windows shortcut."""
import struct

from PySide6.QtCore import QByteArray, QBuffer, QIODevice, Qt
from PySide6.QtGui import QIcon, QImage, QPainter, QPixmap
from PySide6.QtSvg import QSvgRenderer

SIZES = (256, 128, 64, 48, 32, 16)
BRANCH = """<defs><linearGradient id="ink" gradientUnits="userSpaceOnUse" x2="108.91089" y2="89.10891"><stop stop-color="#009AE4"/><stop offset=".5" stop-color="#6C78D2"/><stop offset="1" stop-color="#9F50A3"/></linearGradient></defs><g fill="url(#ink)"><path fill-rule="evenodd" d="M50 11Q65 -1 70 17L65 33Q86 20 94 36L90 44L94 51Q91 64 70 57Q88 72 76 85L66 84L60 91Q48 88 50 69Q46 91 33 90L29 84L20 84Q10 72 31 57Q10 62 6 50L10 43L6 35Q16 21 35 33Q23 14 40 6Z M43 33A12 12 0 1 0 58 54L73 70L79 63L64 49A12 12 0 0 0 43 33Z"/></g>"""
PATHS = {
    "settings": '<circle cx="12" cy="12" r="3.2"/><path d="M10 2h4l.7 2.7 1.9 1.1 2.7-.7 2 3.5-2 2v2.8l2 2-2 3.5-2.7-.7-1.9 1.1L14 22h-4l-.7-2.7-1.9-1.1-2.7.7-2-3.5 2-2v-2.8l-2-2 2-3.5 2.7.7 1.9-1.1z"/>',
    "refresh": '<path d="M20 4v6h-6m6-1a8.5 8.5 0 1 0 .2 5.8"/>',
    "globe": '<circle cx="12" cy="12" r="9.2"/><ellipse cx="12" cy="12" rx="4" ry="9.2"/><path d="M3 12h18"/>',
    "proxy": '<path d="M5 19 19 5M6 5h13v13"/>',
    "direct": '<path d="M3 12h17m-6-6 6 6-6 6"/>',
    "plus": '<path d="M4 12h16M12 4v16"/>',
    "search": '<circle cx="10.5" cy="10.5" r="7"/><path d="m16 16 5 5"/>',
    "check": '<path d="m4 12 5 5L20 6"/>',
    "close": '<path d="M6 6 18 18M6 18 18 6"/>',
    "edit": '<path d="m4 16 12-12a3 3 0 0 1 4 4L8 20l-5 1zM14 6l4 4"/>',
    "trash": '<path d="M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7m4-7v7"/>',
    "shield": '<path d="M12 2c3 2 5 3 8 3v6c0 5-4 9-8 11-4-2-8-6-8-11V5c3 0 5-1 8-3zM8 12l3 3 5-6"/>',
    "info": '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 7.5v.3"/>',
    "sun": '<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.4 1.4m11.2 11.2L19 19M5 19l1.4-1.4M17.6 6.4 19 5"/>',
    "moon": '<path d="M21 14A9.4 9.4 0 0 1 10 3a9.3 9.3 0 1 0 11 11Z"/>',
    "system": '<rect x="2" y="3" width="20" height="14" rx="2"/><path d="M12 17v4m-5 0h10"/>',
}


def render(body, width, pixels):
    svg = f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {width} {width}">{body}</svg>'
    result = QImage(pixels, pixels, QImage.Format.Format_ARGB32_Premultiplied)
    result.fill(Qt.GlobalColor.transparent)
    painter = QPainter(result)
    QSvgRenderer(QByteArray(svg.encode())).render(painter)
    painter.end()
    return result


def icon(name, color):
    body = (f'<g fill="none" stroke="{color}" stroke-width="1.9" stroke-linecap="round" '
            f'stroke-linejoin="round">{PATHS[name]}</g>')
    return QIcon(QPixmap.fromImage(render(body, 24, 64)))


def brand(n):
    shape = BRANCH if n > 16 else BRANCH.replace('cy="77" r="11"', 'cy="75" r="14" stroke-width="9"')
    return render(shape, 100, n * 4).scaled(n, n, Qt.AspectRatioMode.IgnoreAspectRatio,
                                           Qt.TransformationMode.SmoothTransformation)


def application_icon():
    result = QIcon()
    for n in SIZES:
        result.addPixmap(QPixmap.fromImage(brand(n)))
    return result


def windows_icon():
    frames = []
    header = struct.pack("<HHH", 0, 1, len(SIZES))
    offset = 6 + 16 * len(SIZES)
    for size in SIZES:
        buf = QBuffer()
        buf.open(QIODevice.OpenModeFlag.WriteOnly)
        brand(size).save(buf, "PNG")
        frame = bytes(buf.data())
        header += struct.pack("<BBBBHHII", size % 256, size % 256, 0, 0, 1, 32, len(frame), offset)
        frames.append(frame)
        offset += len(frame)
    return header + b"".join(frames)
