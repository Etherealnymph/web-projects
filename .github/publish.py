"""One command for the four sibling repos. Default to a read-only preview."""
import argparse
from datetime import datetime
import hashlib
import json
import os
from pathlib import Path
import re
import subprocess
import sys
import time
from urllib.parse import quote

MAIN = Path(__file__).resolve().parents[1]
ROOT = MAIN.parent
SITES = ("web-assets", "web-games", "web-education", "web-projects")
OWNER = "Etherealnymph"
UPSTREAM = f"{OWNER}/web-projects"
RELEASES = MAIN / ".github/releases.json"
ROUTES = MAIN / ".github/routes.json"
DIRS = ("tools", "portal/assets/downloads")
PACKAGES = {".zip", ".apk", ".msi", ".exe", ".7z", ".rar", ".dmg", ".tar", ".gz", ".aab"}
LIMIT = 5_000_000
MAX_GIT = 100 * 1024**2
MAX_ASSET = 2 * 1024**3
PAGE_LIMIT = 980_000_000
BLOCKED = {".signing", ".venv", ".env", ".ssh", ".work", "node_modules", "__pycache__", ".agents"}
SENSITIVE = {".pfx", ".key", ".pem", ".keystore", ".jks", ".p12", ".kdbx"}
SIGNATURES = re.compile(rb"-----BEGIN (?:[A-Z ]+ )?PRIVATE KEY-----|gh[pousr]_[a-zA-Z0-9]{35,}|github_pat_[\w]{40,}|AKIA[A-Z0-9]{16}")


def require(ok, why):
    if not ok:
        raise RuntimeError(why)


def git(root, *args, quiet=False):
    cmd = ["git", "-C", str(root), "-c", "core.safecrlf=false", *args]
    result = subprocess.run(cmd, stdout=subprocess.PIPE, env={**os.environ, "GIT_TERMINAL_PROMPT": "0"})
    if not quiet and result.returncode:
        raise RuntimeError(f"{root.name}: git {args[0]} failed ({result.returncode})")
    return result.stdout.decode("utf-8").rstrip("\n")


def entries(root):
    return sorted(set(filter(None, git(root, "ls-files", "-coz", "--exclude-standard").split("\0"))))


def sha(path):
    with path.open("rb") as stream:
        return hashlib.file_digest(stream, "sha256").hexdigest()


def read_json(path):
    return json.loads(path.read_text(encoding="utf-8"))


def save(path, text):
    data = text.encode("utf-8")
    if not path.exists() or path.read_bytes() != data:
        tmp = path.with_suffix(path.suffix + ".tmp")
        tmp.write_bytes(data)
        tmp.replace(path)


def serialize(data):
    return json.dumps(data, ensure_ascii=False, indent=2, sort_keys=True) + "\n"


def scan_packages():
    old = read_json(RELEASES)
    existing = {row["sha256"]: row for row in old.values()}
    releases = dict(old)  # Keep old URLs after an archived file leaves this machine.
    pending = {}
    current = set()
    for doc in (MAIN / "portal/updates").glob("*.json"):
        for kind, meta in read_json(doc).items():
            if not isinstance(meta, dict) or not meta.get("file"):
                continue
            name = meta["file"]
            require(Path(name).name == name, f"Unexpected path in {doc.name}")
            folder = DIRS[1] if kind == "android" or name.endswith(".msi") else DIRS[0]
            ref = folder + "/" + name
            if not (MAIN / ref).is_file() and ref not in old:
                # A few products are managed by a separate updater repository.
                continue
            current.add(ref)
            if (MAIN / ref).is_file() and meta.get("sha256"):
                require(sha(MAIN / ref) == meta["sha256"].lower(), f"Updater checksum mismatch: {ref}")
    for folder in DIRS:
        for path in sorted((MAIN / folder).iterdir()):
            if not path.is_file() or path.suffix.lower() not in PACKAGES or path.name.startswith("."):
                continue
            require(not path.is_symlink() and path.resolve().parent == MAIN / folder, f"Unexpected download link: {path}")
            rel = path.relative_to(MAIN).as_posix()
            size = path.stat().st_size
            if size < LIMIT:
                releases.pop(rel, None)
                continue
            require(size < MAX_ASSET, f"Release file must be below 2 GiB: {rel}")
            digest = sha(path)
            if digest in existing:
                releases[rel] = existing[digest]
            else:
                releases[rel] = {"sha256": digest, "size": size}
                pending[rel] = path
    # Legacy desktop and Android updaters also read the raw main branch.
    only = {key for key, row in releases.items()
            if key not in current or row["size"] > MAX_GIT or not (MAIN / key).is_file()}
    return releases, only, pending


