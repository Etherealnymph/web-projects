"""Git operations for selective uploads and collaborative branches."""

from contextvars import ContextVar
from dataclasses import dataclass, replace
import os
from pathlib import Path
import re
import subprocess
import tempfile

REMOTE = "github"
BRANCH = "main"
GIT_LOG = ContextVar("git_log", default=None)
NETWORK_COMMANDS = {"fetch", "ls-remote", "push"}


def redact(text):
    text = re.sub(r"(https?://)[^/\s@]+@", r"\1***@", text)
    return re.sub(r"(https?://[^?\s]+)\?[^\s]+", r"\1?***", text)


def git(root, *args, env=None, data=None):
    command = ["git", *args]
    log = GIT_LOG.get()
    options = {
        "cwd": root,
        "env": {**(env if env is not None else os.environ), "GIT_TERMINAL_PROMPT": "0"},
        "creationflags": getattr(subprocess, "CREATE_NO_WINDOW", 0),
    }
    if log:
        log("> " + redact(subprocess.list2cmdline(command)))
    if log and args[0] in NETWORK_COMMANDS:
        with tempfile.TemporaryFile(dir=git_dir(root)) as stdout:
            with subprocess.Popen(command, stdin=subprocess.DEVNULL, stdout=stdout,
                                  stderr=subprocess.PIPE, **options) as process:
                errors = []
                with open(process.stderr.fileno(), encoding="utf-8", errors="replace",
                          newline=None, closefd=False) as lines:
                    for line in lines:
                        line = redact(line.rstrip())
                        errors.append(line)
                        log(line)
                returncode = process.wait()
            stdout.seek(0)
            output = stdout.read()
        if output:
            log(redact(output.decode("utf-8", errors="replace").strip()))
        if returncode:
            raise RuntimeError("\n".join(errors).strip() or redact(output.decode("utf-8", errors="replace").strip()))
        return output

    result = subprocess.run(command, input=data, capture_output=True, **options)
    if result.returncode:
        output = result.stderr or result.stdout
        raise RuntimeError(redact(output.decode("utf-8", errors="replace").strip()))
    return result.stdout


def repository(source):
    try:
        path = git(source, "rev-parse", "--show-toplevel").decode("utf-8").strip()
    except RuntimeError:
        return None
    return Path(path).resolve()


def git_dir(root):
    return Path(os.fsdecode(git(root, "rev-parse", "--absolute-git-dir").strip()))


@dataclass(frozen=True)
class ManualTarget:
    local: str
    remote: str
    branch: str
    url: str
    commit: str
    named: bool


def remote_tip(root, remote, branch):
    ref = "refs/heads/" + branch
    raw = git(root, "ls-remote", "--refs", remote, ref)
    for line in raw.decode().splitlines():
        oid, name = line.split("\t")
        if name == ref:
            return oid
    return ""


def manual_target(root, remote, branch):
    remote, branch = remote.strip(), branch.strip()
    if not remote or remote.startswith("-") or "::" in remote or any(c in remote for c in "\n\r\0"):
        raise ValueError("请填写远端名或 Git 仓库地址。")
    if not branch or branch.startswith(("-", "refs/")):
        raise ValueError("请填写分支名，如 main 或 feature/docs。")
    git(root, "check-ref-format", "refs/heads/" + branch)
    if re.match(r"(?i)https?://[^/]*@", remote) or "?" in remote or "#" in remote:
        raise ValueError("请使用不含登录信息、查询参数或片段的地址，通过 Git 凭据管理器登录。")
    named = remote in git(root, "remote").decode().splitlines()
    if not named:
        if re.match(r"^[a-zA-Z][\w+.-]*://", remote):
            if not remote.lower().startswith(("https://", "http://", "ssh://", "git://", "file://")):
                raise ValueError("不支持此 Git 地址协议。")
        elif not (root / remote).is_dir() and not re.fullmatch(r"[\w.-]+@[\w.-]+:[^\s]+", remote):
            raise ValueError("找不到该远端名。请填写已有远端名、HTTPS、SSH 地址或本地仓库路径。")
    local = git(root, "branch", "--show-current").decode().strip()
    url = git(root, "remote", "get-url", remote).decode().strip() if named else remote
    tip = remote_tip(root, remote, branch)
    if tip:
        # Fetch just the reviewed commit. Keep the repository's configured upstream intact.
        git(root, "fetch", "--progress", "--no-tags", "--no-write-fetch-head",
            "--no-recurse-submodules", "--refmap=", remote, tip)
    return ManualTarget(local, remote, branch, redact(url), tip, named)


