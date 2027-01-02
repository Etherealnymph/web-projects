"""Prepare and verify per-product update documents without uploading anything.

Requires Android SDK build-tools, a JDK, pefile, and the offline Windows signing identity
on the release PC. Run after the actual ZIP/APK/MSI packages have been assembled.
"""
from argparse import ArgumentParser
from base64 import b64decode
from datetime import date
from pathlib import Path
import json, re, subprocess, tempfile, zipfile
from apk_release import app_entry, digest, envelope, write_manifest
from android_update import MODULES, REMOTE

HERE = Path(__file__).resolve().parent
WORK = HERE.parent / ".work"
ROOT = HERE.parents[1]
BUILT = WORK / "update-dev"
WINDOWS = {
    "ClipNest": ("ClipNest-*-Windows-Android.zip", "ClipNest/dist/ClipNest.exe"),
    "CodexSwitcher": ("CodexSwitcher_WinEXE_Builder.zip", "CodexSwitcher_WinEXE_Builder/CodexSwitcher.exe"),
    "DeepSeekDSH": ("DeepSeekDSH_WinEXE_Builder.zip", "Windows/DeepSeekDSH.exe"),
    "PermElevationTool": ("PermElevationTool_WinEXE_Builder.zip", "Windows/PermElevationTool.exe"),
    "DshPetHud": ("DshPetHud-*.zip", "Portable/PetHud.exe"),
    "GitHubDeploy": ("deploy-to-github.zip", "deploy-to-github/deploy-to-github.exe"),
    "Inkdeck": ("Inkdeck-Windows-x64.zip", "Inkdeck/Inkdeck.exe"),
    "LayerPin": ("LayerPin.zip", "LayerPin/LayerPin.exe"),
    "Riftwing": ("Riftwing-Windows.zip", "Riftwing/Riftwing.exe"),
    "StreamHarbor": ("StreamHarbor-*-Windows-Android.zip", "Windows/StreamHarbor.exe"),
    "OrbitPix": ("OrbitPix-*-Windows-Android.zip", "OrbitPix-Windows.exe"),
    **{n: (n+"-*.zip", n+"/"+n+".exe") for n in ("FolioNest", "FieldDrift", "SimQuest", "Starbloom", "PocketArcade")},
    "SakuraRoute": ("SakuraRoute.zip", "SakuraRoute/SakuraRoute.exe"),
}
WEB = {"FolioNest", "InkRun", "OrbitPix", "PocketArcade", "PocketArcadeTablet", "Riftwing", "Starbloom", "FieldDrift", "SimQuest"}
ANDROID = set(MODULES) | set(REMOTE) | {"ClipNest"}
NOTES = {
    ("InkRun","1.6.0"): ("编辑和阅读时从当前屏开始中英朗读，逐段高亮。新增音色选择、多音字读音表和多种文件编码。新建类型按字母排序，可上下滑动。",
                        "Listen from the visible text in English or Mandarin. Follow paragraph highlights, select voices, customize pronunciations, choose file encodings and scroll through file types A–Z."),
    ("FolioNest","1.4.0"): ("中英朗读从当前页可见文字开始，播放时逐段高亮。优化语音衔接和多音字，支持自定义读音、中文三种音色和英文男女声。",
                           "Start bilingual narration at the visible text. Follow paragraph highlights, adjust Mandarin pronunciations and choose from three Mandarin presets and two English voices."),
    ("ClipNest","1.1.3"): ("Android 和 Windows 可编辑已收录的文字，保存或保存并复制。保留收录时间和收藏。Android 桌面图标改为白底，启动页保持暗色。",
                          "Edit saved clips on Android and Windows. Save in place or save and copy, preserving the original time and favorites. The Android launcher icon now has a white background and the splash screen stays dark."),
    ("ClipNest","1.1.2"): ("设置中可检查更新、切换 GitHub 备用源或自定义 HTTPS 清单。修复 Android 暗色启动页图标显示不全的问题。",
                          "Check for updates in Settings and switch to the GitHub mirror or a custom HTTPS feed. Fixed the cropped launch icon on Android."),
    ("ClipNest","1.1.1"): ("Android 默认暗色启动，修复冷启动白屏，保留手动选择的主题。请从下载中心手动更新。",
                          "Android starts in dark mode by default. Fixed a white splash screen and retained saved theme choices. Update manually from Downloads."),
    ("ClipNest","1.1.0"): ("本地保存剪贴板文字和图片，支持分类、检索、收藏和连续阅读。此版请从下载中心手动更新。",
                          "Save, search and read clipboard text and images locally. Update this version manually from Downloads."),
    ("InkRun","1.5.0"): ("编辑和阅读 Markdown 时支持高亮、下划线、删除线与上下标。中文朗读改用绿豆 TTS，在本机合成。",
                        "Markdown highlighting, underlining, strikethrough, superscripts and subscripts, plus offline Mandarin narration with Lvdou TTS."),
    ("FolioNest","1.3.0"): ("普通话改用绿豆 TTS 离线合成，保留中英文自动切换、选文朗读、语速、音调和跨章听书。",
                           "Lvdou TTS now reads Mandarin offline. Keep automatic English switching, selection playback, speed, pitch and continuous reading."),
    ("PocketArcade","3.0.0"): ("新增《雾港行动》《烬雪行》《云海战旗》。战术地图、弹反追击、自组卡牌、六位同局码、跨关存档及独立配乐音量。通用版共 104 款离线游戏和 55 个在线入口，已适配四站目录。",
                             "Mistport, Frostblade and Cloudbanner add tactical extraction, parry counters and real-time deck battles. Share six-digit challenges, resume campaigns and adjust music separately. 104 offline games and 55 online entries."),
    ("PocketArcadeTablet","3.0.0"): ("平板版新增《雾港行动》《烬雪行》《云海战旗》。支持双指操作、六位同局码、跨关续玩和独立配乐音量。共 103 款离线游戏和 54 个在线入口，保留白底桌面图标。",
                                   "The tablet edition adds three offline campaigns, multi-touch controls, six-digit challenges, checkpoints and music volume. 103 offline games and 54 online entries. The launcher keeps its white background."),
    ("FolioNest","1.2.0"): ("内置双语朗读，英文按句连读，中文改进多音词、变调和停顿。中英文自动切换，支持选文朗读、调整句间停顿和切换英文男女声，无需另装插件。",
                           "FolioNest now reads English sentences and Mandarin offline. Mixed passages switch languages automatically. Listen to a selection, adjust pauses or choose either English voice."),
    ("FolioNest","1.1.0"): ("内置离线朗读，支持跨章听书。改进跟手翻页、平板书架和旧版 WebView 的 PDF 导入。白板工具可收起，新增笔记模板、图层与随页录音，可将附件一起备份。",
                           "Built-in offline Mandarin narration, drag-to-turn pages, a compact shelf, PDF compatibility fixes, collapsible tools, note templates, layers, media bookmarks and ZIP backups with recordings."),
    ("InkRun","1.4.0"): ("一键复制全文或当前段落，按文件名 A–Z 自然排序。编辑和阅读时都能离线朗读、暂停和调速。",
                       "Copy a document or a paragraph, sort by name and listen offline in both the editor and the reader."),
    ("PocketArcadeTablet","2.4.4"): ("桌面图标改为不透明的白色底板。平板版可离线进入新版电磁场和芯片漫游。",
                                    "Opaque white launcher background and offline access to the new 3D Field Drift and SimQuest games on tablets."),
    ("FieldDrift","2.0.0"): ("新增三维电磁场自由漫游、三种视角、正负粒子对照、矢量叠加与截面采样。挑战七组任务或自行布置场源。",
                            "Fly freely through E, D, B and H fields, compare opposite charges and cross sections and play seven missions or place your own sources."),
    ("SimQuest","2.0.0"): ("新增三维 PCB 与芯片内部漫游、沿线巡检、八组电路故障任务，保留 128 个双语仿真实验。",
                          "Explore a 3D PCB and silicon die, follow traces, solve eight diagnostic missions and revisit all 128 bilingual lab exercises."),
}

