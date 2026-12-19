"""Choices for a single upload preview. No network calls or writes from the dialogs."""
from dataclasses import dataclass, replace
from difflib import unified_diff
import tkinter as tk
from tkinter import ttk

from deploy_i18n import tr, code, action_label
from deploy_git import git, redact


@dataclass(frozen=True)
class Conflict:
    path: str
    local: tuple | None
    remote: tuple | None

    @property
    def effect(self):
        if self.local is None:
            return tr('delete_remote')
        return tr('restore_remote') if self.remote is None else tr('overwrite')


@dataclass(frozen=True)
class Decision:
    identity: tuple
    migrate: bool | None = None
    choices: tuple = ()


@dataclass(frozen=True)
class Review:
    decision: Decision
    migration: tuple = ()
    conflicts: tuple = ()

    def adopt(self, yes):
        if not self.migration or not isinstance(yes, bool):
            raise ValueError(tr('confirm_source'))
        return replace(self.decision, migrate=yes)

    def resolve(self, choices):
        if not self.conflicts or set(choices) != {item.path for item in self.conflicts} or any(
                v not in {"local", "remote"} for v in choices.values()):
            raise ValueError(tr('every_conflict'))
        return replace(self.decision, choices=tuple(sorted(choices.items())))


def describe_diff(root, conflict):
    """Compare the immutable preview blobs. Never run configured diff drivers."""
    def lines(entry):
        if entry is None:
            return []
        mode, oid = entry
        if mode not in (b"100644", b"100755"):
            raise ValueError(tr('not_regular'))
        if int(git(root, "cat-file", "-s", oid.decode("ascii"))) > 192 * 1024:
            raise ValueError(tr('large'))
        data = git(root, "cat-file", "blob", oid.decode("ascii"))
        if b"\0" in data:
            raise ValueError(tr('binary'))
        return data.decode("utf-8-sig").splitlines(keepends=True)

    def label(entry):
        return entry[1][:12].decode("ascii") if entry else tr('missing')

    header = tr('diff_header', label(conflict.remote), label(conflict.local))
    try:
        remote, local = lines(conflict.remote), lines(conflict.local)
        diff = unified_diff(remote, local, fromfile="GitHub", tofile=tr('local'), n=3)
        content = "".join(line if line.endswith("\n") else line + "\n" for line in diff)
        return header + (content or tr('same_text'))
    except UnicodeError:
        return header + tr('not_utf8')
    except (ValueError, RuntimeError) as exc:
        return header + str(exc)


def summary(preview):
    counts = {label: 0 for label in (code('added'), code('modified'), code('deleted'))}
    for label, _ in preview.changes:
        if label in counts:
            counts[label] += 1
    text = "  ·  ".join(f"{action_label(key)} {n}" for key, n in counts.items())
    if preview.overrides or preview.skipped:
        text += tr('resolutions', preview.overrides, preview.skipped)
    if preview.adopted:
        text += tr('adoptions', len(preview.adopted))
    return text


