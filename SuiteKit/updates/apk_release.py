"""Read signed APK metadata with Android SDK build tools and verify the upgrade path."""
import hashlib, json, os, re, subprocess
from pathlib import Path

def digest(path):
    with path.open('rb') as f:
        return hashlib.file_digest(f, 'sha256').hexdigest()

def metadata(path):
    sdk = Path(os.environ.get("ANDROID_HOME") or os.environ["ANDROID_SDK_ROOT"])
    builds = sdk / "build-tools"
    bt = max((d for d in builds.iterdir() if re.fullmatch(r"\d+\.\d+\.\d+", d.name)), key=lambda d:tuple(map(int,d.name.split("."))))
    output = lambda *args: subprocess.check_output(args, encoding="utf-8", errors="replace", stderr=subprocess.STDOUT)
    certs = output("java", "-jar", bt / "lib/apksigner.jar", "verify", "--print-certs", path)
    signer, = re.findall(r"Signer #\d+ certificate SHA-256 digest: ([0-9a-f]{64})", certs)
    info = output(bt/("aapt2.exe" if os.name == "nt" else "aapt2"), "dump", "badging", path)
    pkg, number, label = re.search(r"package: name='([^']+)' versionCode='([0-9]+)' versionName='([^']+)'", info).groups()
    return dict(package=pkg, versionCode=int(number), versionName=label, certificateSHA256=signer,
                size=path.stat().st_size, sha256=digest(path)), info

def app_entry(name, apk, previous=None):
    entry, info = metadata(apk)
    # ClipNest 1.1.0 distributes a manual download. Its app never invokes
    # a package installer, so it does not request installation permission.
    manual = name=='ClipNest' and entry['package']=='com.etherealnymph.clipnest'
    if (not manual and "'android.permission.REQUEST_INSTALL_PACKAGES'" not in info) or "'android.permission.INTERNET'" not in info:
        raise ValueError("Missing update permissions for "+name)
    v = entry["versionName"]
    if not re.fullmatch(r"\d+\.\d+\.\d+",v) or not re.fullmatch(r"[A-Za-z][A-Za-z0-9]+",name):
        raise ValueError("Expected a product identifier and three version numbers")
    if previous:
        old, _ = metadata(previous)
        for f in ("package","certificateSHA256"):
            if old[f] != entry[f]:
                raise ValueError(f"{name} changed {f}")
        if old["versionCode"] >= entry["versionCode"]:
            raise ValueError("versionCode must increase for "+name)
    entry['file']=f"{name}-{v}.apk"
    return entry

def envelope(name, published, android=None):
    item = dict(schema=1,app=name,published=published,
        notes="新增手动更新。可下载新版或选择本地 APK，校验后由系统确认安装，保留现有数据。",
        notesEn="Check for updates or choose a local APK. Verify and confirm the upgrade in Android without uninstalling.")
    if android: item["android"]=android
    return item

def write_manifest(path, data):
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(data,ensure_ascii=False,indent=2)+'\n',encoding='utf-8',newline='\n')
