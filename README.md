# 观澜 · Guanlan

[简体中文](README_CN.md) · [English](README_EN.md) · [GitHub Pages](https://etherealnymph.github.io/web-projects/) · [AnalogIC · 模拟集成电路](https://etherealnymph.github.io/analogic/index.html) · [分区索引 / Sections](docs/sections/README.md)

**实验与造物** · 在浏览器里搭电路、做实验、复习课程，也可以驾驶喷射艇或指挥一场群岛夺旗演习。

**Web Projects** · Build circuits, run experiments, review coursework or play two original 3D games in your browser.

[![观澜首页 · Guanlan portal in light mode](docs/guanlan-day.jpg)](https://etherealnymph.github.io/web-projects/)

## 快速开始 · Quick start

在仓库根目录运行以下命令，然后打开 [本地首页](http://127.0.0.1:8123/)。

Run this command from the repository root, then open the [local portal](http://127.0.0.1:8123/).

```bash
python -m http.server 8123 --bind 127.0.0.1
```

首页和两款 3D 游戏也可以直接双击各自的 `index.html`。管理课程和课件时，改用 [课程服务](courses/README.md)。

The homepage and both games also open directly from their own `index.html` files. To manage courses and slides, use the [course server](courses/README_EN.md).

## 重点项目 · Featured projects

| 项目 · Project | 说明 · Guides | 预览 · Preview |
| --- | --- | --- |
| [群岛前线 · Island Command](island-command/README.md) | [中文](island-command/README_CN.md) · [EN](island-command/README_EN.md) | [演习 / Gameplay](island-command/previews/islands.jpg) · [音频 / Audio](island-command/previews/sound.wav) |
| [逐潮 · Tide Rush](tide-rush/README.md) | [中文](tide-rush/README_CN.md) · [EN](tide-rush/README_EN.md) | [竞速 / Race](tide-rush/previews/race.jpg) · [音频 / Audio](tide-rush/previews/sound.wav) |
| [数感训练场 · Number Sense Trainer](number-sense-trainer.src/README.md) | [中文](number-sense-trainer.src/README_CN.md) · [EN](number-sense-trainer.src/README_EN.md) | [开始训练 / Play](number-sense-trainer.html) · [试听 / Audio](number-sense-trainer.src/docs/preview.wav) |
| [课程中心 · Course Center](courses/README.md) | [中文](courses/README_CN.md) · [EN](courses/README_EN.md) | [课程目录 / Subjects](courses/index.html) |
| [模型库 · 3D Assets](island-command/models/README.md) | [中文](island-command/models/README_CN.md) · [EN](island-command/models/README_EN.md) | [145 GLB](island-command/models/manifest.json) · [ZIP](island-command/models.zip) |

## 最近收录 · Recent additions

首页「项目目录」的 **最近收录** 汇集 14 个入口。页脚从北京时间 **2026-11-20 00:00** 起按秒显示本站运行时长。

The **最近收录** filter lists 14 recent additions. The footer shows elapsed time since **2026-11-20 00:00 UTC+8** and updates every second.

- [AnalogIC · 观澜模拟集成电路](https://etherealnymph.github.io/analogic/index.html)
- [GTA Shenzhen · 深圳自由探索](https://gtashenzhen.com/?utmsource=threejs.cc&utm_medium=referral&utm_campaign=case_directory) · [漫游计划 · 上海陆家嘴](https://shanghai.kunkun1023.xyz/?utm_source=threejs.cc&utm_medium=referral&utm_campaign=case_directory) · [魔都 City · Modu City](https://modu.city/) · [tibo.dog · 小狗生存战](https://tibo.dog/)
- [OpenCircuit EDA](opencircuit-eda/README.md) · [学院师资库 / Faculty](IC.html) · [大创招募 / Recruitment](recruitment.html)
- [澜港 / Virworld](virworld/index.html) · [画卷之门 / Portal to Paintings](virworld/paintings.html) · [3D 模型库 / Model library](island-command/models/README.md)
- [知集 / Campus Market](local-services.html#campus-market) · [博客平台 / Blog](local-services.html#blog-platform) · [A 股行情 / Stock Quote API](local-services.html#stock-quote-api)

[本地启动指南 / Local setup](local-services.html) · [Git 仓库协作工具 / Git tool](deploy-to-github/README.md) · [烽火山河 / Emberfall](emberfall/README.md)

## 主题分区 · Sections

11 个分区，113 张卡片，按主链接去重后共 98 个项目。

11 sections with 113 cards and 98 distinct projects. Some projects appear in more than one section.

| 分区 · Section | 卡片数 · Cards | 说明 · Guides | 网页与源码 · Page and source |
| --- | --- | --- | --- |
| [芯片工作台 · Chip Workbench](docs/sections/workbench/README.md) | 6 | [中文](docs/sections/workbench/README_CN.md) · [EN](docs/sections/workbench/README_EN.md) | [打开 / Visit](https://etherealnymph.github.io/web-projects/workbench.html) · [`workbench.html`](workbench.html) |
| [个人项目 · Personal Projects](docs/sections/personal-projects/README.md) | 2 | [中文](docs/sections/personal-projects/README_CN.md) · [EN](docs/sections/personal-projects/README_EN.md) | [打开 / Visit](https://etherealnymph.github.io/web-projects/personal-projects.html) · [`personal-projects.html`](personal-projects.html) |
| [学习题库 · Study & Competitions](docs/sections/learning-quiz/README.md) | 5 | [中文](docs/sections/learning-quiz/README_CN.md) · [EN](docs/sections/learning-quiz/README_EN.md) | [打开 / Visit](https://etherealnymph.github.io/web-projects/learning-quiz.html) · [`learning-quiz.html`](learning-quiz.html) |
| [每日签到 · Daily Check-ins](docs/sections/checkin/README.md) | 5 | [中文](docs/sections/checkin/README_CN.md) · [EN](docs/sections/checkin/README_EN.md) | [打开 / Visit](https://etherealnymph.github.io/web-projects/checkin.html) · [`checkin.html`](checkin.html) |
| [论坛社区 · Engineering Community](docs/sections/forum/README.md) | 6 | [中文](docs/sections/forum/README_CN.md) · [EN](docs/sections/forum/README_EN.md) | [打开 / Visit](https://etherealnymph.github.io/web-projects/forum.html) · [`forum.html`](forum.html) |
| [本地项目 · Local Projects](docs/sections/projects/README.md) | 37 | [中文](docs/sections/projects/README_CN.md) · [EN](docs/sections/projects/README_EN.md) | [打开 / Visit](https://etherealnymph.github.io/web-projects/projects.html) · [`projects.html`](projects.html) |
| [游戏分区 · Games](docs/sections/games/README.md) | 18 | [中文](docs/sections/games/README_CN.md) · [EN](docs/sections/games/README_EN.md) | [打开 / Visit](https://etherealnymph.github.io/web-projects/games.html) · [`games.html`](games.html) |
| [书籍分区 · Books](docs/sections/books/README.md) | 3 | [中文](docs/sections/books/README_CN.md) · [EN](docs/sections/books/README_EN.md) | [打开 / Visit](https://etherealnymph.github.io/web-projects/books.html) · [`books.html`](books.html) |
| [AI 分区 · AI Tools & Services](docs/sections/ai/README.md) | 16 | [中文](docs/sections/ai/README_CN.md) · [EN](docs/sections/ai/README_EN.md) | [打开 / Visit](https://etherealnymph.github.io/web-projects/ai.html) · [`ai.html`](ai.html) |
| [电子设计 · Electronic Design](docs/sections/eda/README.md) | 12 | [中文](docs/sections/eda/README_CN.md) · [EN](docs/sections/eda/README_EN.md) | [打开 / Visit](https://etherealnymph.github.io/web-projects/eda.html) · [`eda.html`](eda.html) |
| [模块资料 · Board & Module Guides](docs/sections/modules/README.md) | 3 | [中文](docs/sections/modules/README_CN.md) · [EN](docs/sections/modules/README_EN.md) | [打开 / Visit](https://etherealnymph.github.io/web-projects/modules.html) · [`modules.html`](modules.html) |

## 更多资料 · More resources

- [项目清单与单页实验](README_CN.md) · [Full project and single-page index](README_EN.md)
- [门户维护 / Portal maintenance](assets/portal/README.md) · [原始说明 / Original notes](README_ORIGINAL.md)
- [手机预览 / Mobile preview](docs/guanlan-mobile.jpg) · [游戏分区 / Games preview](docs/guanlan-games.jpg)

[Etherealnymph](https://github.com/Etherealnymph) · [2115487769@qq.com](mailto:2115487769@qq.com)
