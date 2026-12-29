"""Check browser update clients in the four-site workspace.

The phone client is the source for both PocketArcade layouts. Starbloom
resolves its manifest against the separate portal and keeps that override.
"""
from pathlib import Path
import sys

here = Path(__file__).resolve().parent
root = here.parents[1]

def project(site, path):
    sibling = root.parent / site / path
    return sibling if sibling.is_file() else root / path

def sync(target, template):
    source = template.read_text(encoding="utf8")
    if "--write" in sys.argv:
        target.write_text(source, encoding="utf8", newline="\n")
    if target.read_text(encoding="utf8") != source:
        raise ValueError(f"Missing or stale browser update client in {target}")

v1 = here / "check.js"
v2 = here / "check-v2.js"
phone = root / "PocketArcade/web/check-updates.js"
tablet = root / "PocketArcade/tablet/web/check-updates.js"
starbloom = project("web-games", "starbloom/check-updates.js")
clients = {
    root / "FolioNest/src/check-updates.js": v2,
    root / "InkRun/app/web/check-updates.js": v2,
    root / "OrbitPix/app/check-updates.js": v1,
    project("web-games", "riftwing/src/check-updates.js"): v1,
    project("web-games", "simquest/check-updates.js"): v2,
    project("web-education", "field-drift/flight/check-updates.js"): v2,
    tablet: phone,
}
for target, hints in [
    (phone, ("PocketArcadeTablet:window.ArcadeStyle", "portal/updates/", "pocket:check-updates", "tablet.css", "../../../")),
    (starbloom, ("https://etherealnymph.github.io/web-projects/", "portal/updates/", "Starbloom")),
]:
    source = target.read_text(encoding="utf8")
    if not all(token in source for token in hints):
        raise ValueError(f"Missing application-specific update logic in {target}")
for target, template in clients.items():
    sync(target, template)
print("Verified", len(clients)+2, "browser clients")