@dataclass(frozen=True)
class Branch:
    local: str
    head: str
    remote: str
    target: str
    upstream: str
    tracked: bool
    branches: tuple
    remote_url: str
    manual: ManualTarget | None = None

    @property
    def label(self):
        return f"{self.remote}/{self.target}" if self.remote and self.target else "无上游分支"


def branch_info(root, manual=None):
    local = git(root, "branch", "--show-current").decode().strip()
    remotes = git(root, "remote").decode().splitlines()
    remote = next((r for r in (REMOTE, "origin", *remotes) if r in remotes), "")
    target, tracked = local, False
    refs = {}
    fmt = "%(refname)%09%(objectname)%09%(symref)%09%(upstream:remotename)%09%(upstream:remoteref)"
    raw = git(root, "for-each-ref", "--format=" + fmt, "refs/heads", "refs/remotes")
    for row in raw.decode().splitlines():
        ref, oid, symbolic, upstream_remote, upstream_ref = row.split("\t")
        if symbolic:
            continue
        refs[ref] = oid
        if ref == "refs/heads/" + local and upstream_remote and upstream_ref:
            tracked = True
            remote = upstream_remote if upstream_remote in remotes else ""
            target = upstream_ref.removeprefix("refs/heads/")
    head = refs.get("refs/heads/" + local, "")
    upstream = refs.get(f"refs/remotes/{remote}/{target}", "")
    branches = tuple((ref.removeprefix("refs/"), oid) for ref, oid in refs.items())
    url = git(root, "remote", "get-url", remote).decode().strip() if remote else ""
    result = Branch(local, head, remote, target, upstream, tracked, branches, redact(url))
    if manual and manual.local == local:
        if manual.named:
            current = git(root, "remote", "get-url", manual.remote).decode().strip()
            if redact(current) != manual.url:
                raise RuntimeError("远端名对应的地址已更改，请重新应用协作目标。")
        return replace(result, remote=manual.remote, target=manual.branch, upstream=manual.commit,
                       tracked=False, remote_url=manual.url, manual=manual)
    return result


def default_target(root):
    if not root:
        return "", BRANCH, ""
    info = branch_info(root)
    return info.remote, info.target or BRANCH, info.local


CHANGE = {"A": "新增", "D": "删除", "M": "修改", "T": "类型变化", "?": "未跟踪"}
UNMERGED = {"DD", "AU", "UD", "UA", "DU", "AA", "UU"}


@dataclass(frozen=True)
class Status:
    branch: Branch
    work: tuple
    staged: tuple
    incoming: tuple
    outgoing: tuple
    files: tuple
    risks: tuple
    ahead: int
    behind: int
    blocked: str
    index: bytes


def history(root, rev, *extra):
    data = git(root, "log", "-100", "--date=short", "--format=%h%x09%ad%x09%an%x09%s", rev, *extra)
    return tuple(tuple(line.split("\t", 3)) for line in data.decode(errors="replace").splitlines())


def changed_files(root, base, tip):
    data = git(root, "diff", "--no-renames", "--name-status", "-z", base, tip, "--")
    parts = data.split(b"\0")
    return tuple((CHANGE.get(code.decode(), code.decode()), os.fsdecode(path))
                 for code, path in zip(parts[::2], parts[1::2]))


def overlaps(local, incoming):
    # Compare file/directory replacements as well as exact names on Windows.
    names = {os.path.normcase(path) for _, path in incoming}
    dirs = set()
    for path in names:
        parent = os.path.dirname(path)
        while parent and parent not in dirs:
            dirs.add(parent)
            parent = os.path.dirname(parent)
    for path in sorted(local):
        key = os.path.normcase(path)
        if key not in dirs:
            while key and key not in names:
                key = os.path.dirname(key)
        if key:
            yield "双方涉及", path


def index_state(root):
    return git(root, "diff", "--cached", "--raw", "--no-renames", "--no-abbrev", "-z")


