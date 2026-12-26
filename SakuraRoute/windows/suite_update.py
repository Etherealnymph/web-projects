"""Launch a detached local update window on demand. No API keys, settings or files are passed."""
from pathlib import Path
import ctypes
import hashlib
import os
import subprocess
import sys
import tempfile


def open_updates(app, version):
    if os.name != 'nt':
        raise OSError("请使用 Windows 客户端检查更新。")
    if ctypes.windll.shell32.IsUserAnAdmin():
        raise OSError("请以普通用户身份启动软件，再检查更新。")
    base = Path(getattr(sys, '_MEIPASS', Path(__file__).resolve().parent))
    client = base / 'UpdateClient' / 'UpdateAgent.exe'
    if not client.is_file() or client.is_symlink() or client.stat().st_size > 1024 * 1024:
        raise OSError("缺少更新组件，请使用完整的软件包。")
    data = client.read_bytes()
    fingerprint = hashlib.sha256(data).hexdigest()
    home = Path(os.environ["LOCALAPPDATA"])
    directory = home / 'Etherealnymph' / 'Updates' / fingerprint
    try:
        directory.mkdir(parents=True, exist_ok=True)
    except PermissionError:
        directory = Path(tempfile.gettempdir()) / 'Etherealnymph' / 'Updates' / fingerprint
        directory.mkdir(parents=True, exist_ok=True)
    if directory.is_symlink() or (hasattr(directory, 'is_junction') and directory.is_junction()):
        raise OSError("更新目录不可用。")
    helper = directory / client.name
    if not helper.exists():
        fd, tmp = tempfile.mkstemp(dir=directory)
        tmp = Path(tmp)
        try:
            with os.fdopen(fd, 'wb') as f:
                f.write(data)
            try:
                tmp.rename(helper)
            except FileExistsError:
                pass
        finally:
            tmp.unlink(missing_ok=True)
    args = [str(helper), app, version, str(os.getpid())]
    if app == 'SakuraRoute' and not getattr(sys, 'frozen', False) and (
            Path(sys.argv[0]).resolve() == (home / 'SakuraCat-Rules' / 'SakuraRoute.pyw').resolve()):
        args.append('local-script')
    if helper.is_symlink() or helper.stat().st_size != len(data) or helper.read_bytes() != data:
        raise OSError("更新组件校验失败。")
    # The new helper must outlive a one-file PyInstaller process and its temporary extraction folder.
    env = os.environ.copy()
    env['PYINSTALLER_RESET_ENVIRONMENT'] = '1'
    subprocess.Popen(args, cwd=directory, env=env, close_fds=True)
