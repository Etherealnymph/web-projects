"""Build a native Windows app image or a signed Android APK using project-local dependencies."""
import os,sys,subprocess,zipfile,tempfile,shutil,ctypes,secrets,time
from pathlib import Path
root=Path(__file__).resolve().parents[1]
work=root/'.work'
work.mkdir(exist_ok=True)
tools=Path(__file__).resolve().parent
release=root/'release'
release.mkdir(exist_ok=True)
libs=work/'lib'
defaultjdk=next((work/'java').glob('jdk-*'),None)
jdk=defaultjdk or Path(os.environ['JAVA_HOME'])
os.environ.update(JAVA_HOME=str(jdk),TEMP=str(work),TMP=str(work),ANDROID_USER_HOME=str(work/'android-user'),
                  ANDROID_SDK_HOME=str(work),PATH=str(jdk/'bin')+os.pathsep+os.environ['PATH'])
common_jars=[next(libs.glob(p)) for p in ['jsoup-*.jar','minimal-json-*.jar']]
def call(*args,env=None):
    print('>',Path(args[0]).name,' '.join(str(s) for s in args[1:3])[:100],flush=True)
    subprocess.run([str(x) for x in args],check=True,cwd=root,env=env)
def javac(destination,classpath,*dirs,version='8'):
    destination.mkdir(parents=True,exist_ok=True)
    sources=[]
    for d in dirs:sources.extend(sorted((root/d).glob('*.java')))
    call('javac','-encoding','UTF-8','--release',version,'-classpath',os.pathsep.join(map(str,classpath)),'-d',destination,*sources)
def desktop():
    stage=work/('win-'+secrets.token_hex(5))
    stage.mkdir()
    inp=stage/'input';classes=stage/'classes';inp.mkdir()
    javac(classes,[libs/'*'],'common','windows',version='17')
    shutil.copy(root/'assets'/'mark.png',classes)
    call('jar','--create','--file',inp/'StreamHarbor.jar','--main-class','harbor.DesktopApp','-C',classes,'.')
    for dep in libs.glob('*.jar'):shutil.copy(dep,inp)
    out=stage/'output'/'StreamHarbor'
    out.mkdir(parents=True)
    runtime=work/'win-runtime'
    if not runtime.exists():
        call('jlink','--add-modules','java.desktop,java.net.http,java.logging,java.xml,java.naming,java.management,jdk.crypto.ec,jdk.charsets,jdk.unsupported,jdk.localedata,java.security.jgss',
             '--strip-debug','--no-header-files','--no-man-pages','--compress=2','--include-locales=en,zh,zh-CN',
             '--output',stage/'rt')
        (stage/'rt').rename(runtime)
    shutil.copytree(runtime,out/'runtime')
    inp.rename(out/'app')
    compiler=Path(os.environ['WINDIR'])/'Microsoft.NET/Framework64/v4.0.30319/csc.exe'
    update=root/'windows/UpdateClient'
    agent=stage/'UpdateAgent.exe'
    call(update/'build-client.cmd',agent)
    call(compiler,'/nologo','/target:winexe','/platform:x64','/codepage:65001','/optimize+','/r:System.Windows.Forms.dll',
         '/win32icon:'+str(root/'assets/app.ico'),'/out:'+str(out/'StreamHarbor.exe'),root/'windows/Launcher.cs',
         '/resource:'+str(agent)+',Suite.Updates',update/'UpdateLauncher.cs')
    target=release/'StreamHarbor'
    if target.exists():
        assert target.resolve().parent==release.resolve() and not target.is_symlink()
        if not (target/'StreamHarbor.exe').is_file(): raise ValueError("Unknown output directory")
        target.rename(stage/'previous')
    (stage/'output'/'StreamHarbor').rename(target)
    print('Windows app image ready')