def status(root, manual=None):
    info = branch_info(root, manual)
    work, staged, conflicts = [], [], []
    data = git(root, "--no-optional-locks", "status", "--porcelain=v1", "-z", "--no-renames", "-uall")
    for record in data.split(b"\0"):
        if not record:
            continue
        xy, path = record[:2].decode(), os.fsdecode(record[3:])
        if xy in UNMERGED:
            conflicts.append(("未解决冲突", path))
            continue
        if xy[0] not in " ?":
            staged.append((CHANGE.get(xy[0], xy[0]), path))
        if xy[1] != " ":
            work.append((CHANGE.get(xy[1], xy[1]), path))

    blocked = ""
    meta = git_dir(root)
    if conflicts or any((meta / marker).exists() for marker in
                        ("MERGE_HEAD", "REBASE_HEAD", "CHERRY_PICK_HEAD", "REVERT_HEAD",
                         "rebase-apply", "rebase-merge", "sequencer", "BISECT_START")):
        blocked = "仓库有未完成的 Git 操作，请先在 Git 中处理。"
    elif not info.local:
        blocked = "当前 HEAD 未附着到分支，请先在 Git 中切换到本地分支。"
    ahead = behind = 0
    incoming = outgoing = files = ()
    local = {p for _, p in work + staged}
    if info.head and info.upstream:
        left, right = info.head, info.upstream
        counts = git(root, "rev-list", "--left-right", "--count", f"{left}...{right}")
        ahead, behind = map(int, counts.split())
        if ahead:
            outgoing = history(root, f"{right}..{left}")
        if behind:
            incoming = history(root, f"{left}..{right}")
            try:
                base = git(root, "merge-base", left, right).decode().strip() if ahead else left
            except RuntimeError:
                blocked = "两个分支没有可用的共同祖先，无法自动同步。"
            else:
                files = changed_files(root, base, right)
                if ahead:
                    local.update(p for _, p in changed_files(root, base, left))
    elif info.head and info.remote:
        extra = () if info.manual else ("--not", "--remotes=" + info.remote)
        outgoing = history(root, info.head, *extra)
        ahead = int(git(root, "rev-list", "--count", info.head, *extra))
    if files and local:
        conflicts.extend(overlaps(local, files))
    return Status(info, tuple(work), tuple(staged), incoming, outgoing, files, tuple(conflicts),
                  ahead, behind, blocked, index_state(root) if staged else b"")


def check_branch(root, info):
    if branch_info(root, info.manual) != info:
        raise RuntimeError("分支或提交已变化，请刷新仓库状态后重试。")


def fetch(root, info):
    check_branch(root, info)
    if not info.remote or info.remote.startswith("-"):
        raise ValueError("没有可用的 Git 远端。")
    git(root, "fetch", "--progress", "--no-tags", "--no-write-fetch-head",
        "--no-recurse-submodules", info.remote)


def check_remote(root, info, pushing=False):
    if not info.remote or info.remote.startswith("-") or not info.target:
        raise ValueError("当前分支没有可用的远端。")
    if pushing and (not info.manual or info.manual.named):
        urls = git(root, "remote", "get-url", "--push", "--all", info.remote).splitlines()
        if urls != [git(root, "remote", "get-url", info.remote).strip()]:
            raise RuntimeError("拉取和推送地址不一致或存在多个推送地址，请先核对 Git 远端配置。")
    if remote_tip(root, info.remote, info.target) != info.upstream:
        raise RuntimeError("远端分支与预览不同，请先获取远端更新再核对。")


def check_ready(root, view):
    current = status(root, view.branch.manual)
    if current.branch != view.branch:
        raise RuntimeError("分支或提交已变化，请刷新仓库状态。")
    if current.blocked:
        raise RuntimeError(current.blocked)
    return current


def fast_forward(root, view):
    info = view.branch
    if not info.upstream or not view.behind or view.ahead:
        raise RuntimeError("仅支持本地分支单纯落后时快进拉取。分支分叉时请先手动合并。")
    check_remote(root, info)
    current = check_ready(root, view)
    if current.risks:
        raise RuntimeError("远端改动涉及本地文件，请先处理“重叠路径”中的内容。")
    git(root, "merge", "--ff-only", "--no-autostash", "--no-overwrite-ignore", info.upstream)


