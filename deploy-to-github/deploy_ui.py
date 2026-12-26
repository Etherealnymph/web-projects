"""Tk controls shared by the main window and its modal dialogs."""
import _tkinter
import json
import sys
import webbrowser
import suite_update
import tempfile
from pathlib import Path
import tkinter as tk
from tkinter import font, ttk

from deploy_i18n import tr, render

APP_VERSION = "1.0.1"
RELEASE_DATES = {"1.0.1": "2026-12-26"}

OPTIONS = {
    "language": ("zh", "en"),
    "theme": ("system", "light", "dark"),
    "font_size": (9, 10, 11, 12, 14),
    "geometry": ("960x720", "1080x820", "1280x900", "1440x960"),
}
DEFAULTS = dict(language="zh", theme="system", font_size=10, geometry="1080x820")


def load_preferences(path):
    try:
        data = json.loads(path.read_text(encoding="utf8"))
    except (OSError, ValueError):
        return DEFAULTS.copy()
    if not isinstance(data, dict):
        return DEFAULTS.copy()
    if isinstance(data.get("dark"), bool):
        data.setdefault("theme", "dark" if data["dark"] else "light")
    return {k: data[k] if data.get(k) in OPTIONS[k] and type(data[k]) is type(v) else v
            for k, v in DEFAULTS.items()}


def save_preferences(path, data):
    path.parent.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory(dir=path.parent) as folder:
        pending = Path(folder) / path.name
        pending.write_text(json.dumps(data), encoding="utf8")
        pending.replace(path)


class Caption(tk.StringVar):
    """Keep the original format arguments so language changes preserve user data."""
    def __init__(self, master, message=""):
        self.message = message
        super().__init__(master, value=render(message))

    def set(self, message):
        self.message = message
        super().set(render(message))

    def refresh(self):
        self.set(self.message)


def set_fonts(root, size):
    for name in ("TkDefaultFont", "TkTextFont", "TkHeadingFont", "TkMenuFont"):
        font.nametofont(name, root=root).configure(family="Microsoft YaHei UI", size=size)
    font.nametofont("TkFixedFont", root=root).configure(family="Consolas", size=size)
    height = font.nametofont("TkDefaultFont", root=root).metrics("linespace")
    ttk.Style(root).configure("Treeview", rowheight=height + 8)


def fit_window(win, geometry, minimum=(780, 560)):
    width, height = map(int, geometry.split("x"))
    width = min(width, win.winfo_screenwidth() - 36)
    height = min(height, win.winfo_screenheight() - 90)
    win.minsize(min(width, minimum[0]), min(height, minimum[1]))
    win.geometry(f"{width}x{height}")


def scroll_body(win):
    """Use the available window at normal sizes, with overflow for high DPI and large fonts."""
    outer = ttk.Frame(win)
    outer.pack(fill="both", expand=True)
    outer.rowconfigure(0, weight=1)
    outer.columnconfigure(0, weight=1)
    canvas = tk.Canvas(outer, highlightthickness=0, width=1, height=1)
    canvas.grid(row=0, column=0, sticky="nsew")
    body = ttk.Frame(canvas, padding=14)
    item = canvas.create_window(0, 0, window=body, anchor="nw")
    x = ttk.Scrollbar(outer, orient="horizontal", command=canvas.xview)
    y = ttk.Scrollbar(outer, orient="vertical", command=canvas.yview)
    canvas.configure(xscrollcommand=x.set, yscrollcommand=y.set)

    pending = None

    def layout():
        nonlocal pending
        pending = None
        w, h = canvas.winfo_width(), canvas.winfo_height()
        if w <= 1 or h <= 1:
            return
        rw, rh = body.winfo_reqwidth(), body.winfo_reqheight()
        if rw > w:
            x.grid(row=1, column=0, sticky="ew")
        else:
            x.grid_remove()
        if rh > h:
            y.grid(row=0, column=1, sticky="ns")
        else:
            y.grid_remove()
        width, height = max(w, rw), max(h, rh)
        canvas.itemconfigure(item, width=width, height=height)
        canvas.configure(scrollregion=(0, 0, width, height))

    def wheel(event):
        if event.widget.winfo_class() not in ("Text", "Treeview", "Listbox"):
            scroll = canvas.xview_scroll if event.state & 1 else canvas.yview_scroll
            scroll(-int(event.delta / 120), "units")

    def schedule(_event=None):
        # Defer scrollbar changes until Tk has mapped the canvas and finished its grid pass.
        nonlocal pending
        if pending is None:
            pending = canvas.after_idle(layout)

    def cancel_layout(_event):
        if pending is not None:
            canvas.after_cancel(pending)

    canvas.bind("<Destroy>", cancel_layout, add="+")
    win.bind("<MouseWheel>", wheel, add="+")
    canvas.bind("<Configure>", schedule)
    body.bind("<Configure>", schedule)
    win.bind("<<LayoutChanged>>", schedule, add="+")
    schedule()
    return body


