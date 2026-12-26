"""Collect the two native builds, offline editor, manual and licenses."""
from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED
import argparse, hashlib, os, re, shutil
os.chdir(Path(__file__).resolve().parents[1])
args=argparse.ArgumentParser(description=__doc__)
args.add_argument('--copy-to',type=Path)
dest=args.parse_args().copy_to
folder=Path('release')
folder.mkdir(exist_ok=True)
source=Path('build/OrbitPix.html')
page=source.read_bytes()
assert page in (folder/'OrbitPix-Windows.exe').read_bytes(), 'Rebuild the Windows executable'
with ZipFile(folder/'OrbitPix-Android.apk') as apk:
    assert apk.read('assets/index.html')==page,'Rebuild the APK'
shutil.copyfile(source,folder/'OrbitPix.html')
licenses=['Three.js',Path('build/vendor/node_modules/three/LICENSE').read_text(encoding='utf8'),
          'MediaPipe Tasks Vision 0.10.22-rc.20250304 and Selfie Multiclass Image Segmenter (float32/1)\n'
          'Copyright Google LLC and MediaPipe contributors. Packaged locally with lossless byte-plane rearrangement and gzip compression.\n'
          'https://github.com/google-ai-edge/mediapipe\n'
          'https://storage.googleapis.com/mediapipe-models/image_segmenter/selfie_multiclass_256x256/float32/1/selfie_multiclass_256x256.tflite',
          Path('app/assets/Apache-2.0.txt').read_text(encoding='utf8'),
          Path('build/Video-Notices.txt').read_text(encoding='utf8'),
          'WebView2',Path('windows/WebView2-NOTICES.txt').read_text(encoding='utf-8-sig')]
(folder/'ThirdPartyNotices.txt').write_text('\n\n'.join(licenses),encoding='utf-8-sig')
manual=Path('使用说明.md').read_text(encoding='utf8')
for target,source in [
    ('../tools/OrbitPix-2.1.1-Windows-Android.zip','OrbitPix-Windows.exe'),
    ('../portal/assets/downloads/OrbitPix-2.1.1.apk','OrbitPix-Android.apk'),
    ('./app/index.html','OrbitPix.html')]:
    assert ']('+target+')' in manual
    manual=manual.replace(']('+target+')','](./'+source+')')
(folder/'使用说明.md').write_text(manual,encoding='utf-8-sig')
for filename in re.findall(r'\]\(\./([^)]*)\)',manual):
    assert (folder/filename).is_file(),filename
files=['OrbitPix-Windows.exe','OrbitPix-Android.apk','OrbitPix.html','使用说明.md','ThirdPartyNotices.txt']
archive=folder/'OrbitPix-2.1.1-Windows-Android.zip'
with ZipFile(archive,'w',ZIP_DEFLATED,compresslevel=9) as z:
    for f in files:
        z.write(folder/f,arcname=f)
with ZipFile(archive) as z:
    assert z.testzip() is None and z.namelist()==files
    for f in files:assert z.read(f)==(folder/f).read_bytes()
digest=hashlib.sha256(archive.read_bytes()).hexdigest()
print(archive,archive.stat().st_size,digest)
if dest:
    assert dest.is_dir()
    target=dest/archive.name
    if target.exists() and archive.read_bytes()!=target.read_bytes():
        raise FileExistsError(target)
    shutil.copyfile(archive,target)
    assert hashlib.sha256(target.read_bytes()).hexdigest()==digest
    print('Verified',target)
