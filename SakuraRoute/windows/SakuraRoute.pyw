"""SakuraRoute · Website rules for SakuraCat on Windows."""
import json
from pathlib import Path
import sys

sys.dont_write_bytecode = True
sys.path.insert(0, str(Path(__file__).resolve().parent))

from PySide6.QtCore import QUrl, QEvent, QLibraryInfo, QThread, QTimer, QTranslator, Qt, Signal
from PySide6.QtGui import QDesktopServices, QKeySequence, QPixmap, QShortcut
from PySide6.QtWidgets import (QApplication, QButtonGroup, QDialog, QFrame, QLabel, QLineEdit,
                               QMainWindow, QScrollArea, QSizePolicy, QWidget)

import suite_update
import apply_rules as cfg
import sites
import geo
from appearance import (Appearance, Choices, SIZES, Switch, box, button, glyph, label, layout,
                        paint_icon, titlebar)
from artwork import application_icon, brand, render, windows_icon

APP_VERSION = "1.0.2"
RELEASES = {"1.0.2": "2026-12-26"}


def style(w, name):
    w.setObjectName(name)
    w.style().unpolish(w)
    w.style().polish(w)
    w.update()


def shortcut(window, keys, action):
    key = QShortcut(QKeySequence(keys), window)
    key.activated.connect(action)


class Field(QFrame):
    def __init__(self, search=False):
        super().__init__()
        self.setObjectName("search" if search else "input")
        self.setFixedHeight(38 if search else 44)
        row = layout(self, pad=(12, 1, 6, 1), gap=8)
        row.addWidget(glyph("search" if search else "globe", 17 if search else 19))
        self.editor = QLineEdit()
        self.editor.setObjectName("filter" if search else "address")
        self.editor.setPlaceholderText("搜索域名" if search else "输入域名或粘贴完整网址")
        self.editor.setAccessibleName("搜索域名" if search else "网站地址")
        self.editor.setMaxLength(8192)
        self.editor.installEventFilter(self)
        row.addWidget(self.editor, 1)
        clear = button("", "close", "action", "清空")
        clear.setFixedSize(26, 26)
        clear.clicked.connect(self.editor.clear)
        clear.hide()
        row.addWidget(clear)
        self.editor.textChanged.connect(lambda text: clear.setVisible(bool(text)))

    def eventFilter(self, w, event):
        if event.type() in (QEvent.Type.FocusIn, QEvent.Type.FocusOut):
            self.setProperty("focus", event.type() == QEvent.Type.FocusIn)
            style(self, self.objectName())
        return super().eventFilter(w, event)


class DomainLabel(QLabel):
    def __init__(self, host):
        super().__init__()
        self.host = host
        self.setObjectName("ruleHost")
        self.setToolTip(host)
        self.setTextFormat(Qt.TextFormat.PlainText)
        self.setSizePolicy(QSizePolicy.Policy.Ignored, QSizePolicy.Policy.Preferred)

    def resizeEvent(self, event):
        super().resizeEvent(event)
        self.setText(self.fontMetrics().elidedText(self.host, Qt.TextElideMode.ElideMiddle, self.width()-10))