def push_branch(root, view):
    info = view.branch
    if not info.head or view.behind or (info.upstream and not view.ahead):
        raise RuntimeError("请先同步远端并确认本地有待推送的提交。")
    if not info.upstream and info.tracked:
        raise RuntimeError("上游分支在本地缺失，请先获取远端并核对分支。")
    check_remote(root, info, pushing=True)
    check_ready(root, view)
    git(root, "push", "--progress", info.remote, f"{info.head}:refs/heads/{info.target}")
    if not info.tracked and not info.manual:
        try:
            git(root, "branch", "--set-upstream-to=" + info.label, info.local)
        except RuntimeError as exc:
            return f"提交已推送，但未能设置上游。{exc}"


def stage(root, view, names, *, undo=False):
    current = check_ready(root, view)
    valid = {path for _, path in (current.staged if undo else current.work)}
    if not names or not set(names) <= valid:
        raise RuntimeError("选择的路径已变化，请刷新后重新选择。")
    if current.index != view.index:
        raise RuntimeError("暂存区已变化，请刷新后重试。")
    if not undo and any((root / name).is_dir() for name in names):
        raise ValueError("请单独处理目录或子模块，避免意外暂存整个目录。")
    paths = b"".join(os.fsencode(name) + b"\0" for name in names)
    if undo and not view.branch.head:
        args = ("rm", "--cached")
    else:
        args = ("restore", "--staged") if undo else ("add", "-A")
    git(root, "--literal-pathspecs", *args, "--pathspec-from-file=-", "--pathspec-file-nul", data=paths)


def commit_staged(root, view, message):
    if not message.strip() or not view.staged:
        raise ValueError("请先暂存文件并填写提交说明。")
    if check_ready(root, view).index != view.index:
        raise RuntimeError("暂存区已变化，请刷新并重新核对。")
    git(root, "commit", "-m", message.strip())


def previous_tree(root, head):
    # Read actual parents, including boundary parents in shallow clones.
    raw = git(root, "cat-file", "commit", head).split(b"\n\n", 1)[0]
    parents = [row[7:].decode() for row in raw.splitlines() if row.startswith(b"parent ")]
    if len(parents) > 1:
        raise ValueError("合并提交有多个父提交，请在 Git 中指定要保留的主线。")
    if parents:
        tree = git(root, "rev-parse", "--verify", parents[0] + "^{tree}")
    else:
        tree = git(root, "mktree", data=b"")
    title = git(root, "log", "-1", "--format=%s", head).decode(errors="replace").strip()
    return tree.decode().strip(), title


def local_revert_plan(root, view):
    head = view.branch.head
    if not head:
        raise ValueError("当前分支还没有本地提交。")
    if view.blocked or view.staged or any(label != "未跟踪" for label, _ in view.work):
        raise RuntimeError("请先处理正在进行的 Git 操作、暂存内容和已跟踪文件的改动。")
    tree, title = previous_tree(root, head)
    changes = changed_files(root, head, tree)
    if not changes:
        raise ValueError("这条提交没有需要撤回的文件变化。")
    return title, changes


def revert_local(root, view):
    current = check_ready(root, view)
    _, changes = local_revert_plan(root, current)
    untracked = (os.fsdecode(p) for p in git(root, "ls-files", "--others", "-z").split(b"\0") if p)
    if next(overlaps(untracked, changes), None):
        raise RuntimeError("待恢复的路径涉及未跟踪或被忽略的文件，已停止撤回。")
    check_branch(root, current.branch)
    git(root, "revert", "--no-edit", current.branch.head)


def switch_branch(root, view, ref="", new=""):
    current = check_ready(root, view)
    if new:
        if new.startswith("-") or not view.branch.head:
            raise ValueError("请先创建初始提交并输入有效分支名。")
        git(root, "check-ref-format", "refs/heads/" + new)
        git(root, "switch", "--no-track", "-c", new, view.branch.head)
        return
    if ref not in dict(view.branch.branches):
        raise ValueError("请选中要切换的分支。")
    if current.staged or any(label != "未跟踪" for label, _ in current.work):
        raise RuntimeError("请先提交已跟踪文件的改动，再切换已有分支。")
    if ref.startswith("heads/"):
        git(root, "switch", "--no-overwrite-ignore", "--no-guess", "--", ref[6:])
    else:
        git(root, "switch", "--no-overwrite-ignore", "--track", "refs/" + ref)


