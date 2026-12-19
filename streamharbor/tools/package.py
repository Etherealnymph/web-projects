"""Package only explicit release files. Usage from project root: python tools/package.py"""
from pathlib import Path,PurePosixPath
import hashlib,zipfile,json,os,tempfile,sys

root=Path(__file__).resolve().parents[1]
output=root/'release'
version='1.0.0'
target=output/f'StreamHarbor-{version}-Windows-Android.zip'
def files():
    win=output/'StreamHarbor'
    runtime=win/'runtime'
    required=['bin/javaw.exe','bin/java.exe','lib/modules','bin/server/jvm.dll','lib/security/cacerts']
    for item in required:
        if not (runtime/item).is_file(): raise ValueError('Missing Java component '+item)
    yield 'Windows/StreamHarbor.exe',win/'StreamHarbor.exe'
    yield 'Windows/app/StreamHarbor.jar',win/'app'/'StreamHarbor.jar'
    for url,digest,where in json.loads((root/'tools/dependencies.json').read_text(encoding='utf8')):
        if where!='lib': continue
        dep=win/'app'/url.rsplit('/',1)[-1]
        if hashlib.sha256(dep.read_bytes()).hexdigest()!=digest: raise ValueError('Dependency changed: '+dep.name)
        yield 'Windows/app/'+dep.name,dep
    for path in sorted(runtime.rglob('*')):
        if not path.is_file(): continue
        if not path.resolve().is_relative_to(runtime.resolve()): raise ValueError('External runtime link')
        yield 'Windows/runtime/'+path.relative_to(runtime).as_posix(),path
    yield 'Windows/第三方许可.txt',root/'docs'/'Windows-Licenses.txt'
    yield 'Android/StreamHarbor.apk',output/'StreamHarbor.apk'
    yield 'Android/第三方许可.txt',root/'docs'/'THIRD-PARTY.txt'
    yield '使用说明.txt',root/'docs'/'使用说明.txt'

def verify(file):
    with zipfile.ZipFile(file) as archive:
        entries=archive.namelist()
        if len(entries)!=len(set(entries)): raise ValueError("Duplicate archive entry")
        sums=archive.read('SHA256SUMS.txt').decode('utf8').splitlines()
        actual=set(entries)-{'SHA256SUMS.txt'}
        if len(sums)!=len(actual):raise ValueError('Checksum list size mismatch')
        for line in sums:
            digest,name=line.split('  ',1)
            if '..' in PurePosixPath(name).parts or ':' in name or '\\' in name or name.startswith('/'):
                raise ValueError('Invalid path '+name)
            if name.lower().endswith(('.p12','.key','.dpapi','.jks','.keystore','.part','.py','.log')):
                raise ValueError('Unexpected private or internal content')
            actual.remove(name)
            if hashlib.sha256(archive.read(name)).hexdigest()!=digest:
                raise ValueError('Failed SHA-256: '+name)
        if actual: raise ValueError('Missing checksum')
        print('Verified CRC and SHA-256 for',len(sums),'entries')
    print(file.name,file.stat().st_size,'bytes')
    print('SHA-256',hashlib.sha256(file.read_bytes()).hexdigest())
def package():
    checks=[]
    fd,tmp=tempfile.mkstemp(dir=output,suffix='.zip.part')
    os.close(fd)
    with zipfile.ZipFile(tmp,'w',zipfile.ZIP_DEFLATED,compresslevel=6) as archive:
        for name,source in files():
            data=source.read_bytes()
            archive.writestr(name,data)
            checks.append(hashlib.sha256(data).hexdigest()+'  '+name+'\n')
        archive.writestr('SHA256SUMS.txt',''.join(checks).encode('utf8'))
    verify(Path(tmp))
    Path(tmp).replace(target)
    print('Ready',target.name)
if __name__=='__main__':
    if len(sys.argv)>1: verify(Path(sys.argv[1]))
    else:package()