def github_session():
    import requests
    data = subprocess.run(["git", "-C", str(MAIN), "-c", "credential.interactive=false",
                           "credential", "fill"], capture_output=True,
                          input=f"protocol=https\nhost=github.com\npath={UPSTREAM}.git\n\n".encode(),
                          env={**os.environ, "GIT_TERMINAL_PROMPT": "0", "GCM_INTERACTIVE": "never"})
    fields = dict(s.split("=", 1) for s in data.stdout.decode().splitlines() if "=" in s)
    require(fields.get("password"), "Sign in with Git Credential Manager for GitHub Releases.")
    client = requests.Session()
    client.headers.update({"Accept": "application/vnd.github+json",
                           "Authorization": "Bearer " + fields["password"]})
    return client


def upload(releases, pending):
    if not pending:
        return
    client = github_session()
    api = f"https://api.github.com/repos/{UPSTREAM}/releases"
    batch = {k: releases[k]["sha256"] for k in pending}
    tag = "packages-" + hashlib.sha256(serialize(batch).encode()).hexdigest()[:16]
    # Drafts and already-published batches can both be resumed after a network failure.
    response = client.get(api + "?per_page=100", timeout=40)
    response.raise_for_status()
    release = next((r for r in response.json() if r["tag_name"] == tag), None)
    if not release:
        response = client.post(api, json={"tag_name": tag, "target_commitish": "main",
            "name": "Guanlan downloads " + datetime.now().strftime("%Y-%m-%d %H:%M"),
            "draft": True, "make_latest": "false"}, timeout=60)
        response.raise_for_status()
        release = response.json()
    rid = release["id"]
    assets = {v["name"]: v for v in release["assets"]}
    for rel, path in sorted(pending.items()):
        row = releases[rel]
        stem = re.sub("[^A-Za-z0-9_-]+", "-", path.stem).strip("-")[:80] or "download"
        name = stem + "-" + row["sha256"][:16] + path.suffix.lower()
        asset = assets.get(name)
        if not asset:
            print("  Release:", path.name, flush=True)
            with path.open("rb") as stream:
                result = client.post(f"https://uploads.github.com/repos/{UPSTREAM}/releases/{rid}/assets",
                    params={"name": name, "label": path.name}, data=stream,
                    headers={"Content-Type": "application/octet-stream"}, timeout=(30, 1800))
            result.raise_for_status()
            asset = assets[name] = result.json()
        require(asset.get("digest") == "sha256:" + row["sha256"] and asset["size"] == row["size"],
                f"Release checksum mismatch: {rel}")
        row["url"] = f"https://github.com/{UPSTREAM}/releases/download/{tag}/{quote(name)}"
    if release["draft"]:
        client.patch(f"{api}/{rid}", json={"draft": False, "make_latest": "false"}, timeout=90).raise_for_status()
    print(f"  https://github.com/{UPSTREAM}/releases/tag/{tag}")


