"""Stage the main site. Nothing in this script writes to the source tree."""
import hashlib
import html
import json
from pathlib import Path
import re
import shutil
import subprocess
import sys
from urllib.parse import quote, unquote, urljoin, urlsplit

site = Path(sys.argv[1]).resolve()
if site.is_relative_to(Path.cwd()) or site.exists():
    sys.exit("Choose a fresh build directory outside the checkout.")
site.mkdir()
routes = json.loads(Path(".github/routes.json").read_text(encoding="utf-8"))
packages = json.loads(Path(".github/releases.json").read_text(encoding="utf-8"))
release_prefix = "https://github.com/Etherealnymph/web-projects/releases/download/"
hosted = {}
for file, metadata in packages.items():
    if not metadata["url"].startswith(release_prefix) or Path(file).parent.as_posix() not in {"tools", "portal/assets/downloads"}:
        sys.exit(f"Invalid download entry: {file}")
    hosted[file] = metadata["url"]

# Keep raw compatibility copies for installed clients outside the published Pages site.
files = subprocess.check_output(["git", "ls-files", "-z"]).decode("utf-8").split("\0")
for file in files:
    src = Path(file)
    if not file or src.is_symlink() or any(part.startswith(".") for part in src.parts):
        continue
    if file in hosted:
        with src.open("rb") as stream:
            if hashlib.file_digest(stream, "sha256").hexdigest() != packages[file]["sha256"]:
                sys.exit(f"Package changed. Run the unified publisher for {file}.")
        continue
    if file.startswith("deploy-to-github/deploy-to-github-runtime/"):
        continue
    if src.suffix in {".log", ".pyc"} or "__pycache__" in src.parts or "node_modules" in src.parts:
        continue
    dest = site / src
    dest.parent.mkdir(parents=True, exist_ok=True)
    shutil.copyfile(src, dest)

href = re.compile(r"""(\bhref\s*=\s*["'])([^"']+\.(?:apk|zip|msi|exe|7z|rar|dmg|tar|gz|aab)(?:[?#][^"']*)?)(?=["'])""", re.I)


def rewrite(m, page):
    prefix, value = m.groups()
    url = urlsplit(value)
    if url.scheme or url.netloc:
        return m[0]
    key = unquote(urljoin("/" + page.relative_to(site).as_posix(), url.path)).lstrip("/")
    if key in hosted:
        return prefix + hosted[key] + value[len(url.path):]
    if key.rpartition("/")[0] in {"tools", "portal/assets/downloads"} and not (site / key).is_file():
        sys.exit(f"Missing download in {page}: {value}")
    return m[0]


for page in site.rglob("*.html"):
    if page.stat().st_size > 8_000_000 and b"tools/" not in page.read_bytes():
        continue
    data = page.read_bytes()
    if re.search(rb"\.(apk|zip|msi|exe|7z|rar|dmg|tar|gz|aab)", data, re.I):
        text = data.decode("utf-8")
        updated = href.sub(lambda match: rewrite(match, page), text)
        if updated != text:
            page.write_bytes(updated.encode("utf-8"))


def output(rel):
    target = (site / rel).resolve()
    if not target.is_relative_to(site) or target.exists():
        sys.exit(f"Unsafe or duplicate compatibility path: {rel}")
    target.parent.mkdir(parents=True, exist_ok=True)
    return target


# Retain exact old URLs for shared links (including search parameters and fragments).
for rel, repo in routes["pages"].items():
    if repo not in {"web-assets", "web-education", "web-games"}:
        sys.exit(f"Unexpected redirect destination: {repo}")
    target = "/" + repo + "/" + quote(rel)
    output(rel).write_text(
        '<!doctype html><html lang="zh-CN"><meta charset="utf-8">'
        '<meta name="viewport" content="width=device-width,initial-scale=1">'
        '<title>观澜</title><link rel="canonical" href="' + html.escape(target) + '">'
        '<script>location.replace(' + json.dumps(target) + '+location.search+location.hash)</script>'
        '<p><a href="' + html.escape(target) + '">打开新地址</a></p></html>', encoding="utf-8")
for rel, payload in routes["versions"].items():
    output(rel).write_text(json.dumps(payload, ensure_ascii=False), encoding="utf-8")

fallback = site / "404.html"
redirect = """<script>
(() => {
  const downloads = DOWNLOADS;
  const folders = FOLDERS;
  const prefix = "/web-projects/";
  if (!location.pathname.startsWith(prefix)) return;
  const file = location.pathname.slice(prefix.length);
  let decoded;
  try { decoded = decodeURIComponent(file); } catch { return; }
  const top = decoded.split("/")[0];
  if (Object.hasOwn(downloads, decoded)) location.replace(downloads[decoded]);
  else if (Object.hasOwn(folders, top))
    location.replace("/" + folders[top] + "/" + file + location.search + location.hash);
})();
</script>""".replace("DOWNLOADS", json.dumps(hosted).replace("<", "\\u003c")).replace(
    "FOLDERS", json.dumps(routes["folders"]).replace("<", "\\u003c"))
text = fallback.read_text(encoding="utf-8")
fallback.write_text(text.replace("</head>", redirect + "\n</head>", 1), encoding="utf-8")

total = sum(path.stat().st_size for path in site.rglob("*") if path.is_file())
print(f"Pages: {total:,} bytes, {len(hosted)} external downloads, {len(routes['pages'])} legacy routes.")
if total > 980_000_000:
    sys.exit("Site exceeds the 980 MB publishing budget. Move large downloads to Releases.")
