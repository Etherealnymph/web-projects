"""Copy explicit game files, excluding build products, user preferences and tests."""
from pathlib import Path
from zipfile import ZipFile,ZIP_DEFLATED
import sys
ROOT=Path(__file__).resolve().parents[1]
OUT=ROOT/'SuiteKit'/'.work'/'games'
OUT.mkdir(exist_ok=True,parents=True)
RELEASES = {
    "Starbloom": ("starbloom", "2.2.1", "2026-12-26"),
    "FieldDrift": ("field-drift", "2.0.0", "2026-12-27"),
    "SimQuest": ("simquest", "2.0.0", "2026-12-27"),
}

def games():
    for app,(folder,ver,day) in RELEASES.items():
        if '--starbloom' in sys.argv and folder!='starbloom':continue
        if '--spatial' in sys.argv and folder=='starbloom':continue
        yield app,folder,ver,day

def source(folder):
    return ROOT.parent / ('web-education' if folder == 'field-drift' else 'web-games') / folder

def files(folder):
    here=source(folder)
    common=['index.html','lab.html','release.js','shared/space.js','shared/cockpit.css','shared/mesh.js',
            'vendor/LICENSE.txt','vendor/three.min.js','world.css','world.js','game.js','model.js']
    if folder=='field-drift':
        names=common+['flight/check-updates.js']+[f.relative_to(here).as_posix() for sub in ['js','css'] for f in sorted((here/sub).glob('*')) if f.is_file()]
    elif folder=='simquest':
        return common+['assets/icon.ico','assets/icon.svg','check-updates.js','silk.js','style.css','base.css',
                       'analog.js','circuits.js','digital.js','labs.js','library.js','main.js','models.js','preferences.js','scope.js']
    elif folder=='starbloom':
        names=['index.html','siege.html','bloom.css','art/atlas.webp','vendor/three.min.js','vendor/LICENSE.txt']+[f.name for f in here.glob('*.js')]
    return ['art/icon.svg','art/icon.png']+names
author='https://etherealnymph.github.io/web-projects/index.html'
def stage():
    for app,folder,ver,day in games():
        extra=[ROOT/'PocketArcade'/'web'/'extra'/folder]
        if folder!='starbloom':
            extra.append(ROOT/'PocketArcade'/'tablet'/'web'/'extra'/folder)
        names=files(folder)
        if len(names)!=len(set(names)): raise ValueError('Duplicate asset in '+folder)
        (OUT/(app+'-web.txt')).write_text('\n'.join(names)+'\n',encoding='utf-8')
        for n in names:
            content=(source(folder)/n).read_bytes()
            if n=='lab.html':
                content=content.replace(b'<script defer src="../courses/glossary.js" data-course="physics"></script>',b'')
            for dest in extra:
                f=dest/n
                f.parent.mkdir(exist_ok=True,parents=True)
                if not f.exists() or f.read_bytes()!=content:f.write_bytes(content)
def package():
    for app,folder,version,day in games():
        name='Field Drift' if folder=='field-drift' else app
        dest=ROOT/'PocketArcade'/'web'/'extra'/folder
        with ZipFile(OUT/(app+'-'+version+'.zip'),'w',ZIP_DEFLATED,compresslevel=9) as out:
            for n in files(folder):out.write(dest/n,app+'/web/'+n)
            out.write(OUT/(app+'.exe'),app+'/'+app+'.exe')
            out.writestr(app+'/Etherealnymph.url','[InternetShortcut]\r\nURL='+author+'\r\n')
            out.writestr(app+'/作者.txt',('作者 Etherealnymph\r\n'+author+'\r\n').encode('utf-8-sig'))
            text='请先解压。Windows x64 可双击 '+app+'.exe，需安装 Microsoft Edge WebView2。也可在浏览器打开 web/index.html。'
            text+=('需要浏览器支持 WebGL。拖动环视，WASD 移动，Q/E 升降。按 M 打开星图选择坐骑或神话。按 F 靠近、骑乘、下骑或读故事，V 切换视角，H 隐藏界面。骑上后按 R 切换跟随动物与自由操控。自由操控时，左滑杆转向和升降，右滑杆调速，点悬停可停在空中。键盘用 A/D 转向，Q/E 下降和爬升，W/S 调速，Shift 加速，空格悬停或继续，C 回正镜头。设置中可分别调整飞行、动物和人物速度。' if app=='Starbloom' else
                   '需要浏览器支持 WebGL。拖动环视，滚轮缩放，WASD 移动，Q/E 升降，Shift 加速。V 切换视角，C 回全局，F 执行当前操作。M 打开任务图谱或自由探索，H 隐藏界面，R 重新挑战。按 F1 查看说明和原实验室。'+
                   ('按 1–4 观察 E、D、B、H，点信标测量。X 切换截面，J 发射正负粒子，T 慢放或冻结。可在自由探索中增减场源。' if app=='FieldDrift' else '点器件测量，I 在主板与芯片之间切换，N 打开元件导航，T 热成像，G 走线，L 分层。按 B 选择网络，拖动进度条巡线，也可以直接点铜线。'))
            out.writestr(app+'/使用说明.txt',(name+' '+version+'　'+day+'\r\n'+text+'\r\n').encode('utf-8-sig'))
            icon='assets/icon.ico' if folder=='simquest' else 'art/'+app+'.ico'
            out.write(source(folder)/icon,app+'/art/'+app+'.ico')
if __name__=='__main__':
    stage()
    if '--package' in sys.argv:package()