def preflight(site, releases, only):
    name = site.name
    expected = f"https://github.com/{OWNER}/{name}.git"
    require(git(site, "branch", "--show-current") == "main", f"{name}: switch to main first")
    require(git(site, "remote", "get-url", "--push", "--all", "github") == expected,
            f"{name}: incorrect GitHub destination")
    require(not git(site, "ls-files", "-u"), f"{name}: finish resolving conflicts")
    require(not git(site, "diff", "--cached", "--name-only"), f"{name}: commit your staged files first")
    for state in ("MERGE_HEAD", "CHERRY_PICK_HEAD", "rebase-merge", "rebase-apply"):
        require(not (Path(git(site, "rev-parse", "--absolute-git-dir")) / state).exists(),
                f"{name}: unfinished {state}")
    require((site / "index.html").is_file(), f"{name}: missing index.html")
    head = git(site, "rev-parse", "HEAD")
    total = 0
    paths = []
    for item in entries(site):
        path = site / item
        if not path.is_file():
            continue
        if path.is_symlink():
            require(name == "web-projects" and item == "skills-main/AGENTS.md", f"Unexpected link: {item}")
            continue
        if name == "web-projects" and item in only:
            continue
        require(path.resolve().is_relative_to(site), f"Outside site: {item}")
        blocked = BLOCKED.intersection(Path(item).parts)
        if item.startswith("skills-main/.agents/") and path.suffix == ".md":
            blocked.discard(".agents")
        require(not blocked and path.suffix.lower() not in SENSITIVE
                and not (path.name.startswith(".env.") and path.name not in {".env.example", ".env.sample"}),
                f"Private file: {name}/{item}")
        size = path.stat().st_size
        require(size <= MAX_GIT, f"{name}/{item} exceeds 100 MiB. Put downloads under web-projects/tools.")
        if size < 2_000_000 and path.suffix in {".html", ".py", ".js", ".mjs", ".json", ".yml", ".yaml", ".env", ".txt", ".ts", ".toml", ".md", ".sh", ".ps1"}:
            require(not SIGNATURES.search(path.read_bytes()), f"Check for credentials in {name}/{item}")
        if not any(part.startswith(".") for part in Path(item).parts) and item not in releases:
            total += size
        paths.append(item)
    require(total <= PAGE_LIMIT, f"{name}: site exceeds 980 MB before packaging")
    print(f"{name:<15} {total/1e6:7.1f} MB   {len(paths)} files", flush=True)
    return head, paths


def routes(files):
    moved = {}
    pages = {}
    versions = {}
    for name in SITES[:-1]:
        for rel in files[name]:
            if "/" not in rel or rel.startswith("."):
                continue
            top = rel.split("/", 1)[0]
            require(moved.setdefault(top, name) == name, f"Duplicate site folder: {top}")
            if rel.endswith(".html"):
                pages[rel] = name
            elif rel == top + "/version.json":
                versions[rel] = read_json(ROOT / name / rel)
    return {"folders": moved, "pages": pages, "versions": versions}


def validate_links(files, releases):
    from urllib.parse import urlsplit, unquote
    catalogue = (MAIN / "portal/assets/catalog.js").read_text(encoding="utf-8")
    groups = json.JSONDecoder().raw_decode(catalogue[catalogue.index("["):])[0]
    public = {name + "/" + item for name in SITES for item in files[name]}
    public.update("web-projects/" + item for item in releases)
    for section in groups:
        for card in section["cards"]:
            for entry in card["entries"]:
                url = urlsplit(entry["href"])
                if url.scheme or url.netloc or not url.path:
                    continue
                path = (MAIN / unquote(url.path)).resolve()
                if path.is_dir():
                    path = path / "index.html"
                require(path.is_relative_to(ROOT) and path.relative_to(ROOT).as_posix() in public,
                        f"Missing portal entry: {entry['href']}")
    for page in [MAIN / "index.html", MAIN / "portal/downloads.html"]:
        for href in re.findall(r"""href=["']([^"']+)["']""", page.read_text(encoding="utf-8")):
            url = urlsplit(href)
            if not url.scheme and not url.netloc and Path(url.path).suffix.lower() in PACKAGES:
                rel = (page.parent / unquote(url.path)).resolve().relative_to(ROOT).as_posix()
                require(rel in public, "Missing download: " + rel)


def remote_check(name, head):
    root = ROOT / name
    line = git(root, "ls-remote", "--exit-code", "github", "refs/heads/main")
    tip = line.split()[0]
    if tip != head:
        # A previous push may have been interrupted after committing local changes.
        result = subprocess.run(["git", "-C", str(root), "merge-base", "--is-ancestor", tip, head])
        require(result.returncode == 0, f"{name}: upstream changed. Review before publishing.")
    return tip


