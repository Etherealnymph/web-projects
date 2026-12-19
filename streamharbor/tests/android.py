"""Build an isolated test-only instrumentation APK. The release client is installed separately."""
from pathlib import Path
import sys,tempfile,zipfile
root=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(root/'tools'))
from build import call,javac,signing,work,common_jars,os

stage=Path(tempfile.mkdtemp(dir=work,prefix='android-test-'))
sdk=work/'platform/android-35/android.jar'
bt=work/'build/android-15'
apk=stage/'test.apk'
app=stage/'app'
javac(app,[sdk,*common_jars],'common')
call('javac','--release','8','-encoding','UTF-8','-classpath',os.pathsep.join(map(str,[sdk,app,*common_jars])),
     '-d',app,root/'android/AndroidMux.java')
call('aapt2' if not bt.is_dir() else bt/'aapt2.exe','link','-I',sdk,'-o',apk,
     '--manifest',root/'tests/AndroidManifest.xml','--min-sdk-version','29','--target-sdk-version','35')
classes=stage/'classes'
classes.mkdir()
call('javac','--release','8','-encoding','UTF-8','-classpath',os.pathsep.join(map(str,[sdk,app,*common_jars])),
     '-d',classes,root/'tests/DeviceTest.java')
call('jar','cf',stage/'tests.jar','-C',classes,'.')
call('jar','cf',stage/'client.jar','-C',app,'.')
call('java','-cp',bt/'lib/d8.jar','com.android.tools.r8.D8','--release','--min-api','29','--lib',sdk,
     '--classpath',stage/'client.jar','--output',stage,stage/'tests.jar')
with zipfile.ZipFile(apk,'a') as ar:
    ar.write(stage/'classes.dex','classes.dex')
call(bt/'zipalign.exe','-f','4',apk,stage/'aligned.apk')
key,env=signing()
call('java','-jar',bt/'lib/apksigner.jar','sign','--ks',key,'--ks-key-alias','harbor','--ks-pass','env:HARBOR_PASS',
     '--v4-signing-enabled','false','--out',work/'DeviceTest.apk',stage/'aligned.apk',env=env)

