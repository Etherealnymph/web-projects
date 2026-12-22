# 观澜 · Guanlan

[简体中文](README_CN.md) · [English](README_EN.md) · [GitHub Pages](https://etherealnymph.github.io/web-projects/) · [AnalogIC · 模拟集成电路](https://etherealnymph.github.io/analogic/index.html) · [分区索引 / Sections](portal/docs/sections/README.md)

**实验与造物** · 在观澜搭电路、做实验、复习课程，或用 InkRun 写代码。想换个节奏，可以在 Starbloom 骑青龙、访月宫、在 Field Drift 挑战磁场航线。

**Web Projects** · Build circuits, review coursework and write code with InkRun. Ride a dragon through Starbloom’s floating gardens or glide through magnetic fields in Field Drift.

[![观澜首页 · Guanlan portal in light mode](portal/docs/guanlan-day.jpg)](https://etherealnymph.github.io/web-projects/)

## 快速开始 · Quick start

在仓库根目录运行以下命令，然后打开 [本地首页](http://127.0.0.1:8123/)。

Run this command from the repository root, then open the [local portal](http://127.0.0.1:8123/).

```bash
python -m http.server 8123 --bind 127.0.0.1
```

首页、AI 工具大全、近月点和 Riftwing 都可直接打开各自的 `index.html`。管理课程和课件时，改用 [课程服务](courses/README.md)。

The homepage, AI directory, Perilune and Riftwing also open directly from their own `index.html` files. To manage courses and slides, use the [course server](courses/README_EN.md).

## 目录结构 · Project layout

[首页 / Home](index.html) · [分区页面 / Sections](portal/docs/sections/README.md) · [部署说明 / Deployment](docs/DEPLOY.md)

每个项目把入口、资源、源码和测试放在自己的目录里。门户分区位于 `portal/`，共用课程服务位于 `courses/`。使用旧书签时，在仓库根目录运行 `python courses/serve.py`。

Each project keeps its entry page, assets, source and tests together. The shared [route map](portal/assets/legacy.js) supports old addresses on GitHub Pages and in the course server.

## 下载中心 · Downloads

[打开下载中心 / Download Center](https://etherealnymph.github.io/web-projects/portal/downloads.html) · [本地页面 / Local page](portal/downloads.html) · [软件清单 / Packages](tools/README.md) · [SHA-256](tools/SHA256SUMS)

20 款软件中，6 款为 Android 版，10 款为 Windows 版，4 款同时支持两个平台。另有 4 份数学竞赛练习卷。

Choose from 6 Android apps, 10 Windows programs, 4 cross-platform packages and 4 math practice papers.

### OrbitPix 2.0 · Windows / Android / Web

[直接剪辑视频](OrbitPix/app/index.html#video) · [图片工作室](OrbitPix/app/index.html) · [使用说明](OrbitPix/使用说明.md) · [下载 / Download](portal/downloads.html#orbitpix)

多视频剪辑、章节页、双语字幕和五种内置配音可以离线使用。语音识别和在线翻译需配置兼容接口。

Trim, split and join videos, add title cards and bilingual captions, and export with five built-in voice presets. Speech recognition and online translation use a compatible API.

### InkRun 1.2.0 · Android

[安装包 / APK](portal/assets/downloads/InkRun-1.2.0.apk) · [完整包与源码 / ZIP](tools/InkRun-1.2.0.zip) · [使用说明 / Guide](InkRun/README.md) · [补全预览 / Preview](SuiteKit/previews/symbols.png) · [新建脚本 / Script types](SuiteKit/previews/scripts.png)

定义 `areaWidth` 和 `areaOf` 后输入 `area`，即可选择变量或函数。选中函数会补上括号，光标停在中间。括号和引号也支持自动配对。点“＋”可新建 **SH** 与 **BAT** 脚本，分别使用 LF 和 CRLF 换行。

Type a prefix to complete variable names, parameters or functions in the current file. Brackets and quotes pair automatically. Create and save Shell and Windows batch scripts on Android, then run them in their target environment.

## 重点项目 · Featured projects

| 项目 · Project | 说明 · Guides | 预览 · Preview |
| --- | --- | --- |
| [WaferLab · 晶圆工坊](hemt/index.html) | 第一人称晶圆实验 / First-person GaN HEMT lab | [WaferLab](hemt/README.md) |
| [HumanBench](humanbench/index.html) | 27 题人脑算力测试 / 27-question cognitive quiz | [打开 / Open](humanbench/index.html) |
| [InkRun 1.2.0](InkRun/README.md) | 离线代码补全与脚本编辑 / Offline code completion and script editing | [下载 / Download](portal/downloads.html#inkrun) |
| [Starbloom 2.1](starbloom/README.md) | 自由操控坐骑或跟随动物，探索星环与月宫 / Steer or follow your mount through planetary rings | [漫游 / Explore](starbloom/index.html) · [Windows](tools/Starbloom-2.1.0.zip) |
| [PocketArcade 2.3.1](PocketArcade/README.md) | 内置 Starbloom 2.1，在线游戏可在应用内或浏览器打开 / Includes Starbloom 2.1 and two ways to launch online games | [游戏库 / Library](PocketArcade/web/index.html) · [下载 / Download](portal/downloads.html#pocketarcade) |
| [Field Drift](field-drift/README.md) | 七条磁场航线与无尽飞行 / Seven routes and endless flight | [起飞 / Fly](field-drift/index.html) |
| [近月点 · Perilune](lunar-descent/README.md) | 月球着陆与故障回溯 / Lunar landing and rewind | [试飞 / Fly](lunar-descent/index.html) |
| [Riftwing](riftwing/README.md) | 太空空战 / Space combat | [出击 / Play](riftwing/index.html) |
| [AI 工具大全 · AI Directory](ai-tools/README.md) | 点击 Logo 直达 13 款 AI / 13 services by logo | [打开 / Visit](ai-tools/index.html) |
| [群岛前线 · Island Command](island-command/README.md) | [中文](island-command/README_CN.md) · [EN](island-command/README_EN.md) | [演习 / Gameplay](island-command/previews/islands.jpg) · [音频 / Audio](island-command/previews/sound.wav) |
| [逐潮 · Tide Rush](tide-rush/README.md) | [中文](tide-rush/README_CN.md) · [EN](tide-rush/README_EN.md) | [竞速 / Race](tide-rush/previews/race.jpg) · [音频 / Audio](tide-rush/previews/sound.wav) |
| [数感训练场 · Number Sense Trainer](number-sense-trainer/README.md) | [中文](number-sense-trainer/README_CN.md) · [EN](number-sense-trainer/README_EN.md) | [开始训练 / Play](number-sense-trainer/index.html) · [试听 / Audio](number-sense-trainer/docs/preview.wav) |
| [课程中心 · Course Center](courses/README.md) | [中文](courses/README_CN.md) · [EN](courses/README_EN.md) | [课程目录 / Subjects](courses/index.html) |
| [模型库 · 3D Assets](island-command/models/README.md) | [中文](island-command/models/README_CN.md) · [EN](island-command/models/README_EN.md) | [145 GLB](island-command/models/manifest.json) · [ZIP](island-command/models.zip) |

## 最近收录 · Recent additions

首页「项目目录」的 **最近收录** 汇集 28 个入口。页脚从北京时间 **2026-11-20 00:00** 起按秒显示本站运行时长。

The **最近收录** filter lists 28 recent additions. The footer shows elapsed time since **2026-11-20 00:00 UTC+8** and updates every second.

- [晶圆工坊](hemt/index.html) · [HumanBench](humanbench/index.html) · [InkRun 1.2.0](portal/downloads.html#inkrun) · [Starbloom](starbloom/index.html) · [Field Drift](field-drift/index.html)
- [AI 工具大全 / AI Directory](ai-tools/README.md) · [近月点 / Perilune](lunar-descent/README.md) · [Riftwing](riftwing/README.md)
- [Rune Relay](PocketArcade/web/extra/runes.html) · [Hexbloom](PocketArcade/web/extra/hex.html)
- [Cellarium · 生命游戏](cellarium/README.md) · [OrbitPix · 影像工作室](OrbitPix/README.md)
- [下载中心 / Downloads](portal/downloads.html) · [StreamHarbor](streamharbor/README.md)
- [票匣 · Invoice Studio](https://etherealnymph.github.io/web-projects/invoice-studio/) · [发票整理、凑票与寻宝 / Guide](invoice-studio/README.md)
- [AnalogIC · 观澜模拟集成电路](https://etherealnymph.github.io/analogic/index.html)
- [GTA Shenzhen · 深圳自由探索](https://gtashenzhen.com/?utmsource=threejs.cc&utm_medium=referral&utm_campaign=case_directory) · [漫游计划 · 上海陆家嘴](https://shanghai.kunkun1023.xyz/?utm_source=threejs.cc&utm_medium=referral&utm_campaign=case_directory) · [魔都 City · Modu City](https://modu.city/) · [tibo.dog · 小狗生存战](https://tibo.dog/)
- [学院师资库 / Faculty](ic-faculty/index.html) · [大创招募 / Recruitment](recruitment/index.html)
- [澜港 / Virworld](virworld/index.html) · [画卷之门 / Portal to Paintings](virworld/paintings.html) · [3D 模型库 / Model library](island-command/models/README.md)
- [知集 / Campus Market](portal/local-services.html#campus-market) · [博客平台 / Blog](portal/local-services.html#blog-platform) · [A 股行情 / Stock Quote API](portal/local-services.html#stock-quote-api)

[本地启动指南 / Local setup](portal/local-services.html) · [Git 仓库协作工具 / Git tool](deploy-to-github/README.md) · [烽火山河 / Emberfall](emberfall/README.md)

## 主题分区 · Sections

11 个分区，129 张卡片，按主链接去重后共 110 个项目。

11 sections with 129 cards and 110 distinct projects. Some projects appear in more than one section.

| 分区 · Section | 卡片数 · Cards | 说明 · Guides | 网页与源码 · Page and source |
| --- | --- | --- | --- |
| [芯片工作台 · Chip Workbench](portal/docs/sections/workbench/README.md) | 6 | [中文](portal/docs/sections/workbench/README_CN.md) · [EN](portal/docs/sections/workbench/README_EN.md) | [打开 / Visit](https://etherealnymph.github.io/web-projects/portal/workbench.html) · [`portal/workbench.html`](portal/workbench.html) |
| [个人项目 · Personal Projects](portal/docs/sections/personal-projects/README.md) | 2 | [中文](portal/docs/sections/personal-projects/README_CN.md) · [EN](portal/docs/sections/personal-projects/README_EN.md) | [打开 / Visit](https://etherealnymph.github.io/web-projects/portal/personal-projects.html) · [`portal/personal-projects.html`](portal/personal-projects.html) |
| [学习题库 · Study & Competitions](portal/docs/sections/learning-quiz/README.md) | 5 | [中文](portal/docs/sections/learning-quiz/README_CN.md) · [EN](portal/docs/sections/learning-quiz/README_EN.md) | [打开 / Visit](https://etherealnymph.github.io/web-projects/portal/learning-quiz.html) · [`portal/learning-quiz.html`](portal/learning-quiz.html) |
| [每日签到 · Daily Check-ins](portal/docs/sections/checkin/README.md) | 5 | [中文](portal/docs/sections/checkin/README_CN.md) · [EN](portal/docs/sections/checkin/README_EN.md) | [打开 / Visit](https://etherealnymph.github.io/web-projects/portal/checkin.html) · [`portal/checkin.html`](portal/checkin.html) |
| [论坛社区 · Engineering Community](portal/docs/sections/forum/README.md) | 6 | [中文](portal/docs/sections/forum/README_CN.md) · [EN](portal/docs/sections/forum/README_EN.md) | [打开 / Visit](https://etherealnymph.github.io/web-projects/portal/forum.html) · [`portal/forum.html`](portal/forum.html) |
| [本地项目 · Local Projects](portal/docs/sections/projects/README.md) | 47 | [中文](portal/docs/sections/projects/README_CN.md) · [EN](portal/docs/sections/projects/README_EN.md) | [打开 / Visit](https://etherealnymph.github.io/web-projects/portal/projects.html) · [`portal/projects.html`](portal/projects.html) |
| [游戏分区 · Games](portal/docs/sections/games/README.md) | 24 | [中文](portal/docs/sections/games/README_CN.md) · [EN](portal/docs/sections/games/README_EN.md) | [打开 / Visit](https://etherealnymph.github.io/web-projects/portal/games.html) · [`portal/games.html`](portal/games.html) |
| [书籍分区 · Books](portal/docs/sections/books/README.md) | 3 | [中文](portal/docs/sections/books/README_CN.md) · [EN](portal/docs/sections/books/README_EN.md) | [打开 / Visit](https://etherealnymph.github.io/web-projects/portal/books.html) · [`portal/books.html`](portal/books.html) |
| [AI 分区 · AI Tools & Services](portal/docs/sections/ai/README.md) | 17 | [中文](portal/docs/sections/ai/README_CN.md) · [EN](portal/docs/sections/ai/README_EN.md) | [打开 / Visit](https://etherealnymph.github.io/web-projects/portal/ai.html) · [`portal/ai.html`](portal/ai.html) |
| [电子设计 · Electronic Design](portal/docs/sections/eda/README.md) | 11 | [中文](portal/docs/sections/eda/README_CN.md) · [EN](portal/docs/sections/eda/README_EN.md) | [打开 / Visit](https://etherealnymph.github.io/web-projects/portal/eda.html) · [`portal/eda.html`](portal/eda.html) |
| [模块资料 · Board & Module Guides](portal/docs/sections/modules/README.md) | 3 | [中文](portal/docs/sections/modules/README_CN.md) · [EN](portal/docs/sections/modules/README_EN.md) | [打开 / Visit](https://etherealnymph.github.io/web-projects/portal/modules.html) · [`portal/modules.html`](portal/modules.html) |

## 更多资料 · More resources

- [项目清单与单页实验](README_CN.md) · [Full project and single-page index](README_EN.md)
- [门户维护 / Portal maintenance](portal/assets/README.md) · [原始说明 / Original notes](docs/README_ORIGINAL.md)
- [手机预览 / Mobile preview](portal/docs/guanlan-mobile.jpg) · [游戏分区 / Games preview](portal/docs/guanlan-games.jpg)

[Etherealnymph](https://github.com/Etherealnymph)