def update_config(releases, only, route_map):
    # Generate exact ignore rules, never an extension-wide rule for games or in-app assets.
    marker = "# Release-only downloads (managed by publish.py)"
    ignore = MAIN / ".gitignore"
    base = ignore.read_text(encoding="utf-8").split(marker, 1)[0].rstrip()
    patterns = ["/" + re.sub(r"([*?\[\]\\ ])", r"\\\1", rel) for rel in sorted(only)]
    save(ignore, base + "\n\n" + marker + "\n" + "\n".join(patterns) + "\n")
    save(RELEASES, serialize(releases))
    save(ROUTES, serialize(route_map))


def wait_for_pages(client, name, head):
    endpoint = f"https://api.github.com/repos/{OWNER}/{name}/actions/runs"
    deadline = time.monotonic() + 1200
    last = ""
    while time.monotonic() < deadline:
        try:
            r = client.get(endpoint, params={"head_sha": head, "per_page": 20}, timeout=30)
            r.raise_for_status()
            matching = [w for w in r.json()["workflow_runs"] if w["path"] == ".github/workflows/pages.yml"]
        except Exception as err:
            print(f"{name}: retry status ({type(err).__name__})", flush=True)
            time.sleep(12)
            continue
        if matching:
            run = matching[0]
            status = run["conclusion"] or run["status"]
            if status != last:
                print(f"{name}: {status}  {run['html_url']}", flush=True)
                last = status
            if run["status"] == "completed":
                require(status == "success", "Pages deployment failed: " + run["html_url"])
                return
        time.sleep(10)
    raise RuntimeError(f"{name}: check GitHub Actions. Deployment not yet verified.")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--push", action="store_true", help="publish and wait for Pages")
    parser.add_argument("--message", default="Update Guanlan sites " + datetime.now().strftime("%Y-%m-%d %H:%M"))
    args = parser.parse_args()
    releases, only, pending = scan_packages()
    heads, files = {}, {}
    for name in SITES:
        heads[name], files[name] = preflight(ROOT / name, releases if name == MAIN.name else {}, only)
    route_map = routes(files)
    validate_links(files, releases)
    print("New release packages:", len(pending), "| Release-only paths:", len(only), flush=True)
    if not args.push:
        print("Local checks passed. No upload.")
        return
    client = github_session()
    tips = {name: remote_check(name, heads[name]) for name in SITES}
    upload(releases, pending)
    update_config(releases, only, route_map)
    changed = []
    for name in SITES:
        site = ROOT / name
        require(heads[name] == git(site, "rev-parse", "HEAD"), f"{name}: HEAD changed")
        if site == MAIN and only:
            tracked = set(git(site, "ls-files", "-z").split("\0"))
            removed = sorted(tracked.intersection(only))
            if removed:
                git(site, "--literal-pathspecs", "rm", "--cached", "--", *removed)
        git(site, "add", "--all")
        if git(site, "diff", "--cached", "--name-only"):
            git(site, "commit", "-q", "-m", args.message)
        head = git(site, "rev-parse", "HEAD")
        if head != tips[name]:
            changed.append((name, head))
    if not changed:
        print("All four repositories are already up to date.")
        return
    for name, head in changed:
        # Keep the portal on the previous version until the destination sites are live.
        if name == MAIN.name:
            for prev in SITES[:-1]:
                wait_for_pages(client, prev, dict(changed).get(prev, tips[prev]))
        print(f"Publishing {name} {head[:9]} ...", flush=True)
        git(ROOT / name, "-c", "http.version=HTTP/1.1", "-c", "http.lowSpeedLimit=1024", "-c", "http.lowSpeedTime=120",
            "push", "github", f"{head}:refs/heads/main")
    for name, head in changed:
        if name == MAIN.name or all(n != MAIN.name for n, _ in changed):
            wait_for_pages(client, name, head)
    print("Published: https://etherealnymph.github.io/web-projects/")


if __name__ == "__main__":
    try:
        main()
    except (RuntimeError, OSError, ValueError) as exc:
        print("Stopped:", exc, file=sys.stderr)
        sys.exit(1)
