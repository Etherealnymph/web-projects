"""Activate a hash-pinned, unmodified Lite checkout. Paths follow the toolkit."""
from pathlib import Path
import argparse
import hashlib
import os
import runpy
import sys
import tempfile
import zipfile

REVISION = "2dca183b3975a816a09a52fccf370820420f9f05"
DIGEST = "5ed953305d9278f8333d34bcbac31b813276a495ce2ec9f399a4e2d15a472d3e"


def source():
    base = Path(__file__).parent
    root = base / ".runtime" / REVISION[:12]
    if not (root / "READY").is_file():
        archive = base / "dependencies/lite.zip"
        if hashlib.sha256(archive.read_bytes()).hexdigest() != DIGEST:
            raise ValueError("Unexpected Lite archive digest")
        root.parent.mkdir(parents=True, exist_ok=True)
        with tempfile.TemporaryDirectory(dir=root.parent) as tmp:
            stage = Path(tmp) / "source"
            with zipfile.ZipFile(archive) as z:
                if any(not (stage / p).resolve().is_relative_to(stage.resolve()) for p in z.namelist()):
                    raise ValueError("Unsafe archive path")
                z.extractall(stage)
            (stage / "READY").write_text(REVISION)
            if os.name=="posix":
                for script in ("skills/netlist/scripts/check_spectre_netlist.py","tools/skill_exec.py"):
                    (stage/script).chmod(0o755)
            try:
                stage.rename(root)
            except OSError:
                if not (root / "READY").is_file():
                    raise
    if (root / "READY").read_text() != REVISION:
        raise ValueError("Unexpected runtime revision")
    return root


def activate(env=None):
    root = source()
    sys.path.insert(0, str(root / "src"))
    from virtuoso_bridge.env import set_runtime_env_file
    if env:
        set_runtime_env_file(env)
    return root


def config(folder):
    return next((p for p in [folder / "bridge.env", folder / "lite.env"] if p.is_file()), None)


def cli_args(argv, env):
    # Apply only a default. Never swallow a user's own --env or rewrite subcommands.
    args = list(argv) or ["status"]
    verb = next((a for a in args if not a.startswith("-")), "")
    if (not env or verb in ("init","install-daemon","") or "--" in args or
        any(a in ("--env","--help","-h") or a.startswith("--env=") for a in args)):
        return args
    return args + ["--env", env.as_posix()]


def cli(argv, folder):
    activate()
    from virtuoso_bridge import cli as upstream
    # Avoid writing a global profile when called via the portable entry point.
    upstream.default_user_env_path = lambda: folder / "lite.env"
    return upstream.main(cli_args(argv, config(folder)))


def mcp(folder, env=None):
    path = activate(env or config(folder))
    sys.argv = ["mcp_server.py"]
    runpy.run_path(str(path / "mcp_server.py"), run_name="__main__")


def compatibility():
    root = activate()
    from virtuoso_bridge.cli import build_parser
    parser = build_parser()
    def leaves(parser, cmd):
        for action in parser._actions:
            if isinstance(action, argparse._SubParsersAction):
                for name, sub in action.choices.items():
                    yield from leaves(sub, cmd + [name])
                return
        yield cmd, parser
    results = {}
    env = Path("probe.env")
    for cmd, sub in leaves(parser, []):
        forwarded = cli_args(cmd, env)
        if ("--env" in forwarded) != ("--env" in sub._option_string_actions):
            raise RuntimeError("Incompatible arguments: " + " ".join(cmd))
        results[" ".join(cmd)] = "accepts_env" if "--env" in forwarded else "unchanged"
    for args in [["init","example.test"],["install-daemon","scratch"],
                 ["status","--env","custom.env"],["status","--env=custom.env"]]:
        if cli_args(args, env) != args:
            raise ValueError("Unexpected argument override")
        parser.parse_args(args)
    return dict(revision=REVISION, commands=sorted({k.split()[0] for k in results}),
                checks=results, files_in_source=515)