def pe_version(data):
    import pefile
    with pefile.PE(data=data, fast_load=True) as pe:
        pe.parse_data_directories(directories=[pefile.DIRECTORY_ENTRY['IMAGE_DIRECTORY_ENTRY_RESOURCE']])
        ver, = pe.VS_FIXEDFILEINFO
        if ver.FileVersionLS & 65535:
            raise ValueError("Expected a three-part release version")
        return f"{ver.FileVersionMS >> 16}.{ver.FileVersionMS & 65535}.{ver.FileVersionLS >> 16}"

def sign(name, version, published, path):
    entry = dict(version=version, file=path.name, size=path.stat().st_size, sha256=digest(path))
    record = "\n".join(["Etherealnymph/Windows/v1", name, version, published, path.name,
                        str(entry["size"]), entry["sha256"], ""])
    with tempfile.TemporaryDirectory(dir=BUILT) as temp:
        f = Path(temp) / "record.txt"
        f.write_bytes(record.encode("ascii"))
        proof = subprocess.check_output([BUILT/"ReleaseSigner.exe", "sign", f]).strip().decode("ascii")
    if len(b64decode(proof, validate=True)) != 384:
        raise ValueError("Unexpected signature size")
    entry["signature"] = proof
    return entry

def windows(doc, package, exe, msi=None):
    with zipfile.ZipFile(package) as z:
        data = z.read(exe)
        ver = pe_version(data)
        if exe.endswith("SakuraRoute.exe") and "SakuraRoute/src/UpdateClient/UpdateAgent.exe" not in z.namelist():
            raise ValueError("SakuraRoute script installer missing its update client")
    if "android" in doc and ver != doc["android"]["versionName"]:
        raise ValueError("Windows and Android releases must match for "+doc["app"])
    doc["windows"] = sign(doc["app"], ver, doc["published"], package)
    if msi:
        if msi.stem != "DshPetHud-"+ver:
            raise ValueError("Installer version mismatch")
        doc["installer"] = sign(doc["app"], ver, doc["published"], msi)
    doc.update(notes="可在设置中检查更新。安装前请先保存工作。新版会保留个人数据和设置。",
               notesEn="Check for updates in Settings. Save your work before installing. Personal data and preferences are retained.")
    return doc