def account_protect(value,decode=False):
    # Use the Windows user's DPAPI. No plaintext password is written or printed.
    class Blob(ctypes.Structure):
        _fields_=[('length',ctypes.c_uint32),('buf',ctypes.c_void_p)]
    data=ctypes.create_string_buffer(value)
    inp=Blob(len(value),ctypes.cast(data,ctypes.c_void_p))
    out=Blob()
    routine=ctypes.windll.crypt32.CryptUnprotectData if decode else ctypes.windll.crypt32.CryptProtectData
    if not routine(ctypes.byref(inp),None,None,None,None,1,ctypes.byref(out)): raise ctypes.WinError()
    try: return ctypes.string_at(out.buf,out.length)
    finally:ctypes.windll.kernel32.LocalFree(ctypes.c_void_p(out.buf))
def signing():
    folder=root/'.signing'
    folder.mkdir(exist_ok=True)
    keystore=folder/'streamharbor.p12'
    password=folder/'key.dpapi'
    if keystore.exists() and not password.exists():raise RuntimeError('Signing password is missing')
    if not password.exists(): password.write_bytes(account_protect(secrets.token_urlsafe(36).encode()))
    env=dict(os.environ,HARBOR_PASS=account_protect(password.read_bytes(),True).decode())
    if not keystore.exists():
        call('keytool','-genkeypair','-keystore',keystore,'-storetype','PKCS12','-alias','harbor',
             '-storepass:env','HARBOR_PASS','-keypass:env','HARBOR_PASS','-keyalg','RSA','-keysize','3072',
             '-dname','CN=StreamHarbor, O=StreamHarbor','-validity','10500',env=env)
    return keystore,env
def android():
    stage=Path(tempfile.mkdtemp(dir=work,prefix='apk-'))
    sdk=work/'platform'/'android-35'/'android.jar'
    bt=work/'build'/'android-15'
    apk=stage/'base.apk'
    call(bt/'aapt2.exe','compile','--dir',root/'android/res','-o',stage/'res.zip')
    call(bt/'aapt2.exe','link','-I',sdk,'-o',apk,'--java',stage/'gen','--manifest',root/'android/AndroidManifest.xml',
         '--min-sdk-version','29','--target-sdk-version','35',stage/'res.zip')
    gen=stage/'gen/app/streamharbor/client'
    javac(stage/'classes',[sdk,*common_jars],'common','android',gen)
    call('jar','cf',stage/'program.jar','-C',stage/'classes','.')
    (stage/'dex').mkdir()
    call('java','-cp',bt/'lib/d8.jar','com.android.tools.r8.D8','--release','--min-api','29','--lib',sdk,
         '--output',stage/'dex',stage/'program.jar',*common_jars)
    with zipfile.ZipFile(apk,'a') as ar:
        for d in (stage/'dex').glob('*.dex'):ar.write(d,d.name)
        for dep in common_jars:
            with zipfile.ZipFile(dep) as lib:
                for item in lib.namelist():
                    if item.startswith('org/jsoup/') and not item.endswith(('.class','/')):
                        ar.writestr(item,lib.read(item),zipfile.ZIP_DEFLATED)
        text=root/'docs'/'THIRD-PARTY.txt'
        if text.exists(): ar.write(text,'assets/THIRD-PARTY.txt',zipfile.ZIP_DEFLATED)
    call(bt/'zipalign.exe','-f','4',apk,stage/'aligned.apk')
    key,env=signing()
    signer=['java','-jar',bt/'lib/apksigner.jar']
    target=stage/'StreamHarbor.apk'
    call(*signer,'sign','--ks',key,'--ks-key-alias','harbor','--ks-pass','env:HARBOR_PASS','--v4-signing-enabled','false',
         '--out',target,stage/'aligned.apk',env=env)
    call(*signer,'verify','--verbose','--print-certs',target)
    call(bt/'zipalign.exe','-c','4',target)
    for attempt in range(12):
        try:
            target.replace(release/'StreamHarbor.apk')
            break
        except PermissionError:
            if attempt==11: raise
            time.sleep(0.5)
    print('Signed APK ready')
if __name__=='__main__':
    if 'windows' in sys.argv or len(sys.argv)==1:desktop()
    if 'android' in sys.argv or len(sys.argv)==1:android()

