"""Assemble explicitly selected release files. Prerequisites and outputs are project relative."""
import hashlib, io, json, os, re, shutil, sys
from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED
root=Path(__file__).resolve().parents[1]
os.chdir(root)
work=Path('SuiteKit/.work')
origin=work/'remotes'
stage=work/'published'
tools=stage/'tools'
dl=stage/'portal/assets/downloads'
games=work/'games'
builders=work/'builders'
deploy=work/'github-fixed'
for d in [tools,dl]:d.mkdir(exist_ok=True,parents=True)
home='https://etherealnymph.github.io/web-projects/index.html'
def digest(p):return hashlib.sha256(p.read_bytes()).hexdigest()
def filehash(b):return hashlib.sha256(b).hexdigest()
def data(v):return v.read_bytes() if isinstance(v,Path) else v
def writez(p,entries,credit='',sums=False):
    archive=dict(entries)
    if credit is not None:
        prefix=credit+'/' if credit else ''
        archive[prefix+'作者.txt']=('作者 Etherealnymph\r\n'+home+'\r\n').encode('utf-8-sig')
        archive[prefix+'Etherealnymph.url']=('[InternetShortcut]\r\nURL='+home+'\r\n').encode('ascii')
    if sums:
        archive[prefix+'SHA256SUMS.txt']=''.join(filehash(data(v))+'  '+k[len(prefix):]+'\n' for k,v in archive.items()).encode('utf8')
    p.parent.mkdir(exist_ok=True,parents=True)
    with ZipFile(p,'w',ZIP_DEFLATED,compresslevel=7) as z:
        for k,v in archive.items():
            if Path(k).is_absolute() or '..' in Path(k).parts or '\\' in k:raise ValueError(k)
            if set(Path(k).parts).intersection(['.git','.work','.signing','__pycache__','node_modules','private']):raise ValueError(k)
            if k.lower().endswith(('.p12','.jks','.dpapi','.keystore','.log','.pem','.key','.idsig','.ini','.pyc')):raise ValueError(k)
            if isinstance(v,Path):z.write(v,k)
            else:z.writestr(k,v)
    with ZipFile(p) as z:
        assert z.testzip() is None and len(z.namelist())==len(archive)
    print(p.name,p.stat().st_size,flush=True)
def files(path,dirs,items,top=None):
    result={}
    for k in items:
        f=path/k
        if not f.is_file():raise FileNotFoundError(f)
        result[(top or path.name)+'/'+k]=f
    for k in dirs:
        for f in sorted((path/k).rglob('*')):
            if f.is_symlink() or not f.is_file() or set(f.parts).intersection(('.work','.signing','__pycache__','node_modules','.git','dist')):continue
            if f.suffix=='.pyc':continue
            result[(top or path.name)+'/'+f.relative_to(path).as_posix()]=f
    return result
def publication(name,apk):shutil.copy2(apk,dl/(name+'.apk'))
def fromzip(p):
    with ZipFile(p) as z:return {e.filename:z.read(e) for e in z.infolist() if not e.is_dir()}
def run(name):
    return len(sys.argv)==1 or name.lower() in [s.lower() for s in sys.argv[1:]]
if run('apps'):
    for name in ['CourseFlow','DimScreen','DimTap','GuanlanInsight']:
        def version(path):return tuple(int(c) for c in path.stem.split('-')[-1].split('.'))
        apk=max((origin/name/'release').glob(name+'-*.apk'),key=version)
        entries={apk.name:apk}
        if name=='GuanlanInsight':
            latest=max(Path('tools').glob('GuanlanInsight-*.zip'),key=version)
            entries.update({k:v for k,v in fromzip(latest).items() if k.startswith('icons/')})
        writez(tools/(apk.stem+'.zip'),entries)
        publication(apk.stem,apk)
    name='DshPetHud-1.1.2'
    location=origin/'DshPetHud/release'
    msi=location/(name+'.msi')
    portable=location/(name+'.zip')
    for p in (msi,portable):shutil.copy2(p,dl/p.name)
    entries={msi.name:msi}
    entries.update({k.replace('DshPetHud/','Portable/'):v for k,v in fromzip(portable).items()})
    entries['使用说明.txt']=('DshPetHud 1.1.2\r\n'+home+'\r\n\r\n打开 MSI 安装，或解压全部文件后运行 Portable 目录中的 PetHud.exe。需要 Windows、.NET Framework 4.8、Node.js 24 及以上版本，并配合 DSH 和桌宠使用。请保留原配置并避免同时运行两个副本。').encode('utf-8-sig')
    writez(tools/portable.name,entries)
