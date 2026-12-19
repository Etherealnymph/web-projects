"""Git operations for selective uploads and collaborative branches."""

from contextvars import ContextVar
from deploy_i18n import tr, code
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
        raise ValueError(tr('enter_remote'))
    if not branch or branch.startswith(("-", "refs/")):
        raise ValueError(tr('enter_branch'))
    git(root, "check-ref-format", "refs/heads/" + branch)
    if re.match(r"(?i)https?://[^/]*@", remote) or "?" in remote or "#" in remote:
        raise ValueError(tr('clean_url'))
    named = remote in git(root, "remote").decode().splitlines()
    if not named:
        if re.match(r"^[a-zA-Z][\w+.-]*://", remote):
            if not remote.lower().startswith(("https://", "http://", "ssh://", "git://", "file://")):
                raise ValueError(tr('protocol'))
        elif not (root / remote).is_dir() and not re.fullmatch(r"[\w.-]+@[\w.-]+:[^\s]+", remote):
            raise ValueError(tr('unknown_remote'))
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
        return f"{self.remote}/{self.target}" if self.remote and self.target else tr('no_upstream')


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
                raise RuntimeError(tr('changed_url'))
        return replace(result, remote=manual.remote, target=manual.branch, upstream=manual.commit,
                       tracked=False, remote_url=manual.url, manual=manual)
    return result


def default_target(root):
    if not root:
        return "", BRANCH, ""
    info = branch_info(root)
    return info.remote, info.target or BRANCH, info.local


CHANGE = {"A": code('added'), "D": code('deleted'), "M": code('modified'), "T": code('type_changed'), "?": code('untracked')}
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
            yield code('both'), path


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
            conflicts.append((code('unresolved'), path))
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
        blocked = tr('in_progress')
    elif not info.local:
        blocked = tr('attach_head')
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
                blocked = tr('no_ancestor')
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
        raise RuntimeError(tr('stale_status'))


def fetch(root, info):
    check_branch(root, info)
    if not info.remote or info.remote.startswith("-"):
        raise ValueError(tr('no_remote'))
    git(root, "fetch", "--progress", "--no-tags", "--no-write-fetch-head",
        "--no-recurse-submodules", info.remote)


def check_remote(root, info, pushing=False):
    if not info.remote or info.remote.startswith("-") or not info.target:
        raise ValueError(tr('no_branch_remote'))
    if pushing and (not info.manual or info.manual.named):
        urls = git(root, "remote", "get-url", "--push", "--all", info.remote).splitlines()
        if urls != [git(root, "remote", "get-url", info.remote).strip()]:
            raise RuntimeError(tr('check_urls'))
    if remote_tip(root, info.remote, info.target) != info.upstream:
        raise RuntimeError(tr('branch_mismatch'))


def check_ready(root, view):
    current = status(root, view.branch.manual)
    if current.branch != view.branch:
        raise RuntimeError(tr('refresh_status'))
    if current.blocked:
        raise RuntimeError(current.blocked)
    return current


def fast_forward(root, view):
    info = view.branch
    if not info.upstream or not view.behind or view.ahead:
        raise RuntimeError(tr('ff_only'))
    check_remote(root, info)
    current = check_ready(root, view)
    if current.risks:
        raise RuntimeError(tr('overlap_blocked'))
    git(root, "merge", "--ff-only", "--no-autostash", "--no-overwrite-ignore", info.upstream)


def push_branch(root, view):
    info = view.branch
    if not info.head or view.behind or (info.upstream and not view.ahead):
        raise RuntimeError(tr('sync_first'))
    if not info.upstream and info.tracked:
        raise RuntimeError(tr('missing_upstream'))
    check_remote(root, info, pushing=True)
    check_ready(root, view)
    git(root, "push", "--progress", info.remote, f"{info.head}:refs/heads/{info.target}")
    if not info.tracked and not info.manual:
        try:
            git(root, "branch", "--set-upstream-to=" + info.label, info.local)
        except RuntimeError as exc:
            return tr('push_warning', exc)


def stage(root, view, names, *, undo=False):
    current = check_ready(root, view)
    valid = {path for _, path in (current.staged if undo else current.work)}
    if not names or not set(names) <= valid:
        raise RuntimeError(tr('paths_changed'))
    if current.index != view.index:
        raise RuntimeError(tr('index_changed'))
    if not undo and any((root / name).is_dir() for name in names):
        raise ValueError(tr('submodule'))
    paths = b"".join(os.fsencode(name) + b"\0" for name in names)
    if undo and not view.branch.head:
        args = ("rm", "--cached")
    else:
        args = ("restore", "--staged") if undo else ("add", "-A")
    git(root, "--literal-pathspecs", *args, "--pathspec-from-file=-", "--pathspec-file-nul", data=paths)


def commit_staged(root, view, message):
    if not message.strip() or not view.staged:
        raise ValueError(tr('stage_first'))
    if check_ready(root, view).index != view.index:
        raise RuntimeError(tr('check_index'))
    git(root, "commit", "-m", message.strip())


def previous_tree(root, head):
    # Read actual parents, including boundary parents in shallow clones.
    raw = git(root, "cat-file", "commit", head).split(b"\n\n", 1)[0]
    parents = [row[7:].decode() for row in raw.splitlines() if row.startswith(b"parent ")]
    if len(parents) > 1:
        raise ValueError(tr('mainline'))
    if parents:
        tree = git(root, "rev-parse", "--verify", parents[0] + "^{tree}")
    else:
        tree = git(root, "mktree", data=b"")
    title = git(root, "log", "-1", "--format=%s", head).decode(errors="replace").strip()
    return tree.decode().strip(), title


def local_revert_plan(root, view):
    head = view.branch.head
    if not head:
        raise ValueError(tr('no_commits'))
    if view.blocked or view.staged or any(label != code('untracked') for label, _ in view.work):
        raise RuntimeError(tr('clean_first'))
    tree, title = previous_tree(root, head)
    changes = changed_files(root, head, tree)
    if not changes:
        raise ValueError(tr('no_diff'))
    return title, changes


def revert_local(root, view):
    current = check_ready(root, view)
    _, changes = local_revert_plan(root, current)
    untracked = (os.fsdecode(p) for p in git(root, "ls-files", "--others", "-z").split(b"\0") if p)
    if next(overlaps(untracked, changes), None):
        raise RuntimeError(tr('would_overwrite'))
    check_branch(root, current.branch)
    git(root, "revert", "--no-edit", current.branch.head)


def switch_branch(root, view, ref="", new=""):
    current = check_ready(root, view)
    if new:
        if new.startswith("-") or not view.branch.head:
            raise ValueError(tr('initial_first'))
        git(root, "check-ref-format", "refs/heads/" + new)
        git(root, "switch", "--no-track", "-c", new, view.branch.head)
        return
    if ref not in dict(view.branch.branches):
        raise ValueError(tr('select_branch'))
    if current.staged or any(label != code('untracked') for label, _ in current.work):
        raise RuntimeError(tr('commit_first'))
    if ref.startswith("heads/"):
        git(root, "switch", "--no-overwrite-ignore", "--no-guess", "--", ref[6:])
    else:
        git(root, "switch", "--no-overwrite-ignore", "--track", "refs/" + ref)


