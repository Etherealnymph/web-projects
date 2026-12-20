"""Preview and push selected local changes through an isolated Git index."""

from dataclasses import dataclass
from functools import cache, partial
from hashlib import sha256
import json
import os
from pathlib import Path
from queue import Queue, Empty
import sys
import tempfile
from threading import Thread
import tkinter as tk
from tkinter import filedialog, ttk

import deploy_ui as ui

from deploy_i18n import tr, code, action_label, set_language, render, Message
import deploy_git as repo
from deploy_collab import CollaborationWindow
from deploy_conflicts import Conflict, Decision, Review, ResolveDialog, summary
from deploy_git import BRANCH, GIT_LOG, REMOTE, git, git_dir, repository


APP_DIR = Path(sys.executable if getattr(sys, "frozen", False) else __file__).resolve().parent


def startup_source(folder):
    if folder.name != "deploy-to-github":
        return folder
    root = folder.parent
    if not (root / ".git").exists():
        return root if any((root / p).is_file() for p in (
            "portal/catalog.js", "assets/portal/catalog.js", "portal/assets/catalog.js"
        )) else folder
    try:
        saved = json.loads((git_dir(root) / "deploy-to-github-source.json").read_text(encoding="utf-8"))
        source = (root / saved["source"]).resolve()
        if source.is_relative_to(root) and source.is_dir() and repository(source) == root:
            return source
    except (OSError, RuntimeError, ValueError, TypeError, KeyError):
        pass
    return root


ROOT = startup_source(APP_DIR)
ICON = Path(__file__).resolve().with_name("icon.png")
PREFERENCES = Path(os.environ.get("LOCALAPPDATA", Path.home())) / "GitHubDeploy" / "preferences.json"


def system_dark():
    try:
        import winreg
        key_path = r"Software\Microsoft\Windows\CurrentVersion\Themes\Personalize"
        with winreg.OpenKey(winreg.HKEY_CURRENT_USER, key_path) as key:
            return winreg.QueryValueEx(key, "AppsUseLightTheme")[0] == 0
    except (ImportError, OSError):
        return False


def paths(raw):
    return {os.fsdecode(part) for part in raw.split(b"\0") if part}


def normalize_rule(root, value):
    value = value.strip().strip('"')
    if not value or "://" in value:
        raise ValueError(tr('path_required'))
    supplied = Path(value)
    absolute = Path(os.path.abspath(root / supplied))
    try:
        relative = absolute.relative_to(root)
        absolute.resolve().relative_to(root.resolve())
    except ValueError:
        raise ValueError(tr('outside')) from None
    if not relative.parts or any(part.lower() == ".git" for part in relative.parts):
        raise ValueError(tr('subfolder'))
    return relative.as_posix()


def matches(path, rules):
    path = os.path.normcase(path).replace(os.sep, "/")
    return any(path == rule or path.startswith(rule + "/") for rule in rules)


@dataclass(frozen=True)
class Selection:
    allow: tuple
    deny: tuple
    entire_repo: bool
    scope: tuple = ()

    def includes(self, path):
        return (not self.scope or matches(path, self.scope)) and (self.entire_repo or matches(path, self.allow)) and not matches(path, self.deny)

    @classmethod
    def from_ui(cls, allow, deny, entire_repo, scope=""):
        def normalized(entries):
            return tuple(os.path.normcase(path).replace(os.sep, "/") for path in entries)

        prefix = scope + "/" if scope else ""
        return cls(
            normalized(prefix + path for path in allow),
            normalized(prefix + path for path in deny),
            entire_repo,
            normalized((scope,)) if scope else (),
        )


@dataclass(frozen=True)
class Destination:
    remote: str = REMOTE
    branch: str = BRANCH

    @property
    def ref(self):
        return f"refs/heads/{self.branch}"

    @property
    def label(self):
        return f"{self.remote}/{self.branch}"

    def validate(self, root):
        if not self.remote or self.remote.startswith("-") or "::" in self.remote:
            raise ValueError(tr('remote_required'))
        if not self.branch or self.branch.startswith("-"):
            raise ValueError(tr('branch_required'))
        git(root, "check-ref-format", self.ref)

    def current_commit(self, root):
        result = git(root, "ls-remote", self.remote, self.ref)
        return result.split()[0].decode() if result else None


@dataclass(frozen=True)
class Preview:
    base: str | None
    tree: str
    changes: tuple
    destination: Destination
    prefix: str = ""
    undo: str = ""
    adopted: tuple = ()
    overrides: int = 0
    skipped: int = 0


def entries(raw):
    tree = {}
    for line in raw.split(b"\0"):
        if line:
            metadata, name = line.split(b"\t", 1)
            mode, _, oid = metadata.split()
            tree[os.fsdecode(name)] = (mode, oid)
    return tree


def read_tree(root, ref):
    return entries(git(root, "ls-tree", "-rz", ref))


def read_receipts(root, destination):
    remote_url = destination.remote
    if remote_url in git(root, "remote").decode("utf-8").splitlines():
        remote_url = git(root, "remote", "get-url", "--push", remote_url).decode("utf-8").strip()
    key = sha256(f"{remote_url}\n{destination.ref}".encode()).hexdigest()[:20]
    file = git_dir(root) / f"deploy-to-github-receipts-{key}.json"
    try:
        return file, json.loads(file.read_text(encoding="utf-8"))
    except FileNotFoundError:
        return file, {}


