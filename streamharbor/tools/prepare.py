"""Prepare the pinned build dependencies inside this project on Windows x64."""
from pathlib import Path
from urllib.request import urlopen
from zipfile import ZipFile
import hashlib,json,os,shutil,sys

root=Path(__file__).resolve().parents[1]
work=root/'.work'
work.mkdir(exist_ok=True)
os.environ.update(TEMP=str(work),TMP=str(work))
def digest(path):
    value=hashlib.sha256()
    with path.open('rb') as file:
        for chunk in iter(lambda:file.read(1024*1024),b''): value.update(chunk)
    return value.hexdigest()

def prepare(url,expected,folder):
    destination=work/folder
    destination.mkdir(exist_ok=True)
    path=(destination if folder=='lib' else work/'downloads')/url.rsplit('/',1)[-1]
    path.parent.mkdir(exist_ok=True)
    if not path.is_file() or digest(path)!=expected:
        if '--offline' in sys.argv: raise RuntimeError('Missing or modified dependency: '+path.name)
        print('Fetching',path.name,flush=True)
        partial=path.with_suffix(path.suffix+'.partial')
        with urlopen(url,timeout=120) as response, partial.open('wb') as file:
            shutil.copyfileobj(response,file,1024*1024)
        if digest(partial)!=expected: raise RuntimeError('SHA-256 mismatch: '+path.name)
        partial.replace(path)
    print('Verified',path.name,flush=True)
    if folder!='lib':
        with ZipFile(path) as archive:
            for member in archive.infolist():
                target=(destination/member.filename).resolve()
                if not target.is_relative_to(destination.resolve()):raise ValueError('Bad archive path')
                if not member.is_dir() and (not target.is_file() or target.stat().st_size!=member.file_size or '--refresh' in sys.argv):
                    archive.extract(member,destination)

if __name__=='__main__':
    deps=json.loads((root/'tools/dependencies.json').read_text(encoding='utf-8'))
    for entry in deps: prepare(*entry)