def title_bar(win, dark):
    if sys.platform == "win32":
        import ctypes
        from ctypes import wintypes
        try:
            hwnd = wintypes.HWND(int(win.frame(), 16))
            mode = wintypes.BOOL(dark)
            ctypes.windll.dwmapi.DwmSetWindowAttribute(hwnd, 20, ctypes.byref(mode), ctypes.sizeof(mode))
        except (OSError, AttributeError, ValueError, tk.TclError):
            pass  # Older Windows versions do not expose this title-bar setting.


def paint(widget, dark, surface, field, text, border, selected):
    if isinstance(widget, (tk.Tk, tk.Toplevel)):
        widget.configure(background=surface)
        title_bar(widget, dark)
    elif isinstance(widget, tk.Canvas):
        widget.configure(background=surface)
    elif isinstance(widget, (tk.Listbox, tk.Text)):
        widget.configure(background=field, foreground=text, highlightbackground=border,
                         highlightcolor=selected, selectbackground=selected, selectforeground="#ffffff")
        if isinstance(widget, tk.Text):
            widget.configure(insertbackground=text)
            widget.tag_configure("minus", foreground="#ffaaa6" if dark else "#a42227")
            widget.tag_configure("plus", foreground="#87edb3" if dark else "#116535")
    for child in widget.winfo_children():
        paint(child, dark, surface, field, text, border, selected)