def record_upload(root, preview, commit):
    file, receipts = read_receipts(root, preview.destination)
    published = read_tree(root, preview.tree)
    # A verified but unchanged file still belongs to the new source after publication.
    # Keep its original commit, so undo only acts on the paths actually changed.
    for path, prior in preview.adopted:
        row = receipts.get(path)
        if row and row == prior:
            receipts[path] = [row[0], row[1], preview.prefix]
    for _, path in preview.changes:
        entry = published.get(path)
        saved = [value.decode("ascii") for value in entry] if entry else None
        receipts[path] = [commit, saved, preview.prefix]
    with tempfile.TemporaryDirectory(prefix="deploy-receipt-", dir=file.parent) as temp:
        pending = Path(temp) / file.name
        pending.write_text(json.dumps(receipts, ensure_ascii=False), encoding="utf-8")
        pending.replace(file)


def create_preview(root, selection, destination=Destination(), to_root=False,
                   decision=None, interactive=False):
    if not selection.entire_repo and not selection.allow:
        raise ValueError(tr('scope_required'))
    destination.validate(root)
    prefix = selection.scope[0] + "/" if to_root and selection.scope else ""
    if repository(root) is None:
        git(root, "init", "-b", destination.branch)
    if git(root, "ls-files", "--unmerged"):
        raise RuntimeError(tr('merge_conflicts'))

    remote = destination.current_commit(root)
    if remote:
        git(root, "fetch", "--progress", "--no-tags", "--no-write-fetch-head", destination.remote, remote)
    empty = git(root, "mktree", data=b"").decode().strip()
    try:
        head_commit = git(root, "rev-parse", "--verify", "HEAD").decode().strip()
    except RuntimeError:
        head_commit = None
    head = head_commit or empty
    ancestor = empty
    if head_commit and remote:
        try:
            ancestor = git(root, "merge-base", head_commit, remote).decode().strip()
        except RuntimeError:
            pass

    work_changes = paths(git(root, "diff", "--no-renames", "--name-only", "-z", head))
    work_changes.update(paths(git(root, "ls-files", "--others", "--exclude-standard", "-z")))
    remote_tree = remote or empty
    selected = sorted(path for path in work_changes if selection.includes(path))

    with tempfile.TemporaryDirectory(prefix="github-deploy-", dir=git_dir(root)) as temp:
        env = {**os.environ, "GIT_INDEX_FILE": str(Path(temp) / "index")}
        git(root, "read-tree", head, env=env)
        if selected:
            pathspec = b"\0".join(os.fsencode(path) for path in selected) + b"\0"
            git(root, "--literal-pathspecs", "add", "-A", "--pathspec-from-file=-",
                "--pathspec-file-nul", env=env, data=pathspec)
        snapshot = git(root, "write-tree", env=env).decode().strip()

        original = read_tree(root, ancestor)
        head_entries = read_tree(root, head)
        _, records = read_receipts(root, destination)
        # Choices apply only to the exact files, target, selection and history reviewed.
        digest = sha256(json.dumps(records, sort_keys=True).encode()).digest()
        identity = (root, selection, destination, to_root, remote, head, snapshot, digest)
        if decision is None:
            decision = Decision(identity)
        elif decision.identity != identity:
            raise RuntimeError(tr('stale_selection'))
        receipts = {p: row for p, row in records.items()
                    if (row[2] if len(row) >= 3 else "") == prefix}

        @cache
        def use_receipt(commit):
            if not remote:
                return False
            try:
                remote_base = git(root, "merge-base", commit, remote).decode().strip()
            except RuntimeError:
                return False
            if ancestor == empty:
                return remote_base == commit
            return (remote_base == commit
                    and git(root, "merge-base", commit, ancestor).decode().strip() != commit)

        local = read_tree(root, snapshot)
        if prefix:
            # Slice the source component(s), keeping the case of all child names.
            depth = prefix.count("/")
            local = {p.split("/", depth)[depth]: entry for p, entry in local.items()
                     if selection.includes(p) and p.count("/") >= depth}
            original = {}
            head_entries = {}
        upstream = read_tree(root, remote_tree)
        adopted = ()
        if interactive and remote and selection.entire_repo:
            # Only offer a handover for an earlier root mapping with shared files.
            # Ignore old tombstones, unrelated files, different remote content and exclusions.
            groups = {}
            for path, row in records.items():
                if path in receipts or not row[1] or not selection.includes(prefix + path):
                    continue
                entry = upstream.get(path)
                if not entry or [value.decode("ascii") for value in entry] != row[1]:
                    continue
                if use_receipt(row[0]):
                    source = row[2] if len(row) >= 3 else ""
                    groups.setdefault(source, {})[path] = row
            groups = {src: group for src, group in groups.items()
                      if group.keys() & local.keys() and any(local.get(p) != upstream[p] for p in group)}
            if groups and decision.migrate is None:
                summary = tuple((src, len(group), len(group.keys() - local.keys()))
                                for src, group in sorted(groups.items()))
                return Review(decision, migration=summary)
            if decision.migrate:
                adopted = tuple((path, row) for group in groups.values() for path, row in group.items())
                receipts.update(adopted)

        changes = {}
        conflicts = []
        for path in sorted(original.keys() | local.keys() | receipts.keys()):
            if not selection.includes(prefix + path):
                continue
            old, new, current = original.get(path), local.get(path), upstream.get(path)
            receipt = receipts.get(path)
            if receipt and use_receipt(receipt[0]):
                saved = receipt[1]
                old = tuple(value.encode("ascii") for value in saved) if saved else None
            elif head_entries.get(path) == current:
                old = current
            if old == new or new == current:
                continue
            if current != old:
                conflicts.append(Conflict(path, new, current))
            else:
                changes[path] = new
        if conflicts and not decision.choices:
            if interactive:
                return Review(decision, conflicts=tuple(conflicts))
            raise RuntimeError(tr('collision') +
                               "\n".join(item.path for item in conflicts))
        choices = dict(decision.choices)
        if set(choices) != {item.path for item in conflicts} or any(
                value not in {"local", "remote"} for value in choices.values()):
            raise RuntimeError(tr('stale_files'))
        overrides = 0
        for item in conflicts:
            if choices[item.path] == "local":
                changes[item.path] = item.local
                overrides += 1
        skipped = len(conflicts) - overrides
        if not changes:
            return Preview(remote, remote_tree, (), destination, prefix, skipped=skipped)

        git(root, "read-tree", remote_tree, env=env)
        zero_oid = b"0" * len(remote_tree)
        index_info = []
        for path, new in sorted(changes.items(), key=lambda item: (item[1] is not None, item[0])):
            mode, oid = new or (b"0", zero_oid)
            index_info.append(mode + b" " + oid + b"\t" + os.fsencode(path) + b"\0")
        git(root, "update-index", "-z", "--index-info", env=env, data=b"".join(index_info))
        tree = git(root, "write-tree", env=env).decode().strip()
        result = read_tree(root, tree)
        actual = {path for path in upstream.keys() | result.keys() if upstream.get(path) != result.get(path)}
        if actual != changes.keys() or any(result.get(path) != new for path, new in changes.items()):
            raise RuntimeError(tr('file_folder'))
        labels = tuple(
            (code('deleted') if new is None else code('modified') if path in upstream else code('added'), path)
            for path, new in changes.items()
        )
        return Preview(remote, tree, labels, destination, prefix, adopted=adopted,
                       overrides=overrides, skipped=skipped)


