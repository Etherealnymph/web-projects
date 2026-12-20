# 实用工具

作者 [Etherealnymph ↗](https://etherealnymph.github.io/web-projects/index.html)

[下载中心](../portal/downloads.html) · [返回首页](../index.html) · [ZIP 校验清单](SHA256SUMS)

共 20 款软件，包括 6 款 Android 应用、4 款双端软件和 10 款 Windows 软件。下载中心另有 4 份数学竞赛练习卷。手机可直接安装 APK。Windows 请先完整解压 ZIP，保留程序旁的运行库和资源文件。

| 平台 | 软件包 | 用途 |
| --- | --- | --- |
| Android | [InkRun 1.2.0](InkRun-1.2.0.zip) · [APK](../portal/assets/downloads/InkRun-1.2.0.apk) | 补全变量名与函数名，自动配对括号和引号。支持 SH、BAT 脚本编辑、快捷栏、交互运行和 AI 编程。 |
| Android | [TaskHarbor 1.0.0](TaskHarbor-1.0.0.zip) · [APK](../portal/assets/downloads/TaskHarbor-1.0.0.apk) | 查看应用时长、流量与内存。授权 Shizuku 后可查看驻留进程并确认结束任务。 |
| Android | [CourseFlow 1.3.1](CourseFlow-1.3.1.zip) · [APK](../portal/assets/downloads/CourseFlow-1.3.1.apk) | 查看课表，管理日程、笔记和待办。 |
| Android | [GuanlanInsight 1.4.3](GuanlanInsight-1.4.3.zip) · [APK](../portal/assets/downloads/GuanlanInsight-1.4.3.apk) | 阅读体悟集、整理心得，按访问权限批量导出 Markdown，一键返回观澜。 |
| Android | [DimScreen 1.1.1](DimScreen-1.1.1.zip) · [APK](../portal/assets/downloads/DimScreen-1.1.1.apk) | 通过悬浮球、快捷开关或桌面图标锁屏。 |
| Android | [DimTap 1.1.1](DimTap-1.1.1.zip) · [APK](../portal/assets/downloads/DimTap-1.1.1.apk) | 轻触图标锁屏，长按调整显示设置。 |
| Windows 与 Android | [PocketArcade 2.3.1](PocketArcade-2.3.1.zip) · [APK](../portal/assets/downloads/PocketArcade-2.3.1.apk) | 101 款离线游戏和 38 个在线入口，可在应用内或默认浏览器打开。内置 Starbloom 等四款游戏，支持离线自由骑乘。 |
| Windows 与 Android | [OrbitPix 2.0](OrbitPix-2.0-Windows-Android.zip) · [APK](../portal/assets/downloads/OrbitPix-2.0.apk) · [视频剪辑](../OrbitPix/app/index.html#video) | 视频拆分拼接、章节页、变速、双语字幕与离线配音。可接入翻译服务，保留图片处理和多角度建模。 |
| Windows 与 Android | [SakuraRoute 1.0.0](SakuraRoute.zip) · [APK](../portal/assets/downloads/SakuraRoute-1.0.0.apk) | 管理网站分流规则，查询域名解析地址和 IP 属地。手机端可导入、合并、另存配置。 |
| Windows 与 Android | [StreamHarbor 1.0.1](StreamHarbor-1.0.1-Windows-Android.zip) · [APK](../portal/assets/downloads/StreamHarbor-1.0.1.apk) | 解析网页中的视频链接并保存到本机。支持 Windows x64 和 Android 10 及以上。 |
| Windows | [Starbloom 2.1.0](Starbloom-2.1.0.zip) · [在线体验](../starbloom/index.html) | 骑上青龙或凤凰，跟随动物或自由操控。双滑杆控制方向和速度，随时悬停，探访月宫与星环。 |
| Windows | [Field Drift 1.0.0](FieldDrift-1.0.0.zip) · [在线体验](../field-drift/index.html) | 在七条航线和无尽模式中穿越磁场。保留九个物理实验和场景编辑功能。 |
| Windows | [Inkdeck](Inkdeck-Windows-x64.zip) | 桌面画板，支持截屏、标注和导出。适用于 Windows x64。 |
| Windows | [Riftwing](Riftwing-Windows.zip) | 太空射击游戏，含 Windows x64 程序与离线网页。 |
| Windows | [CodexSwitcher](CodexSwitcher_WinEXE_Builder.zip) | 桌面账号快切，切换前检查 IP 属地，查看余量与重置时间。设置中可选择默认首页。 |
| Windows | [GitHub Deploy](deploy-to-github.zip) | 核对协作提交，按所选文件上传。含 Windows 程序和源码。 |
| Windows | [DshPetHud 1.1.2](DshPetHud-1.1.2.zip) · [MSI](../portal/assets/downloads/DshPetHud-1.1.2.msi) · [便携版](../portal/assets/downloads/DshPetHud-1.1.2.zip) | 在桌宠旁查看任务、提问和审批。可选择当前用户安装版，或解压便携版运行 PetHud.exe。 |
| Windows | [DeepSeekDSH](DeepSeekDSH_WinEXE_Builder.zip) | DeepSeek DSH 启动器，含源码与构建脚本，需自行构建。 |
| Windows | [LayerPin](LayerPin.zip) | 将指定窗口保持在最前，解压后运行 LayerPin.exe。 |
| Windows | [PermElevationTool](PermElevationTool_WinEXE_Builder.zip) | 管理 Windows 程序权限，含源码与构建脚本，需自行构建。 |

## 校验下载

在下载目录打开 PowerShell，运行以下命令，将结果与 [SHA256SUMS](SHA256SUMS) 中同名文件的一行比较。独立 APK、MSI 和便携版 ZIP 的校验值见[下载中心](../portal/downloads.html)页底。

```powershell
Get-FileHash -Algorithm SHA256 -LiteralPath .\InkRun-1.2.0.zip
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
