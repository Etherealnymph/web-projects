"""JDK harness for the Android updater's actual verifier with stub PackageManager responses."""
from pathlib import Path
import subprocess,tempfile
root=Path(__file__).resolve().parents[1]
s=(root/'android/java/io/github/etherealnymph/updates/AppUpdateActivity.java').read_text('utf8')
code=s[s.index('    private static class Refused'):s.index('    private String copy(')]
stub="""
import java.io.*;
import java.util.*;
class Probe {
 static class Build { static class VERSION { static int SDK_INT=30; } }
 static class Signature { int id; Signature(int n){id=n;} byte[] toByteArray(){return new byte[]{(byte)id};} }
 static class SigningInfo {Signature[] list; Signature[] getApkContentsSigners(){return list;}}
 static class PackageInfo {
  String packageName="app",versionName="1.0.4";int v=5,minSdkVersion=26;
  PackageInfo applicationInfo=this; SigningInfo signingInfo; Signature[] signatures;
 }
 static class Release {int code;String version;}
 static final int SIGNING=2;
 static class PackageManager {
  static final int GET_SIGNATURES=1;
  PackageInfo getPackageInfo(String n,int f){return oldInstalled;}
  PackageInfo getPackageArchiveInfo(String n,int f){return f==1?oldArchive:archive;}
 }
 static PackageInfo installed=new PackageInfo(),archive=new PackageInfo(),oldInstalled=new PackageInfo(),oldArchive=new PackageInfo();
 static PackageManager getPackageManager(){return new PackageManager();}
 String getPackageName(){return "app";}
 int version(PackageInfo p){return p.v;}
 String t(String cn,String en){return en;}
 void test(boolean ok)throws Exception{
  try { verify(new File("candidate.apk"),null);if(!ok)throw new AssertionError("unexpected acceptance"); }
  catch(Refused e){if(ok)throw e;}
 }
 public static void main(String[] args)throws Exception{
  Probe p=new Probe();installed.v=4;
  Signature[] a={new Signature(1)},b={new Signature(2)};
  oldInstalled.signatures=a;oldArchive.signatures=a;
  p.test(true);
  oldArchive.signatures=null;p.test(false);
  oldArchive.signatures=b;p.test(false);
  oldArchive.signatures=a;archive.signingInfo=new SigningInfo();archive.signingInfo.list=b;p.test(false);
  archive.signingInfo.list=a;p.test(true);
  installed.signingInfo=new SigningInfo();installed.signingInfo.list=a;archive.signingInfo.list=null;p.test(true);
  archive.v=4;p.test(false);archive.v=5;archive.packageName="other";p.test(false);
  System.out.println("PASS null modern API, legacy fallback, missing and conflicting signatures, version and package checks");
 }
}
"""
with tempfile.TemporaryDirectory() as d:
 f=Path(d)/'Probe.java'
 f.write_text(stub.replace(' void test(',code+' void test('),'utf8')
 subprocess.run(['java','-Dfile.encoding=UTF-8',str(f)],check=True)

