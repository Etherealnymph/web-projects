"""Stage a static Pages site from a clean checkout, keeping large downloads in Git."""
import json
import os
from pathlib import Path
import re
import shutil
import sys
from urllib.parse import quote, unquote, urljoin, urlsplit

site = Path(sys.argv[1]).resolve()
if site.is_relative_to(Path.cwd()):
    sys.exit("Use a fresh output directory outside the checkout.")
repo = os.environ["GITHUB_REPOSITORY"]
raw = f"https://raw.githubusercontent.com/{repo}/{os.environ['GITHUB_SHA']}/"
download_dirs = {"tools", "portal/assets/downloads"}
external = {}

# Only offload standalone downloads. Games and web apps may load ZIPs at runtime.
site.mkdir()
for root, dirs, files in os.walk("."):
    dirs[:] = [d for d in dirs if not d.startswith(".") and not (Path(root) / d).is_symlink()]
    for name in files:
        src = Path(root) / name
        if name.startswith(".") or src.is_symlink():
            continue
        if (src.parent.as_posix() in download_dirs and src.suffix.lower() in {".apk", ".zip"}
                and src.stat().st_size >= 5_000_000):
            key = quote(src.as_posix())
            external[key] = raw + key
            continue
        (site / src.parent).mkdir(parents=True, exist_ok=True)
        shutil.copyfile(src, site / src)

# Rewrite actual links in the published HTML only, never the sources or checksum lists.
href = re.compile(r"""(\bhref\s*=\s*["'])([^"']+\.(?:apk|zip)(?:[?#][^"']*)?)(?=["'])""", re.I)


def rewrite(match, page):
    prefix, value = match.groups()
    url = urlsplit(value)
    if url.netloc or url.scheme:
        return match[0]
    path = unquote(urljoin("/" + page.relative_to(site).as_posix(), url.path)).lstrip("/")
    if path.rpartition("/")[0] in download_dirs:
        if quote(path) in external:
            return prefix + external[quote(path)] + value[len(url.path):]
        if not (site / path).is_file():
            sys.exit(f"Missing download in {page}: {value}")
    return match[0]


for page in site.rglob("*.html"):
    data = page.read_bytes()
    if re.search(rb"\.(zip|apk)", data, re.I):
        html = data.decode("utf-8")
        updated = href.sub(lambda m: rewrite(m, page), html)
        if updated != html:
            page.write_bytes(updated.encode("utf-8"))

# Let browsers follow previously shared Pages URLs, but only for known packages.
fallback = site / "404.html"
html = fallback.read_text(encoding="utf-8")
redirect = f"""<script>
(() => {{
  const downloads = {json.dumps(external, sort_keys=True)};
  const prefix = '/{repo.split("/")[1]}/';
  if (!location.pathname.startsWith(prefix)) return;
  const path = location.pathname.slice(prefix.length);
  if (Object.hasOwn(downloads, path)) location.replace(downloads[path]);
}})();
</script>"""
fallback.write_text(html.replace("</head>", redirect + "\n</head>", 1), encoding="utf-8")

size = sum(p.stat().st_size for p in site.rglob("*") if p.is_file())
print(f"Pages: {size:,} bytes, {len(external)} large downloads served from GitHub.")
# Leave room for tar headers below the 1 GB Pages limit.
if size > 980_000_000:
    sys.exit("Site exceeds 980 MB before packaging. Check for new large assets.")
