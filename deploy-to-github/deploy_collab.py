"""Branch-based Git workflow, independent of the upload window's file filters."""

from dataclasses import replace
from functools import partial
from queue import Empty, Queue
from threading import Thread
import tkinter as tk
from tkinter import font, ttk

import deploy_ui as ui

from deploy_i18n import tr, action_label
import deploy_git as repo


TABS = {
    "work": 'work', "staged": 'staged', "incoming": 'incoming', "outgoing": 'outgoing',
    "files": 'remote_files', "risks": 'risks', "branches": 'branch',
}
PAGE = 500


class CollaborationWindow:
    def __init__(self, owner):
        self.owner = owner
        self.root = owner.root
        self.view = None
        self.busy = False
        self.win = win = tk.Toplevel(owner.window)
        win.withdraw()
        win.title(tr('collab_title', self.root.name))
        win.transient(owner.window)
        win.protocol("WM_DELETE_WINDOW", self.close)

        self.tab = tk.StringVar(win, "work")
        self.query = tk.StringVar(win)
        self.message = tk.StringVar(win)
        self.branch_name = tk.StringVar(win)
        self.state = tk.StringVar(win)
        self.remote = tk.StringVar(win)
        self.target = tk.StringVar(win)
        self.summary = tk.StringVar(win)
        self.hint = tk.StringVar(win)
        self.buttons = {}
        self.refs = {}
        self.rows = []
        self.visible = 0
        self.selected_button = None
        self.font = font.nametofont("TkDefaultFont", root=win)

        body = ui.scroll_body(win)
        self.location = ttk.Label(body, text=tr('repo_path', self.root), wraplength=840)
        self.location.pack(anchor="w")
        target = ttk.Frame(body)
        target.pack(fill="x", pady=(10, 0))
        ttk.Label(target, text=tr('remote_name')).pack(side="left")
        self.remote_entry = ttk.Entry(target, textvariable=self.remote)
        self.remote_entry.pack(side="left", fill="x", expand=True, padx=8)
        ttk.Label(target, text=tr('target_branch')).pack(side="left")
        self.target_entry = ttk.Entry(target, textvariable=self.target, width=20)
        self.target_entry.pack(side="left", padx=8)
        self.apply_button = ttk.Button(target, text=tr('apply_fetch'), command=self.apply_target)
        self.apply_button.pack(side="left")
        self.auto_button = ttk.Button(target, text=tr('reset_auto'), command=self.restore_target)
        self.auto_button.pack(side="left", padx=(6, 0))
        self.target_controls = (self.remote_entry, self.target_entry, self.apply_button, self.auto_button)
        for field in (self.remote_entry, self.target_entry):
            field.bind("<Return>", lambda _: self.apply_target())
        for value in (self.remote, self.target):
            value.trace_add("write", self.target_edited)
        top = ttk.Frame(body)
        top.pack(fill="x", pady=(8, 4))
        ttk.Label(top, textvariable=self.summary, font="TkHeadingFont",
                  wraplength=390).pack(side="left")
        for key, title, command in (
            ("push", tr('push'), self.push), ("pull", tr('pull'), self.pull),
            ("fetch", tr('fetch'), self.fetch), ("refresh", tr('refresh'), self.refresh),
        ):
            button = ttk.Button(top, text=title, command=command)
            button.pack(side="right", padx=(5, 0))
            self.buttons[key] = button
        ttk.Label(body, textvariable=self.hint, wraplength=840).pack(anchor="w", pady=(0, 12))
        tabs = ttk.Frame(body)
        tabs.pack(fill="x")
        self.tabs = {}
        for key, title in TABS.items():
            button = ttk.Radiobutton(tabs, text=tr(title), value=key, variable=self.tab,
                                     style="Theme.TButton", command=self.redraw)
            button.pack(side="left")
            self.tabs[key] = button

        search = ttk.Frame(body)
        search.pack(fill="x", pady=8)
        ttk.Label(search, text=tr('filter')).pack(side="left")
        self.search = ttk.Entry(search, textvariable=self.query, width=32)
        self.search.pack(side="left", padx=6)
        self.query.trace_add("write", lambda *_: self.filter_rows())
        self.count = ttk.Label(search)
        self.count.pack(side="left", padx=4)
        self.more = ttk.Button(search, text=tr('more'), command=self.append_page)
        self.more.pack(side="right")
        self.footer = ttk.Frame(body)
        ttk.Label(body, textvariable=self.state, wraplength=840).pack(side="bottom", anchor="w", pady=(8, 0))
        self.footer.pack(side="bottom", fill="x", pady=(10, 0))
        frame = ttk.Frame(body)
        frame.pack(fill="both", expand=True)
        frame.rowconfigure(0, weight=1)
        frame.columnconfigure(0, weight=1)
        self.table = ttk.Treeview(frame, height=6, show="headings", selectmode="extended")
        self.table.grid(row=0, column=0, sticky="nsew")
        for orient, axis, row, column, sticky in (
            ("vertical", "y", 0, 1, "ns"), ("horizontal", "x", 1, 0, "ew"),
        ):
            scroll = ttk.Scrollbar(frame, orient=orient, command=getattr(self.table, axis + "view"))
            scroll.grid(row=row, column=column, sticky=sticky)
            self.table.configure(**{axis + "scrollcommand": scroll.set})
        self.table.bind("<<TreeviewSelect>>", self.selection)
        ui.show_popup(win, owner.window, 1120, 750, (780, 530))
        win.grab_set()
        self.refresh()

    def close(self):
        if self.busy:
            ui.showinfo(tr('busy'), tr('wait_git'), parent=self.win)
            return
        self.win.destroy()

    def target_edited(self, *_):
        if self.busy or not self.view:
            return
        self.update_header()
        if self.pending():
            self.state.set(tr('pending_target'))
        else:
            self.state.set(tr('using_target'))

    def pending(self):
        branch = self.view.branch
        return (self.remote.get().strip(), self.target.get().strip()) != (branch.remote, branch.target)

    def apply_target(self):
        self.run(tr('fetch_branch'), target=(self.remote.get(), self.target.get()),
                 done=tr('manual_until'))

    def restore_target(self):
        self.run(tr('restore_auto'), reset=True, done=tr('using_cache'))

    def run(self, title, action=None, *, tab=None, done="", target=None, reset=False):
        if self.busy:
            return
        if action and self.view and self.pending():
            self.state.set(tr('apply_first'))
            return
        self.busy = True
        self.state.set(title + "…")
        for button in (*self.buttons.values(), *self.target_controls, *self.tabs.values(), *self.footer.winfo_children()):
            button.state(["disabled"])
        self.search.state(["disabled"])
        self.more.state(["disabled"])
        results = Queue()
        log = self.owner.log_lines.put
        previous = self.view.branch if self.view else None

        def work():
            token = repo.GIT_LOG.set(log)
            result, warning, error = None, "", None
            manual = previous.manual if previous and not reset else None
            try:
                if target is not None:
                    manual = repo.manual_target(self.root, *target)
                elif action:
                    warning = action() or ""
                    if manual and action.func == repo.push_branch:
                        manual = replace(manual, commit=previous.head)
                    if action.func == repo.switch_branch:
                        manual = None
            except Exception as exc:
                error = exc
            try:
                result = repo.status(self.root, manual)
            except Exception as exc:
                error = error or exc
            finally:
                repo.GIT_LOG.reset(token)
                results.put((result, warning, error))

        def finish():
            try:
                view, warning, error = results.get_nowait()
            except Empty:
                self.win.after(100, finish)
                return
            self.view = view
            if view and not (error and target is not None):
                self.remote.set(view.branch.remote)
                self.target.set(view.branch.target)
            self.busy = False
            for field in self.target_controls:
                field.state(["!disabled"])
            self.buttons["refresh"].state(["!disabled"])
            if view:
                self.owner.branch_changed(view.branch)
                if not error and tab:
                    self.tab.set(tab)
                if not error and action and action.func == repo.commit_staged:
                    self.message.set("")
                if not error and action and action.func == repo.switch_branch:
                    self.branch_name.set("")
                self.update_header()
                self.redraw()
            else:
                self.summary.set(tr('status_failed'))
                self.hint.set(tr('check_repo'))
                self.table.delete(*self.table.get_children())
            if error:
                self.state.set(tr('bad_target') if target is not None else tr('incomplete'))
                ui.showerror(title, str(error), parent=self.win)
            elif warning:
                self.state.set(warning)
                ui.showwarning(title, warning, parent=self.win)
            else:
                self.state.set(done or tr('cached'))

        Thread(target=work, daemon=True).start()
        self.win.after(100, finish)

    def refresh(self):
        self.run(tr('read_status'))

    def update_header(self):
        view = self.view
        branch = view.branch
        local = branch.local or tr('detached')
        address = f"    ·    {branch.remote_url}" if branch.remote_url else ""
        self.location.configure(text=tr('full_scope', self.root, address))
        mode = tr('manual') if branch.manual else tr('auto')
        dest = branch.label if not branch.manual or branch.manual.named else branch.target
        self.summary.set(f"{mode}   {local}  →  {dest}")
        if view.blocked:
            hint = view.blocked
        elif not branch.head:
            hint = tr('initial')
        elif not branch.remote:
            hint = tr('local_only')
        elif not branch.upstream and branch.manual:
            hint = tr('missing_branch')
        elif not branch.upstream:
            hint = (tr('no_upstream_fetch') if branch.tracked else
                    tr('no_matching'))
        elif view.ahead and view.behind:
            hint = tr('diverged', view.ahead, view.behind)
        elif view.risks:
            hint = tr('overlaps', view.behind, len(view.risks))
        elif view.behind:
            hint = tr('behind', view.behind)
        else:
            hint = tr('ahead', view.ahead, view.behind)
        for key in ("fetch", "pull", "push"):
            self.buttons[key].state(["disabled"])
        if self.pending():
            self.hint.set(tr('pending_hint'))
            return
        self.hint.set(hint)
        ready = not view.blocked and bool(branch.remote and branch.head)
        if branch.remote:
            self.buttons["fetch"].state(["!disabled"])
        if ready and view.behind and not view.ahead and not view.risks:
            self.buttons["pull"].state(["!disabled"])
        if ready and not view.behind and (view.ahead if branch.upstream else not branch.tracked):
            self.buttons["push"].state(["!disabled"])
        for key, button in self.tabs.items():
            if key == "branches":
                count = len(branch.branches)
            elif key in ("incoming", "outgoing"):
                count = view.behind if key == "incoming" else view.ahead
            else:
                count = len(getattr(view, key))
            button.configure(text=f"{tr(TABS[key])} {count}")
            button.state(["!disabled"])
        self.search.state(["!disabled"])

    def redraw(self):
        key = self.tab.get()
        view = self.view
        self.refs.clear()
        if key == "branches":
            columns = ((tr('location'), 100), (tr('branch'), 450), (tr('commit'), 150))
            rows = []
            for ref, oid in view.branch.branches:
                kind, name = ref.split("/", 1)
                label = tr('remote') if kind == "remotes" else tr('current') if name == view.branch.local else tr('local')
                rows.append((label, name, oid[:12]))
                self.refs[(label, name)] = ref
            self.rows = rows
        elif key in ("incoming", "outgoing"):
            columns = ((tr('commit'), 110), (tr('date'), 110), (tr('author'), 150), (tr('subject'), 640))
            self.rows = getattr(view, key)
        else:
            columns = ((tr('status'), 160), (tr('repo_relative'), 600))
            self.rows = [(action_label(action), path) for action, path in getattr(view, key)]
        self.table.configure(columns=[title for title, _ in columns],
                             selectmode="browse" if key == "branches" else "extended")
        self.long_column = tr('branch') if key == "branches" else columns[-1][0]
        self.long_index = 1 if key == "branches" else -1
        for title, width in columns:
            self.table.heading(title, text=title, anchor="w")
            self.table.column(title, width=width, minwidth=60, stretch=title == self.long_column)
        self.query.set("")
        self.table.xview_moveto(0)
        self.table.yview_moveto(0)
        for child in self.footer.winfo_children():
            child.destroy()
        self.selected_button = None
        if view.blocked:
            ttk.Label(self.footer, text=view.blocked, wraplength=800).pack(side="left")
            return
        if key in ("work", "staged", "branches"):
            title, command = {
                "work": (tr('stage_selected'), self.stage), "staged": (tr('unstage'), self.stage),
                "branches": (tr('switch_selected'), self.switch),
            }[key]
            self.selected_button = ttk.Button(self.footer, text=title, command=command, state="disabled")
            self.selected_button.pack(side="left", padx=(0, 8))
        if key == "staged":
            ttk.Label(self.footer, text=tr('message')).pack(side="left")
            ttk.Entry(self.footer, textvariable=self.message).pack(side="left", fill="x", expand=True, padx=8)
            ttk.Button(self.footer, text=tr('commit_all', len(view.staged)),
                       command=self.commit, state="normal" if view.staged else "disabled").pack(side="left")
        elif key == "branches":
            ttk.Label(self.footer, text=tr('branch_name')).pack(side="left")
            ttk.Entry(self.footer, textvariable=self.branch_name).pack(side="left", fill="x", expand=True, padx=8)
            ttk.Button(self.footer, text=tr('create_switch'), command=self.create).pack(side="left")
        else:
            if key == "outgoing":
                ttk.Button(self.footer, text=tr('undo_local'), command=self.undo_local,
                           state="normal" if view.branch.head else "disabled").pack(side="right")
            tips = {
                "work": tr('work_help'),
                "incoming": tr('incoming_help'),
                "outgoing": tr('outgoing_help'),
                "files": tr('files_help'),
                "risks": tr('risk_help'),
            }
            ttk.Label(self.footer, text=tips[key], wraplength=570).pack(side="left")

    def filter_rows(self):
        query = self.query.get().strip().casefold()
        self.filtered = [row for row in self.rows if query in "\t".join(row).casefold()] if query else self.rows
        self.table.delete(*self.table.get_children())
        self.visible = 0
        self.required_width = 100
        self.append_page()

    def append_page(self):
        page = self.filtered[self.visible:self.visible + PAGE]
        for row in page:
            self.table.insert("", "end", iid=str(self.visible), values=row)
            self.visible += 1
        if page:
            longest = max((row[self.long_index] for row in page), key=len)
            self.required_width = max(self.required_width, self.font.measure(longest) + 60)
        self.table.column(self.long_column, minwidth=self.required_width, width=self.required_width)
        self.count.configure(text=tr('shown', self.visible, len(self.filtered)))
        self.more.state(["!disabled" if self.visible < len(self.filtered) else "disabled"])

    def selection(self, _event=None):
        if not self.busy and self.selected_button:
            self.selected_button.state(["!disabled" if self.table.selection() else "disabled"])

    def selected(self):
        return [self.filtered[int(i)] for i in self.table.selection()]

    def ask(self, title, prompt):
        return ui.askyesno(title, prompt, parent=self.win, default="no")

    def fetch(self):
        if self.view.branch.manual:
            self.apply_target()
            return
        self.run(tr('fetch'), partial(repo.fetch, self.root, self.view.branch),
                 done=tr('fetched'))

    def pull(self):
        v = self.view
        if self.ask(tr('fast_forward'), tr('pull_prompt', v.branch.label, v.behind, v.branch.local, len(v.files), self.root)):
            self.run(tr('fast_forward'), partial(repo.fast_forward, self.root, v), tab="work", done=tr('pulled'))

    def push(self):
        v = self.view
        target = v.branch.label if v.branch.upstream else tr('new_remote') + v.branch.label
        if self.ask(tr('push_title'), tr('push_prompt', v.branch.local, target, v.branch.remote_url, v.branch.head[:12])):
            self.run(tr('push_title'), partial(repo.push_branch, self.root, v), done=tr('pushed'))

    def stage(self):
        paths = tuple(row[1] for row in self.selected())
        undo = self.tab.get() == "staged"
        if not paths:
            return
        if not undo and set(paths).intersection(path for _, path in self.view.staged):
            if not self.ask(tr('index'), tr('stage_prompt')):
                return
        self.run(tr('unstage') if undo else tr('stage'), partial(repo.stage, self.root, self.view, paths, undo=undo),
                 tab="work" if undo else "staged", done=tr('stage_count', tr('unstage_past') if undo else tr('stage_past'), len(paths)))

    def commit(self):
        message = self.message.get().strip()
        if not message:
            ui.showinfo(tr('commit_local'), tr('need_message'), parent=self.win)
            return
        behind = self.view.behind
        warning = tr('behind_warning', behind) if behind else ""
        if self.ask(tr('commit_local'), tr('commit_prompt', warning, len(self.view.staged), self.view.branch.local, message)):
            self.run(tr('commit_local'), partial(repo.commit_staged, self.root, self.view, message),
                     tab="outgoing", done=tr('committed'))

    def switch(self):
        selected = self.selected()
        if not selected:
            return
        kind, name, _ = selected[0]
        if kind == tr('current'):
            return
        prompt = tr('track') if kind == tr('remote') else tr('switch_local')
        if self.ask(tr('switch'), tr('switch_prompt', prompt, name)):
            self.run(tr('switch'), partial(repo.switch_branch, self.root, self.view, ref=self.refs[kind, name]),
                     tab="work", done=tr('switched'))

    def undo_local(self):
        view = self.view
        try:
            title, changes = repo.local_revert_plan(self.root, view)
        except (OSError, RuntimeError, ValueError) as exc:
            ui.showerror(tr('revert_local'), str(exc), parent=self.win)
            return
        lines = [tr("action_path", action_label(action), path) for action, path in changes]
        self.owner.log_lines.put(tr('local_preview'))
        for line in lines:
            self.owner.log_lines.put(line)
        sample = "\n".join(lines[:8]) + ("\n…" if len(lines) > 8 else "")
        if self.ask(tr('revert_local'), tr('local_prompt', view.branch.local, view.branch.head[:12], title, sample, len(lines))):
            self.run(tr('revert_local'), partial(repo.revert_local, self.root, view),
                     tab="outgoing", done=tr('local_reverted'))

    def create(self):
        name = self.branch_name.get().strip()
        if not name:
            ui.showinfo(tr('new_branch'), tr('need_branch'), parent=self.win)
            return
        if self.ask(tr('new_branch'), tr('create_prompt', self.view.branch.head[:12], name)):
            self.run(tr('new_branch'), partial(repo.switch_branch, self.root, self.view, new=name),
                     tab="work", done=tr('created'))
