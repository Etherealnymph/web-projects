"""Branch-based Git workflow, independent of the upload window's file filters."""

from dataclasses import replace
from functools import partial
from queue import Empty, Queue
from threading import Thread
import tkinter as tk
from tkinter import font, messagebox, ttk

import deploy_git as repo


TABS = {
    "work": "工作区", "staged": "已暂存", "incoming": "待拉取", "outgoing": "待推送",
    "files": "远端文件", "risks": "重叠路径", "branches": "分支",
}
PAGE = 500


class CollaborationWindow:
    def __init__(self, owner):
        self.owner = owner
        self.root = owner.root
        self.view = None
        self.busy = False
        self.win = win = tk.Toplevel(owner.window)
        win.title(f"仓库协作 · {self.root.name}")
        win.transient(owner.window)
        win.minsize(890, 540)
        win.geometry("1040x680")
        win.protocol("WM_DELETE_WINDOW", self.close)
        win.grab_set()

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

        body = ttk.Frame(win, padding=16)
        body.pack(fill="both", expand=True)
        self.location = ttk.Label(body, text=f"整个仓库   {self.root}", wraplength=840)
        self.location.pack(anchor="w")
        target = ttk.Frame(body)
        target.pack(fill="x", pady=(10, 0))
        ttk.Label(target, text="远端名或仓库地址").pack(side="left")
        self.remote_entry = ttk.Entry(target, textvariable=self.remote)
        self.remote_entry.pack(side="left", fill="x", expand=True, padx=8)
        ttk.Label(target, text="目标分支").pack(side="left")
        self.target_entry = ttk.Entry(target, textvariable=self.target, width=20)
        self.target_entry.pack(side="left", padx=8)
        self.apply_button = ttk.Button(target, text="应用并获取", command=self.apply_target)
        self.apply_button.pack(side="left")
        self.auto_button = ttk.Button(target, text="恢复自动", command=self.restore_target)
        self.auto_button.pack(side="left", padx=(6, 0))
        self.target_controls = (self.remote_entry, self.target_entry, self.apply_button, self.auto_button)
        for field in (self.remote_entry, self.target_entry):
            field.bind("<Return>", lambda _: self.apply_target())
        for value in (self.remote, self.target):
            value.trace_add("write", self.target_edited)
        top = ttk.Frame(body)
        top.pack(fill="x", pady=(8, 4))
        ttk.Label(top, textvariable=self.summary, font=("Microsoft YaHei UI", 11, "bold"),
                  wraplength=480).pack(side="left")
        for key, title, command in (
            ("push", "推送提交…", self.push), ("pull", "快进拉取…", self.pull),
            ("fetch", "获取远端更新", self.fetch), ("refresh", "刷新本地", self.refresh),
        ):
            button = ttk.Button(top, text=title, command=command)
            button.pack(side="right", padx=(5, 0))
            self.buttons[key] = button
        ttk.Label(body, textvariable=self.hint, wraplength=840).pack(anchor="w", pady=(0, 12))
        tabs = ttk.Frame(body)
        tabs.pack(fill="x")
        self.tabs = {}
        for key, title in TABS.items():
            button = ttk.Radiobutton(tabs, text=title, value=key, variable=self.tab,
                                     style="Theme.TButton", command=self.redraw)
            button.pack(side="left")
            self.tabs[key] = button

        search = ttk.Frame(body)
        search.pack(fill="x", pady=8)
        ttk.Label(search, text="筛选").pack(side="left")
        self.search = ttk.Entry(search, textvariable=self.query, width=32)
        self.search.pack(side="left", padx=6)
        self.query.trace_add("write", lambda *_: self.filter_rows())
        self.count = ttk.Label(search)
        self.count.pack(side="left", padx=4)
        self.more = ttk.Button(search, text="加载更多", command=self.append_page)
        self.more.pack(side="right")
        self.footer = ttk.Frame(body)
        ttk.Label(body, textvariable=self.state, wraplength=840).pack(side="bottom", anchor="w", pady=(8, 0))
        self.footer.pack(side="bottom", fill="x", pady=(10, 0))
        frame = ttk.Frame(body)
        frame.pack(fill="both", expand=True)
        frame.rowconfigure(0, weight=1)
        frame.columnconfigure(0, weight=1)
        self.table = ttk.Treeview(frame, show="headings", selectmode="extended")
        self.table.grid(row=0, column=0, sticky="nsew")
        for orient, axis, row, column, sticky in (
            ("vertical", "y", 0, 1, "ns"), ("horizontal", "x", 1, 0, "ew"),
        ):
            scroll = ttk.Scrollbar(frame, orient=orient, command=getattr(self.table, axis + "view"))
            scroll.grid(row=row, column=column, sticky=sticky)
            self.table.configure(**{axis + "scrollcommand": scroll.set})
        self.table.bind("<<TreeviewSelect>>", self.selection)
        self.refresh()

    def close(self):
        if self.busy:
            messagebox.showinfo("操作进行中", "请等待当前 Git 操作结束。", parent=self.win)
            return
        self.win.destroy()

    def target_edited(self, *_):
        if self.busy or not self.view:
            return
        self.update_header()
        if self.pending():
            self.state.set("目标尚未应用。点击“应用并获取”核对远端，不会修改 Git 上游配置。")
        else:
            self.state.set("正在使用上方显示的协作目标。")

    def pending(self):
        branch = self.view.branch
        return (self.remote.get().strip(), self.target.get().strip()) != (branch.remote, branch.target)

    def apply_target(self):
        self.run("获取指定分支", target=(self.remote.get(), self.target.get()),
                 done="本次协作使用手动目标。切换本地分支或关闭窗口后恢复自动识别。")

    def restore_target(self):
        self.run("恢复自动识别", reset=True, done="已恢复自动识别，远端信息来自本地缓存。")

    def run(self, title, action=None, *, tab=None, done="", target=None, reset=False):
        if self.busy:
            return
        if action and self.view and self.pending():
            self.state.set("请先应用手动目标或恢复自动识别。")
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
                self.summary.set("状态读取失败")
                self.hint.set("请检查仓库目录并刷新本地状态。")
                self.table.delete(*self.table.get_children())
            if error:
                self.state.set("手动目标未应用，请检查地址和分支。" if target is not None else "操作未完成，请核对当前仓库状态。")
                messagebox.showerror(title, str(error), parent=self.win)
            elif warning:
                self.state.set(warning)
                messagebox.showwarning(title, warning, parent=self.win)
            else:
                self.state.set(done or "已读取本地状态。远端信息来自本地缓存，可点击“获取远端更新”。")

        Thread(target=work, daemon=True).start()
        self.win.after(100, finish)

    def refresh(self):
        self.run("读取本地状态")

    def update_header(self):
        view = self.view
        branch = view.branch
        local = branch.local or "分离的 HEAD"
        address = f"    ·    {branch.remote_url}" if branch.remote_url else ""
        self.location.configure(text=f"整个仓库   {self.root}{address}    ·    不使用上传名单")
        mode = "手动" if branch.manual else "自动"
        dest = branch.label if not branch.manual or branch.manual.named else branch.target
        self.summary.set(f"{mode}   {local}  →  {dest}")
        if view.blocked:
            hint = view.blocked
        elif not branch.head:
            hint = "还没有本地提交。可在工作区选中文件，暂存后创建首次提交。"
        elif not branch.remote:
            hint = "没有可用的远端，可在本地暂存和提交。"
        elif not branch.upstream and branch.manual:
            hint = "指定的远端分支不存在。请核对拼写，推送并确认后将创建此分支。"
        elif not branch.upstream:
            hint = ("未找到上游，请获取远端更新。" if branch.tracked else
                    "未找到同名远端分支。推送前会检查远端，首次发布会设置上游。")
        elif view.ahead and view.behind:
            hint = f"已分叉 · 本地领先 {view.ahead}，落后 {view.behind}。请在 Git 中合并或变基，再刷新。"
        elif view.risks:
            hint = f"落后 {view.behind} 次提交 · {len(view.risks)} 个本地路径与远端重叠。请先核对。"
        elif view.behind:
            hint = f"落后 {view.behind} 次提交。建议先快进拉取，再提交本地改动，避免分支分叉。"
        else:
            hint = f"本地领先 {view.ahead} 次提交，落后 {view.behind} 次提交。拉取和推送前会联网复核。"
        for key in ("fetch", "pull", "push"):
            self.buttons[key].state(["disabled"])
        if self.pending():
            self.hint.set("输入已更改，下方仍显示原目标。请应用新目标或恢复自动识别。")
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
            button.configure(text=f"{TABS[key]} {count}")
            button.state(["!disabled"])
        self.search.state(["!disabled"])

    def redraw(self):
        key = self.tab.get()
        view = self.view
        self.refs.clear()
        if key == "branches":
            columns = (("位置", 100), ("分支", 450), ("提交", 150))
            rows = []
            for ref, oid in view.branch.branches:
                kind, name = ref.split("/", 1)
                label = "远端" if kind == "remotes" else "当前" if name == view.branch.local else "本地"
                rows.append((label, name, oid[:12]))
                self.refs[(label, name)] = ref
            self.rows = rows
        elif key in ("incoming", "outgoing"):
            columns = (("提交", 110), ("日期", 110), ("作者", 150), ("说明", 640))
            self.rows = getattr(view, key)
        else:
            columns = (("状态", 100), ("仓库相对路径", 840))
            self.rows = getattr(view, key)
        self.table.configure(columns=[title for title, _ in columns],
                             selectmode="browse" if key == "branches" else "extended")
        self.long_column = "分支" if key == "branches" else columns[-1][0]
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
            ttk.Label(self.footer, text=view.blocked).pack(side="left")
            return
        if key in ("work", "staged", "branches"):
            title, command = {
                "work": ("暂存选中", self.stage), "staged": ("取消暂存", self.stage),
                "branches": ("切换选中分支…", self.switch),
            }[key]
            self.selected_button = ttk.Button(self.footer, text=title, command=command, state="disabled")
            self.selected_button.pack(side="left", padx=(0, 8))
        if key == "staged":
            ttk.Label(self.footer, text="提交说明").pack(side="left")
            ttk.Entry(self.footer, textvariable=self.message).pack(side="left", fill="x", expand=True, padx=8)
            ttk.Button(self.footer, text=f"提交全部已暂存项（{len(view.staged)}）…",
                       command=self.commit, state="normal" if view.staged else "disabled").pack(side="left")
        elif key == "branches":
            ttk.Label(self.footer, text="新分支名").pack(side="left")
            ttk.Entry(self.footer, textvariable=self.branch_name).pack(side="left", fill="x", expand=True, padx=8)
            ttk.Button(self.footer, text="新建并切换…", command=self.create).pack(side="left")
        else:
            if key == "outgoing":
                ttk.Button(self.footer, text="撤回上次本地提交…", command=self.undo_local,
                           state="normal" if view.branch.head else "disabled").pack(side="right")
            tips = {
                "work": "按 Ctrl 或 Shift 多选。暂存后在“已暂存”中提交，提交仅保存在本地。",
                "incoming": "显示远端独有的最近 100 次提交。在“远端文件”中查看涉及的路径。",
                "outgoing": "显示最近 100 次待推送提交。撤回会生成本地反向提交，推送后远端才会变化。",
                "files": "显示从共同祖先到远端的文件变化。快进拉取会更新整个仓库。",
                "risks": "列出未解决的冲突和双方都涉及的路径。路径重叠不一定代表内容冲突。",
            }
            ttk.Label(self.footer, text=tips[key]).pack(side="left")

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
        self.count.configure(text=f"已显示 {self.visible:,} / {len(self.filtered):,}")
        self.more.state(["!disabled" if self.visible < len(self.filtered) else "disabled"])

    def selection(self, _event=None):
        if not self.busy and self.selected_button:
            self.selected_button.state(["!disabled" if self.table.selection() else "disabled"])

    def selected(self):
        return [self.filtered[int(i)] for i in self.table.selection()]

    def ask(self, title, prompt):
        return messagebox.askyesno(title, prompt, parent=self.win, default="no")

    def fetch(self):
        if self.view.branch.manual:
            self.apply_target()
            return
        self.run("获取远端更新", partial(repo.fetch, self.root, self.view.branch),
                 done="已获取远端更新，工作区和暂存区保持原样。")

    def pull(self):
        v = self.view
        if self.ask("快进拉取", f"将 {v.branch.label} 的 {v.behind} 次提交拉取到 {v.branch.local}？\n"
                    f"将更新整个仓库中的 {len(v.files):,} 个路径。\n{self.root}\n\n如需合并或覆盖本地改动，操作将停止。"):
            self.run("快进拉取", partial(repo.fast_forward, self.root, v), tab="work", done="已快进到预览中的远端提交。")

    def push(self):
        v = self.view
        target = v.branch.label if v.branch.upstream else "新远端分支 " + v.branch.label
        if self.ask("推送提交", f"将本地 {v.branch.local} 分支推送到 {target}？\n{v.branch.remote_url}\n"
                    f"提交位置 {v.branch.head[:12]}。将发布该分支的提交历史，不含未提交文件。"):
            self.run("推送提交", partial(repo.push_branch, self.root, v), done="已推送本地分支提交。")

    def stage(self):
        paths = tuple(row[1] for row in self.selected())
        undo = self.tab.get() == "staged"
        if not paths:
            return
        if not undo and set(paths).intersection(path for _, path in self.view.staged):
            if not self.ask("更新暂存区", "部分文件已有暂存内容。用这些文件当前的完整改动更新暂存区？"):
                return
        self.run("取消暂存" if undo else "暂存文件", partial(repo.stage, self.root, self.view, paths, undo=undo),
                 tab="work" if undo else "staged", done=f"已{'取消暂存' if undo else '暂存'} {len(paths)} 个路径。")

    def commit(self):
        message = self.message.get().strip()
        if not message:
            messagebox.showinfo("提交到本地", "请填写提交说明。", parent=self.win)
            return
        behind = self.view.behind
        warning = f"本地落后 {behind} 次提交。此时提交可能导致分叉，建议先同步。\n\n" if behind else ""
        if self.ask("提交到本地", f"{warning}提交 {len(self.view.staged)} 个已暂存路径到 {self.view.branch.local}？\n"
                    f"包括筛选后隐藏的已暂存项。本次不会推送。\n\n{message}"):
            self.run("提交到本地", partial(repo.commit_staged, self.root, self.view, message),
                     tab="outgoing", done="本地提交已创建。确认后可单独推送。")

    def switch(self):
        selected = self.selected()
        if not selected:
            return
        kind, name, _ = selected[0]
        if kind == "当前":
            return
        prompt = "创建对应本地跟踪分支并切换到" if kind == "远端" else "切换到本地分支"
        if self.ask("切换分支", f"{prompt} {name}？\n这会更新整个工作区。"):
            self.run("切换分支", partial(repo.switch_branch, self.root, self.view, ref=self.refs[kind, name]),
                     tab="work", done="已切换分支。")

    def undo_local(self):
        view = self.view
        try:
            title, changes = repo.local_revert_plan(self.root, view)
        except (OSError, RuntimeError, ValueError) as exc:
            messagebox.showerror("撤回本地提交", str(exc), parent=self.win)
            return
        lines = [f"{action}  {path}" for action, path in changes]
        self.owner.log_lines.put("撤回本地提交预览\n" + "\n".join(lines))
        sample = "\n".join(lines[:8]) + ("\n…" if len(lines) > 8 else "")
        if self.ask("撤回本地提交", f"{view.branch.local} · {view.branch.head[:12]}\n{title}\n\n"
                    f"{sample}\n\n共 {len(lines)} 项。将改变工作区并新增一条反向提交，不会自动推送。继续吗？"):
            self.run("撤回本地提交", partial(repo.revert_local, self.root, view),
                     tab="outgoing", done="已在本地创建反向提交。确认后可推送到远端。")

    def create(self):
        name = self.branch_name.get().strip()
        if not name:
            messagebox.showinfo("新建分支", "请填写新分支名。", parent=self.win)
            return
        if self.ask("新建分支", f"从当前本地提交 {self.view.branch.head[:12]} 新建并切换到 {name}？\n"
                    "现有改动会保留在工作区，暂存状态保持不变。"):
            self.run("新建分支", partial(repo.switch_branch, self.root, self.view, new=name),
                     tab="work", done="已创建本地分支。首次推送时可发布到同名远端分支。")