def settings(owner):
    win = tk.Toplevel(owner.window)
    win.withdraw()
    win.attributes("-alpha", 0)
    win.transient(owner.window)
    win.resizable(False, False)
    controls = scroll_body(win)
    captions = []

    def caption(key, *args):
        var = Caption(win, tr(key, *args))
        captions.append(var)
        return var

    def refresh():
        win.title(tr("preferences"))
        for var in captions:
            var.refresh()
        win.update_idletasks()
        left, _, right, _ = _work_area(owner.window)
        for columns in (5, 3, 2, 1):
            for row in groups:
                for i, button in enumerate(row.winfo_children()):
                    button.grid_configure(row=i//columns, column=i%columns)
            win.update_idletasks()
            if controls.winfo_reqwidth() <= right-left-72:
                break
        # Keep the complete row visible at the current language and font size.
        show_popup(win, owner.window, controls.winfo_reqwidth()+20, controls.winfo_reqheight()+8)

    def select(key, value):
        owner.change_preference(key, value)
        refresh()

    groups = []
    variables = {}
    for n, (key, values) in enumerate(OPTIONS.items()):
        ttk.Label(controls, textvariable=caption(key)).grid(row=n, column=0, sticky="w", padx=(0, 16), pady=10)
        group = ttk.Frame(controls)
        group.grid(row=n, column=1, sticky="w")
        groups.append(group)
        variables[key] = tk.StringVar(win, value=owner.preferences[key])
        for i, value in enumerate(values):
            label = ({"textvariable": caption(value)} if key in ("language", "theme") else
                     {"text": f"{value} pt" if key == "font_size" else value.replace("x", " × ")})
            ttk.Radiobutton(group, variable=variables[key], value=value, style="Theme.TButton",
                            command=lambda k=key, v=value: select(k, v), **label).grid(row=0, column=i, sticky="ew")
    ttk.Label(controls, textvariable=caption("next_launch")).grid(row=4, columnspan=2, sticky="w", pady=6)
    release = caption("release_info", APP_VERSION, RELEASE_DATES.get(APP_VERSION, tr("unconfirmed")))
    release_row = ttk.Frame(controls)
    release_row.grid(row=5, columnspan=2, sticky="ew")
    release_row.columnconfigure(0, weight=1)
    ttk.Label(release_row, textvariable=release, name="release_info").grid(
        row=0, column=0, sticky="w", pady=(1, 5))
    def check_updates():
        try:
            suite_update.open_updates("GitHubDeploy", APP_VERSION)
        except OSError:
            showerror(tr("check_updates"), tr("update_unavailable"), parent=win)
    ttk.Button(release_row, name="check_updates", textvariable=caption("check_updates"),
               command=check_updates).grid(row=0, column=1, sticky="e", padx=(8,0), pady=(1,5))
    ttk.Button(controls, textvariable=caption("app_author"),
               command=lambda: webbrowser.open_new_tab("https://etherealnymph.github.io/web-projects/index.html")).grid(
                   row=6, columnspan=2, sticky="w", pady=(8, 0))
    ttk.Button(controls, textvariable=caption("done"), command=win.destroy).grid(row=6, columnspan=2, sticky="e", pady=(8, 0))
    win.bind("<Escape>", lambda _: win.destroy())
    refresh()
    win.grab_set()
    win.wait_window()


def _work_area(parent):
    """Use the owner's monitor, excluding the taskbar, including negative origins."""
    if sys.platform == "win32":
        import ctypes
        from ctypes import wintypes

        class MonitorInfo(ctypes.Structure):
            _fields_ = [("size", wintypes.DWORD), ("monitor", wintypes.RECT),
                        ("work", wintypes.RECT), ("flags", wintypes.DWORD)]

        user = ctypes.windll.user32
        nearest = user.MonitorFromWindow
        nearest.argtypes = [wintypes.HWND, wintypes.DWORD]
        nearest.restype = wintypes.HANDLE
        monitor = nearest(parent.winfo_id(), 2)
        info = MonitorInfo()
        info.size = ctypes.sizeof(info)
        if monitor and user.GetMonitorInfoW(wintypes.HANDLE(monitor), ctypes.byref(info)):
            r = info.work
            return r.left, r.top, r.right, r.bottom
    return 0, 0, parent.winfo_screenwidth(), parent.winfo_screenheight()


def _popup_bounds(area, anchor, desired, frame=(0, 0), margin=12):
    """Clamp the outer frame, including on monitors left of or above the primary."""
    left, top, right, bottom = area
    extra_w, extra_h = frame
    width = max(1, min(desired[0], right - left - extra_w - 2 * margin))
    height = max(1, min(desired[1], bottom - top - extra_h - 2 * margin))
    ow, oh = width + extra_w, height + extra_h
    x = max(left + margin, min(anchor[0] - ow // 2, right - margin - ow))
    y = max(top + margin, min(anchor[1] - oh // 2, bottom - margin - oh))
    return width, height, int(x), int(y)


def _native_info(win):
    if sys.platform == "win32" and win.winfo_viewable():
        import ctypes
        from ctypes import wintypes
        user = ctypes.windll.user32
        ancestor = user.GetAncestor
        ancestor.argtypes, ancestor.restype = [wintypes.HWND, wintypes.UINT], wintypes.HWND
        hwnd = ancestor(win.winfo_id(), 2)
        rect = wintypes.RECT()
        if hwnd and user.GetWindowRect(wintypes.HWND(hwnd), ctypes.byref(rect)):
            return hwnd, (max(0, rect.right-rect.left-win.winfo_width()),
                          max(0, rect.bottom-rect.top-win.winfo_height()))
    return None, (16, 42)


def _position(win, parent, width, height, area):
    if parent.winfo_viewable():
        anchor = (parent.winfo_rootx() + parent.winfo_width() // 2,
                  parent.winfo_rooty() + parent.winfo_height() // 2)
    else:
        anchor = ((area[0]+area[2])//2, (area[1]+area[3])//2)
    handle, frame = _native_info(win)
    width, height, x, y = _popup_bounds(area, anchor, (width, height), frame)
    if handle:
        # Windows uses virtual screen coordinates. Tk's "-" geometry syntax
        # otherwise denotes distance from the right or bottom screen edge.
        import ctypes
        win.geometry(f"{width}x{height}")
        win.update_idletasks()
        flags = 0x0001 | 0x0004 | 0x0010 | 0x0200  # preserve size, z-order and focus
        if ctypes.windll.user32.SetWindowPos(ctypes.c_void_p(handle), None, x, y, 0, 0, flags):
            win.update_idletasks()
            return
    win.geometry(f"{width}x{height}+{x}+{y}")


def _finish_layout(win):
    """Finish pending window size notifications before revealing the modal."""
    win.update_idletasks()
    packed = win.pack_slaves()
    if sys.platform != "win32" or len(packed) != 1:
        return
    # All our modals pack a single fill=both, expand=True frame. On Windows
    # the outer frame can change before Tk receives the new client size.
    # Drain only window events, without running unrelated application timers.
    body = packed[0]
    while (body.winfo_width(), body.winfo_height()) != (win.winfo_width(), win.winfo_height()):
        if not win.tk.dooneevent(_tkinter.WINDOW_EVENTS | _tkinter.DONT_WAIT):
            break
        win.update_idletasks()


def show_popup(win, parent, width, height, minimum=(1, 1)):
    """Map once without flashing, then use the actual frame size before reveal."""
    area = _work_area(parent)
    if not win.winfo_viewable():
        win.attributes("-alpha", 0)
        _position(win, parent, width, height, area)
        win.deiconify()
        win.update_idletasks()
        if not win.winfo_viewable():
            win.wait_visibility()
    _position(win, parent, width, height, area)
    _finish_layout(win)
    win.minsize(min(minimum[0], win.winfo_width()), min(minimum[1], win.winfo_height()))
    win.attributes("-alpha", 1)


def _dialog(title, message, *, parent, question=False, default="no"):
    # Application-owned buttons follow the selected language even on a different Windows locale.
    parent = parent.winfo_toplevel()
    win = tk.Toplevel(parent)
    win.withdraw()
    win.attributes("-alpha", 0)
    win.resizable(False, False)
    if parent.winfo_viewable():
        win.transient(parent)
    win.title(title)
    body = ttk.Frame(win, padding=16)
    body.pack(fill="both", expand=True)
    bar = ttk.Frame(body)
    bar.pack(side="bottom", fill="x", pady=(14, 0))
    result = False

    def accept():
        nonlocal result
        result = True
        win.destroy()

    if question:
        ttk.Button(bar, text=tr("yes"), width=9, command=accept).pack(side="right")
    safe = ttk.Button(bar, text=tr("no" if question else "ok"), width=9, command=win.destroy)
    safe.pack(side="right", padx=6)
    text = tk.Text(body, wrap="word", font="TkDefaultFont", relief="flat", padx=8, pady=8,
                   width=1, height=2, borderwidth=0, highlightthickness=0)
    scroll = ttk.Scrollbar(body, command=text.yview)
    text.configure(yscrollcommand=scroll.set)
    text.pack(fill="both", expand=True)
    text.insert("1.0", message)
    text.configure(state="disabled")
    area = _work_area(parent)
    face = font.nametofont("TkDefaultFont", root=win)
    line = face.metrics("linespace")
    width_limit = min(area[2] - area[0] - 48, max(460, min(600, line * 28)))
    longest = max((face.measure(row) for row in str(message).splitlines()), default=0)
    win.update_idletasks()
    width = min(width_limit, max(320, longest + 54, bar.winfo_reqwidth() + 32))
    # A withdrawn Text has no usable wrapping width. Lay it out invisibly first.
    _position(win, parent, width, line * 3 + 110, area)
    win.deiconify()
    win.update_idletasks()
    if not text.winfo_viewable():
        text.wait_visibility()
    _finish_layout(win)
    chrome = win.winfo_height() - text.winfo_height() + 16
    # Include fallback fonts and recompute wrapped heights before showing the
    # dialog. Tk can otherwise report stale line counts during the first map.
    available = max(2 * line, int((area[3] - area[1]) * .6) - chrome)
    pixels = text.count("1.0", "end", "update", "ypixels")
    if isinstance(pixels, tuple):
        pixels = pixels[0]
    measured = max(int(pixels or 0), (str(message).count("\n") + 1) * line, 2 * line)
    if measured > available:
        scroll.pack(side="right", fill="y", before=text)
    height = chrome + min(available, measured)
    _position(win, parent, width, height, area)
    _finish_layout(win)
    win.attributes("-alpha", 1)
    win.bind("<Escape>", lambda _: win.destroy())
    win.protocol("WM_DELETE_WINDOW", win.destroy)
    previous = parent.grab_current()
    win.grab_set()
    safe.focus_set()
    win.wait_window()
    if previous and previous.winfo_exists():
        previous.grab_set()
    return result


def askyesno(title, message, **kwargs):
    return _dialog(title, message, question=True, **kwargs)


showerror = showwarning = showinfo = _dialog
