"""Copy explicit game files, excluding build products, user preferences and tests."""
from pathlib import Path
from zipfile import ZipFile,ZIP_DEFLATED
import sys
ROOT=Path(__file__).resolve().parents[1]
OUT=ROOT/'SuiteKit'/'.work'/'games'
OUT.mkdir(exist_ok=True,parents=True)
def files(folder):
    here=ROOT/folder
    if folder=='field-drift':
        names=['index.html','lab.html']+[f.relative_to(here).as_posix() for sub in ['flight','js','css'] for f in (here/sub).glob('*') if f.is_file()]
    elif folder=='starbloom':
        names=['index.html','siege.html','bloom.css','art/atlas.webp','vendor/three.min.js','vendor/LICENSE.txt']+[f.name for f in here.glob('*.js')]
    return ['art/icon.svg','art/icon.png']+names
author='https://etherealnymph.github.io/web-projects/index.html'
def stage():
    for folder in ('field-drift','starbloom'):
        if '--starbloom' in sys.argv and folder!='starbloom':continue
        dest=ROOT/'PocketArcade'/'web'/'extra'/folder
        for n in files(folder):
            f=dest/n
            f.parent.mkdir(exist_ok=True,parents=True)
            content=(ROOT/folder/n).read_bytes()
            if n=='lab.html':
                content=content.replace(b'<script defer src="../courses/glossary.js" data-course="physics"></script>',b'')
            f.write_bytes(content)
def package():
    for app,folder in [('Starbloom','starbloom'),('FieldDrift','field-drift')]:
        if '--starbloom' in sys.argv and folder!='starbloom':continue
        name='Field Drift' if folder=='field-drift' else app
        version='2.2.1' if app=='Starbloom' else '1.0.2'
        dest=ROOT/'PocketArcade'/'web'/'extra'/folder
        with ZipFile(OUT/(app+'-'+version+'.zip'),'w',ZIP_DEFLATED,compresslevel=9) as out:
            for n in files(folder):out.write(dest/n,app+'/web/'+n)
            out.write(OUT/(app+'.exe'),app+'/'+app+'.exe')
            out.writestr(app+'/Etherealnymph.url','[InternetShortcut]\r\nURL='+author+'\r\n')
            out.writestr(app+'/作者.txt',('作者 Etherealnymph\r\n'+author+'\r\n').encode('utf-8-sig'))
            text='请先解压。Windows x64 可双击 '+app+'.exe，需安装 Microsoft Edge WebView2。也可在浏览器打开 web/index.html。'
            text+=('需要浏览器支持 WebGL。拖动环视，WASD 移动，Q/E 升降。按 M 打开星图选择坐骑或神话。按 F 靠近、骑乘、下骑或读故事，V 切换视角，H 隐藏界面。骑上后按 R 切换跟随动物与自由操控。自由操控时，左滑杆转向和升降，右滑杆调速，点悬停可停在空中。键盘用 A/D 转向，Q/E 下降和爬升，W/S 调速，Shift 加速，空格悬停或继续，C 回正镜头。设置中可分别调整飞行、动物和人物速度。' if app=='Starbloom' else '按住屏幕或空格上升，松开下滑。Shift 换极，E 释放脉冲，Esc 暂停。')
            out.writestr(app+'/使用说明.txt',(name+' '+version+'　2026-12-26\r\n'+text+'\r\n').encode('utf-8-sig'))
            out.write(ROOT/folder/'art'/(app+'.ico'),app+'/art/'+app+'.ico')
if __name__=='__main__':
    stage()
    if '--package' in sys.argv:package()
