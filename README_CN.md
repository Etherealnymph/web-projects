# 观澜 · 实验与造物

**简体中文** · [English](README_EN.md) · [概览](README.md) · [GitHub Pages](https://etherealnymph.github.io/web-projects/) · [仓库](https://github.com/Etherealnymph/web-projects)

在浏览器里搭建电路、比较仿真结果、复习课程或运行 3D 游戏。第一次访问时，可以从[游戏分区](docs/sections/games/README_CN.md)、[芯片工作台](docs/sections/workbench/README_CN.md)或[学习题库](docs/sections/learning-quiz/README_CN.md)开始。

[![新版首页](docs/guanlan-day.jpg)](https://etherealnymph.github.io/web-projects/)

## 本地运行

下载仓库并保留目录结构。在根目录运行以下命令，用浏览器打开 [首页](http://127.0.0.1:8123/)。

```bash
python -m http.server 8123 --bind 127.0.0.1
```

- 双击 `index.html` 即可**浏览首页和分区**。《逐潮》和《群岛前线》均可离线运行，需要支持 WebGL 2 并开启硬件加速。
- 部分实验通过 HTTP 加载 ES 模块、WebAssembly 或 JSON 数据。要**上传课件或创建课程**，先关闭占用 8123 端口的静态服务，再运行 `python courses/serve.py`。
- 论坛、签到和在线工具链接到外站。[博客](blog-platform/README_CN.md)和[行情服务](stock-quote-api/README_CN.md)需要**单独运行后端**。

## 找项目和保存进度

按 **Ctrl + K** 或 **⌘ K**，输入项目名或关键词，用方向键选择并回车。分区页支持分类筛选，搜索地址可直接分享。点卡片的书签，在首页「我的空间」查看收藏与最近打开。

主题、收藏和进度保存在当前浏览器。更换浏览器、设备或访问地址前，从 [课程中心](courses/README_CN.md) 导出进度。游戏记录和札记正文单独保存。

## 主题分区

11 个分区合计 95 张卡片。按主链接去重后，[全站搜索](search.html) 收录 83 个项目。同一项目在不同分区共用收藏状态。

| 分区说明 | 卡片数 | 内容 | 网页与源码 |
| --- | --- | --- | --- |
| [芯片工作台](docs/sections/workbench/README_CN.md) | 4 | 电路仿真、拓扑探索与数字逻辑 | [打开](https://etherealnymph.github.io/web-projects/workbench.html) · [`workbench.html`](workbench.html) |
| [个人项目](docs/sections/personal-projects/README_CN.md) | 2 | 私人写作与工程札记 | [打开](https://etherealnymph.github.io/web-projects/personal-projects.html) · [`personal-projects.html`](personal-projects.html) |
| [学习题库](docs/sections/learning-quiz/README_CN.md) | 4 | 课程、习题、竞赛命题与复习记录 | [打开](https://etherealnymph.github.io/web-projects/learning-quiz.html) · [`learning-quiz.html`](learning-quiz.html) |
| [每日签到](docs/sections/checkin/README_CN.md) | 5 | 常用服务的签到和个人中心入口 | [打开](https://etherealnymph.github.io/web-projects/checkin.html) · [`checkin.html`](checkin.html) |
| [论坛社区](docs/sections/forum/README_CN.md) | 6 | 电子工程论坛、留言板与课程笔记 | [打开](https://etherealnymph.github.io/web-projects/forum.html) · [`forum.html`](forum.html) |
| [本地项目](docs/sections/projects/README_CN.md) | 30 | 交互实验、仪表、训练工具与小游戏 | [打开](https://etherealnymph.github.io/web-projects/projects.html) · [`projects.html`](projects.html) |
| [游戏分区](docs/sections/games/README_CN.md) | 11 | 水上竞速、夺旗演习、沙盒和联机游戏 | [打开](https://etherealnymph.github.io/web-projects/games.html) · [`games.html`](games.html) |
| [书籍分区](docs/sections/books/README_CN.md) | 3 | 中文电子书检索与阅读入口 | [打开](https://etherealnymph.github.io/web-projects/books.html) · [`books.html`](books.html) |
| [AI 分区](docs/sections/ai/README_CN.md) | 16 | 模型对话、创作工具与服务控制台 | [打开](https://etherealnymph.github.io/web-projects/ai.html) · [`ai.html`](ai.html) |
| [电子设计](docs/sections/eda/README_CN.md) | 11 | 数据手册、仿真模型、在线设计与开发板工具 | [打开](https://etherealnymph.github.io/web-projects/eda.html) · [`eda.html`](eda.html) |
| [模块资料](docs/sections/modules/README_CN.md) | 3 | 语音模块 SDK、开发板文档与术语查询 | [打开](https://etherealnymph.github.io/web-projects/modules.html) · [`modules.html`](modules.html) |

## 游戏和模型

[![三款 3D 游戏的实机封面](docs/guanlan-games.jpg)](https://etherealnymph.github.io/web-projects/games.html)

- [逐潮](tide-rush/README_CN.md) · [竞速录音](tide-rush/previews/sound.wav)
- [群岛前线](island-command/README_CN.md) · [演习录音](island-command/previews/sound.wav)
- [模型导入与复用](island-command/models/README_CN.md) · [145 GLB](island-command/models/manifest.json) · [ZIP](island-command/models.zip)

## 项目文档

「网页」列链接到 GitHub Pages。要预览尚未发布的改动，请运行本地版本。

| 项目 | 文档 | 网页 | 说明 |
| --- | --- | --- | --- |
| **群岛前线** | [EN](island-command/README_EN.md) · [中文](island-command/README_CN.md) | [打开](https://etherealnymph.github.io/web-projects/island-command/index.html) | 三张群岛地图上的即时夺旗演习，附可复用的模型库。 |
| **逐潮** | [EN](tide-rush/README_EN.md) · [中文](tide-rush/README_CN.md) | [打开](https://etherealnymph.github.io/web-projects/tide-rush/index.html) | 喷射艇竞速、自由航行和跳台空翻。 |
| **第十一届集创赛** | [EN](ciciec/README_EN.md) · [中文](ciciec/README_CN.md) | [打开](https://etherealnymph.github.io/web-projects/ciciec/11ciciecindex.html) | 技术方向、赛题、选题推荐和企业资料。 |
| **课程中心** | [EN](courses/README_EN.md) · [中文](courses/README_CN.md) | [打开](https://etherealnymph.github.io/web-projects/courses/index.html) | 按学科浏览实验、管理课件、查询术语和导出进度。 |
| **数字滤波实验室** | [页面源码](digital-filter-lab/index.html) | [打开](https://etherealnymph.github.io/web-projects/digital-filter-lab/) | 比较数字滤波器的响应。 |
| **硅海图谱** / Analog Atlas | [EN](analog-atlas/README_EN.md) · [中文](analog-atlas/README_CN.md) | [打开](https://etherealnymph.github.io/web-projects/analog-atlas/) | 振荡器、基准源与 PLL 的模拟设计空间浏览器。 |
| **中英双语词典** / Bilingual Dictionary | [EN](bilingual-dictionary/README_EN.md) · [中文](bilingual-dictionary/README_CN.md) | [打开](https://etherealnymph.github.io/web-projects/bilingual-dictionary/) | 1,684 词条的电子与计算机中英词典。 |
| **博客平台** / Blog Platform | [EN](blog-platform/README_EN.md) · [中文](blog-platform/README_CN.md) | — | Express + MongoDB 博客，邀请码注册（需服务端）。 |
| **观澜电路** / Circuit Lab | [EN](circuit-lab/README_EN.md) · [中文](circuit-lab/README_CN.md) | [打开](https://etherealnymph.github.io/web-projects/circuit-lab/) | 真实 ngspice WebAssembly 电路仿真工作台。 |
| **场海** / Field Drift | [EN](field-drift/README_EN.md) · [中文](field-drift/README_CN.md) | [打开](https://etherealnymph.github.io/web-projects/field-drift/) | 电磁漂流游戏、九个物理实验与场实验室。 |
| **圆上之圆** / Fourier Contour | [EN](fourier-contour/README_EN.md) · [中文](fourier-contour/README_CN.md) | [打开](https://etherealnymph.github.io/web-projects/fourier-contour/) | 圆上之圆绘图与图片转傅里叶参数文档。 |
| **GM/ID 设计工作台** / GM/ID Studio | [EN](gm-id-studio/README_EN.md) · [中文](gm-id-studio/README_CN.md) | [打开](https://etherealnymph.github.io/web-projects/gm-id-studio/dist/GM-ID-Studio.html) | 基于 TSMC 0.18 µm RF 模型卡的 gm/Id 设计工作台。 |
| **体悟集** / Insight Space | [EN](insight-space/README_EN.md) · [中文](insight-space/README_CN.md) | [打开](https://etherealnymph.github.io/web-projects/insight-space/) | 私人邀请制体悟空间，可选 Supabase 后端。 |
| **高性价比人生指南** / Life Guide | [EN](life-guide/README_EN.md) · [中文](life-guide/README_CN.md) | [打开](https://etherealnymph.github.io/web-projects/life-guide/) | 767 条按成本、收益与证据分级的生活建议。 |
| **逻辑织机** / Logic Loom | [EN](logic-loom/README_EN.md) · [中文](logic-loom/README_CN.md) | [打开](https://etherealnymph.github.io/web-projects/logic-loom/) | 20 关从 NAND 门搭出 8 位 CPU。 |
| **大学生数学竞赛** / Math Competition | [EN](math-competition/README_EN.md) · [中文](math-competition/README_CN.md) | [打开](https://etherealnymph.github.io/web-projects/math-competition/web/) | 208 道竞赛题、完整解答与一题一屏放映。 |
| **迷你世界** / Mini World | [EN](mini-world/README_EN.md) · [中文](mini-world/README_CN.md) | [打开](https://etherealnymph.github.io/web-projects/mini-world/) | 浏览器 3D 方块沙盒，十个世界与载具。 |
| **数感训练场** / Number Sense Trainer | [EN](number-sense-trainer.src/README_EN.md) · [中文](number-sense-trainer.src/README_CN.md) | [打开](https://etherealnymph.github.io/web-projects/number-sense-trainer.html) |  |
| **开源电路 EDA** / OpenCircuit EDA | [中文](opencircuit-eda/README.md) | [打开](https://etherealnymph.github.io/web-projects/opencircuit-eda/) | 浏览器内运行的 Spice 风格 EDA：原理图绘制、网表解析、MNA 直流/瞬态/交流仿真、示波器、频谱仪与 PDK 工艺库。 |
| **半导体物理与器件** / Semiconductor Devices | [EN](semiconductor-devices/README_EN.md) · [中文](semiconductor-devices/README_CN.md) | [打开](https://etherealnymph.github.io/web-projects/semiconductor-devices/) | 一页一题的半导体物理期末复习。 |
| **硅间札记** / Silicon Notes | [EN](silicon-notes/README_EN.md) · [中文](silicon-notes/README_CN.md) | [打开](https://etherealnymph.github.io/web-projects/silicon-notes/) | 本地优先的芯片设计笔记，带证据链。 |
| **潮汐声景** / Tidal Soundscape | [EN](soundscape/README_EN.md) · [中文](soundscape/README_CN.md) | [打开](https://etherealnymph.github.io/web-projects/soundscape/) | 18 层实时合成声景混音器。 |
| **TSMC RF 器件计算器** / SPICE RF Calculator | [EN](spice-rf-calculator/README_EN.md) · [中文](spice-rf-calculator/README_CN.md) | [打开](https://etherealnymph.github.io/web-projects/spice-rf-calculator/spice-rf-calculator.html) | BSIM3v3 直流 / 小信号 / RF 器件计算器。 |
| **股市训练场** / Stock Trading Simulator | [EN](stock-trading-simulator/README_EN.md) · [中文](stock-trading-simulator/README_CN.md) | [打开](https://etherealnymph.github.io/web-projects/stock-trading-simulator/stock-trading-simulator.html) | A 股模拟交易终端，可选行情后端。 |
| **A 股行情后端** / Stock Quote API | [EN](stock-quote-api/README_EN.md) · [中文](stock-quote-api/README_CN.md) | — | FastAPI + AKShare 行情服务（需服务端）。 |

## 单页项目

| 页面 | 网页 | 说明 |
| --- | --- | --- |
| **项目总入口** | [index.html](https://etherealnymph.github.io/web-projects/index.html) | 浏览分区、搜索项目并管理收藏。 |
| **AI 工具大全** | [ai-tools.html](https://etherealnymph.github.io/web-projects/ai-tools.html) | AI 工具与资源集合入口。 |
| **霓虹疾驰** | [neon-rush-3d.html](https://etherealnymph.github.io/web-projects/neon-rush-3d.html) | 霓虹风格 3D 跑酷游戏，使用本地 Three.js。 |
| **猫咪互动页** | [cat-playground.html](https://etherealnymph.github.io/web-projects/cat-playground.html) | 以猫咪为主题的互动娱乐页面。 |
| **宇宙历史** | [cosmic-history.html](https://etherealnymph.github.io/web-projects/cosmic-history.html) | 太阳系起源与演化的互动科普。 |
| **数字存储示波器** | [ds-2000-oscilloscope.html](https://etherealnymph.github.io/web-projects/ds-2000-oscilloscope.html) | 模拟数字存储示波器的波形观察页。 |
| **示波器 FFT 版** | [ds-2000-oscilloscope-fft.html](https://etherealnymph.github.io/web-projects/ds-2000-oscilloscope-fft.html) | 带 FFT 频谱分析的数字示波器。 |
| **波形观察器** | [wave-scope.html](https://etherealnymph.github.io/web-projects/wave-scope.html) | 用于观察模拟信号的波形工具。 |
| **生态系统模拟器** | [ecosystem-simulator.html](https://etherealnymph.github.io/web-projects/ecosystem-simulator.html) | 观察生物、资源与环境动态变化的模拟器。 |
| **EMC 滤波器实验室** | [emc-filter-lab.html](https://etherealnymph.github.io/web-projects/emc-filter-lab.html) | 共模、差模信号与 EMC 滤波器分析。 |
| **ESP32C3 控制面板** | [esp32c3-panel.html](https://etherealnymph.github.io/web-projects/esp32c3-panel.html) | 面向 ESP32C3 的交互控制与硬件实验页。 |
| **早期傅里叶实验** | [fourier-legacy.html](https://etherealnymph.github.io/web-projects/fourier-legacy.html) | 早期傅里叶实验页面，可与新版对照。 |
| **光的散射实验室** | [light-scattering-lab.html](https://etherealnymph.github.io/web-projects/light-scattering-lab.html) | 瑞利散射、米氏散射与几何光学演示。 |
| **控制算法可视化实验室** | [pid-control-lab.html](https://etherealnymph.github.io/web-projects/pid-control-lab.html) | 可视化 PID 参数与系统响应。 |
| **半导体器件虚拟实验室** | [pn-junction-lab.html](https://etherealnymph.github.io/web-projects/pn-junction-lab.html) | PN 结动力学、参数与特性曲线。 |
| **词汇选择题刷题** | [vocabulary-quiz-180.html](https://etherealnymph.github.io/web-projects/vocabulary-quiz-180.html) | 180 题英语词汇选择题练习。 |
| **怒海争锋** | [seawar.html](https://etherealnymph.github.io/web-projects/seawar.html) | Canvas 即时海域领地战，可选 Supabase 联网。 |
| **铁血战线** | [war-simulator.html](https://etherealnymph.github.io/web-projects/war-simulator.html) | 战争模拟与策略对抗。 |
| **幸运老虎机** | [lucky-slots.html](https://etherealnymph.github.io/web-projects/lucky-slots.html) | 轻量老虎机小游戏。 |
| **作业 1** | [homework-1.html](https://etherealnymph.github.io/web-projects/homework-1.html) | 课程或实验作业页面。 |
| **作业 3** | [homework-3.html](https://etherealnymph.github.io/web-projects/homework-3.html) | 课程或实验作业页面。 |

## 维护与反馈

参阅 [门户维护说明](assets/portal/README_CN.md) 了解项目目录、导航和卡片的关系。报告问题时请附入口路径、复现步骤、浏览器和截图。

[原始说明](README_ORIGINAL.md) · [问题反馈](https://github.com/Etherealnymph/web-projects/issues) · [Etherealnymph](https://github.com/Etherealnymph) · [2115487769@qq.com](mailto:2115487769@qq.com)
