import ctypes
import json
import sys
import winreg

from PySide6.QtCore import QObject, Qt, QSize, QTimer, Signal, QRectF
from PySide6.QtGui import QColor, QFont, QPainter, QPalette
from PySide6.QtWidgets import (QApplication, QButtonGroup, QFrame, QHBoxLayout, QLabel,
                               QPushButton, QVBoxLayout)

from artwork import icon
import sites

DAY = dict(bg="#F4F6FA", card="#FFFFFF", ink="#172641", text="#364862", sub="#62738D",
           faint="#8796AE", line="#E1E7F0", edge="#CCD6E5", hover="#F3F6FB", tab="#EEF2F8",
           accent="#455BDA", shade="#EAF0FF", teal="#0A806D", green="#E3F6F0",
           gold="#966019", warm="#FFF3DE", danger="#C14153", red="#FFF0F0")
NIGHT = dict(bg="#101622", card="#192234", ink="#EDF2FE", text="#CCD6EA", sub="#A6B5D0",
             faint="#90A2C0", line="#2D3A50", edge="#40516B", hover="#222E44", tab="#121C2C",
             accent="#A4B5FF", shade="#283762", teal="#65DDC1", green="#163D3A",
             gold="#FFCA82", warm="#44331E", danger="#FF9FA9", red="#452B39")
SIZES = [(896, 620), (1024, 704), (1180, 800)]
FONTS = [14, 15, 17]


def system_dark():
    try:
        with winreg.OpenKey(winreg.HKEY_CURRENT_USER,
                            r"Software\Microsoft\Windows\CurrentVersion\Themes\Personalize") as key:
            return not bool(winreg.QueryValueEx(key, "AppsUseLightTheme")[0])
    except OSError:
        return QApplication.styleHints().colorScheme() == Qt.ColorScheme.Dark


def layout(parent=None, vertical=False, pad=0, gap=0):
    lay = (QVBoxLayout if vertical else QHBoxLayout)(parent)
    lay.setContentsMargins(*((pad,) * 4 if isinstance(pad, int) else pad))
    lay.setSpacing(gap)
    return lay


def label(text="", name=""):
    w = QLabel(text)
    w.setObjectName(name)
    w.setTextFormat(Qt.TextFormat.PlainText)
    return w


def box(name="card"):
    widget = QFrame()
    widget.setObjectName(name)
    return widget


def button(text="", symbol=None, name="ghost", hint=""):
    b = QPushButton(text)
    b.setObjectName(name)
    b.setCursor(Qt.CursorShape.PointingHandCursor)
    b.setAutoDefault(False)
    if symbol:
        b.setProperty("symbol", symbol)
        b.setIconSize(QSize(18, 18))
    if hint:
        b.setToolTip(hint)
        b.setAccessibleName(hint)
    paint_icon(b)
    return b


def paint_icon(w):
    symbol = w.property("symbol")
    if not symbol:
        return
    c = QApplication.instance().colors
    key = w.property("tint") or "sub"
    if isinstance(w, QLabel):
        w.setPixmap(icon(symbol, c[key]).pixmap(w.width(), w.height()))
    else:
        color = c[key]
        if w.objectName() in ("primary", "confirm"):
            color = "#FFFFFF"
        elif w.objectName() == "option" and w.isChecked():
            color = c["teal" if symbol == "direct" else "accent"]
        w.setIcon(icon(symbol, color))


def glyph(symbol, size=18, tint="sub"):
    w = label()
    w.setFixedSize(size, size)
    w.setProperty("symbol", symbol)
    w.setProperty("tint", tint)
    paint_icon(w)
    return w


class Switch(QPushButton):
    def __init__(self, on, desc):
        super().__init__()
        self.setCheckable(True)
        self.setChecked(on)
        self.setFixedSize(40, 24)
        self.setCursor(Qt.CursorShape.PointingHandCursor)
        self.setToolTip(desc)
        self.setAccessibleName(desc)

    def paintEvent(self, event):
        p = QPainter(self)
        p.setRenderHint(QPainter.RenderHint.Antialiasing)
        c = QApplication.instance().colors
        p.setPen(Qt.PenStyle.NoPen)
        p.setBrush(QColor("#5067DF" if self.isChecked() else c["edge"]))
        p.drawRoundedRect(QRectF(1, 1, 38, 22), 11, 11)
        p.setBrush(QColor("#FFFFFF"))
        p.drawEllipse(QRectF(20 if self.isChecked() else 4, 4, 16, 16))
        if self.hasFocus():
            p.setBrush(Qt.BrushStyle.NoBrush)
            p.setPen(QColor(c["accent"]))
            p.drawRoundedRect(QRectF(0, 0, 39, 23), 11, 11)


