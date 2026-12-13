"""Optional WSL/POSIX host for Lite features that require Linux semantics."""
from pathlib import Path
import os
import platform
import subprocess
import sys

def main():
    os.chdir(Path(__file__).parent)
    args=sys.argv[1:]
    if os.name=="nt":
        distro=[]
        if args[:1]==["--distro"]:
            if len(args)<2 or args[1].startswith("-"):
                raise ValueError("Supply an installed WSL distribution")
            distro=["--distribution",args[1]]
            args=args[2:]
        return subprocess.call(["wsl.exe",*distro,"--exec","python3","-B","posix_lab.py",*args])
    if sys.version_info<(3,12):
        raise SystemExit("Python 3.12+ required for the batch and reporting extensions")
    folder=Path(".runtime")/("posix-"+platform.machine()+"-"+sys.implementation.cache_tag)
    if args==["--setup"]:
        import tempfile
        if folder.exists():
            print("POSIX dependencies already prepared for this interpreter")
            return 0
        folder.parent.mkdir(exist_ok=True)
        with tempfile.TemporaryDirectory(dir=folder.parent) as tmp:
            staging=Path(tmp)/"deps"
            subprocess.run([sys.executable,"-m","pip","install","--only-binary=:all:",
                            "--target",str(staging),"-r","requirements.txt"],check=True)
            staging.rename(folder)
        return 0
    if folder.is_dir():
        os.environ["PYTHONPATH"]=str(folder)+os.pathsep+os.getenv("PYTHONPATH","")
    return subprocess.call([sys.executable,"-B","bridge.py",*args])

if __name__=="__main__":
    sys.exit(main())
