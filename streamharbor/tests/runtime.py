"""Use the distributed JVM and application JAR for both smoke tests."""
from fixtures import root, work, subprocess, os, sys

def java_test(main, url):
    dist=root/'release'/'StreamHarbor'
    jdk=next((work/'java').glob('jdk-*'))
    out=work/'testbin'
    out.mkdir(exist_ok=True)
    jars=str(dist/'app'/'*')
    subprocess.run([jdk/'bin/javac.exe','--release','17','-encoding','UTF-8','-classpath',jars,
        '-d',out,root/'tests'/(main+'.java')],cwd=root,check=True)
    subprocess.run([dist/'runtime/bin/java.exe','-Dfile.encoding=UTF-8','-cp',
        os.pathsep.join([str(out),jars]),'harbor.'+main,url],cwd=root,timeout=120,check=True)