class Choices(QFrame):
    def __init__(self, names, selected=0, icons=()):
        super().__init__()
        self.setObjectName("choices")
        lay = layout(self, pad=4, gap=3)
        self.group = QButtonGroup(self)
        for n, title in enumerate(names):
            b = button(title, icons[n] if icons else None, "option")
            b.setProperty("direct", bool(icons and icons[n] == "direct"))
            b.setCheckable(True)
            b.setMinimumHeight(34)
            self.group.addButton(b, n)
            lay.addWidget(b, 1)
            b.toggled.connect(lambda _checked, w=b: paint_icon(w))
        self.choose(selected)

    def choose(self, index):
        self.group.button(index).setChecked(True)

    def value(self):
        return self.group.checkedId()


def titlebar(widget, night):
    if sys.platform == "win32" and widget.isWindow():
        try:
            flag = ctypes.c_int(night)
            ctypes.windll.dwmapi.DwmSetWindowAttribute(ctypes.c_void_p(int(widget.winId())), 20,
                                                      ctypes.byref(flag), ctypes.sizeof(flag))
        except (OSError, AttributeError):
            pass


class Appearance(QObject):
    changed = Signal()

    def __init__(self, app):
        super().__init__(app)
        self.app = app
        app.setStyle("Fusion")
        self.prefs = dict(theme=2, size=1, font=1)
        try:
            saved = json.loads((sites.STATE / "appearance.json").read_bytes())
            for key in self.prefs:
                if type(saved.get(key)) is int and saved[key] in range(3):
                    self.prefs[key] = saved[key]
        except (OSError, ValueError, AttributeError):
            pass
        self.apply()
        self.timer = QTimer(self)
        self.timer.timeout.connect(self.poll)
        self.timer.start(1500)

    def poll(self):
        if self.prefs["theme"] == 2 and system_dark() != self.night:
            self.apply()

    def apply(self):
        t = self.prefs["theme"]
        self.night = system_dark() if t == 2 else t == 1
        c = self.app.colors = NIGHT if self.night else DAY
        f = FONTS[self.prefs["font"]]
        pal = self.app.palette()
        for role, value in (("Window", "bg"), ("Base", "card"), ("WindowText", "ink"),
                            ("Text", "ink"), ("ButtonText", "text"), ("Button", "card"),
                            ("PlaceholderText", "faint"), ("ToolTipBase", "card"),
                            ("ToolTipText", "ink"), ("Highlight", "accent"), ("HighlightedText", "card")):
            pal.setColor(getattr(QPalette.ColorRole, role), QColor(c[value]))
        self.app.setPalette(pal)
        font = QFont("Microsoft YaHei UI")
        font.setPixelSize(f)
        self.app.setFont(font)
        self.app.setStyleSheet(css(f, **c))
        for w in self.app.allWidgets():
            if w.property("symbol"):
                paint_icon(w)
            if w.isWindow() and w.isVisible():
                titlebar(w, self.night)
        self.changed.emit()


