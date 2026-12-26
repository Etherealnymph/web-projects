"""Sync the public Windows update sources to each independently buildable desktop project."""
import argparse, os
from pathlib import Path
HERE=Path(__file__).resolve().parent
ROOT=HERE.parents[1]
WORK=HERE.parent/".work"
BASE=("UpdateAgent.cs", "Install.cs", "Update.ico", "update.manifest", "update-public.xml", "build-client.cmd")
DOTNET=BASE+("UpdateLauncher.cs",)
def projects(desktop=False):
    for name,location in {
        "FolioNest":"FolioNest/windows",
        "PocketArcade":"PocketArcade/platform/windows",
        "OrbitPix":"OrbitPix/windows",
        "Riftwing":"riftwing/src",
        "StreamHarbor":"streamharbor/windows",
    }.items(): yield name, ROOT/location, False
    yield "GitHubDeploy", ROOT/"deploy-to-github", True
    yield "SakuraRoute", ROOT/"SakuraRoute/windows", True
    if desktop:
        desk=Path(os.environ.get("SUITE_DESKTOP", Path.home()/"Desktop"))/"1101"
        for product in ("Perm", "DeepSeek", "Codex"):
            yield product, WORK/"builders"/product, False
        yield "DshPetHud", WORK/"remotes/DshPetHud/src", False
        yield "LayerPin", desk/"LayerPin", False
        yield "Inkdeck", desk/"Inkdeck/src", True

def sync(root,python,write):
    root=root.absolute()
    if root.resolve()!=root or not root.is_dir():
        raise ValueError(root)
    out=root/"UpdateClient"
    if out.resolve()!=out:
        raise ValueError(out)
    files={out/name:(HERE/name).read_bytes() for name in (BASE if python else DOTNET)}
    if root.parent==WORK/"builders":
        # Link a read-only view into apps that can run as administrator. No privileged child process.
        files[out/"BuilderUpdates.cs"]=(HERE/"BuilderUpdates.cs").read_bytes()
        agent=(HERE/"UpdateAgent.cs").read_text(encoding="utf-8")
        agent=agent.replace("[assembly: AssemblyTitle", "#if !BUILDER_VIEW\n[assembly: AssemblyTitle",1)
        agent=agent.replace("namespace Etherealnymph.Updates","#endif\nnamespace Etherealnymph.Updates",1)
        agent=agent.replace("    internal static class Program", "#if !BUILDER_VIEW\n    internal static class Program",1)
        agent=agent.rstrip()[:-1]+"#endif\n}\n"
        agent=agent.replace("当前程序名或路径不支持原位更新。","管理员模式或非标准路径不支持原位更新。")
        files[out/"UpdateAgent.cs"]=agent.encode("utf-8")
    files[out/".gitignore"]=b"UpdateAgent.exe\n"
    if python: files[root/"suite_update.py"]=(HERE/"suite_update.py").read_bytes()
    for f,expected in files.items():
        if f.is_symlink() or f.resolve()!=f: raise ValueError(f)
        if write and (not f.is_file() or f.read_bytes()!=expected):
            f.parent.mkdir(exist_ok=True,parents=True)
            f.write_bytes(expected)
        if f.read_bytes()!=expected: raise ValueError(f"Stale updater source: {f}")

if __name__=="__main__":
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument("--write",action="store_true")
    p.add_argument("--desktop",action="store_true",help="Include the desktop sources and independent repositories")
    a=p.parse_args()
    for name,base,python in projects(a.desktop):
        sync(base,python,a.write)
        print(name,"OK")