def single(folder, pattern):
    files = sorted(folder.glob(pattern))
    if len(files) != 1:
        raise ValueError(f"Expected exactly one {pattern} in {folder}. Found {len(files)}.")
    return files[0]

def generate(name, stage, published, out):
    dl = stage / "portal/assets/downloads"
    doc = envelope(name, published)
    if name in ANDROID:
        apk = single(dl, name+"-*.apk")
        a = app_entry(name, apk)
        if a["file"] != apk.name:
            raise ValueError("Invalid APK name "+apk.name)
        old_path = ROOT / "portal/updates" / (name+".json")
        if old_path.exists():
            old = json.loads(old_path.read_text(encoding="utf-8"))["android"]
            if any(old[k] != a[k] for k in ("package","certificateSHA256")) or (
                old["sha256"] != a["sha256"] and old["versionCode"] >= a["versionCode"]):
                raise ValueError("This release cannot update the previous APK: "+name)
        doc["android"] = a
    if name in WINDOWS:
        glob, exe = WINDOWS[name]
        windows(doc, single(stage/"tools", glob), exe,
                single(dl, name+"-*.msi") if name=="DshPetHud" else None)
    if name in WEB:
        doc["web"] = {"version":doc["windows"]["version"] if "windows" in doc else doc["android"]["versionName"]}
    if "web" in doc and "windows" not in doc:
        doc.update(notes="设置中新增版本检查。刷新网页前请先保存工作。",
                   notesEn="Check for updates from Settings. Save your work before refreshing the page.")
    version=doc["android"]["versionName"] if "android" in doc else doc["windows"]["version"]
    if (name,version) in NOTES:
        doc["notes"],doc["notesEn"]=NOTES[name,version]
    write_manifest(out/(name+".json"), doc)
    return doc

def main():
    parser = ArgumentParser(description=__doc__)
    parser.add_argument("--stage", type=Path, default=WORK/"release")
    parser.add_argument("--date", type=date.fromisoformat, required=True)
    parser.add_argument("--only", nargs="+", choices=sorted(ANDROID|WINDOWS.keys()))
    parser.add_argument("--hud", type=Path, help="Instead, sign a standalone DshPetHud release ZIP next to its MSI")
    args = parser.parse_args()
    if args.hud:
        doc = envelope("DshPetHud", str(args.date))
        windows(doc, args.hud, "DshPetHud/PetHud.exe", args.hud.with_suffix(".msi"))
        write_manifest(args.hud.parent/"update.json", doc)
        print("DshPetHud", doc["windows"]["version"])
        return
    out = args.stage / "portal/updates"
    for name in args.only or sorted(ANDROID|WINDOWS.keys()):
        doc=generate(name, args.stage, str(args.date), out)
        print(name, " ".join(c for c in ("android","web","windows","installer") if c in doc), flush=True)

if __name__=="__main__":
    main()
