"""Generate the staged download page and two tools manifests from the actual release files."""
from pathlib import Path
from hashlib import sha256
from html import escape
import os,re
root=Path(__file__).resolve().parents[1]
os.chdir(root)
stage=Path('SuiteKit/.work/release')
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
 ('android','Android 软件','首次请直接安装 APK 或覆盖旧版。以后可在设置中检查更新，签名与包名匹配时由系统确认安装。请保留旧版和个人数据至升级成功。',[
 ('inkrun','InkRun','1.3.1','../InkRun/art/inkrun.svg','读书和写 Markdown，按文件名排序。支持网页预览、多语言交互运行、自动补全和 AI 编程。'),
 ('taskharbor','TaskHarbor','1.0.2','../TaskHarbor/art/icon.svg','查看应用时长、流量与内存。授权 Shizuku 后可查看驻留进程并确认结束任务。'),
 ('courseflow','CourseFlow','1.3.3','courseflow.png','查看课表，管理日程、笔记和待办。'),
 ('insight','GuanlanInsight',insight,'guanlaninsight.png?v=book1','阅读体悟集、整理心得，按访问权限批量导出 Markdown，一键返回观澜。'),
 ('dimscreen','DimScreen','1.1.3','dimscreen.png','通过悬浮球、快捷开关或桌面图标锁屏。'),
 ('dimtap','DimTap','1.1.3','dimtap.png','轻触图标锁屏，长按调整显示设置。')]),
 ('cross','Windows 与 Android','安装后可在设置中检查更新。Android 可选本地 APK。Windows 请完整解压 ZIP，更新前保存工作并正常退出。',[
 ('folionest','FolioNest','1.0.2','../FolioNest/art/icon.svg','支持上下连续跨章阅读、仿真翻页、双开对照和无限白板。可识别扫描页文字、导出笔记和用 AI 找书。'),
 ('pocketarcade','PocketArcade','2.4.1','pocketarcade.png','101 款离线游戏和 42 个在线入口，可在应用内或默认浏览器打开。内置新版 Starbloom 等四款游戏，可骑乘并导入导出星图存档。'),
 ('orbitpix','OrbitPix','2.1.1','../OrbitPix/app/assets/icon-256.png','照片和视频画面离线识字，可提取字幕或接入语音转写。支持图像处理、多角度建模、剪辑、配音与双语字幕。'),
 ('sakura','SakuraRoute','1.0.2','sakuraroute.svg?v=2','管理网站分流规则，查询域名解析地址和 IP 属地。手机端可导入、合并、另存配置。'),
 ('streamharbor','StreamHarbor','1.0.3','../streamharbor/assets/mark.svg','解析网页中的视频链接并保存到本机。支持 Windows x64 和 Android 10 及以上。')]),
 ('windows','Windows 软件','便携程序解压后使用，保留同目录的运行库和资源。DshPetHud 需配合桌宠、DSH、.NET Framework 4.8 和 Node.js 24 或更高版本使用。',[
 ('starbloom','Starbloom','2.2.1','../starbloom/art/icon.svg','骑乘 15 种动物，跟随飞行或双滑杆自由操控。探访月宫与地球城市，导出进度继续旅程。'),
 ('field-drift','Field Drift','1.0.2','../field-drift/art/icon.svg','在七条航线和无尽模式中穿越磁场。保留九个物理实验和场景编辑功能。'),
 ('inkdeck','Inkdeck','1.0.2','inkdeck.png','桌面画板，支持截屏、标注和导出。适用于 Windows x64。'),
 ('riftwing','Riftwing','1.0.2','../riftwing/assets/riftwing.svg','太空射击游戏，含 Windows x64 程序与离线网页。'),
 ('codex','CodexSwitcher','1.0.1','switch.png','桌面账号快切，切换前检查 IP 属地，查看余量与重置时间。设置中可选择默认首页。'),
 ('deploy','GitHub Deploy','1.0.1','deploy.png','核对协作提交，按所选文件上传。含 Windows 程序和源码。'),
 ('dshpet','DshPetHud','1.1.4','dshpethud.png','在桌宠旁查看任务、提问和审批。可选择当前用户安装版，或解压便携版运行 PetHud.exe。'),
 ('deepseek','DeepSeekDSH','1.0.1','deepseek.png','DeepSeek DSH 启动器，包含便携程序、源码和构建脚本。'),
 ('layerpin','LayerPin','1.1.1','layers.png','保持任意窗口置顶。内嵌浏览器支持直接浏览、独立置顶、前进后退和系统浏览器打开。'),
 ('perm','PermElevationTool','1.0.1','perm.png','管理 Windows 程序权限，包含便携程序、源码和构建脚本。')])]
