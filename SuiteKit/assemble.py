"""Assemble explicitly selected release files. Prerequisites and outputs are project relative."""
import hashlib, io, json, os, re, shutil, sys
from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED
root=Path(__file__).resolve().parents[1]
os.chdir(root)
work=Path('SuiteKit/.work')
origin=work/'remotes'
stage=Path(os.environ.get('SUITE_STAGE',work/'release'))
tools=stage/'tools'
dl=stage/'portal/assets/downloads'
games=work/'games'
builders=work/'builders'
deploy=Path('deploy-to-github')
desktop=Path(os.environ.get('SUITE_DESKTOP',Path.home()/'Desktop'))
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
            if f.suffix=='.pyc' or (f.parent.name=='UpdateClient' and f.suffix=='.exe'):continue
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
    name='DshPetHud-1.1.4'
    location=origin/'DshPetHud/release'
    msi=location/(name+'.msi')
    portable=location/(name+'.zip')
    for p in (msi,portable):shutil.copy2(p,dl/p.name)
    entries={msi.name:msi}
    entries.update({k.replace('DshPetHud/','Portable/'):v for k,v in fromzip(portable).items()})
    entries['使用说明.txt']=('DshPetHud 1.1.4\r\n'+home+'\r\n\r\n打开 MSI 安装，或解压全部文件后运行 Portable 目录中的 PetHud.exe。需要 Windows、.NET Framework 4.8、Node.js 24 及以上版本，并配合 DSH 和桌宠使用。请保留原配置并避免同时运行两个副本。').encode('utf-8-sig')
    writez(tools/portable.name,entries)
if run('ink'):
    ink=Path('InkRun')
    stem='InkRun-'+json.loads((ink/'release.json').read_text(encoding='utf8'))['version']
    entries=files(ink,[],['README_cn.md','README_en.md','art/inkrun.svg','dist/SHA256SUMS','dist/'+stem+'.apk','dist/'+stem+'-source.zip'])
    entries['InkRun/Lvdou-NOTICE.txt']=Path('SuiteKit/lvdou/NOTICE.txt')
    writez(tools/(stem+'.zip'),entries,'InkRun')
    publication(stem,ink/'dist'/(stem+'.apk'))
if run('clip') or run('bundles'):
    clip=Path('tools/ClipNest')
    stem='ClipNest-'+json.loads((clip/'web/release.json').read_text(encoding='utf8'))['version']
    package=stem+'-Windows-Android.zip'
    # Only the explicitly packaged runtime files are public. Never collect
    # the local build, Gradle state or signing folder with a recursive copy.
    entries=fromzip(clip/'dist'/package)
    apk=clip/'dist/ClipNest.apk'
    assert entries['ClipNest/dist/ClipNest.apk']==apk.read_bytes()
    assert entries['ClipNest/dist/ClipNest.exe']==(clip/'dist/ClipNest.exe').read_bytes()
    writez(tools/package,entries,'ClipNest',True)
    publication(stem,apk)
if run('mobile'):
    for name in ['TaskHarbor','SakuraRoute']:
        s=Path(name)
        if name=='TaskHarbor':
            extra=files(s,['app','art','scripts'],['README_cn.md','README_en.md','.gitignore'])
            apk=s/'dist/TaskHarbor-1.0.2.apk'
        else:
            extra=files(s,['art','android/app','android/scripts','android/tests','windows','tests'],['README_cn.md','README_en.md','.gitignore','android/.gitignore','build-windows.ps1'])
            apk=s/'android/dist/SakuraRoute-1.0.2.apk'
        src=s/'dist'/(name+'-1.0.2-source.zip')
        writez(src,extra,None)
        publication(apk.stem,apk)
        archive={name+'/'+apk.name:apk,name+'/'+src.name:src,name+'/使用说明.md':s/'README_cn.md'}
        if name=='SakuraRoute':
            archive['SakuraRoute/SakuraRoute.exe']=s/'dist/SakuraRoute.exe'
            archive['SakuraRoute/src/UpdateClient/UpdateAgent.exe']=s/'windows/UpdateClient/UpdateAgent.exe'
            for p in (s/'windows').glob('*'):
                if p.is_file() and p.suffix in ['.list','.py','.pyw','.txt']:archive['SakuraRoute/src/'+p.name]=p
        writez(tools/('SakuraRoute.zip' if name=='SakuraRoute' else 'TaskHarbor-1.0.2.zip'),archive,name,True)
    shutil.copy2('SakuraRoute/art/icon.svg',dl/'sakuraroute.svg')