if run('ink'):
    ink=Path('InkRun')
    entries=files(ink,[],['README.md','art/inkrun.svg','dist/SHA256SUMS','dist/InkRun-1.2.0.apk','dist/InkRun-1.2.0-source.zip'])
    for suffix in ['first','night','postcard','sample','chat','settings','threads','thread-confirm','completion','shortcuts','keywords','headers','next-field','symbols','symbols-zh','paired','scripts']:
        f=ink/'.work'/(suffix+'.png')
        if f.is_file():entries['InkRun/dist/InkRun-'+suffix+'.png']=f
    writez(tools/'InkRun-1.2.0.zip',entries,'InkRun')
    publication('InkRun-1.2.0',ink/'dist/InkRun-1.2.0.apk')
if run('mobile'):
    for name in ['TaskHarbor','SakuraRoute']:
        s=Path(name)
        if name=='TaskHarbor':
            extra=files(s,['app','art','scripts'],['README.md','.gitignore'])
            apk=s/'dist/TaskHarbor-1.0.0.apk'
        else:
            extra=files(s,['art','android/app','android/scripts','android/tests','windows','tests'],['README.md','.gitignore','android/.gitignore','build-windows.ps1'])
            apk=s/'android/dist/SakuraRoute-1.0.0.apk'
        src=s/'dist'/(name+'-1.0.0-source.zip')
        writez(src,extra,None)
        publication(apk.stem,apk)
        archive={name+'/'+apk.name:apk,name+'/'+src.name:src,name+'/使用说明.md':s/'README.md'}
        if name=='SakuraRoute':
            archive['SakuraRoute/SakuraRoute.exe']=s/'dist/SakuraRoute.exe'
            for p in (s/'windows').glob('*'):
                if p.is_file() and p.suffix in ['.list','.py','.pyw']:archive['SakuraRoute/src/'+p.name]=p
        writez(tools/('SakuraRoute.zip' if name=='SakuraRoute' else 'TaskHarbor-1.0.0.zip'),archive,name,True)
    shutil.copy2('SakuraRoute/art/icon.svg',dl/'sakuraroute.svg')
if run('native'):
    name='CodexSwitcher_WinEXE_Builder'
    c=builders/'Codex'
    src=['CodexSwitcher.exe','CodexSwitcher.cs','DesktopChecks.cs','DesktopPage.cs','DesktopProfiles.cs','Appearance.cs','Build.cmd','app.ico','使用说明.txt']
    writez(dl/'CodexSwitcher.zip',files(c,[],src,name),name)
    writez(tools/(name+'.zip'),files(c,[],src+['Test-Profiles.ps1','Test-Refresh.ps1','Test-Usage.ps1','ProfileTests.cs'],name),name)
    for pid,product in [('DeepSeek','DeepSeekDSH'),('Perm','PermElevationTool')]:
        entries={f.name:f for f in (builders/pid).iterdir() if f.suffix in {'.cs','.bat','.ico'}}
        writez(tools/(product+'_WinEXE_Builder.zip'),entries)
if run('deploy'):
    product='deploy-to-github'
    entries=files(Path(product),['tests'],['deploy-to-github.bat','deploy-to-github.py','deploy_collab.py','deploy_ui.py','deploy_conflicts.py','deploy_git.py','deploy_i18n.py','README.md','.gitignore','build.ps1','icon.ico','icon.png','icon-prompt.txt'])
    for f in deploy.rglob('*'):
        rel=f.relative_to(deploy)
        if f.is_file() and (rel.parts[0]=='deploy-to-github-runtime' or rel.as_posix() in ['deploy-to-github-windows.zip','deploy-to-github.exe']):
            entries[product+'/'+rel.as_posix()]=f
    writez(tools/'deploy-to-github.zip',entries,product)
if run('orbitpix') or run('bundles'):
    zipname='OrbitPix-2.0-Windows-Android.zip'
    writez(tools/zipname,fromzip(Path('OrbitPix/release')/zipname))
    publication('OrbitPix-2.0','OrbitPix/release/OrbitPix-Android.apk')
if run('arcade') or run('bundles'):
    shutil.copy2(games/'Starbloom-2.1.0.zip',tools)
    shutil.copy2('PocketArcade/release/PocketArcade-2.3.1.zip',tools)
    publication('PocketArcade-2.3.1','PocketArcade/release/PocketArcade.apk')
if run('bundles'):
    shutil.copy2(games/'FieldDrift-1.0.0.zip',tools)
    for zipname,folder in [('StreamHarbor-1.0.1-Windows-Android.zip','streamharbor')]:
        entries=fromzip(Path(folder)/'release'/zipname)
        writez(tools/zipname,entries)
    publication('StreamHarbor-1.0.1','streamharbor/release/StreamHarbor.apk')
    shutil.copy2('portal/assets/downloads/LayerPin.zip',tools)
    for p in ['Inkdeck-Windows-x64.zip','Riftwing-Windows.zip']:
        shutil.copy2(Path('tools')/p,tools)