def undo_preview(root, destination):
    destination.validate(root)
    if repository(root) is None:
        raise ValueError(tr('no_receipt'))
    _, receipts = read_receipts(root, destination)
    head = destination.current_commit(root)
    if not head or not any(entry[0] == head for entry in receipts.values()):
        raise RuntimeError(tr('tip_mismatch'))
    if destination.remote in git(root, "remote").decode().splitlines():
        urls = git(root, "remote", "get-url", "--push", "--all", destination.remote).splitlines()
        if urls != [git(root, "remote", "get-url", destination.remote).strip()]:
            raise RuntimeError(tr('url_mismatch'))
    git(root, "fetch", "--no-tags", "--no-write-fetch-head", destination.remote, head)
    previous, title = repo.previous_tree(root, head)
    current = read_tree(root, head)
    restored = read_tree(root, previous)
    paths = sorted(p for p in current.keys() | restored.keys() if current.get(p) != restored.get(p))
    if not paths or any(p not in receipts or receipts[p][0] != head for p in paths):
        raise RuntimeError(tr('missing_record'))
    labels = tuple((code('deleted') if p not in restored else code('restored') if p not in current else code('reverted'), p)
                   for p in paths)
    sample = receipts[paths[0]]
    return Preview(head, previous, labels, destination, sample[2] if len(sample) > 2 else "",
                   f"{head[:12]} · {title}")


def publish(root, preview, message):
    if not isinstance(preview, Preview) or not preview.changes:
        raise ValueError(tr('resolve_first'))
    destination = preview.destination
    remote = destination.current_commit(root)
    if remote != preview.base:
        raise RuntimeError(tr('remote_changed'))
    parents = ("-p", preview.base) if preview.base else ()
    commit = git(root, "commit-tree", preview.tree, *parents, "-m", message).decode().strip()
    git(root, "push", "--progress", destination.remote, f"{commit}:{destination.ref}")
    try:
        record_upload(root, preview, commit)
    except (ValueError, RuntimeError, OSError) as exc:
        return commit, tr('record_error', exc)
    return commit, None


