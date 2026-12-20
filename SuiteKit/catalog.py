"""Generate the staged download page and two tools manifests from the actual release files."""
from pathlib import Path
from hashlib import sha256
from html import escape
import os,re
root=Path(__file__).resolve().parents[1]
os.chdir(root)
stage=Path('SuiteKit/.work/published')
packs=stage/'tools'
dl=stage/'portal/assets/downloads'
page=Path('portal/downloads.html')
text=page.read_text(encoding='utf-8')
author='https://etherealnymph.github.io/web-projects/index.html'
def digest(f):return sha256(f.read_bytes()).hexdigest()
def ver(f):return tuple(map(int,f.stem.split('-')[-1].split('.')))
insight=max(dl.glob('GuanlanInsight-*.apk'),key=ver).stem.split('-')[-1]
# App identifiers preserve all existing #links.
groups=[
 ('android','Android 软件','手机上可直接安装 APK。已有同包名版本时可直接覆盖升级，建议先备份本地数据。',[
 ('inkrun','InkRun','1.2.0','../InkRun/art/inkrun.svg','补全变量名与函数名，自动配对括号和引号。支持 SH、BAT 脚本编辑、快捷栏、交互运行和 AI 编程。'),
 ('taskharbor','TaskHarbor','1.0.0','../TaskHarbor/art/icon.svg','查看应用时长、流量与内存。授权 Shizuku 后可查看驻留进程并确认结束任务。'),
 ('courseflow','CourseFlow','1.3.1','courseflow.png','查看课表，管理日程、笔记和待办。'),
 ('insight','GuanlanInsight',insight,'guanlaninsight.png?v=book1','阅读体悟集、整理心得，按访问权限批量导出 Markdown，一键返回观澜。'),
 ('dimscreen','DimScreen','1.1.1','dimscreen.png','通过悬浮球、快捷开关或桌面图标锁屏。'),
 ('dimtap','DimTap','1.1.1','dimtap.png','轻触图标锁屏，长按调整显示设置。')]),
 ('cross','Windows 与 Android','Android 可直接下载 APK。Windows 请先完整解压 ZIP，再运行其中的程序。',[
 ('pocketarcade','PocketArcade','2.3.1','pocketarcade.png','101 款离线游戏和 38 个在线入口，可在应用内或默认浏览器打开。内置 Starbloom 等四款游戏，支持离线自由骑乘。'),
 ('orbitpix','OrbitPix','2.0','../OrbitPix/app/assets/icon-256.png','视频拆分拼接、章节页、变速、双语字幕与离线配音。可接入翻译服务，保留图片处理和多角度建模。'),
 ('sakura','SakuraRoute','1.0.0','sakuraroute.svg?v=2','管理网站分流规则，查询域名解析地址和 IP 属地。手机端可导入、合并、另存配置。'),
 ('streamharbor','StreamHarbor','1.0.1','../streamharbor/assets/mark.svg','解析网页中的视频链接并保存到本机。支持 Windows x64 和 Android 10 及以上。')]),
 ('windows','Windows 软件','便携程序解压后使用，保留同目录的运行库和资源。DshPetHud 需配合桌宠、DSH、.NET Framework 4.8 和 Node.js 24 或更高版本使用。',[
 ('starbloom','Starbloom','2.1.0','../starbloom/art/icon.svg','骑上青龙或凤凰，跟随动物或自由操控。双滑杆控制方向和速度，随时悬停，探访月宫与星环。'),
 ('field-drift','Field Drift','1.0.0','../field-drift/art/icon.svg','在七条航线和无尽模式中穿越磁场。保留九个物理实验和场景编辑功能。'),
 ('inkdeck','Inkdeck','','inkdeck.png','桌面画板，支持截屏、标注和导出。适用于 Windows x64。'),
 ('riftwing','Riftwing','','../riftwing/assets/riftwing.svg','太空射击游戏，含 Windows x64 程序与离线网页。'),
 ('codex','CodexSwitcher','','switch.png','桌面账号快切，切换前检查 IP 属地，查看余量与重置时间。设置中可选择默认首页。'),
 ('deploy','GitHub Deploy','','deploy.png','核对协作提交，按所选文件上传。含 Windows 程序和源码。'),
 ('dshpet','DshPetHud','1.1.2','dshpethud.png','在桌宠旁查看任务、提问和审批。可选择当前用户安装版，或解压便携版运行 PetHud.exe。'),
 ('deepseek','DeepSeekDSH','','deepseek.png','DeepSeek DSH 启动器，含源码与构建脚本，需自行构建。'),
 ('layerpin','LayerPin','','layers.png','将指定窗口保持在最前，解压后运行 LayerPin.exe。'),
 ('perm','PermElevationTool','','perm.png','管理 Windows 程序权限，含源码与构建脚本，需自行构建。')])]
aliases={'field-drift':'FieldDrift-1.0.0','sakura':'SakuraRoute','orbitpix':'OrbitPix-2.0-Windows-Android','streamharbor':'StreamHarbor-1.0.1-Windows-Android','inkdeck':'Inkdeck-Windows-x64','riftwing':'Riftwing-Windows','codex':'CodexSwitcher_WinEXE_Builder','deepseek':'DeepSeekDSH_WinEXE_Builder','deploy':'deploy-to-github','layerpin':'LayerPin','perm':'PermElevationTool_WinEXE_Builder'}
sections=[]
listed=[]
manifest=[]
readme=f"""# 实用工具

作者 [Etherealnymph ↗]({author})

[下载中心](../portal/downloads.html) · [返回首页](../index.html) · [ZIP 校验清单](SHA256SUMS)

共 20 款软件，包括 6 款 Android 应用、4 款双端软件和 10 款 Windows 软件。下载中心另有 4 份数学竞赛练习卷。手机可直接安装 APK。Windows 请先完整解压 ZIP，保留程序旁的运行库和资源文件。

| 平台 | 软件包 | 用途 |
| --- | --- | --- |
"""
def size(f):
    n=f.stat().st_size
    base,unit=(1048576,'MB') if n>=1048576 else (1024,'KB')
    return f'{n/base:.1f}'.removesuffix('.0')+' '+unit
