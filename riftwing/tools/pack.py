"""Create a portable package using an explicit allowlist. Never include profiles."""
from pathlib import Path
from zipfile import ZIP_DEFLATED, ZipFile
import re

ROOT = Path(__file__).resolve().parents[1]
names = [
    "Riftwing.exe",
    "Microsoft.Web.WebView2.Core.dll",
    "Microsoft.Web.WebView2.WinForms.dll",
    "WebView2Loader.dll",
    "OFL.txt",
    "THREE-LICENSE.txt",
    "WebView2-LICENSE.txt",
    "WebView2-NOTICE.txt",
]
offline = (ROOT / "Riftwing.html").read_bytes()
assert offline in (ROOT / "windows/Riftwing.exe").read_bytes(), "Please rebuild the desktop version first."
intro = """Riftwing 1.0.2   2026-12-26
作者 Etherealnymph  https://etherealnymph.github.io/web-projects/index.html

请先完整解压到可写文件夹，再双击 Riftwing.exe。请把 DLL 放在程序旁边。
需要 Windows x64、.NET Framework 4.6.2 或更高版本，以及 Edge WebView2 运行时。
也可以用新版 Chrome 或 Edge 打开 Riftwing.html。网页版可单独复制。

选择新兵难度，在突袭战役中试飞。鼠标转向，左键机炮，右键追踪导弹。
W、S 前进后退，A、D 横移，R、F 升降，Shift 加速。Q 寻敌，空格闪避，E 释放脉冲。
Esc 或 P 暂停，M 静音。在暂停菜单可查看操作指南、调整画面、音量和灵敏度。
击毁旗舰左右和上方的三座橙色护盾发生器，才能攻击核心。
桌面版会将设置和分数保存到程序旁边的 .riftwing 文件夹。网页版独立存档。
"""
out = ROOT / "Riftwing-Windows.zip"
with ZipFile(out, "w", compression=ZIP_DEFLATED, compresslevel=9) as z:
    for name in names:
        z.write(ROOT / "windows" / name, "Riftwing/" + name)
    home="https://etherealnymph.github.io/web-projects/index.html"
    z.writestr("Riftwing/作者.txt", ("作者 Etherealnymph\r\n"+home+"\r\n").encode("utf-8-sig"))
    z.writestr("Riftwing/Etherealnymph.url", ("[InternetShortcut]\r\nURL="+home+"\r\n").encode("ascii"))
    z.writestr("Riftwing/Riftwing.html", offline)
    z.writestr("Riftwing/开始游戏.txt", intro.replace("\n", "\r\n").encode("utf-8-sig"))
with ZipFile(out) as z:
    assert z.testzip() is None
    assert len(z.namelist()) == len(names) + 4
    for name in names:
        assert z.read("Riftwing/" + name) == (ROOT / "windows" / name).read_bytes()
    assert z.read("Riftwing/Riftwing.html") == offline
print(out.name, out.stat().st_size, "bytes, archive verified")
for path in re.findall(r"\]\(([^)]+)\)", (ROOT / "README.md").read_text(encoding="utf-8")):
    if not path.startswith("https://"):
        assert (ROOT / path).exists(), path
print("PASS README relative links")
