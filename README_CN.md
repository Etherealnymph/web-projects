# 观澜 · 实验与造物

本地运行时请将本仓库与 [web-games](https://github.com/Etherealnymph/web-games)、[web-education](https://github.com/Etherealnymph/web-education)、[web-assets](https://github.com/Etherealnymph/web-assets) 放在同一级目录。[四站发布指南](docs/SITES.md) · [软件发行包](https://github.com/Etherealnymph/web-projects/releases)

**简体中文** · [English](README_EN.md) · [概览](README.md) · [GitHub Pages](https://etherealnymph.github.io/web-projects/) · [仓库](https://github.com/Etherealnymph/web-projects)

在浏览器里搭建电路、比较仿真结果、复习课程或运行 3D 游戏。第一次访问时，可以从[游戏分区](portal/docs/sections/games/README_CN.md)、[芯片工作台](portal/docs/sections/workbench/README_CN.md)或[学习题库](portal/docs/sections/learning-quiz/README_CN.md)开始。

[![新版首页](portal/docs/guanlan-day.jpg)](https://etherealnymph.github.io/web-projects/)

## 本地运行

下载仓库并保留目录结构。在根目录运行以下命令，用浏览器打开 [首页](http://127.0.0.1:8123/)。

```bash
python ../web-education/courses/serve.py
```

- 双击 `index.html` 即可**浏览首页和分区**。《逐潮》和《群岛前线》均可离线运行，需要支持 WebGL 2 并开启硬件加速。
- 部分实验通过 HTTP 加载 ES 模块、WebAssembly 或 JSON 数据。要**上传课件或创建课程**，使用上面的本地服务。
- 论坛、签到和在线工具链接到外站。[博客](blog-platform/README_CN.md)和[行情服务](stock-quote-api/README_CN.md)需要**单独运行后端**。

五款游戏都能直接打开各自的 `index.html`。《云岫列车》《潮汐战线》《远空航线》《信号之旅》和《芯片漫游》需要 WebGL。练习电路仿真可先看 [瞬态分析](https://etherealnymph.github.io/web-games/simquest/lab.html#tran)，再切到 [参数扫描](https://etherealnymph.github.io/web-games/simquest/lab.html#step) 比较三条曲线。还可以用 [联动扫描](https://etherealnymph.github.io/web-games/simquest/lab.html#steptran) 同时配置两条语句。

《潮汐战线》的 25 对 25 房间需要单独启动 [Node.js 房间服务](https://github.com/Etherealnymph/web-games/blob/main/breakwater/README.md)。在 `breakwater` 目录依次运行 `npm ci` 和 `npm start`，然后打开 [本机房间](http://127.0.0.1:8194/)。要让同一可信局域网里的队友加入，请把最后的启动命令换成 `npm run lan`，进入终端列出的局域网地址。

## 目录结构

- [首页](index.html)连接 [12 个分区](portal/docs/sections/README_CN.md)。分区页面放在 `portal/`，项目清单和导航脚本放在 [portal/assets](portal/assets/README_CN.md)。
- 每个项目的页面、资源、配置和测试放在同一目录。例如[数感训练场](https://etherealnymph.github.io/web-education/number-sense-trainer/index.html)包含构建脚本，[怒海争锋](https://github.com/Etherealnymph/web-games/blob/main/seawar/README.md)包含联机配置和测试，[DS-2000](https://etherealnymph.github.io/web-education/ds-2000/index.html)包含[频谱版](https://etherealnymph.github.io/web-education/ds-2000/fft.html)。
- GitHub Pages 和 `python ../web-education/courses/serve.py` 共用[旧网址对照表](portal/assets/legacy.js)。直接双击文件或使用普通静态服务器时，请从首页使用新路径。站内收藏和最近访问会自动匹配新地址。
- 发布前请查看[静态导出](docs/PAGES.md)和[仓库协作](docs/DEPLOY.md)。Windows 用户可下载 [GitHub Deploy](https://github.com/Etherealnymph/web-projects/releases/download/downloads-20261228/deploy-to-github.zip)，完整解压后打开。

## 找项目和保存进度

按 **Ctrl + K** 或 **⌘ K**，输入项目名或关键词，用方向键选择并回车。分区页支持分类筛选，搜索地址可直接分享。点卡片的书签，在首页「我的空间」查看收藏与最近打开。

主题、收藏和进度保存在当前浏览器。更换浏览器、设备或访问地址前，从 [课程中心](https://github.com/Etherealnymph/web-education/blob/main/courses/README_CN.md) 导出进度。游戏记录和札记正文单独保存。

## 下载中心

[下载中心](https://etherealnymph.github.io/web-projects/portal/downloads.html)提供 6 款 Android 应用、5 款双端软件、11 款 Windows 程序、3 个 Codex 技能包及 4 份数学竞赛练习卷。可查看[软件清单](tools/README.md)及 [ZIP 校验值](tools/SHA256SUMS)。

**保留数据更新**　22 款软件都可以从设置中「检查更新」。第一次请覆盖安装带有该按钮的版本。Android 或兼容 APK 的鸿蒙设备可在线下载，也可选本地 APK。确认应用、签名和版本匹配后按系统提示更新。遇到签名不符，请保留原安装和数据。Windows 便携版请先保存工作，点击「退出后安装」再正常关闭软件。网页端会在确认后刷新。

[更新说明](SuiteKit/README.md) · [升级实测](SuiteKit/VERIFICATION.md) · [静态发布与容量检查](docs/PAGES.md) · [图标一览](SuiteKit/icons.png)

### FolioNest 1.2.0

[打开书库](FolioNest/index.html) · [Windows 与 Android](https://github.com/Etherealnymph/web-projects/releases/download/packages-068cfcdd8d2e33b5/FolioNest-1-2-0-712b9fd89317647b.zip) · [直接安装 APK](https://github.com/Etherealnymph/web-projects/releases/download/packages-068cfcdd8d2e33b5/FolioNest-1-2-0-9eed612d9119d949.apk) · [操作指南](FolioNest/README.md) · [验证记录](FolioNest/VERIFICATION.md)

[试听中英混读](SuiteKit/previews/FolioNest-1.2.0.wav) · [试听英文男声](SuiteKit/previews/FolioNest-English-M2-1.2.0.wav)

内置双语朗读可离线使用，英文按句连读，中文根据上下文处理多音词、轻声和变调。中英混排自动切换，支持跨章听书、朗读选文和调节句间停顿。仿真翻页跟随手指。平板书架改为紧凑网格，设置独占一页。白板可收起工具栏，笔记可插入音视频、录音和时间标记，并将它们打包为 ZIP 备份。

1. 点「图书馆」旁的加号，建目录并导入书籍或课件。Windows 和 Android 默认在校验新文件、解析并保存记录后才移除原件。也可以选择保留原件。能安装 APK 的鸿蒙平板用安卓版。网页书库保存在当前浏览器，始终保留原件。
2. 忘了书名，点「AI 找书」描述片段，例如“我读过一本讲黄鹂筑巢的书”。点目录名可定位书架，点页码直接读原文。默认离线搜索，齿轮中可填写 HTTPS 接口、模型与 API Key。连接后会向所选服务发送问题和候选摘录。密钥仅在当前会话有效。
3. 用「跨书对读」对照两本书的原文，或双开 PDF 与点阵白板。扫描课件可以本机识字、校对并加入检索。安装版自动在书旁保存笔记副本，支持导出 Markdown、TXT、PDF、PNG 和 JSON。旧版 DOC 和 PPT 主要读取文字。

### LayerPin

[LayerPin 1.1.1](portal/downloads.html#layerpin) 可以直接浏览网址。内嵌窗口有独立置顶开关，也能把当前页交给系统浏览器。

### PocketArcade 3.0.0 与 Starbloom 2.2.1

[游戏库](PocketArcade/web/index.html) · [通用版 3.0.0](https://etherealnymph.github.io/web-projects/portal/downloads.html#pocketarcade) · [Starbloom 网页](https://etherealnymph.github.io/web-games/starbloom/index.html) · [Windows 版](https://github.com/Etherealnymph/web-projects/releases/download/downloads-20261228/Starbloom-2.2.1.zip)

[平板版 3.0.0](https://etherealnymph.github.io/web-projects/portal/downloads.html#pocketarcade-tablet)保留白底图标。两版都加入了《雾港行动》《烬雪行》《云海战旗》和九项试炼。通用版有 104 款离线游戏，平板版有 103 款。

PocketArcade 通用版的 55 个在线入口和平板版的 54 个在线入口支持应用内和默认浏览器两种方式，封面点击偏好可在设置中保存。点「本机玩」也能离线进入 Starbloom。按 M 打开星图，F 骑乘或读故事，V 切换视角，R 切换跟随动物与自由操控。手机用左滑杆转向和升降，右滑杆调速，可以悬停。飞行、动物与人物速度可分别调整。

### OrbitPix 2.1.1

[视频剪辑](OrbitPix/app/index.html#video) · [使用说明](OrbitPix/使用说明.md) · [下载中心](portal/downloads.html#orbitpix)

离线识别照片和视频画面中的中英文，按时间整理字幕，校对后导出 TXT、Markdown、SRT 或 VTT。语音转写需另接兼容接口。

导入多个视频，按播放头拆分、重排和变速，插入封面、章节页与片尾。支持双语字幕、五种离线配音、原声替换和按片段导出 ZIP。语音识别和在线翻译可接入兼容接口。

### InkRun 1.4.0

[在线运行](inkrun-online/index.html) · [部署后的网址](https://etherealnymph.github.io/web-projects/inkrun-online/index.html)

标签、最近文件和书架按文件名 A–Z 自然排序。编辑器和阅读页都支持复制全文、复制当前段落、离线朗读、暂停和调速。阅读时可按章节跳转、查找和恢复进度。切回编辑器就能写 Markdown。打开本地网页时，一并选择关联的样式、脚本和图片，保留相对目录。

[下载 APK](https://github.com/Etherealnymph/web-projects/releases/download/downloads-20261228/InkRun-1.4.0.apk) · [下载完整包与源码](https://github.com/Etherealnymph/web-projects/releases/download/downloads-20261228/InkRun-1.4.0.zip) · [操作指南](InkRun/README.md) · [中文函数补全](SuiteKit/previews/symbols-zh.png) · [脚本类型](SuiteKit/previews/scripts.png)

1. 在当前文件定义 `areaWidth` 和 `areaOf`，输入 `area`，选择变量或函数。点 `areaOf()` 后光标停在括号之间。已有的参数会保留，中文名称也可以补全。
2. 在键盘或快捷栏输入左括号、引号，右半边会自动出现。选中文字再输入，可将选区包住。代码补全与自动配对可以分别关闭。
3. 点“＋”选择 SH 或 BAT。新建的 Shell 脚本使用 LF，Windows 批处理使用 CRLF。已有文件保留原换行。脚本可在手机上编辑、保存，再交给对应的系统运行。

## [景点](portal/sights.html)

[电子科技大学](https://etherealnymph.github.io/web-assets/uestc-campus/index.html) · [珠海一中](https://etherealnymph.github.io/web-assets/zhuhai-no1/index.html) · [华中科技大学](https://etherealnymph.github.io/web-assets/hust-coaster/index.html) · [操作与资料](portal/docs/sections/sights/README_CN.md)

[千里江山图](https://etherealnymph.github.io/web-assets/virworld/paintings.html?scroll=jiangshan) · [富春山居图](https://etherealnymph.github.io/web-assets/virworld/paintings.html?scroll=fuchun) · [洛神赋图](https://etherealnymph.github.io/web-assets/virworld/paintings.html?scroll=luoshen) · [清明上河图](https://etherealnymph.github.io/web-assets/virworld/paintings.html?scroll=qingming)

**三所校园，四幅画，90 站。** 空格启停，G 预约下一站缓停下车，再按取消。N 切换循环或单圈，Y 选天气，I 进屋，U 放飞无人机。校园按 M 指路。画境按 O 对照原卷，可在推荐构图和自己的取景间切换。泛舟时拖动环顾，C 切换跟船。用 WebGL 2 浏览器双击入口即可游览，保留同级 [campus-ride](https://github.com/Etherealnymph/web-assets/blob/main/campus-ride/README.md) 目录。

[清水河北部宿舍区](https://etherealnymph.github.io/web-assets/uestc-campus/index.html?mode=ride&t=159&play=1) · [西南角](https://etherealnymph.github.io/web-assets/uestc-campus/index.html?mode=ride&t=265&play=1) · [校园线路与测试](https://github.com/Etherealnymph/web-assets/blob/main/campus-ride/README.md) · [雨中泛舟](https://etherealnymph.github.io/web-assets/virworld/paintings.html?scroll=fuchun&mode=boat&stop=2&weather=3) · [画境逐站导览](https://github.com/Etherealnymph/web-assets/blob/main/virworld/SCROLLS.md)

## 最近收录

在首页「项目目录」选择 **最近收录**，可翻页查看 42 个入口。页脚的「本站已运行」从北京时间 **2026 年 11 月 20 日零点** 起算，按当前时间显示累计天、时、分、秒。刷新或切换设备后继续使用同一起点。

直接双击首页时，需要 HTTP 的新增页面会先打开[本地启动指南](portal/local-services.html)。通过静态服务访问首页即可直接进入这些页面。知集、博客平台和 A 股行情后端各有单独的服务。

[小队三段突破](https://etherealnymph.github.io/web-games/breakwater/index.html#push) · [纽约上空突围](https://etherealnymph.github.io/web-games/skyarc/index.html#escape) · [1.2 试玩与对比](portal/docs/sections/games/scenery-test.md)

[手动发车](https://etherealnymph.github.io/web-games/railvista/index.html?new=1) · [站台漫步](https://etherealnymph.github.io/web-games/railvista/index.html?route=guinan&train=cr400bf&start=1&view=2&hour=8) · [蒸汽司炉](https://etherealnymph.github.io/web-games/railvista/index.html?route=mist&train=night&view=2&hour=7&start=1) · [京沪高速巡航](https://etherealnymph.github.io/web-games/railvista/index.html?route=city&train=cr400bfb&view=2&long=1&hour=9&mode=0) · [云岫列车 1.1 试驾](https://github.com/Etherealnymph/web-games/blob/main/railvista/DRIVE-TEST.md) · [海岸车窗](https://etherealnymph.github.io/web-games/railvista/index.html?route=sea&train=express&view=3&mode=1) · [精准停靠](https://etherealnymph.github.io/web-games/railvista/index.html?route=mist&train=steam&mode=3&view=2) · [全线值乘](https://etherealnymph.github.io/web-games/railvista/index.html?route=jingzhang&train=cr400bfc&mode=4&through=1) · [敌机拦截](https://etherealnymph.github.io/web-games/skyarc/index.html#intercept) · [靶场投弹](https://etherealnymph.github.io/web-games/skyarc/index.html#strike)

《潮汐战线》单机默认「轻松」，进入战斗后按 Esc 也能换到「训练」或其他难度。 从 [夜间抢滩](https://etherealnymph.github.io/web-games/breakwater/index.html#beach)、[航母起飞](https://etherealnymph.github.io/web-games/breakwater/index.html#carrier)、[炮车齐射](https://etherealnymph.github.io/web-games/breakwater/index.html#barrage) 或 [纽约巡航](https://etherealnymph.github.io/web-games/skyarc/index.html#manhattan) 开始。打开预设后可先改参数，再点主按钮进入。 [列车、战场与飞行实测](portal/docs/sections/games/field-test.md) · [初版实测报告](portal/docs/sections/games/verification.md) · [128 关语句速查](https://github.com/Etherealnymph/web-games/blob/main/simquest/COMMANDS.md)

| 项目 | 用途 | 入口 |
| --- | --- | --- |
| [云岫列车 · RailVista](https://etherealnymph.github.io/web-games/railvista/index.html) | 在 20 条中国大陆铁路上选择 40 套编组。12 个机位共用驾驶台，手动发车，回中惰行或按 E 定速，进站后可下车走走。沿线可收集 264 枚车站印章。 | [说明](https://github.com/Etherealnymph/web-games/blob/main/railvista/README.md) |
| [潮汐战线 · Breakwater](https://etherealnymph.github.io/web-games/breakwater/index.html) | 选择难度，率小队逐段推进，调坦克支援或从航母起飞。单机 100 对 100，局域网 25 对 25。 | [说明](https://github.com/Etherealnymph/web-games/blob/main/breakwater/README.md) |
| [远空航线 · SkyArc](https://etherealnymph.github.io/web-games/skyarc/index.html) | 149 座机场、4 款机型、8 种任务。巡航看地标，或从城市上空突围，跟随投弹小窗观察落点。 | [说明](https://github.com/Etherealnymph/web-games/blob/main/skyarc/README.md) |
| [信号之旅 · Signal Journey](https://etherealnymph.github.io/web-games/signal-journey/index.html) | 第一人称穿行 PCB，放置磁珠、运放与电阻抑制串扰。通过 ADC 判决，锁定频率，在射频窗口跃向接收芯片。 | [说明](https://github.com/Etherealnymph/web-games/blob/main/signal-journey/README.md) |
| [芯片漫游 · SimQuest](https://etherealnymph.github.io/web-games/simquest/index.html) | 在三维 PCB 和芯片内排查电路故障，切换信号、热成像与分层视图。另含 128 个仿真实验。 | [说明](https://github.com/Etherealnymph/web-games/blob/main/simquest/README.md) |
| [电子科技大学 · 清水河上空](https://etherealnymph.github.io/web-assets/uestc-campus/index.html) | 26 站 · 8.62 km · 05:13 | [说明](https://github.com/Etherealnymph/web-assets/blob/main/uestc-campus/README.md) |
| [珠海市第一中学 · 凤凰山下](https://etherealnymph.github.io/web-assets/zhuhai-no1/index.html) | 14 站 · 2.61 km · 02:33 | [说明](https://github.com/Etherealnymph/web-assets/blob/main/zhuhai-no1/README.md) |
| [华中科技大学 · 环华科过山车](https://etherealnymph.github.io/web-assets/hust-coaster/index.html) | 17 站 · 7.34 km · 03:55 | [说明](https://github.com/Etherealnymph/web-assets/blob/main/hust-coaster/README.md) |
| [千里江山图](https://etherealnymph.github.io/web-assets/virworld/paintings.html?scroll=jiangshan) | 青绿山水、水磨和桥亭 · 7 站 | [乘车](https://etherealnymph.github.io/web-assets/virworld/paintings.html?scroll=jiangshan&mode=ride&play=1) · [说明](https://github.com/Etherealnymph/web-assets/blob/main/virworld/SCROLLS.md) |
| [富春山居图](https://etherealnymph.github.io/web-assets/virworld/paintings.html?scroll=fuchun) | 渔筏、浅滩和疏林 · 8 站 | [乘车](https://etherealnymph.github.io/web-assets/virworld/paintings.html?scroll=fuchun&mode=ride&play=1) · [说明](https://github.com/Etherealnymph/web-assets/blob/main/virworld/SCROLLS.md) |
| [洛神赋图](https://etherealnymph.github.io/web-assets/virworld/paintings.html?scroll=luoshen) | 洛水初逢、云车和楼船 · 8 站 | [乘车](https://etherealnymph.github.io/web-assets/virworld/paintings.html?scroll=luoshen&mode=ride&play=1) · [说明](https://github.com/Etherealnymph/web-assets/blob/main/virworld/SCROLLS.md) |
| [清明上河图](https://etherealnymph.github.io/web-assets/virworld/paintings.html?scroll=qingming) | 汴河、虹桥和两家店铺 · 10 站 | [乘车](https://etherealnymph.github.io/web-assets/virworld/paintings.html?scroll=qingming&mode=ride&play=1) · [说明](https://github.com/Etherealnymph/web-assets/blob/main/virworld/SCROLLS.md) |
| [WaferLab · 晶圆工坊](https://etherealnymph.github.io/web-education/hemt/index.html) | 在三维洁净室制作氮化镓晶体管，测量转移和输出特性。 | [WaferLab](https://github.com/Etherealnymph/web-education/blob/main/hemt/README.md) |
| [HumanBench · 人脑算力测试](humanbench/index.html) | 完成 27 道题，生成六维报告，查看逐题解析。 | [离线版](humanbench/outputs/20261222-humanbench/Humanbench.html) |
| [FolioNest](FolioNest/index.html) | 离线听书、跟手翻页和 AI 找书。支持紧凑书架、分层白板与随页录音。 | [打开](https://etherealnymph.github.io/web-projects/FolioNest/index.html) · [说明](FolioNest/README.md) |
| [InkRun · 文档与代码编辑器](inkrun-online/index.html) | 按文件名 A–Z 排序，一键复制全文或段落，离线朗读、写 Markdown、预览网页和运行代码。 | [打开](https://etherealnymph.github.io/web-projects/inkrun-online/index.html) · [说明](InkRun/README.md) |
| [LayerPin](portal/downloads.html#layerpin) | 固定任意窗口，在可独立置顶的内嵌浏览器中查看网页。 | [打开](https://etherealnymph.github.io/web-projects/portal/downloads.html#layerpin) · [说明](tools/README.md) |
| [Starbloom](https://etherealnymph.github.io/web-games/starbloom/index.html) | 骑乘青龙、凤凰等十二种坐骑，可跟随动物或用双滑杆自由飞行，探访星环、月宫与六段神话。 | [打开](https://etherealnymph.github.io/web-games/starbloom/index.html) · [说明](https://github.com/Etherealnymph/web-games/blob/main/starbloom/README.md) |
| [Field Drift](https://etherealnymph.github.io/web-education/field-drift/index.html) | 三维探测 E、D、B、H 矢量场、记录截面读数，挑战七组电磁任务。 | [打开](https://etherealnymph.github.io/web-education/field-drift/index.html) · [说明](https://github.com/Etherealnymph/web-education/blob/main/field-drift/README.md) |
| [AI 工具大全](ai-tools/index.html) | 点击品牌图标直达 9 款国内、4 款国际 AI，含 MiniMax 国内版和 GLM。 | [打开](https://etherealnymph.github.io/web-projects/ai-tools/index.html) · [说明](ai-tools/README.md) |
| [近月点 · PERILUNE](https://etherealnymph.github.io/web-games/lunar-descent/index.html) | 驾驶登月舱挑战危海救援，回到故障前调整推力再试。 | [打开](https://etherealnymph.github.io/web-games/lunar-descent/index.html) · [说明](https://github.com/Etherealnymph/web-games/blob/main/lunar-descent/README.md) |
| [Rune Relay](PocketArcade/web/extra/runes.html) | 切换符文规则，破解八道机关。 | [打开](https://etherealnymph.github.io/web-projects/PocketArcade/web/extra/runes.html) · [说明](PocketArcade/README.md) |
| [Hexbloom](PocketArcade/web/extra/hex.html) | 在六角花园布置种子，争夺花心。 | [打开](https://etherealnymph.github.io/web-projects/PocketArcade/web/extra/hex.html) · [说明](PocketArcade/README.md) |
| [Riftwing](https://etherealnymph.github.io/web-games/riftwing/index.html) | 在行星环中追击敌机、拦截鱼雷，挑战旗舰。 | [打开](https://etherealnymph.github.io/web-games/riftwing/index.html) · [说明](https://github.com/Etherealnymph/web-games/blob/main/riftwing/README.md) |
| [Cellarium · 生命游戏](https://etherealnymph.github.io/web-games/cellarium/index.html) | 并排比较两种细胞演化规则，沿种群曲线回到任意一代。 | [打开](https://etherealnymph.github.io/web-games/cellarium/index.html) · [说明](https://github.com/Etherealnymph/web-games/blob/main/cellarium/README.md) |
| [OrbitPix · 影像工作室](OrbitPix/app/index.html) | 离线提取照片、视频中的文字。剪辑、拼接视频，插入封面，生成双语字幕和离线配音。支持照片建模、抠图、修补和放大。 | [打开](https://etherealnymph.github.io/web-projects/OrbitPix/app/index.html) · [说明](OrbitPix/README.md) |
| [下载中心](portal/downloads.html) | 下载 22 款软件、3 个技能包和 4 份数学竞赛练习卷，按平台选择安装包或源码。 | [打开](https://etherealnymph.github.io/web-projects/portal/downloads.html) · [说明](tools/README.md) |
| [StreamHarbor](portal/downloads.html#streamharbor) | 在 Windows 或 Android 上解析视频链接，下载到本机。 | [打开](https://etherealnymph.github.io/web-projects/portal/downloads.html#streamharbor) · [说明](streamharbor/README.md) |
| [票匣 · 发票工作台](invoice-studio/index.html) | 读取本机 PDF 发票，批量命名、按限额凑票，按已报销金额反查未报销组合。 | [打开](https://etherealnymph.github.io/web-projects/invoice-studio/) · [说明](invoice-studio/README.md) |
| AnalogIC · 观澜模拟集成电路 | 在观澜子站浏览模拟 IC 工程和 Cadence 前仿真报告，检索电路图与论文，进入 CircuitJS 做实验。 | [进入子站](https://etherealnymph.github.io/analogic/index.html) |
| GTA Shenzhen · 深圳自由探索 | 在深圳街头驾车，或飞到高处俯瞰城市天际线。 | [gtashenzhen.com](https://gtashenzhen.com/?utmsource=threejs.cc&utm_medium=referral&utm_campaign=case_directory) |
| 漫游计划 · 上海陆家嘴 | 漫游按真实比例还原的陆家嘴，登上 546 米高的上海中心观光厅。 | [shanghai.kunkun1023.xyz](https://shanghai.kunkun1023.xyz/?utm_source=threejs.cc&utm_medium=referral&utm_campaign=case_directory) |
| 魔都 City · Modu City | 在上海开放世界里探索外滩、陆家嘴和南京路，体验城市生活。 | [modu.city](https://modu.city/) |
| tibo.dog · 小狗生存战 | 带领小狗伙伴移动、冲刺，躲开成群的敌人，坚持 15 分钟。 | [tibo.dog](https://tibo.dog/) |
| [澜港 · Virworld](https://etherealnymph.github.io/web-assets/virworld/index.html) | 在滨水城市步行、驾驶和飞行，穿过澄江跨海桥，登上观景厅拍摄明信片。 | [打开](https://etherealnymph.github.io/web-assets/virworld/index.html) · [说明](https://github.com/Etherealnymph/web-assets/blob/main/virworld/README.md) |
| [画卷之门 · Virworld](https://etherealnymph.github.io/web-assets/virworld/paintings.html) | 乘云轨游览四幅画，33 站可预约下车。切换七种天气，步行、进屋、泛舟、航拍或对照原卷。 | [打开](https://etherealnymph.github.io/web-assets/virworld/paintings.html) · [说明](https://github.com/Etherealnymph/web-assets/blob/main/virworld/README.md) |
| [集成电路学院师资库](https://etherealnymph.github.io/web-education/ic-faculty/index.html) | 按姓名、研究方向、课程和招生专业检索电子科技大学集成电路学院教师，收藏并对比导师。 | [打开](https://etherealnymph.github.io/web-education/ic-faculty/index.html) |
| [模拟 IC 大创招募](https://etherealnymph.github.io/web-education/recruitment/index.html) | 查看电子科技大学 2027 大创项目的研究方向、岗位要求和历次招募记录。 | [打开](https://etherealnymph.github.io/web-education/recruitment/index.html) |
| [群岛前线 · 3D 模型库](https://etherealnymph.github.io/web-games/island-command/models/index.html) | 预览和下载 145 个 GLB，按分类和阵营筛选单兵、无人编队、设施、桥梁与地图。 | [打开](https://etherealnymph.github.io/web-games/island-command/models/index.html) · [说明](https://github.com/Etherealnymph/web-games/blob/main/island-command/models/README_CN.md) |
| [知集 · 校园经验交易平台](portal/local-services.html#campus-market) | 浏览校园经验、比价和发布悬赏。查看 Node.js 本机演示的启动步骤。 | [启动说明](https://etherealnymph.github.io/web-projects/portal/local-services.html#campus-market) · [说明](campus-market/README.md) |
| [博客平台](portal/local-services.html#blog-platform) | 搭建带邀请码注册、文章管理和管理员后台的个人博客。查看 Node.js 和 MongoDB 配置。 | [启动说明](https://etherealnymph.github.io/web-projects/portal/local-services.html#blog-platform) · [说明](blog-platform/README_CN.md) |
| [A 股行情后端](portal/local-services.html#stock-quote-api) | 为股市训练场提供行情和股票目录。查看 Python 服务的启动步骤和健康检查。 | [启动说明](https://etherealnymph.github.io/web-projects/portal/local-services.html#stock-quote-api) · [说明](stock-quote-api/README_CN.md) |

## 主题分区

12 个分区合计 145 张卡片。按主链接去重后，[全站搜索](portal/search.html) 收录 124 个项目。同一项目在不同分区共用收藏状态。

| 分区说明 | 卡片数 | 内容 | 网页与源码 |
| --- | --- | --- | --- |
| [芯片工作台](portal/docs/sections/workbench/README_CN.md) | 6 | 电路仿真、拓扑探索与数字逻辑 | [打开](https://etherealnymph.github.io/web-projects/portal/workbench.html) · [`portal/workbench.html`](portal/workbench.html) |
| [个人项目](portal/docs/sections/personal-projects/README_CN.md) | 2 | 私人写作与工程札记 | [打开](https://etherealnymph.github.io/web-projects/portal/personal-projects.html) · [`portal/personal-projects.html`](portal/personal-projects.html) |
| [学习题库](portal/docs/sections/learning-quiz/README_CN.md) | 5 | 课程、题库、竞赛、师资查询和大创招募 | [打开](https://etherealnymph.github.io/web-projects/portal/learning-quiz.html) · [`portal/learning-quiz.html`](portal/learning-quiz.html) |
| [每日签到](portal/docs/sections/checkin/README_CN.md) | 5 | 常用服务的签到和个人中心入口 | [打开](https://etherealnymph.github.io/web-projects/portal/checkin.html) · [`portal/checkin.html`](portal/checkin.html) |
| [论坛社区](portal/docs/sections/forum/README_CN.md) | 6 | 电子工程论坛、留言板与课程笔记 | [打开](https://etherealnymph.github.io/web-projects/portal/forum.html) · [`portal/forum.html`](portal/forum.html) |
| [本地项目](portal/docs/sections/projects/README_CN.md) | 49 | 实验、应用、软件下载、3D 漫游与本地服务 | [打开](https://etherealnymph.github.io/web-projects/portal/projects.html) · [`portal/projects.html`](portal/projects.html) |
| [游戏分区](portal/docs/sections/games/README_CN.md) | 29 | 列车、环球飞行、战场、电子实验、竞速与漫游 | [打开](https://etherealnymph.github.io/web-projects/portal/games.html) · [`portal/games.html`](portal/games.html) |
| [景点](portal/docs/sections/sights/README_CN.md) | 7 | 三所校园与四幅画，循环乘车、步行、无人机与原卷对照 | [打开](https://etherealnymph.github.io/web-projects/portal/sights.html) · [`portal/sights.html`](portal/sights.html) |
| [书籍分区](portal/docs/sections/books/README_CN.md) | 5 | 个人书库、读书笔记与电子书检索 | [打开](https://etherealnymph.github.io/web-projects/portal/books.html) · [`portal/books.html`](portal/books.html) |
| [AI 分区](portal/docs/sections/ai/README_CN.md) | 17 | 模型对话、创作工具与服务控制台 | [打开](https://etherealnymph.github.io/web-projects/portal/ai.html) · [`portal/ai.html`](portal/ai.html) |
| [电子设计](portal/docs/sections/eda/README_CN.md) | 11 | 器件手册、仿真模型与在线工具 | [打开](https://etherealnymph.github.io/web-projects/portal/eda.html) · [`portal/eda.html`](portal/eda.html) |
| [模块资料](portal/docs/sections/modules/README_CN.md) | 3 | 语音模块 SDK、开发板文档与术语查询 | [打开](https://etherealnymph.github.io/web-projects/portal/modules.html) · [`portal/modules.html`](portal/modules.html) |

## 游戏和模型

[![游戏分区预览](portal/docs/guanlan-games.jpg)](https://etherealnymph.github.io/web-projects/portal/games.html)

- [逐潮](https://github.com/Etherealnymph/web-games/blob/main/tide-rush/README_CN.md) · [竞速录音](https://etherealnymph.github.io/web-games/tide-rush/previews/sound.wav)
- [群岛前线](https://github.com/Etherealnymph/web-games/blob/main/island-command/README_CN.md) · [演习录音](https://etherealnymph.github.io/web-games/island-command/previews/sound.wav)
- [模型导入与复用](https://github.com/Etherealnymph/web-games/blob/main/island-command/models/README_CN.md) · [145 GLB](https://github.com/Etherealnymph/web-games/blob/main/island-command/models/manifest.json) · [ZIP](https://etherealnymph.github.io/web-games/island-command/models.zip)

## 项目文档

「网页」列链接到 GitHub Pages。要预览尚未发布的改动，请运行本地版本。

| 项目 | 文档 | 网页 | 说明 |
| --- | --- | --- | --- |
| **群岛前线** | [EN](https://github.com/Etherealnymph/web-games/blob/main/island-command/README_EN.md) · [中文](https://github.com/Etherealnymph/web-games/blob/main/island-command/README_CN.md) | [打开](https://etherealnymph.github.io/web-games/island-command/index.html) | 三张群岛地图上的即时夺旗演习，附可复用的模型库。 |
| **逐潮** | [EN](https://github.com/Etherealnymph/web-games/blob/main/tide-rush/README_EN.md) · [中文](https://github.com/Etherealnymph/web-games/blob/main/tide-rush/README_CN.md) | [打开](https://etherealnymph.github.io/web-games/tide-rush/index.html) | 喷射艇竞速、自由航行和跳台空翻。 |
| **课程中心** | [EN](https://github.com/Etherealnymph/web-education/blob/main/courses/README_EN.md) · [中文](https://github.com/Etherealnymph/web-education/blob/main/courses/README_CN.md) | [打开](https://etherealnymph.github.io/web-education/courses/index.html) | 按学科浏览实验、管理课件、查询术语和导出进度。 |
| **烽火山河** | [中文](https://github.com/Etherealnymph/web-games/blob/main/emberfall/README.md) | [打开](https://etherealnymph.github.io/web-games/emberfall/index.html) | 在三维山川与二十座虚构城池间探索。 |
| **Git 仓库协作与上传** | [中文](deploy-to-github/README.md) | [下载入口](https://etherealnymph.github.io/web-projects/index.html#git-tool) | 用于查看协作提交、快进拉取和选择文件上传的 Windows 工具。 |
| **票匣 · 发票工作台** | [使用说明](invoice-studio/README.md) | [打开](https://etherealnymph.github.io/web-projects/invoice-studio/) | 在浏览器处理 PDF，双击本地版启动脚本可粘贴完整路径。 |
| **数字滤波实验室** | [页面源码](https://etherealnymph.github.io/web-education/digital-filter-lab/index.html) | [打开](https://etherealnymph.github.io/web-education/digital-filter-lab/) | 比较数字滤波器的响应。 |
| **硅海图谱** / Analog Atlas | [EN](https://github.com/Etherealnymph/web-education/blob/main/analog-atlas/README_EN.md) · [中文](https://github.com/Etherealnymph/web-education/blob/main/analog-atlas/README_CN.md) | [打开](https://etherealnymph.github.io/web-education/analog-atlas/) | 振荡器、基准源与 PLL 的模拟设计空间浏览器。 |
| **中英双语词典** / Bilingual Dictionary | [EN](https://github.com/Etherealnymph/web-education/blob/main/bilingual-dictionary/README_EN.md) · [中文](https://github.com/Etherealnymph/web-education/blob/main/bilingual-dictionary/README_CN.md) | [打开](https://etherealnymph.github.io/web-education/bilingual-dictionary/) | 1,684 词条的电子与计算机中英词典。 |
| **博客平台** / Blog Platform | [EN](blog-platform/README_EN.md) · [中文](blog-platform/README_CN.md) | — | Express + MongoDB 博客，邀请码注册（需服务端）。 |
| **观澜电路** / Circuit Lab | [EN](https://github.com/Etherealnymph/web-education/blob/main/circuit-lab/README_EN.md) · [中文](https://github.com/Etherealnymph/web-education/blob/main/circuit-lab/README_CN.md) | [打开](https://etherealnymph.github.io/web-education/circuit-lab/) | 真实 ngspice WebAssembly 电路仿真工作台。 |
| **场海** / Field Drift | [EN](https://github.com/Etherealnymph/web-education/blob/main/field-drift/README_EN.md) · [中文](https://github.com/Etherealnymph/web-education/blob/main/field-drift/README_CN.md) | [打开](https://etherealnymph.github.io/web-education/field-drift/) | 三维探测 E、D、B、H 矢量场、记录截面读数，挑战七组电磁任务。 |
| **圆上之圆** / Fourier Contour | [EN](https://github.com/Etherealnymph/web-education/blob/main/fourier-contour/README_EN.md) · [中文](https://github.com/Etherealnymph/web-education/blob/main/fourier-contour/README_CN.md) | [打开](https://etherealnymph.github.io/web-education/fourier-contour/) | 圆上之圆绘图与图片转傅里叶参数文档。 |
| **GM/ID 设计工作台** / GM/ID Studio | [EN](https://github.com/Etherealnymph/web-education/blob/main/gm-id-studio/README_EN.md) · [中文](https://github.com/Etherealnymph/web-education/blob/main/gm-id-studio/README_CN.md) | [打开](https://etherealnymph.github.io/web-education/gm-id-studio/dist/GM-ID-Studio.html) | 基于 TSMC 0.18 µm RF 模型卡的 gm/Id 设计工作台。 |
| **体悟集** / Insight Space | [EN](insight-space/README_EN.md) · [中文](insight-space/README_CN.md) | [打开](https://etherealnymph.github.io/web-projects/insight-space/) | 私人邀请制体悟空间，可选 Supabase 后端。 |
| **高性价比人生指南** / Life Guide | [EN](life-guide/README_EN.md) · [中文](life-guide/README_CN.md) | [打开](https://etherealnymph.github.io/web-projects/life-guide/) | 767 条按成本、收益与证据分级的生活建议。 |
| **逻辑织机** / Logic Loom | [EN](https://github.com/Etherealnymph/web-education/blob/main/logic-loom/README_EN.md) · [中文](https://github.com/Etherealnymph/web-education/blob/main/logic-loom/README_CN.md) | [打开](https://etherealnymph.github.io/web-education/logic-loom/) | 20 关从 NAND 门搭出 8 位 CPU。 |
| **大学生数学竞赛** / Math Competition | [EN](https://github.com/Etherealnymph/web-education/blob/main/math-competition/README_EN.md) · [中文](https://github.com/Etherealnymph/web-education/blob/main/math-competition/README_CN.md) | [打开](https://etherealnymph.github.io/web-education/math-competition/web/) | 208 道竞赛题、完整解答与一题一屏放映。 |
| **迷你世界** / Mini World | [EN](https://github.com/Etherealnymph/web-games/blob/main/mini-world/README_EN.md) · [中文](https://github.com/Etherealnymph/web-games/blob/main/mini-world/README_CN.md) | [打开](https://etherealnymph.github.io/web-games/mini-world/) | 浏览器 3D 方块沙盒，十个世界与载具。 |
| **数感训练场** / Number Sense Trainer | [EN](https://github.com/Etherealnymph/web-education/blob/main/number-sense-trainer/README_EN.md) · [中文](https://github.com/Etherealnymph/web-education/blob/main/number-sense-trainer/README_CN.md) | [打开](https://etherealnymph.github.io/web-education/number-sense-trainer/index.html) | 在 7 种模式中练习原式还原、24 点和心算，挑战 12 站山径与每日任务，重练错题。 |
| **半导体物理与器件** / Semiconductor Devices | [EN](https://github.com/Etherealnymph/web-education/blob/main/semiconductor-devices/README_EN.md) · [中文](https://github.com/Etherealnymph/web-education/blob/main/semiconductor-devices/README_CN.md) | [打开](https://etherealnymph.github.io/web-education/semiconductor-devices/) | 一页一题的半导体物理期末复习。 |
| **硅间札记** / Silicon Notes | [EN](https://github.com/Etherealnymph/web-education/blob/main/silicon-notes/README_EN.md) · [中文](https://github.com/Etherealnymph/web-education/blob/main/silicon-notes/README_CN.md) | [打开](https://etherealnymph.github.io/web-education/silicon-notes/) | 本地优先的芯片设计笔记，带证据链。 |
| **潮汐声景** / Tidal Soundscape | [EN](soundscape/README_EN.md) · [中文](soundscape/README_CN.md) | [打开](https://etherealnymph.github.io/web-projects/soundscape/) | 18 层实时合成声景混音器。 |
| **TSMC RF 器件计算器** / SPICE RF Calculator | [EN](https://github.com/Etherealnymph/web-education/blob/main/spice-rf-calculator/README_EN.md) · [中文](https://github.com/Etherealnymph/web-education/blob/main/spice-rf-calculator/README_CN.md) | [打开](https://etherealnymph.github.io/web-education/spice-rf-calculator/spice-rf-calculator.html) | BSIM3v3 直流 / 小信号 / RF 器件计算器。 |
| **股市训练场** / Stock Trading Simulator | [EN](stock-trading-simulator/README_EN.md) · [中文](stock-trading-simulator/README_CN.md) | [打开](https://etherealnymph.github.io/web-projects/stock-trading-simulator/stock-trading-simulator.html) | A 股模拟交易终端，可选行情后端。 |
| **A 股行情后端** / Stock Quote API | [EN](stock-quote-api/README_EN.md) · [中文](stock-quote-api/README_CN.md) | — | FastAPI + AKShare 行情服务（需服务端）。 |

## 独立网页项目

| 页面 | 网页 | 说明 |
| --- | --- | --- |
| **[项目总入口](portal/README.md)** | [index.html](https://etherealnymph.github.io/web-projects/index.html) | 浏览分区、搜索项目并管理收藏。 |
| **[AI 工具大全](ai-tools/README.md)** | [ai-tools/index.html](https://etherealnymph.github.io/web-projects/ai-tools/index.html) | 点击品牌图标直达 9 款国内、4 款国际 AI，含 MiniMax 国内版和 GLM。 |
| **[霓虹疾驰](https://github.com/Etherealnymph/web-games/blob/main/neon-rush-3d/README.md)** | [neon-rush-3d/index.html](https://etherealnymph.github.io/web-games/neon-rush-3d/index.html) | 霓虹风格 3D 跑酷游戏，使用本地 Three.js。 |
| **[猫咪互动页](https://github.com/Etherealnymph/web-games/blob/main/cat-playground/README.md)** | [cat-playground/index.html](https://etherealnymph.github.io/web-games/cat-playground/index.html) | 以猫咪为主题的互动娱乐页面。 |
| **[宇宙历史](https://github.com/Etherealnymph/web-education/blob/main/cosmic-history/README.md)** | [cosmic-history/index.html](https://etherealnymph.github.io/web-education/cosmic-history/index.html) | 太阳系起源与演化的互动科普。 |
| **[数字存储示波器](https://github.com/Etherealnymph/web-education/blob/main/ds-2000/README.md)** | [ds-2000/index.html](https://etherealnymph.github.io/web-education/ds-2000/index.html) | 模拟数字存储示波器的波形观察页。 |
| **[WaveScope · 示波器 FFT 版](https://github.com/Etherealnymph/web-education/blob/main/ds-2000/README.md)** | [ds-2000/fft.html](https://etherealnymph.github.io/web-education/ds-2000/fft.html) | 带 FFT 频谱分析的数字示波器。 |
| **[生态系统模拟器](https://github.com/Etherealnymph/web-education/blob/main/ecosystem-simulator/README.md)** | [ecosystem-simulator/index.html](https://etherealnymph.github.io/web-education/ecosystem-simulator/index.html) | 观察生物、资源与环境动态变化的模拟器。 |
| **[EMC 滤波器实验室](https://github.com/Etherealnymph/web-education/blob/main/emc-filter-lab/README.md)** | [emc-filter-lab/index.html](https://etherealnymph.github.io/web-education/emc-filter-lab/index.html) | 共模、差模信号与 EMC 滤波器分析。 |
| **[ESP32C3 控制面板](https://github.com/Etherealnymph/web-education/blob/main/esp32c3-panel/README.md)** | [esp32c3-panel/index.html](https://etherealnymph.github.io/web-education/esp32c3-panel/index.html) | 演示 GPIO、灯光及设备状态，使用模拟数据。 |
| **早期傅里叶实验** | [fourier-contour/legacy.html](https://etherealnymph.github.io/web-education/fourier-contour/legacy.html) | 早期傅里叶实验页面，可与新版对照。 |
| **[光的散射实验室](https://github.com/Etherealnymph/web-education/blob/main/light-scattering-lab/README.md)** | [light-scattering-lab/index.html](https://etherealnymph.github.io/web-education/light-scattering-lab/index.html) | 瑞利散射、米氏散射与几何光学演示。 |
| **[控制算法可视化实验室](https://github.com/Etherealnymph/web-education/blob/main/pid-control-lab/README.md)** | [pid-control-lab/index.html](https://etherealnymph.github.io/web-education/pid-control-lab/index.html) | 可视化 PID 参数与系统响应。 |
| **[半导体器件虚拟实验室](https://github.com/Etherealnymph/web-education/blob/main/pn-junction-lab/README.md)** | [pn-junction-lab/index.html](https://etherealnymph.github.io/web-education/pn-junction-lab/index.html) | PN 结动力学、参数与特性曲线。 |
| **[词汇选择题刷题](https://github.com/Etherealnymph/web-education/blob/main/vocabulary-quiz-180/README.md)** | [vocabulary-quiz-180/index.html](https://etherealnymph.github.io/web-education/vocabulary-quiz-180/index.html) | 180 题英语词汇选择题练习。 |
| **怒海争锋** | [seawar/index.html](https://etherealnymph.github.io/web-games/seawar/index.html) | Canvas 即时海域领地战，可选 Supabase 联网。 |
| **[铁血战线](https://github.com/Etherealnymph/web-games/blob/main/war-simulator/README.md)** | [war-simulator/index.html](https://etherealnymph.github.io/web-games/war-simulator/index.html) | 战争模拟与策略对抗。 |
| **[幸运老虎机](https://github.com/Etherealnymph/web-games/blob/main/lucky-slots/README.md)** | [lucky-slots/index.html](https://etherealnymph.github.io/web-games/lucky-slots/index.html) | 轻量老虎机小游戏。 |
| **[作业 1](ai-tools/README.md)** | [ai-tools/homework-1.html](https://etherealnymph.github.io/web-projects/ai-tools/homework-1.html) | 课程或实验作业页面。 |
| **[作业 3](ai-tools/README.md)** | [ai-tools/homework-3.html](https://etherealnymph.github.io/web-projects/ai-tools/homework-3.html) | 课程或实验作业页面。 |

## 维护与反馈

参阅 [门户维护说明](portal/assets/README_CN.md) 了解项目目录、导航和卡片的关系。报告问题时请附入口路径、复现步骤、浏览器和截图。

[原始说明](docs/README_ORIGINAL.md) · [问题反馈](https://github.com/Etherealnymph/web-projects/issues) · [Etherealnymph](https://github.com/Etherealnymph)