def link(title,label,f,alt=''):
    href=('../tools/' if f.parent==packs else 'assets/downloads/')+f.name
    amount=size(f)
    dlattr=' download'+(f'="{alt}"' if alt else '')
    icon='<svg class="ico" aria-hidden="true"><use href="#i-download"/></svg>'
    return f'          <a href="{href}"{dlattr} aria-label="下载 {title}，{label}，{amount}">{icon}{label} <span class="size">{amount.replace(" ","&nbsp;")}</span></a>'
for section,heading,intro,apps in groups:
    sections.append(f'''  <section id="{section}" aria-labelledby="{section}-title">
    <h2 id="{section}-title">{heading} <span>{len(apps)} 款</span></h2>
    <p>{intro}</p>
    <ul class="packages">''')
    for anchor,name,version,img,description in apps:
        stem=name+('-'+version if version else '')
        f=packs/(aliases.get(anchor,stem)+'.zip')
        listed.append(f)
        url=img if img.startswith('../') else 'assets/downloads/'+img
        assert (page.parent/url.split('?')[0]).is_file(),url
        release=f'<small class="release">v{version}</small>' if version else ''
        buttons=[]
        md=f'[{name} {version}]({f.name})'.replace(' ]',']')
        if section!='windows':
            apk=dl/(stem+'.apk')
            buttons.append(link(name,'APK',apk))
            md+=f' · [APK](../portal/assets/downloads/{apk.name})'
            manifest.append((apk.name,apk))
        if anchor=='dshpet':
            msi=dl/(stem+'.msi')
            portable=dl/(stem+'.zip')
            alt=stem+'-portable.zip'
            buttons.extend([link(name,'安装版 MSI',msi),link(name,'便携版 ZIP',portable,alt)])
            md+=f' · [MSI](../portal/assets/downloads/{msi.name}) · [便携版](../portal/assets/downloads/{portable.name})'
            manifest.extend([(msi.name,msi),(alt,portable)])
        if anchor=='orbitpix':
            buttons.append('          <a href="../OrbitPix/app/index.html#video" aria-label="打开 OrbitPix 视频剪辑">视频剪辑 ↗</a>')
            md+=' · [视频剪辑](../OrbitPix/app/index.html#video)'
        if anchor in ['starbloom','field-drift']:
            buttons.append(f'          <a href="../{anchor}/index.html" aria-label="在线体验 {name}">在线体验 ↗</a>')
            md+=f' · [在线体验](../{anchor}/index.html)'
        buttons.append(link(name,'完整包 ZIP' if buttons else 'ZIP',f))
        buttons='\n'.join(buttons)
        sections.append(f'''      <li id="{anchor}">
        <img src="{url}" width="52" height="52" alt="">
        <span><strong>{name}</strong>{release}<small>{escape(description)}</small></span>
        <div class="files">
{buttons}
        </div>
      </li>''')
        readme+=f'| {heading.removesuffix(" 软件")} | {md} | {description} |\n'
    sections.append('    </ul>\n  </section>')
assert len(listed)==20 and set(listed)==set(packs.glob('*.zip'))
assert len(manifest)==12
prefix=text[:text.index('  <section id="android"')]
prefix=re.sub(r'\d+ 款软件 · 4 份练习卷','20 款软件 · 4 份练习卷',prefix)
materials=text[text.index('  <section id="materials"'):text.index('  <details>')]
post=text[text.index('</main>'):]
checks='\n'.join(f'      <dt>{name}</dt><dd><code>{digest(f)}</code></dd>' for name,f in manifest)
details=f'''  <details>
    <summary>查看 10 个 APK、DshPetHud 安装版和便携版的 SHA-256 校验值</summary>
    <p>DshPetHud 安装包与程序未做 Windows 代码签名，请在使用前核对下载文件。</p>
    <dl>
{checks}
    </dl>
  </details>
'''
(stage/page).write_text(prefix+'\n'.join(sections)+'\n'+materials+details+post,encoding='utf8',newline='\n')
(packs/'SHA256SUMS').write_text(''.join(digest(f)+'  '+f.name+'\n' for f in sorted(listed)),encoding='ascii',newline='\n')
readme+="""
## 校验下载

在下载目录打开 PowerShell，运行以下命令，将结果与 [SHA256SUMS](SHA256SUMS) 中同名文件的一行比较。独立 APK、MSI 和便携版 ZIP 的校验值见[下载中心](../portal/downloads.html)页底。

```powershell
Get-FileHash -Algorithm SHA256 -LiteralPath .\\InkRun-1.2.0.zip
```

## 作者信息

解压后可查看「作者.txt」或双击「Etherealnymph.url」打开主页。应用内点击作者姓名也可访问主页。

| 软件 | 作者入口 |
| --- | --- |
| CourseFlow | 设置 → 关于 |
| DimScreen、DimTap、GuanlanInsight | 显示设置 |
| DshPetHud | 设置 → 外观 |
| Inkdeck | 偏好设置、关于 |
| PermElevationTool | 主窗口底部 |
| TaskHarbor、SakuraRoute、CodexSwitcher | 设置 |
"""
(packs/'README.md').write_text(readme,encoding='utf8',newline='\n')
print(len(listed),'apps,',len(manifest),'individual checksums')
