# 观澜 · Guanlan

本地运行时请将本仓库与 [web-games](https://github.com/Etherealnymph/web-games)、[web-education](https://github.com/Etherealnymph/web-education)、[web-assets](https://github.com/Etherealnymph/web-assets) 放在同一级目录。[四站发布指南](docs/SITES.md) · [软件发行包](https://github.com/Etherealnymph/web-projects/releases)

[简体中文](README_CN.md) · [English](README_EN.md) · [GitHub Pages](https://etherealnymph.github.io/web-projects/) · [AnalogIC · 模拟集成电路](https://etherealnymph.github.io/analogic/index.html) · [分区索引 / Sections](portal/docs/sections/README.md)

**实验与造物** · 在观澜搭电路、做实验、复习课程，用 FolioNest 读书，或用 InkRun 在线写代码。想换个节奏，可以在 Starbloom 骑青龙、访月宫，在 Field Drift 探测电磁场，或在 SimQuest 进入芯片内部。

**Web Projects** · Build circuits, review coursework, read with FolioNest and write code in InkRun. Ride a dragon through Starbloom’s floating gardens or explore fields and circuit boards in Field Drift and SimQuest.

[![观澜首页 · Guanlan portal in light mode](portal/docs/guanlan-day.jpg)](https://etherealnymph.github.io/web-projects/)

## 快速开始 · Quick start

在仓库根目录运行以下命令，然后打开 [本地首页](http://127.0.0.1:8123/)。

Run this command from the repository root, then open the [local portal](http://127.0.0.1:8123/).

```bash
python ../web-education/courses/serve.py
```

首页、AI 工具大全、近月点和 Riftwing 都可直接打开各自的 `index.html`。管理课程和课件时，改用 [课程服务](https://github.com/Etherealnymph/web-education/blob/main/courses/README.md)。

The homepage, AI directory, Perilune and Riftwing also open directly from their own `index.html` files. To manage courses and slides, use the [course server](https://github.com/Etherealnymph/web-education/blob/main/courses/README_EN.md).

五款游戏都能直接打开各自的 `index.html`。《云岫列车》《潮汐战线》《远空航线》《信号之旅》和《芯片漫游》需要 WebGL。练习电路仿真可先看 [瞬态分析](https://etherealnymph.github.io/web-games/simquest/lab.html#tran)，再切到 [参数扫描](https://etherealnymph.github.io/web-games/simquest/lab.html#step) 比较三条曲线。还可以用 [联动扫描](https://etherealnymph.github.io/web-games/simquest/lab.html#steptran) 同时配置两条语句。查看 [128 关语句速查表](https://github.com/Etherealnymph/web-games/blob/main/simquest/COMMANDS.md) 可按功能直接进入练习。

Open each game’s `index.html` directly. RailVista, Breakwater, SkyArc, Signal Journey and SimQuest require WebGL. Start SimQuest with [transient analysis](https://etherealnymph.github.io/web-games/simquest/lab.html#tran) and compare three curves in a [parameter sweep](https://etherealnymph.github.io/web-games/simquest/lab.html#step).

《潮汐战线》的 25 对 25 房间需要单独启动 [Node.js 房间服务](https://github.com/Etherealnymph/web-games/blob/main/breakwater/README.md)。在 `breakwater` 目录依次运行 `npm ci` 和 `npm start`，然后打开 [本机房间](http://127.0.0.1:8194/)。与其他设备联机时，将 `npm start` 换成 `npm run lan`，从终端列出的可信局域网地址进入，在暂停菜单复制邀请链接。

For 25v25 in Breakwater, run `npm ci` and `npm start` in `breakwater`, then open the [room host](http://127.0.0.1:8194/). See the [LAN setup](https://github.com/Etherealnymph/web-games/blob/main/breakwater/README.md) for other devices.

## 目录结构 · Project layout

[首页 / Home](index.html) · [分区页面 / Sections](portal/docs/sections/README.md) · [部署说明 / Deployment](docs/DEPLOY.md)

每个项目把入口、资源、源码和测试放在自己的目录里。门户分区位于 `portal/`，共用课程服务位于 `../web-education/courses/`。使用旧书签时，在仓库根目录运行 `python ../web-education/courses/serve.py`。

Each project keeps its entry page, assets, source and tests together. The shared [route map](portal/assets/legacy.js) supports old addresses on GitHub Pages and in the course server.

## 下载中心 · Downloads

[打开下载中心 / Download Center](https://etherealnymph.github.io/web-projects/portal/downloads.html) · [本地页面 / Local page](portal/downloads.html) · [软件清单 / Packages](tools/README.md) · [SHA-256](tools/SHA256SUMS)

22 款软件中，6 款为 Android 版，11 款为 Windows 版，5 款同时支持两个平台。另有 3 个 Codex 技能包和 4 份数学竞赛练习卷。

Choose from 6 Android apps, 11 Windows programs, 5 cross-platform packages, 3 Codex skill bundles and 4 math practice papers.

**保留数据更新**　22 款软件都可以从设置中「检查更新」。第一次请覆盖安装带有该按钮的版本。Android 或兼容 APK 的鸿蒙设备可在线下载，也可选本地 APK。确认应用、签名和版本匹配后按系统提示更新。遇到签名不符，请保留原安装和数据。Windows 便携版请先保存工作，点击「退出后安装」再正常关闭软件。网页端会在确认后刷新。

**Keep your data when updating.** All 22 apps include **Check for updates** in Settings. Install this first release over the existing app. On Android and APK-compatible HarmonyOS devices, download the update in the app or select a local APK. Confirm the upgrade when the system asks. Keep the existing installation if its signing identity differs. On Windows, save your work, choose to install on exit and close the app normally. Web clients refresh after confirmation.

[更新说明](SuiteKit/README.md) · [升级实测](SuiteKit/VERIFICATION.md) · [静态发布与容量检查](docs/PAGES.md) · [图标一览](SuiteKit/icons.png)

### FolioNest 1.2.0 · Windows / Android / Web

[图书馆 / Library](FolioNest/index.html) · [ZIP](https://github.com/Etherealnymph/web-projects/releases/download/packages-068cfcdd8d2e33b5/FolioNest-1-2-0-712b9fd89317647b.zip) · [APK](https://github.com/Etherealnymph/web-projects/releases/download/packages-068cfcdd8d2e33b5/FolioNest-1-2-0-9eed612d9119d949.apk) · [操作指南](FolioNest/README.md) · [验证记录](FolioNest/VERIFICATION.md)

[试听中英混读](SuiteKit/previews/FolioNest-1.2.0.wav) · [试听英文男声](SuiteKit/previews/FolioNest-English-M2-1.2.0.wav)

内置双语朗读可离线使用，英文按句连读，中文根据上下文处理多音词、轻声和变调。中英混排自动切换，支持跨章听书、朗读选文和调节句间停顿。仿真翻页跟随手指。平板书架改为紧凑网格，设置独占一页。白板可收起工具栏，笔记可插入音视频、录音和时间标记，并将它们打包为 ZIP 备份。

忘了书名时，点「AI 找书」，输入“哪本书写到了灯塔和雾号？” 结果列出书名、目录、摘录和页码。点目录定位书架，点页码直接阅读。找书默认在本机完成。若要用模型理解模糊描述，点齿轮填写兼容接口的 HTTPS 地址、模型名和 API Key。可继续补充线索、跨书对读或把回答存为笔记。密钥和聊天只在本次会话中保留。

支持 TXT、Markdown、EPUB、PDF、Word 和 PowerPoint。可以双开书籍、课件或白板，校对扫描件文字，导出带批注的 PDF。Windows 和安卓安装版默认在校验新文件并保存书库记录后才移除原件。可安装 APK 的鸿蒙平板使用安卓版。网页书库存于当前浏览器，保留原件。

Search by a remembered passage, then open the exact page or follow the folder trail. Read two books side by side, annotate a PDF or sketch on a whiteboard. Installed apps verify the new copy before removing the original. The browser keeps a local copy and leaves the original in place.

[部署后的网址 / URL after deployment](https://etherealnymph.github.io/web-projects/FolioNest/index.html)

### LayerPin · Windows

[LayerPin 1.1.1](portal/downloads.html#layerpin) 可以直接浏览网址。内嵌窗口有独立置顶开关，也能把当前页交给系统浏览器。

[LayerPin 1.1.1](portal/downloads.html#layerpin) opens URLs in a pinnable WebView2 window. You can also send the current page to your default browser.

### OrbitPix 2.1.1 · Windows / Android / Web

[直接剪辑视频](OrbitPix/app/index.html#video) · [图片工作室](OrbitPix/app/index.html) · [使用说明](OrbitPix/使用说明.md) · [下载 / Download](portal/downloads.html#orbitpix)

离线识别照片和视频画面中的中英文，按时间整理字幕，校对后导出 TXT、Markdown、SRT 或 VTT。语音转写需另接兼容接口。

多视频剪辑、章节页、双语字幕和五种内置配音可以离线使用。语音识别和在线翻译需配置兼容接口。

Extract Chinese and English text from photos and video frames locally. Review timed captions and export TXT, Markdown, SRT or VTT. Speech transcription requires a compatible service.

Trim, split and join videos, add title cards and bilingual captions, and export with five built-in voice presets. Speech recognition and online translation use a compatible API.

### InkRun 1.4.0 · Android / Web

[在线运行](inkrun-online/index.html) · [部署后的网址](https://etherealnymph.github.io/web-projects/inkrun-online/index.html)

标签、最近文件和书架按文件名 A–Z 自然排序。编辑器和阅读页都支持复制全文、复制当前段落、离线朗读、暂停和调速。阅读时可按章节跳转、查找和恢复进度。切回编辑器就能写 Markdown。打开本地网页时，一并选择关联的样式、脚本和图片，保留相对目录。

[安装包 / APK](https://github.com/Etherealnymph/web-projects/releases/download/downloads-20261228/InkRun-1.4.0.apk) · [完整包与源码 / ZIP](https://github.com/Etherealnymph/web-projects/releases/download/downloads-20261228/InkRun-1.4.0.zip) · [使用说明 / Guide](InkRun/README.md) · [补全预览 / Preview](SuiteKit/previews/symbols.png) · [新建脚本 / Script types](SuiteKit/previews/scripts.png)

定义 `areaWidth` 和 `areaOf` 后输入 `area`，即可选择变量或函数。选中函数会补上括号，光标停在中间。括号和引号也支持自动配对。点“＋”可新建 **SH** 与 **BAT** 脚本，分别使用 LF 和 CRLF 换行。

Type a prefix to complete variable names, parameters or functions in the current file. Brackets and quotes pair automatically. Create and save Shell and Windows batch scripts on Android, then run them in their target environment.

## [景点 · Campuses and paintings](portal/sights.html)

[电子科技大学](https://etherealnymph.github.io/web-assets/uestc-campus/index.html) · [珠海一中](https://etherealnymph.github.io/web-assets/zhuhai-no1/index.html) · [华中科技大学](https://etherealnymph.github.io/web-assets/hust-coaster/index.html) · [操作与资料](portal/docs/sections/sights/README_CN.md) · [English](portal/docs/sections/sights/README_EN.md)

[千里江山图](https://etherealnymph.github.io/web-assets/virworld/paintings.html?scroll=jiangshan) · [富春山居图](https://etherealnymph.github.io/web-assets/virworld/paintings.html?scroll=fuchun) · [洛神赋图](https://etherealnymph.github.io/web-assets/virworld/paintings.html?scroll=luoshen) · [清明上河图](https://etherealnymph.github.io/web-assets/virworld/paintings.html?scroll=qingming)

**三所校园，四幅画，90 站。** 空格启停，G 预约下一站缓停下车，再按取消。N 切换循环或单圈，Y 选天气，I 进屋，U 放飞无人机。校园按 M 指路。画境按 O 对照原卷，可在推荐构图和自己的取景间切换。泛舟时拖动环顾，C 切换跟船。用 WebGL 2 浏览器双击入口即可游览，保留同级 [campus-ride](https://github.com/Etherealnymph/web-assets/blob/main/campus-ride/README.md) 目录。

[清水河北部宿舍区](https://etherealnymph.github.io/web-assets/uestc-campus/index.html?mode=ride&t=159&play=1) · [西南角](https://etherealnymph.github.io/web-assets/uestc-campus/index.html?mode=ride&t=265&play=1) · [校园线路与测试](https://github.com/Etherealnymph/web-assets/blob/main/campus-ride/README.md) · [雨中泛舟](https://etherealnymph.github.io/web-assets/virworld/paintings.html?scroll=fuchun&mode=boat&stop=2&weather=3) · [画境逐站导览](https://github.com/Etherealnymph/web-assets/blob/main/virworld/SCROLLS.md)

## 重点项目 · Featured projects

[三款 1.2 版试玩 / Gameplay tests](portal/docs/sections/games/scenery-test.md) · [上一轮实测 / Previous tests](portal/docs/sections/games/field-test.md) · [初版四款游戏实测 / Earlier tests](portal/docs/sections/games/verification.md) · [仿真语句速查 / Command reference](https://github.com/Etherealnymph/web-games/blob/main/simquest/COMMANDS.md)

[小队三段突破](https://etherealnymph.github.io/web-games/breakwater/index.html#push) · [纽约上空突围](https://etherealnymph.github.io/web-games/skyarc/index.html#escape)

[手动发车](https://etherealnymph.github.io/web-games/railvista/index.html?new=1) · [站台漫步](https://etherealnymph.github.io/web-games/railvista/index.html?route=guinan&train=cr400bf&start=1&view=2&hour=8) · [蒸汽司炉](https://etherealnymph.github.io/web-games/railvista/index.html?route=mist&train=night&view=2&hour=7&start=1) · [京沪高速巡航](https://etherealnymph.github.io/web-games/railvista/index.html?route=city&train=cr400bfb&view=2&long=1&hour=9&mode=0) · [云岫列车 1.1 试驾](https://github.com/Etherealnymph/web-games/blob/main/railvista/DRIVE-TEST.md) · [海岸车窗](https://etherealnymph.github.io/web-games/railvista/index.html?route=sea&train=express&view=3&mode=1) · [精准停靠](https://etherealnymph.github.io/web-games/railvista/index.html?route=mist&train=steam&mode=3&view=2) · [全线值乘](https://etherealnymph.github.io/web-games/railvista/index.html?route=jingzhang&train=cr400bfc&mode=4&through=1) · [敌机拦截](https://etherealnymph.github.io/web-games/skyarc/index.html#intercept) · [靶场投弹](https://etherealnymph.github.io/web-games/skyarc/index.html#strike)

从 [夜间抢滩](https://etherealnymph.github.io/web-games/breakwater/index.html#beach)、[航母起飞](https://etherealnymph.github.io/web-games/breakwater/index.html#carrier)、[炮车齐射](https://etherealnymph.github.io/web-games/breakwater/index.html#barrage) 或 [纽约巡航](https://etherealnymph.github.io/web-games/skyarc/index.html#manhattan) 开始。打开预设后可先改参数，再点主按钮进入。《潮汐战线》单机默认「轻松」，战斗中按 Esc 也能切换难度。

| 项目 · Project | 说明 · Guides | 预览 · Preview |
| --- | --- | --- |
| [云岫列车 · RailVista](https://etherealnymph.github.io/web-games/railvista/index.html) | 20 条线路、40 套编组，12 机位共用驾驶台 / Drive 40 formations on 20 routes · [说明 / Guide](https://github.com/Etherealnymph/web-games/blob/main/railvista/README.md) | [实机 / Screenshot](https://etherealnymph.github.io/web-games/railvista/assets/preview.jpg) |
| [潮汐战线 · Breakwater](https://etherealnymph.github.io/web-games/breakwater/index.html) | 单机四档难度，100 对 100，局域网 25 对 25 / Combined arms · [说明 / Guide](https://github.com/Etherealnymph/web-games/blob/main/breakwater/README.md) | [实机 / Screenshot](https://etherealnymph.github.io/web-games/breakwater/assets/preview.jpg) |
| [远空航线 · SkyArc](https://etherealnymph.github.io/web-games/skyarc/index.html) | 149 座机场，8 种任务，含城市突围与投弹跟随 / Global flight · [说明 / Guide](https://github.com/Etherealnymph/web-games/blob/main/skyarc/README.md) | [实机 / Screenshot](https://etherealnymph.github.io/web-games/skyarc/assets/interception.jpg) |
| [信号之旅 · Signal Journey](https://etherealnymph.github.io/web-games/signal-journey/index.html) | 第一人称走线与跨芯片传输 / Signal integrity · [说明 / Guide](https://github.com/Etherealnymph/web-games/blob/main/signal-journey/README.md) | [实机 / Screenshot](https://etherealnymph.github.io/web-games/signal-journey/assets/preview.jpg) |
| [芯片漫游 · SimQuest](https://etherealnymph.github.io/web-games/simquest/index.html) | 整板与芯片内部巡检 / 3D board and chip repairs · [128 个实验](https://etherealnymph.github.io/web-games/simquest/lab.html) · [说明 / Guide](https://github.com/Etherealnymph/web-games/blob/main/simquest/README.md) | [实机 / Screenshot](https://etherealnymph.github.io/web-games/simquest/assets/preview.jpg) |
| [WaferLab · 晶圆工坊](https://etherealnymph.github.io/web-education/hemt/index.html) | 第一人称晶圆实验 / First-person GaN HEMT lab | [WaferLab](https://github.com/Etherealnymph/web-education/blob/main/hemt/README.md) |
| [HumanBench](humanbench/index.html) | 27 题人脑算力测试 / 27-question cognitive quiz | [打开 / Open](humanbench/index.html) |
| [FolioNest](FolioNest/README.md) | 中英文离线朗读、跟手翻页、白板与 AI 找书 / Offline English and Mandarin narration, page curls and notes | [书库 / Library](FolioNest/index.html) |
| [LayerPin](tools/LayerPin.zip) | 内嵌浏览器与窗口置顶 / Pin a window and browse the web | [下载 / Download](portal/downloads.html#layerpin) |
| [InkRun 1.4.0](InkRun/README.md) | 全文或段落复制、朗读与编程 / Copy, listen and run code | [在线 / Web](inkrun-online/index.html) · [下载 / Download](portal/downloads.html#inkrun) |
| [Starbloom 2.2.1](https://github.com/Etherealnymph/web-games/blob/main/starbloom/README.md) | 自由操控坐骑或跟随动物，探索星环与月宫 / Steer or follow your mount through planetary rings | [漫游 / Explore](https://etherealnymph.github.io/web-games/starbloom/index.html) · [Windows](https://github.com/Etherealnymph/web-projects/releases/download/downloads-20261228/Starbloom-2.2.1.zip) |
| [PocketArcade](PocketArcade/README.md) | [通用版 3.0.0](https://etherealnymph.github.io/web-projects/portal/downloads.html#pocketarcade) · [平板版 3.0.0](https://etherealnymph.github.io/web-projects/portal/downloads.html#pocketarcade-tablet) / Universal and tablet builds | [游戏库 / Library](PocketArcade/web/index.html) · [下载 / Download](portal/downloads.html#pocketarcade) |
| [Field Drift](https://github.com/Etherealnymph/web-education/blob/main/field-drift/README.md) | E、D、B、H 场与截面采样 / 3D fields and probes · [Windows](tools/FieldDrift-2.0.0.zip) | [进入 / Explore](https://etherealnymph.github.io/web-education/field-drift/index.html) |
| [近月点 · Perilune](https://github.com/Etherealnymph/web-games/blob/main/lunar-descent/README.md) | 月球着陆与故障回溯 / Lunar landing and rewind | [试飞 / Fly](https://etherealnymph.github.io/web-games/lunar-descent/index.html) |
| [Riftwing](https://github.com/Etherealnymph/web-games/blob/main/riftwing/README.md) | 太空空战 / Space combat | [出击 / Play](https://etherealnymph.github.io/web-games/riftwing/index.html) |
| [AI 工具大全 · AI Directory](ai-tools/README.md) | 点击 Logo 直达 13 款 AI / 13 services by logo | [打开 / Visit](ai-tools/index.html) |
| [群岛前线 · Island Command](https://github.com/Etherealnymph/web-games/blob/main/island-command/README.md) | [中文](https://github.com/Etherealnymph/web-games/blob/main/island-command/README_CN.md) · [EN](https://github.com/Etherealnymph/web-games/blob/main/island-command/README_EN.md) | [演习 / Gameplay](https://etherealnymph.github.io/web-games/island-command/previews/islands.jpg) · [音频 / Audio](https://etherealnymph.github.io/web-games/island-command/previews/sound.wav) |
| [逐潮 · Tide Rush](https://github.com/Etherealnymph/web-games/blob/main/tide-rush/README.md) | [中文](https://github.com/Etherealnymph/web-games/blob/main/tide-rush/README_CN.md) · [EN](https://github.com/Etherealnymph/web-games/blob/main/tide-rush/README_EN.md) | [竞速 / Race](https://etherealnymph.github.io/web-games/tide-rush/previews/race.jpg) · [音频 / Audio](https://etherealnymph.github.io/web-games/tide-rush/previews/sound.wav) |
| [数感训练场 · Number Sense Trainer](https://github.com/Etherealnymph/web-education/blob/main/number-sense-trainer/README.md) | [中文](https://github.com/Etherealnymph/web-education/blob/main/number-sense-trainer/README_CN.md) · [EN](https://github.com/Etherealnymph/web-education/blob/main/number-sense-trainer/README_EN.md) | [开始训练 / Play](https://etherealnymph.github.io/web-education/number-sense-trainer/index.html) · [试听 / Audio](https://etherealnymph.github.io/web-education/number-sense-trainer/docs/preview.wav) |
| [课程中心 · Course Center](https://github.com/Etherealnymph/web-education/blob/main/courses/README.md) | [中文](https://github.com/Etherealnymph/web-education/blob/main/courses/README_CN.md) · [EN](https://github.com/Etherealnymph/web-education/blob/main/courses/README_EN.md) | [课程目录 / Subjects](https://etherealnymph.github.io/web-education/courses/index.html) |
| [模型库 · 3D Assets](https://github.com/Etherealnymph/web-games/blob/main/island-command/models/README.md) | [中文](https://github.com/Etherealnymph/web-games/blob/main/island-command/models/README_CN.md) · [EN](https://github.com/Etherealnymph/web-games/blob/main/island-command/models/README_EN.md) | [145 GLB](https://github.com/Etherealnymph/web-games/blob/main/island-command/models/manifest.json) · [ZIP](https://etherealnymph.github.io/web-games/island-command/models.zip) |

## 最近收录 · Recent additions

首页「项目目录」的 **最近收录** 汇集 42 个入口。页脚从北京时间 **2026-11-20 00:00** 起按秒显示本站运行时长。

The **最近收录** filter lists 42 recent additions. The footer shows elapsed time since **2026-11-20 00:00 UTC+8** and updates every second.

- [云岫列车 / RailVista](https://etherealnymph.github.io/web-games/railvista/index.html) · [潮汐战线 / Breakwater](https://etherealnymph.github.io/web-games/breakwater/index.html) · [远空航线 / SkyArc](https://etherealnymph.github.io/web-games/skyarc/index.html) · [信号之旅 / Signal Journey](https://etherealnymph.github.io/web-games/signal-journey/index.html) · [芯片漫游 / SimQuest](https://etherealnymph.github.io/web-games/simquest/index.html)
- [UESTC · Qingshuihe](https://etherealnymph.github.io/web-assets/uestc-campus/index.html) · [Zhuhai No. 1 High School](https://etherealnymph.github.io/web-assets/zhuhai-no1/index.html) · [HUST · Main campus](https://etherealnymph.github.io/web-assets/hust-coaster/index.html)
- [千里江山图](https://etherealnymph.github.io/web-assets/virworld/paintings.html?scroll=jiangshan) · [富春山居图](https://etherealnymph.github.io/web-assets/virworld/paintings.html?scroll=fuchun) · [洛神赋图](https://etherealnymph.github.io/web-assets/virworld/paintings.html?scroll=luoshen) · [清明上河图](https://etherealnymph.github.io/web-assets/virworld/paintings.html?scroll=qingming)
- [FolioNest](FolioNest/index.html) · [LayerPin](portal/downloads.html#layerpin)
- [晶圆工坊](https://etherealnymph.github.io/web-education/hemt/index.html) · [HumanBench](humanbench/index.html) · [InkRun 1.4.0](inkrun-online/index.html) · [Starbloom](https://etherealnymph.github.io/web-games/starbloom/index.html) · [Field Drift](https://etherealnymph.github.io/web-education/field-drift/index.html)
- [AI 工具大全 / AI Directory](ai-tools/README.md) · [近月点 / Perilune](https://github.com/Etherealnymph/web-games/blob/main/lunar-descent/README.md) · [Riftwing](https://github.com/Etherealnymph/web-games/blob/main/riftwing/README.md)
- [Rune Relay](PocketArcade/web/extra/runes.html) · [Hexbloom](PocketArcade/web/extra/hex.html)
- [Cellarium · 生命游戏](https://github.com/Etherealnymph/web-games/blob/main/cellarium/README.md) · [OrbitPix · 影像工作室](OrbitPix/README.md)
- [下载中心 / Downloads](portal/downloads.html) · [StreamHarbor](streamharbor/README.md)
- [票匣 · Invoice Studio](https://etherealnymph.github.io/web-projects/invoice-studio/) · [发票整理、凑票与寻宝 / Guide](invoice-studio/README.md)
- [AnalogIC · 观澜模拟集成电路](https://etherealnymph.github.io/analogic/index.html)
- [GTA Shenzhen · 深圳自由探索](https://gtashenzhen.com/?utmsource=threejs.cc&utm_medium=referral&utm_campaign=case_directory) · [漫游计划 · 上海陆家嘴](https://shanghai.kunkun1023.xyz/?utm_source=threejs.cc&utm_medium=referral&utm_campaign=case_directory) · [魔都 City · Modu City](https://modu.city/) · [tibo.dog · 小狗生存战](https://tibo.dog/)
- [学院师资库 / Faculty](https://etherealnymph.github.io/web-education/ic-faculty/index.html) · [大创招募 / Recruitment](https://etherealnymph.github.io/web-education/recruitment/index.html)
- [澜港 / Virworld](https://etherealnymph.github.io/web-assets/virworld/index.html) · [画卷之门 / Portal to Paintings](https://etherealnymph.github.io/web-assets/virworld/paintings.html) · [3D 模型库 / Model library](https://github.com/Etherealnymph/web-games/blob/main/island-command/models/README.md)
- [知集 / Campus Market](portal/local-services.html#campus-market) · [博客平台 / Blog](portal/local-services.html#blog-platform) · [A 股行情 / Stock Quote API](portal/local-services.html#stock-quote-api)

[本地启动指南 / Local setup](portal/local-services.html) · [Git 仓库协作工具 / Git tool](deploy-to-github/README.md) · [烽火山河 / Emberfall](https://github.com/Etherealnymph/web-games/blob/main/emberfall/README.md)

## 主题分区 · Sections

12 个分区，145 张卡片，按主链接去重后共 124 个项目。

12 sections with 145 cards and 124 distinct projects. Some projects appear in more than one section.

| 分区 · Section | 卡片数 · Cards | 说明 · Guides | 网页与源码 · Page and source |
| --- | --- | --- | --- |
| [芯片工作台 · Chip Workbench](portal/docs/sections/workbench/README.md) | 6 | [中文](portal/docs/sections/workbench/README_CN.md) · [EN](portal/docs/sections/workbench/README_EN.md) | [打开 / Visit](https://etherealnymph.github.io/web-projects/portal/workbench.html) · [`portal/workbench.html`](portal/workbench.html) |
| [个人项目 · Personal Projects](portal/docs/sections/personal-projects/README.md) | 2 | [中文](portal/docs/sections/personal-projects/README_CN.md) · [EN](portal/docs/sections/personal-projects/README_EN.md) | [打开 / Visit](https://etherealnymph.github.io/web-projects/portal/personal-projects.html) · [`portal/personal-projects.html`](portal/personal-projects.html) |
| [学习题库 · Study & Competitions](portal/docs/sections/learning-quiz/README.md) | 5 | [中文](portal/docs/sections/learning-quiz/README_CN.md) · [EN](portal/docs/sections/learning-quiz/README_EN.md) | [打开 / Visit](https://etherealnymph.github.io/web-projects/portal/learning-quiz.html) · [`portal/learning-quiz.html`](portal/learning-quiz.html) |
| [每日签到 · Daily Check-ins](portal/docs/sections/checkin/README.md) | 5 | [中文](portal/docs/sections/checkin/README_CN.md) · [EN](portal/docs/sections/checkin/README_EN.md) | [打开 / Visit](https://etherealnymph.github.io/web-projects/portal/checkin.html) · [`portal/checkin.html`](portal/checkin.html) |
| [论坛社区 · Engineering Community](portal/docs/sections/forum/README.md) | 6 | [中文](portal/docs/sections/forum/README_CN.md) · [EN](portal/docs/sections/forum/README_EN.md) | [打开 / Visit](https://etherealnymph.github.io/web-projects/portal/forum.html) · [`portal/forum.html`](portal/forum.html) |
| [本地项目 · Local Projects](portal/docs/sections/projects/README.md) | 49 | [中文](portal/docs/sections/projects/README_CN.md) · [EN](portal/docs/sections/projects/README_EN.md) | [打开 / Visit](https://etherealnymph.github.io/web-projects/portal/projects.html) · [`portal/projects.html`](portal/projects.html) |
| [游戏分区 · Games](portal/docs/sections/games/README.md) | 29 | [中文](portal/docs/sections/games/README_CN.md) · [EN](portal/docs/sections/games/README_EN.md) | [打开 / Visit](https://etherealnymph.github.io/web-projects/portal/games.html) · [`portal/games.html`](portal/games.html) |
| [景点 · Campuses and paintings](portal/docs/sections/sights/README.md) | 7 | [中文](portal/docs/sections/sights/README_CN.md) · [EN](portal/docs/sections/sights/README_EN.md) | [打开 / Visit](https://etherealnymph.github.io/web-projects/portal/sights.html) · [`portal/sights.html`](portal/sights.html) |
| [书籍分区 · Books](portal/docs/sections/books/README.md) | 5 | [中文](portal/docs/sections/books/README_CN.md) · [EN](portal/docs/sections/books/README_EN.md) | [打开 / Visit](https://etherealnymph.github.io/web-projects/portal/books.html) · [`portal/books.html`](portal/books.html) |
| [AI 分区 · AI Tools & Services](portal/docs/sections/ai/README.md) | 17 | [中文](portal/docs/sections/ai/README_CN.md) · [EN](portal/docs/sections/ai/README_EN.md) | [打开 / Visit](https://etherealnymph.github.io/web-projects/portal/ai.html) · [`portal/ai.html`](portal/ai.html) |
| [电子设计 · Electronic Design](portal/docs/sections/eda/README.md) | 11 | [中文](portal/docs/sections/eda/README_CN.md) · [EN](portal/docs/sections/eda/README_EN.md) | [打开 / Visit](https://etherealnymph.github.io/web-projects/portal/eda.html) · [`portal/eda.html`](portal/eda.html) |
| [模块资料 · Board & Module Guides](portal/docs/sections/modules/README.md) | 3 | [中文](portal/docs/sections/modules/README_CN.md) · [EN](portal/docs/sections/modules/README_EN.md) | [打开 / Visit](https://etherealnymph.github.io/web-projects/portal/modules.html) · [`portal/modules.html`](portal/modules.html) |

## 更多资料 · More resources

- [项目清单与单页实验](README_CN.md) · [Full project and single-page index](README_EN.md)
- [门户维护 / Portal maintenance](portal/assets/README.md) · [原始说明 / Original notes](docs/README_ORIGINAL.md)
- [手机预览 / Mobile preview](portal/docs/guanlan-mobile.jpg) · [游戏分区 / Games preview](portal/docs/guanlan-games.jpg)

[Etherealnymph](https://github.com/Etherealnymph)