if run('native'):
    name='CodexSwitcher_WinEXE_Builder'
    c=builders/'Codex'
    src=['CodexSwitcher.exe','CodexSwitcher.cs','DesktopChecks.cs','DesktopPage.cs','DesktopProfiles.cs','Appearance.cs','Build.cmd','app.ico','使用说明.txt']
    writez(dl/'CodexSwitcher.zip',files(c,['UpdateClient'],src,name),name)
    writez(tools/(name+'.zip'),files(c,['UpdateClient'],src+['Test-Profiles.ps1','Test-Refresh.ps1','Test-Usage.ps1','ProfileTests.cs'],name),name)
    for pid,product in [('DeepSeek','DeepSeekDSH'),('Perm','PermElevationTool')]:
        entries={f.name:f for f in (builders/pid).iterdir() if f.suffix in {'.cs','.bat','.ico'}}
        for f in (builders/pid/'UpdateClient').iterdir():
            if f.is_file() and f.suffix in {'.ico','.cs','.xml','.manifest','.cmd'}:
                entries['UpdateClient/'+f.name]=f
        entries['Windows/'+product+'.exe']=builders/pid/(product+'.exe')
        writez(tools/(product+'_WinEXE_Builder.zip'),entries)
if run('deploy'):
    product='deploy-to-github'
    entries=files(Path(product),['tests','UpdateClient'],['suite_update.py','deploy-to-github.bat','deploy-to-github.py','deploy_collab.py','deploy_ui.py','deploy_conflicts.py','deploy_git.py','deploy_i18n.py','README_cn.md','README_en.md','.gitignore','build.ps1','icon.ico','icon.png','icon-prompt.txt','version.txt'])
    # Package exactly the runtime shipped by the current PyInstaller build.
    bundle=deploy/'deploy-to-github-windows.zip'
    entries[product+'/'+bundle.name]=bundle
    with ZipFile(bundle) as inner:
        for member in inner.namelist():
            if member.endswith('/'):continue
            rel=Path(member).relative_to(product)
            if rel.parts[0] not in {'deploy-to-github.exe','deploy-to-github-runtime'}:raise ValueError(rel)
            target=deploy/rel
            assert not target.is_symlink() and inner.read(member)==target.read_bytes(),rel
            entries[member]=target
    writez(tools/'deploy-to-github.zip',entries,product)
if run('orbitpix') or run('bundles'):
    zipname='OrbitPix-2.1.1-Windows-Android.zip'
    writez(tools/zipname,fromzip(Path('OrbitPix/release')/zipname))
    publication('OrbitPix-2.1.1','OrbitPix/release/OrbitPix-Android.apk')
if run('arcade') or run('bundles'):
    shutil.copy2(games/'Starbloom-2.2.1.zip',tools)
if run('pocket') or run('arcade') or run('bundles'):
    shutil.copy2('PocketArcade/release/PocketArcade-3.0.0.zip',tools)
    publication('PocketArcade-3.0.0','PocketArcade/release/PocketArcade.apk')
if run('spatial') or run('bundles'):
    for game in ('FieldDrift','SimQuest'):
        shutil.copy2(games/(game+'-2.0.0.zip'),tools)
if run('tablet') or run('pocket') or run('bundles'):
    name='PocketArcadeTablet-3.0.0'
    src=Path('PocketArcade/tablet/release/PocketArcade.apk')
    publication(name,src)
    # The portable package needs the player guide, without repository-only navigation.
    guide=Path('PocketArcade/tablet/README_cn.md').read_text('utf8').split('<a name="children">',1)[0].strip()
    guide=guide.replace('](README_','](https://github.com/Etherealnymph/web-projects/blob/main/PocketArcade/tablet/README_')
    writez(tools/(name+'.zip'),{name+'.apk':src,'使用说明.md':(guide+'\n').encode('utf8')},sums=True)
if run('bundles'):
    for zipname,folder in [('StreamHarbor-1.0.3-Windows-Android.zip','streamharbor')]:
        entries=fromzip(Path(folder)/'release'/zipname)
        writez(tools/zipname,entries)
    publication('StreamHarbor-1.0.3','streamharbor/release/StreamHarbor.apk')
    layer=desktop/'Etherealnymph/Packages/LayerPin.zip'
    inkdeck=desktop/'1101/Inkdeck/Inkdeck-Windows-x64.zip'
    for source in [layer,inkdeck,Path('riftwing/Riftwing-Windows.zip')]:
        if not source.is_file():source=Path('tools')/source.name
        shutil.copy2(source,tools)
    shutil.copy2(tools/'LayerPin.zip',dl)
if run('folio') or run('bundles'):
    src=Path('FolioNest/dist')
    version=json.loads((src.parent/'release.json').read_text(encoding='utf8'))['version']
    stem='FolioNest-'+version
    shutil.copy2(src/(stem+'.zip'),tools)
    publication(stem,src/(stem+'.apk'))
if run('skills'):
    for leaf in ['game.zip','icon-palette.zip','analogic-skills.zip']:
        shutil.copy2(Path('tools')/leaf,tools)