def popup(parent, title, width, height):
    window = tk.Toplevel(parent)
    window.withdraw()
    window.transient(parent)
    window.title(title)
    window.protocol("WM_DELETE_WINDOW", window.destroy)
    window.bind("<Escape>", lambda _event: window.destroy())
    screen_w, screen_h = parent.winfo_screenwidth(), parent.winfo_screenheight()
    width, height = min(width, screen_w - 28), min(height, screen_h - 85)
    x = max(0, min(screen_w - width - 8, parent.winfo_rootx() + (parent.winfo_width() - width) // 2))
    y = max(0, min(screen_h - height - 70, parent.winfo_rooty() + (parent.winfo_height() - height) // 2))
    window.geometry(f"{width}x{height}+{x}+{y}")
    window.minsize(min(width, 735), min(height, 430))
    return window


class ResolveDialog:
    def __init__(self, parent, review):
        self.review = review
        self.answer = None
        self.root, _, target, _, head, *_ = review.decision.identity
        self.parent = parent
        self.choices = {}
        self.items = {str(i): item for i, item in enumerate(review.conflicts)}
        migrating = bool(review.migration)
        title = tr('adopt_title') if migrating else tr('resolve')
        self.window = popup(parent, title, 910, 444 if migrating else 558)
        body = ttk.Frame(self.window, padding=(18, 14))
        body.pack(fill="both", expand=True)
        body.columnconfigure(0, weight=1)
        body.rowconfigure(3, weight=1)
        ttk.Label(body, text=title, font="TkHeadingFont").grid(sticky="w")
        ttk.Label(body, text=f"{redact(target.label)}    ·    {(head or '')[:10]}",
                  wraplength=680).grid(row=1, column=0, sticky="w", pady=(3, 9))
        description = (
            tr('adopt_help')
            if migrating else
            tr('resolve_help')
        )
        ttk.Label(body, text=description, wraplength=680).grid(row=2, column=0, sticky="ew", pady=(0, 10))
        panel = ttk.Frame(body)
        panel.grid(row=3, column=0, sticky="nsew")
        panel.columnconfigure(0, weight=1)
        panel.rowconfigure(0, weight=1)
        self.tree = ttk.Treeview(panel, columns=("path", "effect", "choice"), show="headings",
                                 selectmode="extended", height=6)
        headings = (tr('old_source'), tr('verified'), tr('deletions')) if migrating else (
            tr('remote_file'), tr('effect'), tr('choice'))
        for key, title, width in zip(("path", "effect", "choice"), headings, (350, 220, 160)):
            self.tree.heading(key, text=title, anchor="w")
            self.tree.column(key, width=width, stretch=key == "path", anchor="w")
        y = ttk.Scrollbar(panel, orient="vertical", command=self.tree.yview)
        x = ttk.Scrollbar(panel, orient="horizontal", command=self.tree.xview)
        self.tree.configure(yscrollcommand=y.set, xscrollcommand=x.set)
        self.tree.grid(row=0, column=0, sticky="nsew")
        y.grid(row=0, column=1, sticky="ns")
        x.grid(row=1, column=0, sticky="ew")
        bar = ttk.Frame(body)
        bar.grid(row=4, column=0, sticky="ew", pady=(10, 0))
        footer = ttk.Frame(body)
        footer.grid(row=5, column=0, sticky="ew", pady=(12, 0))
        ttk.Button(footer, text=tr('cancel'), command=self.window.destroy).pack(side="right")
        if migrating:
            for prefix, total, removed in review.migration:
                self.tree.insert("", "end", values=(prefix or tr('repo_root'), total, removed))
            missing = sum(row[2] for row in review.migration)
            ttk.Label(bar, text=tr('adopt_warning', missing), wraplength=670).pack(side="left")
            ttk.Button(footer, text=tr('adopt'),
                       command=lambda: self.finish(review.adopt(True))).pack(side="right", padx=8)
            ttk.Button(footer, text=tr('ignore'),
                       command=lambda: self.finish(review.adopt(False))).pack(side="right")
            return
        for key, item in self.items.items():
            self.tree.insert("", "end", iid=key, values=(item.path, item.effect, tr('pending')))
        self.tree.selection_set("0")
        self.tree.focus("0")
        self.tree.bind("<Double-1>", self.show_diff)
        self.tree.bind("<Return>", self.show_diff)
        self.tree.bind("<Control-a>", lambda _: self.tree.selection_set(*self.items))
        for label, choice, all_items in ((tr('use_selected'), "local", False), (tr('keep_selected'), "remote", False),
                                        (tr('use_all'), "local", True), (tr('keep_all'), "remote", True)):
            ttk.Button(bar, text=label, command=lambda c=choice, a=all_items: self.choose(c, a)).pack(
                side="left", padx=(0, 8))
        ttk.Button(bar, text=tr('diff'), command=self.show_diff).pack(side="right")
        self.status = ttk.Label(footer)
        self.status.pack(side="left", fill="x", expand=True)
        self.apply = ttk.Button(footer, text=tr('again'), command=self.submit)
        self.apply.pack(side="right", padx=8)
        self.update_summary()

    def choose(self, choice, all_items=False):
        keys = self.items.keys() if all_items else self.tree.selection()
        for key in keys:
            self.choices[self.items[key].path] = choice
            self.tree.set(key, "choice", tr('use_choice') if choice == "local" else tr('keep_choice'))
        self.update_summary()

    def update_summary(self):
        left = len(self.items) - len(self.choices)
        ours = sum(value == "local" for value in self.choices.values())
        deleted = sum(c.local is None and self.choices.get(c.path) == "local" for c in self.items.values())
        self.status.configure(text=tr('choices', left, ours, deleted, len(self.choices) - ours))
        self.apply.configure(state="disabled" if left else "normal")

    def show_diff(self, event=None):
        keys = self.tree.selection()
        if not keys:
            return
        key = self.tree.focus() if self.tree.focus() in keys else keys[0]
        item = self.items[key]
        w = popup(self.window, tr('diff_title'), 830, 530)
        box = ttk.Frame(w, padding=12)
        box.pack(fill="both", expand=True)
        ttk.Label(box, text=item.path, wraplength=685).pack(anchor="w")
        ttk.Label(box, text=tr('legend')).pack(anchor="w", pady=(4, 8))
        btn = ttk.Button(box, text=tr('back'), command=w.destroy)
        btn.pack(side="bottom", anchor="e", pady=(8, 0))
        text = tk.Text(box, wrap="none", height=8, width=50, font="TkFixedFont",
                       padx=8, pady=6)
        yy = ttk.Scrollbar(box, orient="vertical", command=text.yview)
        xx = ttk.Scrollbar(box, orient="horizontal", command=text.xview)
        text.configure(yscrollcommand=yy.set, xscrollcommand=xx.set)
        xx.pack(side="bottom", fill="x")
        yy.pack(side="right", fill="y")
        text.pack(fill="both", expand=True)
        for line in describe_diff(self.root, item).splitlines(keepends=True):
            text.insert("end", line, {"-": "minus", "+": "plus"}.get(line[0], "plain"))
        text.configure(state="disabled")
        w.deiconify()
        w.grab_set()
        self.window.wait_window(w)
        if self.window.winfo_exists():
            self.window.grab_set()

    def submit(self):
        self.finish(self.review.resolve(self.choices))

    def finish(self, decision):
        self.answer = decision
        self.window.destroy()

    def ask(self):
        self.window.deiconify()
        self.window.grab_set()
        self.tree.focus_set()
        self.parent.wait_window(self.window)
        return self.answer