def fitted(area, anchor, wanted, border, margin=12):
    x0, y0, width, height = area
    dw, dh = border
    w = min(wanted[0], max(1, width - 2 * margin - dw))
    h = min(wanted[1], max(1, height - 2 * margin - dh))
    x = min(max(x0 + margin, anchor[0] - (w + dw) // 2), x0 + width - w - dw - margin)
    y = min(max(y0 + margin, anchor[1] - (h + dh) // 2), y0 + height - h - dh - margin)
    return x, y, w, h


class AdaptiveSheet(QDialog):
    """Fit the whole frame in the owner's work area, including left-hand monitors."""
    def __init__(self, owner, target_width, target_height=0):
        super().__init__(owner)
        self.normal = target_width, target_height
        self.scroller = QScrollArea(self)
        self.scroller.setFrameShape(QFrame.Shape.NoFrame)
        self.scroller.setWidgetResizable(True)
        self.surface = QWidget()
        self.scroller.setWidget(self.surface)
        layout(self, True).addWidget(self.scroller)
        self.setMinimumSize(160, 120)
        self.setSizeGripEnabled(True)

    def position_sheet(self):
        owner = self.parentWidget().window()
        screen = owner.screen().availableGeometry()
        origin = owner.frameGeometry().center()
        frame = self.frameGeometry()
        extra = max(frame.width()-self.width(), 10), max(frame.height()-self.height(), 34)
        self.surface.ensurePolished()
        self.surface.layout().activate()
        hint = self.surface.minimumSizeHint()
        width = max(self.normal[0], hint.width() + 12)
        body_height = self.surface.layout().totalHeightForWidth(width)
        height = max(self.normal[1], hint.height(), body_height if body_height>0 else self.surface.sizeHint().height())
        if height > screen.height()-extra[1]-24:
            width += self.scroller.verticalScrollBar().sizeHint().width()
        x, y, w, h = fitted(screen.getRect(), (origin.x(), origin.y()), (width, height), extra)
        self.resize(w, h)
        self.move(x, y)

    def showEvent(self, event):
        super().showEvent(event)
        self.position_sheet()
        QTimer.singleShot(0, self.position_sheet)


class Settings(AdaptiveSheet):
    def __init__(self, parent):
        super().__init__(parent, 512)
        self.setWindowTitle("外观设置")
        self.theme = parent.theme
        self.before = self.theme.prefs.copy()
        out = layout(self.surface, True, 24, 16)
        out.addWidget(label("外观设置", "large"))
        card = box()
        body = layout(card, True, 18, 10)
        for key, title, options, icons in (
                ("theme", "主题", ["日间", "夜间", "跟随系统"], ["sun", "moon", "system"]),
                ("font", "字体大小", ["小", "标准", "大"], []),
                ("size", "默认窗口大小", ["紧凑", "标准", "宽屏"], [])):
            body.addWidget(label(title))
            group = Choices(options, self.before[key], icons)
            group.setObjectName("choices")
            setattr(self, key + "_choices", group)
            group.group.idClicked.connect(lambda i, name=key: self.preview(name, i))
            body.addWidget(group)
            if key != "size":
                body.addSpacing(6)
        self.detail = label("", "small")
        body.addWidget(self.detail)
        self.update_size()
        out.addWidget(card)
        self.release_info = label(f"版本号  {APP_VERSION}      更新日期  {RELEASES.get(APP_VERSION, '待确认')}", "small")
        self.release_info.setWordWrap(True)
        version_row = layout(gap=10)
        version_row.addWidget(self.release_info, 1)
        self.check_updates = button("检查更新", name="outline")
        self.check_updates.clicked.connect(self.open_updates)
        version_row.addWidget(self.check_updates)
        out.addLayout(version_row)
        controls = layout(gap=10)
        author = button("作者 Etherealnymph ↗", name="outline")
        author.clicked.connect(lambda: QDesktopServices.openUrl(QUrl("https://etherealnymph.github.io/web-projects/index.html")))
        controls.addWidget(author)
        controls.addStretch()
        cancel = button("取消", name="outline")
        cancel.clicked.connect(self.reject)
        controls.addWidget(cancel)
        self.commit = button("保存设置", name="primary")
        self.commit.clicked.connect(self.accept)
        controls.addWidget(self.commit)
        out.addLayout(controls)
        titlebar(self, self.theme.night)

    def open_updates(self):
        try:
            suite_update.open_updates('SakuraRoute', APP_VERSION)
        except OSError as exc:
            style(self.detail, "dangerText")
            self.detail.setText(str(exc))

    def update_size(self):
        w, h = SIZES[self.theme.prefs["size"]]
        self.detail.setText(f"下次打开时使用 {w} × {h}，自动适应屏幕。")

    def preview(self, name, index):
        self.theme.prefs[name] = index
        self.update_size()
        if name != "size":
            self.theme.apply()
            self.position_sheet()

    def accept(self):
        try:
            sites.write_json("appearance.json", self.theme.prefs)
        except OSError:
            style(self.detail, "dangerText")
            self.detail.setText("设置保存失败，请检查目录写入权限。")
            return
        super().accept()

    def reject(self):
        self.theme.prefs.update(self.before)
        self.theme.apply()
        super().reject()


class Lookup(QThread):
    def __init__(self, owner, text, system, index, addresses):
        super().__init__(owner)
        self.args = text, system, index, addresses
        self.answer, self.error = None, ""

    def run(self):
        try:
            self.answer = geo.lookup(*self.args)
        except ValueError as ex:
            self.error = str(ex)
        except Exception:
            self.error = "查询失败，请检查网络连接或切换 DNS"


class GeoDialog(AdaptiveSheet):
    def __init__(self, parent):
        super().__init__(parent, 612, 432)
        self.owner = parent
        self.busy = None
        self.record = None
        self.setWindowTitle("SakuraRoute · IP 属地")
        page = layout(self.surface, True, pad=22, gap=14)
        heading = layout(gap=12)
        heading.addWidget(label("查询网站 IP 属地", "title"))
        heading.addStretch()
        self.system = Choices(["公网 DNS", "系统 DNS"], 0, [])
        heading.addWidget(self.system)
        page.addLayout(heading)
        inputs = layout(gap=10)
        self.address = Field()
        self.address.editor.setPlaceholderText("网址、域名、IPv4 或 IPv6 地址")
        self.address.editor.returnPressed.connect(self.search)
        inputs.addWidget(self.address, 1)
        self.go = button("查询", "search", "primary")
        self.go.setFixedHeight(44)
        self.go.clicked.connect(self.search)
        inputs.addWidget(self.go)
        page.addLayout(inputs)
        card = box()
        rows = layout(card, True, pad=18, gap=10)
        self.name = label("等待查询", "fieldHint")
        self.name.setWordWrap(True)
        self.ip = label("—", "title")
        self.area = label("仅查询域名对应的服务器地址", "dim")
        self.org = label("", "small")
        for t in (self.name, self.ip, self.area, self.org):
            t.setWordWrap(True)
            t.setTextInteractionFlags(Qt.TextInteractionFlag.TextSelectableByMouse)
            rows.addWidget(t)
        rows.addStretch()
        links = layout(gap=6)
        self.more = button("下一个地址", name="link")
        self.more.clicked.connect(self.next_ip)
        self.more.hide()
        links.addWidget(self.more)
        links.addStretch()
        self.copy = button("复制 IP", name="outline")
        self.copy.clicked.connect(self.copy_ip)
        self.copy.setEnabled(False)
        links.addWidget(self.copy)
        self.use = button("填入规则编辑器", name="outline")
        self.use.setEnabled(False)
        self.use.clicked.connect(self.fill)
        links.addWidget(self.use)
        rows.addLayout(links)
        page.addWidget(card, 1)
        hint = label("公网 DNS 仅将域名发给阿里 DNS，系统 DNS 可能返回代理地址。属地查询只向 ipwho.is 或备用 IP.SB 提交公网 IP。CDN 节点所在地可能与网站所有者所在地不同。", "small")
        hint.setWordWrap(True)
        page.addWidget(hint)
        parent.theme.changed.connect(self.paint_theme)
        self.paint_theme()
        self.system.group.idClicked.connect(self.clear)
        self.address.editor.textChanged.connect(self.clear)

    def paint_theme(self):
        titlebar(self, self.owner.theme.night)
        for w in self.findChildren(QWidget):
            if w.property("symbol"):
                paint_icon(w)

    def clear(self, *_):
        if self.busy:
            return
        self.record = None
        self.name.setText("等待查询")
        self.area.setText("仅查询域名对应的服务器地址")
        self.ip.setText("—")
        self.org.setText("")
        self.copy.setText("复制 IP")
        self.more.hide()
        self.copy.setEnabled(False)
        self.use.setEnabled(False)

    def open_for(self, text):
        if not self.busy:
            if text:
                self.address.editor.setText(text)
            self.address.editor.setFocus()
            self.address.editor.selectAll()
        self.exec()

    def search(self, *_):
        self.start(0, None)

    def next_ip(self):
        if self.record:
            keys = self.record['ips']
            self.start((keys.index(self.record['ip'])+1) % len(keys), keys)

    def start(self, selected, ips):
        if self.busy:
            return
        text = self.address.editor.text()
        self.clear()
        try:
            text = geo.hostname(text)
        except ValueError as ex:
            self.area.setText(str(ex))
            return
        self.name.setText(text)
        self.area.setText("解析中…")
        self.go.setText("查询中")
        for w in self.go, self.address, self.system:
            w.setEnabled(False)
        self.busy = Lookup(self, text, self.system.value() == 1, selected, ips)
        self.busy.finished.connect(self.received)
        self.busy.start()

    def received(self):
        worker, self.busy = self.busy, None
        self.go.setText("查询")
        for w in self.go, self.address, self.system:
            w.setEnabled(True)
        worker.deleteLater()
        if self.owner.closing:
            self.owner.close()
            return
        if worker.error:
            self.area.setText(worker.error)
            return
        r = self.record = worker.answer
        self.copy.setEnabled(True)
        self.use.setEnabled(True)
        self.more.setVisible(len(r['ips']) > 1)
        self.ip.setText(r['ip'])
        self.area.setText(r['area'])
        self.org.setText("   ·   ".join(filter(None, (r['org'], r['source']))))
        self.name.setText(f"{r['host']}       {r['ips'].index(r['ip'])+1} / {len(r['ips'])}")
        if self.isVisible():
            self.position_sheet()

    def copy_ip(self):
        if self.record:
            QApplication.clipboard().setText(self.record['ip'])
            self.copy.setText("已复制")

    def fill(self):
        if self.record:
            self.owner.url.editor.setText(self.record['host'])
            self.accept()
            self.owner.focus_url()


class Sync(QThread):
    """Never block typing while waiting for the local service."""
    report = Signal(str, str)

    def __init__(self, sync, parent):
        super().__init__(parent)
        self.sync = sync

    def run(self):
        try:
            if not cfg.APP.exists():
                self.report.emit("未找到 SakuraCat", "可先保存，安装并连接 SakuraCat 后再同步")
                return
            prefs = json.loads(cfg.APP.read_bytes())
            if not prefs.get("connected"):
                self.report.emit("SakuraCat 未连接", "连接 SakuraCat 并选择「规则」后自动应用")
                return
            if prefs.get("proxy_mode") != "rule":
                self.report.emit("当前为全局模式", "在 SakuraCat 首页选择「规则」后自动应用")
                return
            if self.sync:
                cfg.apply()
            if cfg.call("GET", "configs").get("mode") == "rule" and cfg.active_rules_match():
                self.report.emit("规则已生效", "更改仅影响新连接")
            else:
                self.report.emit("规则待同步", "待应用，可点击右上角的同步按钮")
        except RuntimeError as exc:
            self.report.emit("尚未同步", str(exc))
        except (ConnectionError, TimeoutError, OSError):
            self.report.emit("服务未响应", "请确认 SakuraCat 正在运行，然后重新同步")
        except Exception:
            self.report.emit("同步失败", "请检查 SakuraCat 配置和本地域名表")


def badge(proxy):
    b = box("pillProxy" if proxy else "pillDirect")
    row = layout(b, pad=(9, 3, 11, 3), gap=4)
    row.addWidget(glyph("proxy" if proxy else "direct", 15, "accent" if proxy else "teal"))
    row.addWidget(label("代理" if proxy else "直连", "proxyText" if proxy else "directText"))
    b.setFixedHeight(30)
    return b


class Window(QMainWindow):
    def __init__(self, theme):
        super().__init__()
        self.theme = theme
        self.setWindowTitle("SakuraRoute · 网站分流")
        self.setMinimumSize(810, 566)
        bounds = self.screen().availableGeometry()
        width, height = SIZES[theme.prefs["size"]]
        self.resize(min(width, bounds.width() - 28), min(height, bounds.height() - 54))
        self.move(bounds.center() - self.rect().center())
        self.items = []
        self.editing = None
        self.job = None
        self.geo = None
        self.again = False
        self.closing = False
        canvas = QWidget()
        canvas.setObjectName("canvas")
        self.setCentralWidget(canvas)
        outer = layout(canvas, True)
        top = box("bar")
        top.setFixedHeight(74)
        bar = layout(top, pad=(30, 0, 27, 0), gap=11)
        logo = label()
        mark = QPixmap.fromImage(brand(80))
        mark.setDevicePixelRatio(2)
        logo.setPixmap(mark)
        bar.addWidget(logo)
        bar.addWidget(label("SakuraRoute", "brand"))
        bar.addSpacing(4)
        sep = box("separator")
        sep.setFixedSize(1, 20)
        bar.addWidget(sep)
        bar.addWidget(label("网站分流", "dim"))
        bar.addStretch()
        self.status = label("正在检查", "status")
        self.status.setFixedHeight(34)
        bar.addWidget(self.status)
        self.refresh = button("", "refresh", "action", "刷新并同步规则  ·  F5")
        self.refresh.setFixedSize(36, 36)
        self.refresh.clicked.connect(self.reload)
        bar.addWidget(self.refresh)
        self.test_ip = button("IP 属地", "globe", "outline")
        self.test_ip.setFixedHeight(36)
        self.test_ip.clicked.connect(self.lookup_address)
        bar.addWidget(self.test_ip)
        self.settings = button("设置", "settings", "outline")
        self.settings.setFixedHeight(36)
        self.settings.clicked.connect(self.open_settings)
        bar.addWidget(self.settings)
        outer.addWidget(top)
        main = layout(vertical=True, pad=(30, 22, 30, 16))
        outer.addLayout(main, 1)
        self.build_form(main)
        main.addSpacing(19)
        strip = layout(gap=25)
        self.tabs = QButtonGroup(self)
        for index, name in enumerate(["网站规则", "默认分流"]):
            b = button(name, name="tab")
            b.setCheckable(True)
            self.tabs.addButton(b, index)
            strip.addWidget(b)
        self.tabs.button(0).setChecked(True)
        self.tabs.idClicked.connect(self.refresh_list)
        strip.addStretch()
        self.search = Field(True)
        self.search.setFixedWidth(228)
        self.search.editor.textChanged.connect(self.refresh_list)
        strip.addWidget(self.search)
        main.addLayout(strip)
        main.addSpacing(10)
        table = box()
        inside = layout(table, True, pad=1)
        self.head = box("tableHead")
        self.head.setFixedHeight(44)
        cols = layout(self.head, pad=(20, 0, 20, 0))
        for col, width in zip(("网站域名", "匹配范围", "路由方式", "启用", "操作"), (0, 152, 140, 84, 84)):
            h = label(col, "headText")
            if width:
                h.setFixedWidth(width)
            if col in ("操作", "启用"):
                h.setAlignment(Qt.AlignmentFlag.AlignCenter)
            cols.addWidget(h, 0 if width else 1)
        inside.addWidget(self.head)
        self.scroll = QScrollArea()
        self.scroll.setWidgetResizable(True)
        self.scroll.setHorizontalScrollBarPolicy(Qt.ScrollBarPolicy.ScrollBarAlwaysOff)
        self.scroll.setObjectName("list")
        inside.addWidget(self.scroll, 1)
        main.addWidget(table, 1)
        main.addSpacing(13)
        bottom = layout(gap=7)
        bottom.addWidget(glyph("shield", 16, "teal"))
        bottom.addWidget(label("微信、QQ 和局域网始终直连", "quiet"))
        bottom.addStretch()
        self.message = label("", "small")
        bottom.addWidget(self.message)
        main.addLayout(bottom)
        self.msg_timer = QTimer(self)
        self.msg_timer.setSingleShot(True)
        self.msg_timer.timeout.connect(self.reset_message)
        shortcut(self, "Ctrl+L", self.focus_url)
        shortcut(self, "Ctrl+F", self.focus_filter)
        shortcut(self, "Escape", self.cancel)
        shortcut(self, "F5", self.reload)
        shortcut(self, "Ctrl+,", self.open_settings)
        theme.changed.connect(self.repaint_art)
        self.refresh_list()
        self.reload(False)
        self.poll = QTimer(self)
        self.poll.timeout.connect(lambda: self.synchronize(False))
        self.poll.start(12000)
        self.focus_url()
        titlebar(self, theme.night)

    def build_form(self, main):
        card = box()
        fields = layout(card, True, pad=(21, 15, 21, 14), gap=11)
        top = layout(gap=10)
        self.heading = label("添加网站规则", "title")
        top.addWidget(self.heading)
        top.addStretch()
        self.connection = label("", "small")
        top.addWidget(self.connection)
        fields.addLayout(top)
        inputs = layout(gap=12)
        self.url = Field()
        self.url.editor.textChanged.connect(self.preview)
        self.url.editor.returnPressed.connect(self.save)
        inputs.addWidget(self.url, 1)
        self.route = Choices(["代理", "直连"], 0, ["proxy", "direct"])
        self.route.setMinimumWidth(190)
        inputs.addWidget(self.route)
        self.submit = button("添加规则", "plus", "primary")
        self.submit.setFixedHeight(44)
        self.submit.clicked.connect(self.save)
        inputs.addWidget(self.submit)
        fields.addLayout(inputs)
        extras = layout(gap=9)
        self.children = Switch(False, "同时匹配此域名的所有下级域名")
        self.children.toggled.connect(self.preview)
        extras.addWidget(self.children)
        extras.addWidget(label("包含子域名", "small"))
        extras.addSpacing(4)
        sep = box("separator")
        sep.setFixedSize(1, 15)
        extras.addWidget(sep)
        self.hint = label("仅匹配域名，忽略端口、路径与网址参数", "small")
        self.hint.setSizePolicy(QSizePolicy.Policy.Ignored, QSizePolicy.Policy.Preferred)
        extras.addWidget(self.hint, 1)
        self.cancel_btn = button("取消编辑", name="link")
        self.cancel_btn.clicked.connect(self.cancel)
        self.cancel_btn.hide()
        extras.addWidget(self.cancel_btn)
        fields.addLayout(extras)
        main.addWidget(card)

    def focus_url(self):
        self.url.editor.setFocus()
        self.url.editor.selectAll()

    def focus_filter(self):
        self.tabs.button(0).setChecked(True)
        self.refresh_list()
        self.search.editor.setFocus()
        self.search.editor.selectAll()

    def lookup_address(self):
        if self.geo is None:
            self.geo = GeoDialog(self)
        self.geo.open_for(self.url.editor.text().strip())

    def open_settings(self):
        dialog = Settings(self)
        dialog.exec()
        dialog.deleteLater()

    def notify(self, text, error=False):
        self.message.setText(text)
        style(self.message, "dangerText" if error else "saved")
        self.msg_timer.start(6000)

    def reset_message(self):
        style(self.message, "small")
        self.message.setText("手动规则优先于默认分流")

    def show_hint(self, text, name):
        style(self.hint, name)
        self.hint.setToolTip(text)
        self.hint.setText(self.hint.fontMetrics().elidedText(text, Qt.TextElideMode.ElideMiddle,
                                                          max(self.hint.width(), 160)))

    def preview(self, *_):
        text = self.url.editor.text().strip()
        if not text:
            self.show_hint("仅匹配域名，忽略端口、路径与网址参数", "small")
            return
        try:
            host, children = sites.parse(text, self.children.isChecked())
        except sites.InvalidSite as error:
            self.show_hint(str(error), "dangerText")
            return
        if children != self.children.isChecked():
            self.children.setChecked(children)
        self.show_hint(("匹配 " + host + " 及其子域名") if children else ("仅匹配 " + host), "fieldHint")

    def cancel(self):
        self.editing = None
        self.heading.setText("添加网站规则")
        self.submit.setText("添加规则")
        self.submit.setProperty("symbol", "plus")
        paint_icon(self.submit)
        self.url.editor.clear()
        self.children.setChecked(False)
        self.cancel_btn.hide()
        self.preview()

    def edit(self, index):
        item = self.items[index]
        self.editing = index
        self.heading.setText("编辑网站规则")
        self.cancel_btn.show()
        self.submit.setText("保存修改")
        self.submit.setProperty("symbol", "check")
        paint_icon(self.submit)
        self.route.choose(int(item["route"] == "direct"))
        self.url.editor.setText(item["host"])
        self.children.setChecked(item["children"])
        self.focus_url()

    def persist(self, items, action):
        try:
            self.items = sites.save(items, self.items)
        except (OSError, ValueError, RuntimeError) as error:
            self.show_hint("保存失败，请检查目录权限" if isinstance(error, OSError) else str(error), "dangerText")
            self.refresh_list()
            return False
        self.refresh_list()
        self.notify(action + "，已保存到本机")
        self.synchronize(True)
        return True

    def save(self):
        if not self.submit.isEnabled():
            return
        try:
            host, children = sites.parse(self.url.editor.text(), self.children.isChecked())
        except sites.InvalidSite as error:
            self.show_hint(str(error), "dangerText")
            self.focus_url()
            return
        new = dict(host=host, children=children, route=("proxy", "direct")[self.route.value()], enabled=True)
        items = self.items.copy()
        if self.editing is None:
            items.insert(0, new)
        else:
            new["enabled"] = items[self.editing]["enabled"]
            items[self.editing] = new
        if self.persist(items, "已添加" if self.editing is None else "已更新"):
            self.cancel()
            self.tabs.button(0).setChecked(True)
            self.search.editor.clear()
            self.refresh_list()
            self.focus_url()

    def toggle(self, index, active):
        items = self.items.copy()
        items[index] = dict(items[index], enabled=active)
        self.persist(items, "已启用" if active else "已停用")

    def remove(self, index):
        dialog = AdaptiveSheet(self, 424)
        dialog.setWindowTitle("删除规则")
        titlebar(dialog, self.theme.night)
        body = layout(dialog.surface, True, 22, 13)
        body.addWidget(label("删除此规则？", "title"))
        host = label(self.items[index]["host"])
        host.setWordWrap(True)
        host.setToolTip(host.text())
        body.addWidget(host)
        body.addWidget(label("删除后，该网站将重新按其余规则分流。", "small"))
        actions = layout(gap=10)
        actions.addStretch()
        keep = button("取消", name="outline")
        keep.clicked.connect(dialog.reject)
        actions.addWidget(keep)
        remove = button("删除规则", "trash", "confirm")
        remove.clicked.connect(dialog.accept)
        actions.addWidget(remove)
        body.addLayout(actions)
        keep.setFocus()
        confirmed = dialog.exec()
        dialog.deleteLater()
        if confirmed:
            if self.persist(self.items[:index] + self.items[index+1:], "已删除"):
                if self.editing == index:
                    self.cancel()
                elif self.editing is not None and index < self.editing:
                    self.editing -= 1

    def reload(self, sync=True):
        try:
            saved = sites.read()
            if self.items != saved:
                self.cancel()
                self.items = saved
            self.submit.setEnabled(True)
            self.refresh_list()
            self.reset_message()
            self.synchronize(sync)
        except (OSError, ValueError):
            self.submit.setEnabled(False)
            self.show_hint("规则读取失败，已保留原文件。请检查后刷新。", "dangerText")

    def synchronize(self, sync):
        if self.job is not None:
            self.again |= sync
            return
        self.refresh.setEnabled(False)
        if sync:
            self.status.setText("正在同步…")
        self.job = Sync(sync, self)
        self.job.report.connect(self.report)
        self.job.finished.connect(self.done)
        self.job.start()

    def report(self, state, detail):
        self.status.setText("●  " + state)
        self.status.setToolTip(detail)
        self.connection.setText(detail)
        self.connection.setToolTip(detail)
        style(self.status, "positive" if state == "规则已生效" else "status")

    def done(self):
        self.job.deleteLater()
        self.job = None
        self.refresh.setEnabled(True)
        if self.again:
            self.again = False
            self.synchronize(True)
        elif self.closing:
            self.close()

    def closeEvent(self, event):
        if self.job is not None or (self.geo is not None and self.geo.busy is not None):
            self.closing = True
            self.poll.stop()
            self.hide()
            event.ignore()
        else:
            event.accept()

    def row(self, index):
        item = self.items[index]
        row = box("row")
        row.setFixedHeight(63)
        cells = layout(row, pad=(20, 0, 20, 0))
        domain = DomainLabel(item["host"])
        domain.setEnabled(item["enabled"])
        cells.addWidget(domain, 1)
        scope = label("含子域名" if item["children"] else "仅此地址", "tableText")
        scope.setFixedWidth(152)
        cells.addWidget(scope)
        method = QWidget()
        method.setFixedWidth(140)
        policy = layout(method)
        policy.addWidget(badge(item["route"] == "proxy"))
        policy.addStretch()
        cells.addWidget(method)
        toggle = Switch(item["enabled"], "启用或停用 " + item["host"])
        toggle.clicked.connect(lambda checked: self.toggle(index, checked))
        slot = QWidget()
        slot.setFixedWidth(84)
        layout(slot).addWidget(toggle, 0, Qt.AlignmentFlag.AlignCenter)
        cells.addWidget(slot)
        tools = QWidget()
        tools.setFixedWidth(84)
        actions = layout(tools, gap=6)
        edit = button("", "edit", "action", "编辑 " + item["host"])
        edit.clicked.connect(lambda: self.edit(index))
        actions.addWidget(edit)
        delete = button("", "trash", "remove", "删除 " + item["host"])
        delete.clicked.connect(lambda: self.remove(index))
        actions.addWidget(delete)
        cells.addWidget(tools)
        return row

    def refresh_list(self, *_):
        prior = self.scroll.takeWidget()
        if prior:
            prior.deleteLater()
        personal = self.tabs.checkedId() == 0
        self.tabs.button(0).setText(f"网站规则  {len(self.items)}")
        self.head.setVisible(personal)
        self.search.setVisible(personal)
        listing = QWidget()
        listing.setObjectName("list")
        rows = layout(listing, True)
        if personal:
            key = self.search.editor.text().strip().lower()
            if key:
                try:
                    key = sites.parse(key)[0]
                except sites.InvalidSite:
                    pass
            for i, item in enumerate(self.items):
                if key in item["host"]:
                    rows.addWidget(self.row(i))
            if not rows.count():
                self.empty(rows, bool(key))
        else:
            self.defaults(rows)
        rows.addStretch()
        self.scroll.setWidget(listing)

    def defaults(self, rows):
        for symbol, heading, hint, result, proxy in [
            ("shield", "微信、QQ 和局域网", "始终优先，网站规则无法覆盖", "固定直连", False),
            ("globe", "自定义网站", "精确地址优先，其次匹配更具体的子域名范围", "指定方式", True),
            ("refresh", "大陆网站直连失败", "连接或 DNS 失败后，新连接临时使用代理", "代理 5 分钟", True),
            ("direct", "中国大陆网站", "由域名、域名表及 IP 归属地判断", "直连", False),
            ("proxy", "海外和未知网站", "包括 ChatGPT、Google 和 Antigravity", "代理", True)
        ]:
            row = box("row")
            row.setFixedHeight(66)
            line = layout(row, pad=(21, 0, 24, 0), gap=14)
            line.addWidget(glyph(symbol, 22, "accent" if proxy else "teal"))
            left = layout(vertical=True, gap=2)
            left.addStretch()
            left.addWidget(label(heading))
            left.addWidget(label(hint, "small"))
            left.addStretch()
            line.addLayout(left, 1)
            line.addWidget(label(result, "proxyText" if proxy else "directText"))
            rows.addWidget(row)

    def empty(self, rows, filtered):
        rows.addStretch()
        art = label()
        art.setObjectName("emptyArt")
        self.draw_art(art)
        rows.addWidget(art, 0, Qt.AlignmentFlag.AlignHCenter)
        rows.addSpacing(6)
        rows.addWidget(label("没有匹配的规则" if filtered else "还没有网站规则", "title"),
                       0, Qt.AlignmentFlag.AlignHCenter)
        rows.addSpacing(4)
        rows.addWidget(label("换一个域名试试" if filtered else "在上方粘贴网址，为这个网站指定代理或直连。", "dim"),
                       0, Qt.AlignmentFlag.AlignHCenter)
        rows.addSpacing(6)
        helper = button("清空搜索" if filtered else "填入示例  ip111.cn", name="link")
        helper.clicked.connect(self.search.editor.clear if filtered else self.example)
        rows.addWidget(helper, 0, Qt.AlignmentFlag.AlignCenter)

    def example(self):
        self.url.editor.setText("https://ip111.cn/")
        self.focus_url()

    def repaint_art(self):
        widget = self.scroll.widget()
        if widget is not None:
            art = widget.findChild(QLabel, "emptyArt")
            if art is not None:
                self.draw_art(art)

    def resizeEvent(self, event):
        super().resizeEvent(event)
        if hasattr(self, "scroll"):
            self.repaint_art()
            self.preview()

    def draw_art(self, art):
        c = QApplication.instance().colors
        shape = f"""<circle fill="{c['shade']}" cx="48" cy="48" r="46"/>
        <g stroke="{c['accent']}" stroke-width="3" fill="none">
          <circle cx="43" cy="48" r="24"/><ellipse cx="43" cy="48" rx="11" ry="24"/>
          <path d="M19 48h48M24 34q19 8 38 0M24 62q19-8 38 0"/>
        </g>
        <circle cx="67" cy="65" r="16" fill="#5269DB" stroke="{c['shade']}" stroke-width="4"/>
        <path d="M67 58v14m-7-7h14" stroke="white" stroke-width="3" stroke-linecap="round"/>"""
        pic = QPixmap.fromImage(render(shape, 96, 96 if self.height() < 610 else 148))
        pic.setDevicePixelRatio(2)
        art.setPixmap(pic)


def main():
    app = QApplication(sys.argv)
    translator = QTranslator(app)
    if translator.load("qtbase_zh_CN", QLibraryInfo.path(QLibraryInfo.LibraryPath.TranslationsPath)):
        app.installTranslator(translator)
    app.setApplicationName("SakuraRoute")
    app.setApplicationVersion(APP_VERSION)
    app.setWindowIcon(application_icon())
    if "--write-icon" in sys.argv:
        sites.STATE.mkdir(parents=True, exist_ok=True)
        (sites.STATE / "SakuraRoute.ico").write_bytes(windows_icon())
        if getattr(sys, "frozen", False):
            assert (Path(sys._MEIPASS) / "UpdateClient/UpdateAgent.exe").is_file()
        return 0
    theme = Appearance(app)
    if "--self-test" in sys.argv:
        # Do not read or synchronize a real proxy configuration during packaging checks.
        Window.reload = lambda *a: None
        window = Window(theme)
        window.poll.stop()
        dialog = GeoDialog(window)
        assert geo.hostname('https://example.com/path?value') == 'example.com'
        assert sites.compile_rules([dict(host="example.com",enabled=True,children=True,route="direct")],cfg.GROUP)==['DOMAIN-SUFFIX,example.com,DIRECT']
        assert cfg.DATA.is_file()
        return 0
    window = Window(theme)
    window.show()
    # Share the existing user-level monitor lock. Do not install a startup item.
    import threading
    import retry_watch
    sites.STATE.mkdir(parents=True, exist_ok=True)
    retry_watch.ROOT = sites.STATE
    stop = threading.Event()
    worker = threading.Thread(target=retry_watch.monitor, args=(stop,), name="SakuraRouteMonitor")
    worker.start()
    try:
        return app.exec()
    finally:
        stop.set()
        worker.join()


if __name__ == "__main__":
    sys.exit(main())