class DeployWindow:
    def __init__(self, window, root, message):
        self.window = window
        self.source = root
        self.root = repository(root) or root
        self.config_path = self.settings_file()
        self.source_text = tk.StringVar(value=str(root))
        remote, branch, self.local_branch = repo.default_target(self.root if self.config_path else None)
        self.remote = tk.StringVar(value=remote)
        self.branch = tk.StringVar(value=branch)
        self.jobs = Queue()
        self.log_lines = Queue()
        self.preferences = ui.load_preferences(PREFERENCES)
        set_language(self.preferences["language"])
        self.captions = []
        self.rule_panels = {}
        self.log_history = []
        self.dark = None
        self.busy = False
        self.preview = None
        self.reviewed_rules = None
        self.lists = {}
        self.all_files = tk.BooleanVar(value=False)
        self.to_root = tk.BooleanVar(value=False)
        self.message = tk.StringVar(value=message or tr("default_message"))
        self.default_message = not message
        self.message.trace_add("write", self.message_edited)
        self.status = ui.Caption(window, tr("initial_status"))

        window.title(tr('app'))
        self.app_icon = tk.PhotoImage(master=window, file=str(ICON))
        window.iconphoto(True, self.app_icon, self.app_icon.subsample(4), self.app_icon.subsample(8),
                         self.app_icon.subsample(16))
        ui.fit_window(window, self.preferences["geometry"])
        window.protocol("WM_DELETE_WINDOW", self.close)
        self.style = ttk.Style(window)
        self.style.theme_use("clam")
        self.style.configure(".", font="TkDefaultFont")
        self.setup_checkbutton()
        ui.set_fonts(window, self.preferences["font_size"])
        window.bind_class("Toplevel", "<Map>", self.paint_window, add="+")
        window.bind("<Map>", lambda e: ui.title_bar(window, self.dark) if e.widget is window else None, add="+")
        body = ui.scroll_body(window)
        body.columnconfigure((0, 1), weight=1)
        body.rowconfigure(5, weight=2)
        body.rowconfigure(7, weight=1)
        source_bar = ttk.Frame(body)
        source_bar.grid(row=0, columnspan=2, sticky="ew", pady=(0, 6))
        ttk.Label(source_bar, textvariable=self.caption('source')).pack(side="left")
        ttk.Entry(source_bar, textvariable=self.source_text, state="readonly").pack(side="left", fill="x", expand=True, padx=8)
        self.source_button = ttk.Button(source_bar, textvariable=self.caption('choose'), command=self.choose_source)
        self.source_button.pack(side="left")
        self.folder_button = ttk.Button(source_bar, textvariable=self.caption('whole_folder'), command=partial(self.choose_source, True))
        self.folder_button.pack(side="left", padx=(6, 0))
        self.settings_button = ttk.Button(source_bar, textvariable=self.caption("preferences"),
                                          command=partial(ui.settings, self))
        self.settings_button.pack(side="right", padx=(12, 0))
        target_bar = ttk.Frame(body)
        target_bar.grid(row=1, columnspan=2, sticky="ew")
        ttk.Label(target_bar, textvariable=self.caption('target')).pack(side="left")
        self.remote_entry = ttk.Entry(target_bar, textvariable=self.remote)
        self.remote_entry.pack(side="left", fill="x", expand=True, padx=8)
        ttk.Label(target_bar, textvariable=self.caption('branch')).pack(side="left")
        self.branch_entry = ttk.Entry(target_bar, textvariable=self.branch, width=14)
        self.branch_entry.pack(side="left", padx=(8, 0))
        self.collab_button = ttk.Button(target_bar, textvariable=self.caption('collaborate'), command=self.collaborate)
        self.collab_button.pack(side="right", padx=(8, 0))
        self.rule_panel(body, 0, 'allow')
        self.rule_panel(body, 1, 'deny')
        scope_bar = ttk.Frame(body)
        scope_bar.grid(row=3, columnspan=2, sticky="ew", pady=(0, 8))
        self.scope_switch = ttk.Checkbutton(
            scope_bar, textvariable=self.caption('all'), variable=self.all_files,
            command=self.selection_changed,
        )
        self.scope_switch.pack(side="left")
        self.mapping_switch = ttk.Checkbutton(
            scope_bar, textvariable=self.caption('map'), variable=self.to_root,
            command=self.selection_changed)
        self.mapping_switch.pack(side="left", padx=12)
        self.undo_button = ttk.Button(scope_bar, textvariable=self.caption('undo'), command=self.review_undo)
        self.undo_button.pack(side="right")
        title_bar = ttk.Frame(body)
        title_bar.grid(row=4, columnspan=2, sticky="ew")
        ttk.Label(title_bar, textvariable=self.caption('preview_title')).pack(side="left")
        self.totals = tk.StringVar()
        ttk.Label(title_bar, textvariable=self.totals).pack(side="right")
        preview_frame = ttk.Frame(body)
        preview_frame.grid(row=5, columnspan=2, sticky="nsew", pady=(4, 8))
        self.output = ttk.Treeview(preview_frame, columns=("action", "path"), show="headings", height=2)
        self.output.heading("action", text=tr('action'))
        self.output.heading("path", text=tr('remote_path'))
        self.output.column("action", width=130, stretch=False)
        self.output.column("path", width=520)
        scroll = ttk.Scrollbar(preview_frame, orient="vertical", command=self.output.yview)
        self.output.configure(yscrollcommand=scroll.set)
        scroll.pack(side="right", fill="y")
        self.output.pack(fill="both", expand=True)
        log_header = ttk.Frame(body)
        log_header.grid(row=6, columnspan=2, sticky="ew")
        ttk.Label(log_header, textvariable=self.caption('log')).pack(side="left")
        ttk.Button(log_header, textvariable=self.caption('clear'), command=self.clear_log).pack(side="right")
        log_frame = ttk.Frame(body)
        log_frame.grid(row=7, columnspan=2, sticky="nsew", pady=(4, 10))
        self.log_view = tk.Text(log_frame, state="disabled", wrap="char", height=2,
                                font="TkFixedFont", width=32, padx=8, pady=5, relief="flat", borderwidth=1)
        log_scroll = ttk.Scrollbar(log_frame, orient="vertical", command=self.log_view.yview)
        self.log_view.configure(yscrollcommand=log_scroll.set)
        log_scroll.pack(side="right", fill="y")
        self.log_view.pack(fill="both", expand=True)
        footer = ttk.Frame(body)
        footer.grid(row=8, columnspan=2, sticky="ew")
        ttk.Label(footer, textvariable=self.caption('message')).pack(side="left")
        ttk.Entry(footer, textvariable=self.message).pack(side="left", fill="x", expand=True, padx=8)
        self.review_button = ttk.Button(footer, textvariable=self.caption('preview'), command=self.review)
        self.review_button.pack(side="left", padx=(0, 8))
        self.push_button = ttk.Button(footer, text=tr('upload'), command=self.upload, state="disabled")
        self.push_button.pack(side="left")
        ttk.Label(body, textvariable=self.status, wraplength=710).grid(row=9, columnspan=2, sticky="w", pady=(8, 0))
        window.bind("<Destroy>", self._cancel_updates, add="+")
        self.watch_theme()
        self.load()
        self.update_mapping()
        self.saved_settings = (self.config_path, self.settings())
        self.highlight_changed()
        for field in (self.remote, self.branch):
            field.trace_add("write", self.target_changed)
        self._poll_id = window.after(100, self.poll)

    def setup_checkbutton(self):
        # Keep the native checkbutton bindings, replacing only clam's X indicator.
        size = max(16, round(self.window.winfo_fpixels("12p")))
        self.unchecked = tk.PhotoImage(master=self.window, width=size + 6, height=size)
        self.checked = tk.PhotoImage(master=self.window, width=size + 6, height=size)
        self.style.element_create("Tick.indicator", "image", self.unchecked,
                                  ("selected", self.checked))
        self.style.layout("TCheckbutton", [
            ("Checkbutton.padding", {"sticky": "nswe", "children": [
                ("Tick.indicator", {"side": "left", "sticky": ""}),
                ("Checkbutton.focus", {"side": "left", "children": [
                    ("Checkbutton.label", {"sticky": "nswe"}),
                ]}),
            ]}),
        ])

    def draw_checkbutton(self, field, outline, accent):
        size = self.checked.height()
        self.unchecked.put(outline, to=(0, 0, size, size))
        self.unchecked.put(field, to=(1, 1, size - 1, size - 1))
        self.checked.put(accent, to=(0, 0, size, size))
        # The short and long strokes meet near the lower left of a 16-unit grid.
        scale = size / 16
        for x in range(round(3 * scale), round(13 * scale)):
            y = 10.5 * scale - abs(x + 0.5 - 6.5 * scale)
            self.checked.put("#ffffff", to=(x, round(y - 1.5 * scale), x + 1, round(y + 1.5 * scale)))

    def _cancel_updates(self, event):
        if event.widget is self.window:
            for key in ("_theme_id", "_poll_id"):
                timer = getattr(self, key, None)
                if timer is not None:
                    self.window.after_cancel(timer)

    def watch_theme(self):
        self.apply_theme()
        self._theme_id = self.window.after(1500, self.watch_theme)

    def message_edited(self, *_):
        self.default_message = False

    def caption(self, key):
        value = ui.Caption(self.window, tr(key))
        self.captions.append(value)
        return value

    def change_preference(self, key, value):
        if value == self.preferences[key]:
            return
        self.preferences[key] = value
        if key == "language":
            set_language(value)
            self.refresh_language()
        elif key == "font_size":
            ui.set_fonts(self.window, value)
        elif key == "theme":
            self.apply_theme()
        self.window.event_generate("<<LayoutChanged>>", when="tail")
        try:
            ui.save_preferences(PREFERENCES, self.preferences)
        except OSError:
            self.status.set(tr("save_error"))

    def refresh_language(self):
        self.window.title(tr("app"))
        for var in self.captions:
            var.refresh()
        for key, panel in self.rule_panels.items():
            panel.configure(text=tr(key))
        self.output.heading("action", text=tr("action"))
        self.output.heading("path", text=tr("remote_path"))
        undo = self.preview and self.preview.undo
        self.push_button.configure(text=tr("confirm_revert" if undo else "upload"))
        if self.default_message:
            self.message.set(tr("default_message"))
            self.default_message = True
        if self.preview:
            for item, (action, _) in zip(self.output.get_children(), self.preview.changes):
                self.output.set(item, "action", action_label(action))
            if not undo:
                self.totals.set(summary(self.preview))
        self.status.refresh()
        self.write_log(self.log_history, replace=True)

    def paint_window(self, event):
        if isinstance(event.widget, tk.Toplevel) and self.dark is not None:
            ui.paint(event.widget, self.dark, *self.palette)

    def apply_theme(self):
        mode = self.preferences["theme"]
        dark = system_dark() if mode == "system" else mode == "dark"
        if self.dark == dark:
            return
        self.dark = dark
        if dark:
            surface, field, text, border, hover, selected, muted = (
                "#1b222b", "#111820", "#ecf2f8", "#405064", "#314258", "#24578a", "#aeb9c5",
            )
        else:
            surface, field, text, border, hover, selected, muted = (
                "#f2f5f9", "#ffffff", "#18283a", "#b6c6d8", "#dce9f6", "#2b5f96", "#53657a",
            )
        self.window.configure(background=surface)
        style = self.style
        self.draw_checkbutton(field, muted, "#3279c5" if dark else selected)
        style.configure(".", background=surface, foreground=text, bordercolor=border,
                        fieldbackground=field, lightcolor=border, darkcolor=border, troughcolor=field,
                        selectbackground=selected, selectforeground="#ffffff", focuscolor=selected)
        style.configure("TButton", width=0, padding=5)
        for scrollbar in ("Vertical.TScrollbar", "Horizontal.TScrollbar"):
            style.configure(scrollbar, arrowcolor=text)
        style.configure("Theme.TButton", anchor="center", padding=(10, 5))
        style.map("Theme.TButton", background=[("selected", selected), ("active", hover)],
                  foreground=[("selected", "#ffffff")], focuscolor=[("selected", "#ffffff")],
                  bordercolor=[("selected", selected)], lightcolor=[("selected", selected)],
                  darkcolor=[("selected", selected)])
        style.configure("TEntry", padding=(5, 4), insertcolor=text)
        style.configure("Treeview", background=field, foreground=text, fieldbackground=field)
        for widget_style in ("TButton", "TCheckbutton", "Treeview.Heading", "Vertical.TScrollbar", "Horizontal.TScrollbar"):
            style.map(widget_style, background=[("active", hover)], foreground=[("disabled", muted)])
        style.map("TEntry", fieldbackground=[("readonly", field), ("disabled", surface)],
                  foreground=[("disabled", muted)])
        style.map("Treeview", background=[("selected", selected)], foreground=[("selected", "#ffffff")])
        self.palette = surface, field, text, border, selected
        ui.paint(self.window, dark, *self.palette)

    def clear_log(self):
        self.log_history.clear()
        self.write_log([], replace=True)

    def append_log(self):
        batch = []
        for _ in range(500):
            try:
                batch.append(self.log_lines.get_nowait())
            except Empty:
                break
        if not batch:
            return
        self.log_history.extend(batch)
        self.write_log(batch)

    def write_log(self, batch, replace=False):
        position, end = self.log_view.yview()
        follow = end >= .99
        self.log_view.configure(state="normal")
        if replace:
            self.log_view.delete("1.0", "end")
        if batch:
            self.log_view.insert("end", "\n".join(map(render, batch)) + "\n")
        if follow:
            self.log_view.see("end")
        elif replace:
            self.log_view.yview_moveto(position)
        self.log_view.configure(state="disabled")

    def rule_panel(self, body, column, label):
        panel = ttk.LabelFrame(body, text=tr(label), padding=8)
        self.rule_panels[label] = panel
        panel.grid(row=2, column=column, sticky="nsew", padx=(0, 6) if column == 0 else (6, 0), pady=10)
        panel.columnconfigure(0, weight=1)
        value = tk.StringVar()
        field = ttk.Entry(panel, textvariable=value)
        field.grid(row=0, column=0, sticky="ew", padx=(0, 5))
        add_input = lambda: self.add_rules(column, (value.get(),), value)
        field.bind("<Return>", lambda event: add_input())
        ttk.Button(panel, textvariable=self.caption('add'), command=add_input).grid(row=0, column=1)
        list_frame = ttk.Frame(panel)
        list_frame.grid(row=1, columnspan=2, sticky="ew", pady=6)
        box = tk.Listbox(list_frame, height=4, selectmode="extended", exportselection=False)
        scroll = ttk.Scrollbar(list_frame, orient="vertical", command=box.yview)
        box.configure(yscrollcommand=scroll.set)
        scroll.pack(side="right", fill="y")
        box.pack(fill="x", expand=True)
        self.lists[column] = box
        if column == 0:
            box.bind("<<ListboxSelect>>", self.highlight_changed)
        bar = ttk.Frame(panel)
        bar.grid(row=2, columnspan=2, sticky="w")
        ttk.Button(bar, textvariable=self.caption('files'), command=partial(self.choose, column, False)).pack(side="left")
        ttk.Button(bar, textvariable=self.caption('folders'), command=partial(self.choose, column, True)).pack(side="left", padx=4)
        ttk.Button(bar, textvariable=self.caption('remove'), command=partial(self.remove, column)).pack(side="left")
        if column == 0:
            self.review_selected = ttk.Button(bar, textvariable=self.caption('preview_selected'), command=partial(self.review, "selected"), state="disabled")
            self.review_selected.pack(side="left", padx=(4, 0))
            ttk.Label(panel, textvariable=self.caption('include_hint')).grid(
                row=3, columnspan=2, sticky="w", pady=(5, 0),
            )
        else:
            self.review_exclusions = ttk.Button(
                bar, textvariable=self.caption('preview_excluded'), command=partial(self.review, "outside_blacklist"), state="disabled",
            )
            self.review_exclusions.pack(side="left", padx=(4, 0))
            ttk.Label(panel, textvariable=self.caption('exclude_hint')).grid(
                row=3, columnspan=2, sticky="w", pady=(5, 0),
            )

    def choose(self, column, directory):
        if self.busy:
            return
        if directory:
            value = filedialog.askdirectory(parent=self.window, initialdir=self.source)
            selected = (value,) if value else ()
        else:
            selected = filedialog.askopenfilenames(parent=self.window, initialdir=self.source)
        self.add_rules(column, selected)

    def add_rules(self, column, values, clear=None):
        if self.busy or not values:
            return
        try:
            normalized = [normalize_rule(self.source, value) for value in values]
        except ValueError as exc:
            ui.showerror(tr('invalid_path'), str(exc), parent=self.window)
            return
        box = self.lists[column]
        existing = set(box.get(0, "end"))
        for value in dict.fromkeys(normalized):
            if value not in existing:
                box.insert("end", value)
        if clear is not None:
            clear.set("")
        self.selection_changed()

    def remove(self, column):
        if self.busy:
            return
        box = self.lists[column]
        for index in reversed(box.curselection()):
            box.delete(index)
        self.selection_changed()

    def settings_file(self):
        if repository(self.source) is None:
            return None
        relative = self.source.relative_to(self.root)
        suffix = "" if not relative.parts else "-" + sha256(os.fsencode(relative.as_posix())).hexdigest()[:16]
        return git_dir(self.root) / f"deploy-to-github{suffix}.json"

    def collaborate(self):
        if self.busy:
            return
        if repository(self.source) != self.root:
            ui.showinfo(tr('collaboration'), tr('choose_repo'), parent=self.window)
            return
        self.target_changed()
        self.status.set(tr('repo_scope'))
        CollaborationWindow(self)

    def branch_changed(self, branch):
        if branch.local != self.local_branch:
            self.local_branch = branch.local
            self.remote.set(branch.remote)
            self.branch.set(branch.target or BRANCH)
            self.save()

    def choose_source(self, entire_folder=False):
        value = filedialog.askdirectory(parent=self.window, initialdir=self.source)
        if not value:
            return
        self.save()
        self.source = Path(value).resolve()
        self.root = repository(self.source) or self.source
        self.config_path = self.settings_file()
        self.source_text.set(str(self.source))
        for box in self.lists.values():
            box.delete(0, "end")
        self.all_files.set(False)
        self.to_root.set(False)
        remote, branch, self.local_branch = repo.default_target(self.root if self.config_path else None)
        self.remote.set(remote)
        self.branch.set(branch)
        self.load()
        self.update_mapping()
        self.saved_settings = (self.config_path, self.settings())
        if entire_folder:
            self.all_files.set(True)
        self.selection_changed()

    def update_mapping(self):
        if self.source == self.root:
            self.to_root.set(False)
            self.mapping_switch.state(["disabled"])
        else:
            self.mapping_switch.state(["!disabled"])

    def selected_rules(self):
        box = self.lists[0]
        return tuple(box.get(index) for index in box.curselection())

    def highlight_changed(self, _event=None):
        selected = self.selected_rules()
        self.review_selected.configure(state="normal" if selected and not self.busy else "disabled")
        has_exclusions = bool(self.lists[1].size())
        self.review_exclusions.configure(state="normal" if has_exclusions and not self.busy else "disabled")
        if not self.busy and self.reviewed_rules is not None and selected != self.reviewed_rules:
            self.target_changed()
            self.status.set(tr('selection_changed'))

    def target_changed(self, *_):
        self.preview = None
        self.reviewed_rules = None
        self.push_button.configure(state="disabled", text=tr('upload'))
        self.totals.set("")
        rows = self.output.get_children()
        if rows:
            self.output.delete(*rows)

    def load(self):
        if not self.config_path or not self.config_path.is_file():
            return
        try:
            config = json.loads(self.config_path.read_text(encoding="utf-8"))
            for column, key in enumerate(("allow", "deny")):
                for value in config[key]:
                    self.lists[column].insert("end", normalize_rule(self.source, value))
            self.all_files.set(config["entire_repo"])
            self.to_root.set(bool(config.get("to_root", False)))
            if not config.get("local_branch") or config["local_branch"] == self.local_branch:
                remote = config.get("remote", self.remote.get())
                if remote != REMOTE or REMOTE in git(self.root, "remote").decode().splitlines():
                    self.remote.set(remote)
                    self.branch.set(config.get("branch", self.branch.get()))
        except (OSError, ValueError, KeyError, TypeError) as exc:
            self.status.set(tr('load_rules', exc))

    def settings(self):
        return {
            "allow": self.lists[0].get(0, "end"),
            "deny": self.lists[1].get(0, "end"),
            "entire_repo": self.all_files.get(),
            "to_root": self.to_root.get(),
            "remote": self.remote.get().strip(),
            "branch": self.branch.get().strip(),
            "local_branch": self.local_branch,
        }

    def save(self):
        config = self.settings()
        if self.config_path is None or self.saved_settings == (self.config_path, config):
            return config
        try:
            self.config_path.write_text(json.dumps(config, ensure_ascii=False, indent=2), encoding="utf-8")
            self.saved_settings = (self.config_path, config)
        except OSError as exc:
            self.status.set(tr('save_rules', exc))
        return config

    def selection_changed(self):
        self.target_changed()
        self.highlight_changed()
        config = self.save()
        if config["deny"]:
            self.status.set(tr('rules_changed'))
        else:
            self.status.set(tr('review_rules'))

    def review(self, mode="configured"):
        selected = self.selected_rules() if mode == "selected" else None
        if mode == "selected" and not selected:
            return
        config = self.save()
        allow = selected if selected is not None else config["allow"]
        deny = config["deny"]
        if mode == "outside_blacklist" and not deny:
            return
        entire = selected is None and (
            mode == "outside_blacklist" or config["entire_repo"] or (not allow and bool(deny))
        )
        relative = self.source.relative_to(self.root)
        selection = Selection.from_ui(
            allow, deny, entire,
            relative.as_posix() if relative.parts else "",
        )
        destination = Destination(config["remote"], config["branch"])
        if self.config_path is None and (allow or entire) and destination.remote:
            if not ui.askyesno(tr('init'), tr('init_prompt', self.source), parent=self.window):
                return
        self.target_changed()
        self.reviewed_rules = selected
        if selected is not None:
            scope = tr('selected', len(selected))
            self.log_lines.put(tr('join', tr('selected_paths'), ", ".join(selected)))
        elif entire and deny:
            scope = tr('excluded_scope')
            self.log_lines.put(tr('join', tr('excluded_paths'), ", ".join(deny)))
        elif entire:
            scope = tr('whole')
        else:
            scope = tr('included')
        if config["to_root"]:
            scope = tr('join', scope, tr('root_suffix'))
        elif relative.parts:
            scope = tr('join', scope, tr('path_suffix', relative.as_posix()))
        self.log_lines.put(tr("source_scope", self.source, scope))
        self.start(
            create_preview, (self.root, selection, destination, config["to_root"], None, True),
            partial(self.show_preview, scope),
            tr('fetch_preview'),
        )

    def show_preview(self, scope, preview):
        if isinstance(preview, Review):
            self.preview = None
            self.status.set(tr('check_source') if preview.migration else tr('choose_version'))
            decision = ResolveDialog(self.window, preview).ask()
            if decision is None:
                self.status.set(tr('cancelled'))
                return
            root, selection, destination, to_root, *_ = decision.identity
            if root != self.root or destination != Destination(self.remote.get().strip(), self.branch.get().strip()):
                self.status.set(tr('target_changed'))
                return
            self.start(create_preview, (root, selection, destination, to_root, decision, True),
                       partial(self.show_preview, scope), tr('recheck'))
            return
        self.preview = preview
        self.config_path = self.settings_file()
        self.save()
        for action, path in preview.changes:
            self.output.insert("", "end", values=(action_label(action), path))
        if preview.undo:
            self.push_button.configure(text=tr('confirm_revert'))
            self.status.set(tr('revert_summary', preview.undo, len(preview.changes)))
            return
        self.totals.set(summary(preview))
        self.status.set(tr('preview_count', scope, len(preview.changes)) if preview.changes else
                        tr('nothing'))

    def review_undo(self):
        self.target_changed()
        destination = Destination(self.remote.get().strip(), self.branch.get().strip())
        self.start(undo_preview, (self.root, destination), partial(self.show_preview, tr('revert_preview')),
                   tr('check_record'))

    def upload(self):
        if not self.preview:
            return
        preview = self.preview
        if preview.undo:
            removed = sum(action == code('deleted') for action, _ in preview.changes)
            prompt = tr('revert_prompt', repo.redact(preview.destination.label), preview.undo,
                        len(preview.changes), removed)
            if ui.askyesno(tr('revert_title'), prompt, default="no", parent=self.window):
                self.start(publish, (self.root, preview, "Revert upload " + preview.base),
                           self.show_success, tr('reverting'))
            return
        message = self.message.get().strip()
        if not message:
            ui.showerror(tr('empty_message'), tr('need_message'), parent=self.window)
            return
        source = tr('strip_prefix') if preview.prefix else tr('keep_prefix')
        prompt = tr('upload_prompt', len(preview.changes), repo.redact(preview.destination.label),
                    self.source, source, summary(preview))
        if ui.askyesno(tr('confirm_upload'), prompt, default="no", parent=self.window):
            self.start(publish, (self.root, self.preview, message), self.show_success, tr('uploading'))

    def show_success(self, result):
        commit, warning = result
        preview = self.preview
        self.target_changed()
        action = tr('reverted_ok') if preview.undo else tr('uploaded')
        self.status.set(tr("result", action, commit[:12], preview.destination.branch))
        if not preview.undo and APP_DIR.name == "deploy-to-github" and self.root == APP_DIR.parent:
            try:
                saved = {"source": self.source.relative_to(self.root).as_posix()}
                (git_dir(self.root) / "deploy-to-github-source.json").write_text(
                    json.dumps(saved, ensure_ascii=False), encoding="utf-8")
            except OSError as exc:
                self.log_lines.put(tr('source_save_failed', exc))
        if warning:
            ui.showwarning(tr('records'), warning, parent=self.window)

    def start(self, fn, args, handler, status):
        self.busy = True
        self.status.set(status)
        self.settings_button.configure(state="disabled")
        self.review_button.configure(state="disabled")
        self.review_selected.configure(state="disabled")
        self.review_exclusions.configure(state="disabled")
        for box in self.lists.values():
            box.configure(state="disabled")
        for control in (self.scope_switch, self.mapping_switch, self.undo_button, self.source_button, self.folder_button, self.remote_entry, self.branch_entry, self.collab_button):
            control.configure(state="disabled")
        self.push_button.configure(state="disabled")

        self.log_lines.put(tr("log_line", status))

        def work():
            token = GIT_LOG.set(self.log_lines.put)
            try:
                self.jobs.put((handler, fn(*args), None))
            except Exception as exc:
                self.log_lines.put(exc.args[0] if exc.args and isinstance(exc.args[0], Message) else str(exc))
                self.jobs.put((handler, None, exc))
            finally:
                GIT_LOG.reset(token)

        Thread(target=work, daemon=True).start()

    def poll(self):
        self.append_log()
        try:
            handler, result, error = self.jobs.get_nowait()
        except Empty:
            pass
        else:
            self.busy = False
            self.settings_button.configure(state="normal")
            self.review_button.configure(state="normal")
            for box in self.lists.values():
                box.configure(state="normal")
            self.highlight_changed()
            for control in (self.scope_switch, self.mapping_switch, self.undo_button, self.source_button, self.folder_button, self.remote_entry, self.branch_entry, self.collab_button):
                control.configure(state="normal")
            if self.source == self.root:
                self.mapping_switch.state(["disabled"])
            if error is not None:
                self.preview = None
                self.config_path = self.settings_file()
                self.status.set(tr('failed'))
                ui.showerror(tr('app'), str(error), parent=self.window)
            else:
                handler(result)
            if self.preview and self.preview.changes:
                self.push_button.configure(state="normal")
        self._poll_id = self.window.after(100, self.poll)

    def close(self):
        if self.busy:
            ui.showinfo(tr('busy'), tr('wait_close'), parent=self.window)
            return
        self.save()
        self.window.destroy()


if __name__ == "__main__":
    window = tk.Tk()
    window.withdraw()
    startup = ui.load_preferences(PREFERENCES)
    dark_start = system_dark() if startup["theme"] == "system" else startup["theme"] == "dark"
    window.configure(background="#1b222b" if dark_start else "#f2f5f9")
    set_language(startup["language"])
    try:
        args = sys.argv[1:]
        collaboration = len(args) >= 2 and args[0] == "--collab"
        source = Path(args[1]).resolve() if collaboration else ROOT
        if collaboration and not repository(source):
            raise RuntimeError(tr('repo_required', source))
        message = " ".join(args[2:] if collaboration else args)
        app = DeployWindow(window, source, message)
        window.update_idletasks()
        ui.title_bar(window, app.dark)
        window.deiconify()
        if collaboration:
            window.after_idle(app.collaborate)
    except (OSError, RuntimeError) as error:
        window.withdraw()
        ui.showerror(tr('startup_error'), str(error), parent=window)
        window.destroy()
        sys.exit(1)
    window.mainloop()
