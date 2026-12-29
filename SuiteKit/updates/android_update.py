"""Materialize the audited update activity for standalone Android builds."""
import argparse
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
STUDIO = "app/src/main"
MODULES = {
    "InkRun": (ROOT / "InkRun" / STUDIO, "java"),
    "FolioNest": (ROOT / "FolioNest/android", "java"),
    "OrbitPix": (ROOT / "OrbitPix/android", "src"),
    "PocketArcade": (ROOT / "PocketArcade/platform/android", "src"),
    "PocketArcadeTablet": (ROOT / "PocketArcade/tablet/platform/android", "src"),
    "SakuraRoute": (ROOT / "SakuraRoute/android" / STUDIO, "java"),
    "StreamHarbor": (ROOT / "streamharbor/android", ""),
    "TaskHarbor": (ROOT / "TaskHarbor" / STUDIO, "java"),
}
REMOTE = ["CourseFlow", "DimScreen", "DimTap", "GuanlanInsight"]
PACKAGE = "io.github.etherealnymph.updates"

def targets(checkouts=None):
    modules = dict(MODULES)
    if checkouts:
        for name in REMOTE:
            modules[name] = (checkouts / name / STUDIO, "java")
    for name, (module, folder) in modules.items():
        package = "" if name in ("StreamHarbor", "PocketArcade", "PocketArcadeTablet") else PACKAGE.replace(".", "/")
        yield name, module / "AndroidManifest.xml", module / folder / package / "AppUpdateActivity.java"

def source_for(name):
    return ((HERE / "AppUpdateActivity.java.in").read_text(encoding="utf-8")
            .replace("@@APP@@", name)
            .replace("@@OWN_REPO@@", str(name in REMOTE).lower()))

def main():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("--checkouts", type=Path, help="Parent directory of the four standalone Android repositories")
    p.add_argument("--write", action="store_true", help="Regenerate AppUpdateActivity.java")
    p.add_argument("--only", nargs="+", choices=sorted(set(MODULES) | set(REMOTE)),
                   help="Check or regenerate the selected Android clients")
    args = p.parse_args()
    if not args.checkouts and set(args.only or ()).intersection(REMOTE):
        p.error("Use --checkouts for standalone Android repositories")
    for name, manifest, source in targets(args.checkouts):
        if args.only and name not in args.only:
            continue
        data = manifest.read_text(encoding="utf-8-sig")
        for text in ("android.permission.INTERNET", "android.permission.REQUEST_INSTALL_PACKAGES",
                     PACKAGE + '.AppUpdateActivity"', PACKAGE + '.AppUpdateActivity$Result"'):
            if data.count(text) != 1:
                raise ValueError(f"{name} must include one declaration of {text}")
        expected = source_for(name)
        if args.write:
            source.parent.mkdir(parents=True, exist_ok=True)
            source.write_text(expected, encoding="utf-8", newline="\n")
        if source.read_text(encoding="utf-8") != expected:
            raise ValueError(f"{name} update source out of date")
        print(name, "OK")

if __name__ == "__main__":
    main()
