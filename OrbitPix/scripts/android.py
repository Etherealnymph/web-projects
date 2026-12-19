"""Build the Android wrapper around the current bundled, offline HTML page."""
from pathlib import Path
from tempfile import TemporaryDirectory
from zipfile import ZipFile, ZIP_DEFLATED
import argparse
from html.parser import HTMLParser
import os
import secrets
import shutil
import subprocess
import sys

os.chdir(Path(__file__).resolve().parents[1])
base = Path('build/android')
scratch = base / 'tmp'
scratch.mkdir(exist_ok=True, parents=True)
os.environ.update(TEMP=str(scratch.resolve()), TMP=str(scratch.resolve()),
                  ANDROID_USER_HOME=str((base / 'home').resolve()))
tools = base / 'tools'
exe = '.exe' if os.name == 'nt' else ''
jdk = os.environ.get('JAVA_HOME')
sdk = os.environ.get('ANDROID_HOME') or os.environ.get('ANDROID_SDK_ROOT')
if sdk:
    build_tools = Path(sdk) / 'build-tools/36.0.0'
    android_jar = Path(sdk) / 'platforms/android-36/android.jar'
else:
    build_tools = tools / 'tools/android-16'
    android_jar = tools / 'platform/android-36/android.jar'
java_bin = Path(jdk) / 'bin' if jdk else tools / 'jdk/bin'
java = java_bin / ('java' + exe)
javac = java_bin / ('javac' + exe)
keytool = java_bin / ('keytool' + exe)
aapt = build_tools / ('aapt2' + exe)
align = build_tools / ('zipalign' + exe)
d8 = build_tools / 'lib/d8.jar'
stubs = build_tools / 'core-lambda-stubs.jar'
signer = build_tools / 'lib/apksigner.jar'
args = argparse.ArgumentParser(description=__doc__)
args.add_argument('--check-shell', action='store_true',
                  help='Build only a tiny smoke-test page, without updating release/')
smoke = args.parse_args().check_shell
html = base / 'test.html' if smoke else Path('build/OrbitPix.html')
if smoke:
    html.write_text('<!doctype html><meta charset="utf-8"><title>OrbitPix shell</title>'
                    '<input type="file" multiple accept="image/*">', encoding='utf-8')
for tool in (java, javac, keytool, android_jar, stubs, aapt, align, d8, signer, html,
             Path('app/assets/icon-256.png')):
    if not tool.is_file():
        sys.exit(f'缺少 {tool.name}。请检查 JAVA_HOME、ANDROID_HOME 和网页构建结果。')


def run(*command):
    subprocess.run(command, check=True)


class LocalPage(HTMLParser):
    """Reject accidental runtime references to files omitted from the APK."""
    def handle_starttag(self, tag, attrs):
        keys = {'link': 'href', 'img': 'src', 'script': 'src', 'iframe': 'src'}
        url = dict(attrs).get(keys.get(tag))
        if url and not url.startswith(('data:', '#')):
            sys.exit(f'网页中仍有未内嵌的 {tag} 资源。请先生成单文件网页。')


page = LocalPage()
page.feed(html.read_text('utf-8'))
page.close()


def signing_key():
    private = base / 'private'
    private.mkdir(mode=0o700, exist_ok=True)
    key = private / 'orbitpix.p12'
    password_file = private / 'local-password.txt'
    password = os.environ.get('ORBITPIX_STORE_PASSWORD')
    if not password:
        if not password_file.exists():
            if key.exists():
                sys.exit('请通过 ORBITPIX_STORE_PASSWORD 设置此签名证书的原密码。')
            with password_file.open('x', encoding='ascii') as target:
                password_file.chmod(0o600)
                target.write(secrets.token_urlsafe(32))
        password = password_file.read_text('ascii').strip()
    os.environ['ORBITPIX_STORE_PASSWORD'] = password
    if not key.exists():
        run(keytool, '-genkeypair', '-keystore', key, '-alias', 'orbitpix',
            '-keyalg', 'RSA', '-keysize', '3072', '-validity', '10000',
            '-storetype', 'PKCS12', '-storepass:env', 'ORBITPIX_STORE_PASSWORD',
            '-dname', 'CN=OrbitPix, O=OrbitPix Studio')
    return key


with TemporaryDirectory(dir=scratch) as folder:
    stage = Path(folder)
    res, assets = stage / 'res', stage / 'assets'
    classes, dex = stage / 'classes', stage / 'dex'
    shutil.copytree('android/res', res)
    for d in (res / 'drawable-nodpi', assets, classes, dex):
        d.mkdir()
    shutil.copyfile('app/assets/icon-256.png', res / 'drawable-nodpi/orbitpix.png')
    shutil.copyfile(html, assets / 'index.html')
    resources = stage / 'res.zip'
    unsigned, aligned, signed = (stage / name for name in ('raw.apk', 'aligned.apk', 'signed.apk'))
    run(aapt, 'compile', '--dir', res, '-o', resources)
    run(aapt, 'link', '-o', unsigned, '-I', android_jar, '--manifest',
        'android/AndroidManifest.xml', '-A', assets, resources)
    run(javac, '-source', '8', '-target', '8', '-bootclasspath',
        os.pathsep.join((str(stubs), str(android_jar))),
        '-encoding', 'UTF-8', '-g:none', '-d', classes, *Path('android/src').rglob('*.java'))
    run(java, '-cp', d8, 'com.android.tools.r8.D8', '--release', '--lib', android_jar,
        '--min-api', '26', '--output', dex, *classes.rglob('*.class'))
    with ZipFile(unsigned, 'a', compression=ZIP_DEFLATED) as apk:
        apk.write(dex / 'classes.dex', 'classes.dex')
    run(align, '-f', '4', unsigned, aligned)
    run(java, '-jar', signer, 'sign', '--ks', signing_key(), '--ks-key-alias', 'orbitpix',
        '--ks-pass', 'env:ORBITPIX_STORE_PASSWORD', '--v4-signing-enabled', 'false',
        '--out', signed, aligned)
    run(align, '-c', '4', signed)
    run(java, '-jar', signer, 'verify', '--verbose', '--print-certs', signed)
    run(aapt, 'dump', 'badging', signed)
    with ZipFile(signed) as check:
        if (check.testzip() or check.read('assets/index.html') != html.read_bytes()
                or not check.read('classes.dex').startswith(b'dex\n')):
            sys.exit('APK 资源完整性检查失败。')
    out = base / 'shell-test.apk' if smoke else Path('release/OrbitPix-Android.apk')
    out.parent.mkdir(parents=True, exist_ok=True)
    shutil.copyfile(signed, out)
    print(f'{out.as_posix()}  {out.stat().st_size:,} bytes')