def css(f, bg, card, ink, text, sub, faint, line, edge, hover, tab, accent, shade, teal, green,
        gold, warm, danger, red):
    return f"""
    QWidget {{ color:{ink}; font-family:'Microsoft YaHei UI'; font-size:{f}px; }}
    QMainWindow,QDialog,#canvas {{background:{bg};}}
    QLabel {{background:transparent;}}
    #bar {{background:{card};border-bottom:1px solid {line};}}
    #brand {{font:700 {f+7}px 'Segoe UI';letter-spacing:-.6px;}}
    #title {{font-size:{f+3}px;font-weight:600;}}
    #large {{font-size:{f+6}px;font-weight:600;}}
    #dim,#small,#muted,#tableText {{color:{sub};}}
    #small,#muted,#status,#fieldHint,#dangerText,#positive,#quiet,#headText,#saved {{
      font-size:{f-2}px;}}
    #quiet,#headText {{color:{sub};}}
    #headText {{font-weight:600;}}
    #fieldHint {{color:{accent};}}
    #status {{color:{gold};background:{warm};padding:6px 12px;border-radius:12px;}}
    #positive {{color:{teal};background:{green};padding:6px 12px;border-radius:12px;}}
    #saved {{color:{teal};}}
    #dangerText {{color:{danger};}}
    #card {{background:{card};border:1px solid {line};border-radius:15px;}}
    #choices {{background:{tab};border-radius:10px;}}
    #tableHead {{background:{hover};border-bottom:1px solid {line};border-top-left-radius:14px;border-top-right-radius:14px;}}
    #list,#empty,QScrollArea,QScrollArea>QWidget>QWidget {{background:transparent;border:none;}}
    QFrame#row {{border:0;border-bottom:1px solid {line};}}
    #row:hover {{background:{hover};}}
    #ruleHost {{font-family:'Segoe UI','Microsoft YaHei UI';font-size:{f+1}px;font-weight:600;}}
    #ruleHost:disabled {{color:{faint};}}
    #pillProxy,#pillDirect {{background:{shade};border-radius:8px;}}
    #pillDirect {{background:{green};}}
    #directText,#proxyText {{color:{teal};font-weight:600;font-size:{f-1}px;}}
    #proxyText {{color:{accent};}}
    #separator {{background:{line};}}
    QPushButton {{background:transparent;color:{sub};border:1px solid transparent;
      border-radius:8px;padding:5px 9px;font-weight:500;}}
    QPushButton:hover {{color:{accent};background:{hover};}}
    QPushButton:focus {{border-color:{accent};}}
    QPushButton:disabled {{color:{faint};}}
    QPushButton#primary,QPushButton#confirm {{background:#475FDA;color:white;font-weight:600;
      border-radius:9px;padding:6px 15px;}}
    QPushButton#primary:hover {{background:#354CCE;}}
    QPushButton#primary:pressed {{background:#3045B2;}}
    QPushButton#primary:disabled {{background:#919ECE;}}
    QPushButton#confirm {{background:#BA4256;}}
    QPushButton#option {{padding:2px 9px;border-radius:7px;}}
    QPushButton#option:checked {{color:{accent};background:{card};font-weight:600;}}
    QPushButton#option[direct='true']:checked {{color:{teal};}}
    QPushButton#outline {{background:{card};border:1px solid {line};padding:6px 12px;color:{text};}}
    QPushButton#outline:hover {{border-color:{accent};color:{accent};}}
    QPushButton#tab {{padding:8px 0 10px;border-radius:0;color:{sub};font-size:{f+1}px;
      font-weight:600;border-bottom:3px solid transparent;}}
    QPushButton#tab:checked {{border-bottom-color:{accent};color:{accent};}}
    QPushButton#tab:hover {{background:transparent;color:{accent};}}
    QPushButton#action,QPushButton#remove {{padding:4px;}}
    QPushButton#action:hover {{background:{shade};}}
    QPushButton#remove:hover {{background:{red};}}
    QPushButton#link {{color:{accent};padding:4px 8px;font-size:{f-1}px;}}
    #input,#search {{background:{card};border-radius:9px;border:1px solid {edge};}}
    #search {{border-color:{line};}}
    #input[focus='true'],#search[focus='true'] {{border:1px solid {accent};}}
    QLineEdit {{border:0;background:transparent;padding:0 1px;selection-background-color:#5063D9;
      selection-color:white;font-family:'Segoe UI','Microsoft YaHei UI';}}
    QLineEdit#filter {{font-size:{f-1}px;}}
    QMenu,QToolTip {{color:{text};background:{card};border:1px solid {edge};padding:5px;}}
    QMenu::item {{padding:6px 23px;}}
    QMenu::item:selected {{background:{shade};color:{accent};}}
    QScrollBar:vertical {{background:transparent;width:9px;}}
    QScrollBar::handle:vertical {{background:{edge};min-height:35px;border-radius:4px;}}
    QScrollBar::add-line:vertical,QScrollBar::sub-line:vertical {{height:0;}}
    QScrollBar::add-page:vertical,QScrollBar::sub-page:vertical {{background:transparent;}}
    """