aliases={'field-drift':'FieldDrift-1.0.2','sakura':'SakuraRoute','orbitpix':'OrbitPix-2.1.1-Windows-Android','streamharbor':'StreamHarbor-1.0.3-Windows-Android','inkdeck':'Inkdeck-Windows-x64','riftwing':'Riftwing-Windows','codex':'CodexSwitcher_WinEXE_Builder','deepseek':'DeepSeekDSH_WinEXE_Builder','deploy':'deploy-to-github','layerpin':'LayerPin','perm':'PermElevationTool_WinEXE_Builder'}
sections=[]
listed=[]
manifest=[]
readme=f"""# 实用工具

作者 [Etherealnymph ↗]({author})

[下载中心](../portal/downloads.html) · [返回首页](../index.html) · [ZIP 校验清单](SHA256SUMS)

共 21 款软件，包括 6 款 Android 应用、5 款双端软件和 10 款 Windows 软件。下载中心另有 3 个技能包和 4 份数学竞赛练习卷。手机可直接安装 APK。Windows 请先完整解压 ZIP，保留程序旁的运行库和资源文件。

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
        if anchor=='pocketarcade':
            tablet=dl/'PocketArcadeTablet-2.4.2.apk'
            buttons.append(link(name,'鸿蒙平板 APK v2.4.2',tablet).replace('<a href=', '<a id="pocketarcade-tablet" href='))
            manifest.append((tablet.name,tablet))
            md+=f' · [鸿蒙平板版 2.4.2](../portal/assets/downloads/{tablet.name})'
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
        if anchor in ['starbloom','field-drift','folionest','inkrun']:
            path={'folionest':'FolioNest','inkrun':'inkrun-online'}.get(anchor,anchor)
            buttons.append(f'          <a href="../{path}/index.html" aria-label="在线体验 {name}">在线体验 ↗</a>')
            md+=f' · [在线体验](../{path}/index.html)'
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
skills=[packs/n for n in ['analogic-skills.zip','game.zip','icon-palette.zip']]
assert len(listed)==21 and set(listed+skills)==set(packs.glob('*.zip'))
assert len(manifest)==13
prefix=text[:text.index('  <section id="android"')]
prefix=re.sub(r'\d+ 款软件 · (?:\d+ 个技能包 · )?4 份练习卷','21 款软件 · 3 个技能包 · 4 份练习卷',prefix)
materials=text[text.index('  <section id="skills"'):text.index('  <details>')]
post=text[text.index('</main>'):]
checks='\n'.join(f'      <dt>{name}</dt><dd><code>{digest(f)}</code></dd>' for name,f in manifest)
details=f'''  <details>
    <summary>查看 11 个 APK、DshPetHud 安装版和便携版的 SHA-256 校验值</summary>
    <p>DshPetHud 安装包与程序未做 Windows 代码签名，请在使用前核对下载文件。</p>
    <dl>
{checks}
    </dl>
  </details>
'''
(stage/page).write_text(prefix+'\n'.join(sections)+'\n'+materials+details+post,encoding='utf8',newline='\n')
(packs/'SHA256SUMS').write_text(''.join(digest(f)+'  '+f.name+'\n' for f in sorted(listed+skills)),encoding='ascii',newline='\n')
readme+="""
## 检查更新

各软件在「设置」「显示设置」「偏好设置」或游戏内的设置面板提供「检查更新」。第一次请直接覆盖安装带有此入口的新版。请先保存正在编辑的内容。

- Android 和能安装 APK 的 HarmonyOS 支持下载新版或选择本地 APK。系统可能提示允许当前应用安装软件。更新器先核对包名、版本与签名，交给系统确认覆盖安装。签名或包名不同请保留原安装，不要卸载。
- Windows 优先核对发布清单的签名和安装包摘要。便携版选择「退出后安装」，关闭原应用（包括托盘）后自动替换程序文件。DshPetHud 安装版使用 MSI 向导。程序以管理员身份运行时，请改用普通权限安装更新。
- 桌面 Packages/updates 中有离线清单。下载过安装包时，可选择匹配的清单复用本地文件。网络不可用时显示本地版本，联网后请再检查。
- 网页版会在确认后刷新当前页面。同一浏览器、同一站点下的本地存储继续保留。下载离线网页时，可通过下载中心获取新版本。

## Codex 技能

[技能合集](analogic-skills.zip) · [游戏开发](game.zip) · [图标与软件界面](icon-palette.zip)。合集已包含两个单项包。下载清单包含全部 24 个 ZIP。

## 校验下载

在下载目录打开 PowerShell，运行以下命令，将结果与 [SHA256SUMS](SHA256SUMS) 中同名文件的一行比较。独立 APK、MSI 和便携版 ZIP 的校验值见[下载中心](../portal/downloads.html)页底。

```powershell
Get-FileHash -Algorithm SHA256 -LiteralPath .\\InkRun-1.3.1.zip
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
| TaskHarbor、SakuraRoute、CodexSwitcher、LayerPin | 设置 |
| FolioNest、InkRun、OrbitPix、StreamHarbor | 设置 |
| Starbloom、Field Drift、PocketArcade、Riftwing | 游戏设置 |
| GitHub Deploy、DeepSeekDSH | 设置或作者按钮 |
"""
(packs/'README.md').write_text(readme,encoding='utf8',newline='\n')
print(len(listed),'apps,',len(manifest),'individual checksums')
