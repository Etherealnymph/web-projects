<div align="center">

[![Live Demo](https://img.shields.io/badge/Live_Demo-Open-2f6feb?style=flat-square)](https://etherealnymph.github.io/web-projects/number-sense-trainer.html) [![Portal](https://img.shields.io/badge/Portal-All_Projects-6e7781?style=flat-square)](https://etherealnymph.github.io/web-projects/index.html#projects) ![Stack](https://img.shields.io/badge/Stack-JavaScript-f1e05a?style=flat-square)

# 数感训练场

**从 1.5708 猜出 π/2，试着用四张牌凑出 24，再去山径收集 36 颗星。**

[![English](https://img.shields.io/badge/English-README__EN-2f6feb?style=flat-square)](README_EN.md) [![中文](https://img.shields.io/badge/%E4%B8%AD%E6%96%87-README__CN-d1492f?style=flat-square)](README_CN.md) [![README](https://img.shields.io/badge/README-index-6e7781?style=flat-square)](README.md)

[English](README_EN.md) · **简体中文** · [README 索引](README.md) · [全部项目](../README.md)

<a href="docs/screenshot.png"><img src="docs/screenshot.png" alt="数感训练场 截图" width="880"></a>

</div>

## 先玩一题

在「原式还原」里看到 `1.5708`，可以输入 `pi/2` 或点键盘上的 `π`、`/`、`2`，按回车提交。想试一试别的答案，可以在验算区输入小数、分数和函数。正式答案里请把小数写成分数。

[手机界面](docs/mobile.png) · [夜间地图](docs/trail.png) · [试听音乐和音效（WAV）](docs/preview.wav)

## 七种训练

| 模式 | 玩法 |
| --- | --- |
| 原式还原 | 每局 10 题。可选 4、6、8、10 位小数或自适应难度。与原值相差不超过显示精度的半个末位单位即通过。 |
| 比大小 | 每题 15 秒，点击较大的式子或按左右方向键。答完可对照两个式子的数值。 |
| 估数挑战 | 每局 8 题，相对误差不超过 3% 算正确。 |
| 24 点 | 每局 6 手。依次选择数牌、运算符和另一张数牌。每手都有解，可撤销、重置或查看下一步。 |
| 数轴定位 | 每局 6 题，拖动滑块或用方向键微调。提交后对照正确位置，偏差在全长 8% 以内算正确。 |
| 心算冲刺 | 选择 30、60 或 90 秒，按数字键 1 到 4 抢答，连击加分。 |
| 山径闯关 | 共 12 站，每站 5 道混合题。答对 3、4、5 题分别得 1、2、3 星。拿到 1 星即可解锁下一站。 |

- **每日挑战**按本机日期生成 5 道题。当天首次结算答对至少 3 题，额外获得 150 XP。重玩可继续练习。
- **错题重练**保留最近 60 道错题或看过答案的题。每次最多练 10 道，答对后移出错题本。
- **进度**每 1000 XP 升一级。点击头像旁的奖章查看 8 项成就，结算时可把成绩记入本机排行榜。
- **声音**在首次操作后启用。设置里可分别调节音效和营地音乐，音乐默认关闭。顶部扬声器可一键静音。
- **暂停**可点击计时器，或在输入框外按 `P`。切换训练或页面进入后台时暂停原题计时。设置里还可以减少动效，或关闭前三种模式的自动换题。

## 网页入口

| 入口 | 链接 |
| --- | --- |
| 项目总入口 | [etherealnymph.github.io/web-projects/index.html#projects](https://etherealnymph.github.io/web-projects/index.html#projects) |
| 直接页面 | [https://etherealnymph.github.io/web-projects/number-sense-trainer.html](https://etherealnymph.github.io/web-projects/number-sense-trainer.html) |
| 本地 | 直接打开仓库根目录生成的页面（`../number-sense-trainer.html`），或运行 `node build.js` 重新构建。 |

## 构建与测试

进入 `number-sense-trainer.src/` 后运行以下命令。构建和前两组测试使用 Node.js。浏览器测试另外需要 Python、Playwright 和本机 Google Chrome。

```sh
node build.js
node test-core.js
node --test test-puzzles.js
python test-browser.py
```

| 文件 | 用途 |
| --- | --- |
| `shell.html`、`styles.css`、`landscape.svg` | 页面、明暗主题和山景插画 |
| `core.js`、`puzzles.js` | 常数库、表达式解析、计分、分数运算与闯关出题 |
| `ui.js`、`minigames.js`、`arcade.js` | 训练流程、计时、进度与错题本 |
| `sound.js` | Web Audio 实时合成、立体声定位和音量控制 |
| `build.js` | 内联上述资源和共用的 `../courses/glossary.js`，覆盖生成 `../number-sense-trainer.html` |
| `test-core.js`、`test-puzzles.js`、`test-browser.py`、`e2e-driver.js` | 核心逻辑、题目生成、浏览器交互、音频与存档回归测试 |
| `docs/` | 实机截图和试听录音。游戏运行时无需加载这些文件。 |

## 存档与离线使用

生成的 HTML 可单独打开。请修改本目录的源码后重新构建。浏览器沿用原来的 `ns.profile.v1`、`ns.log.v1`、`ns.rank.v1` 保存进度、最近 200 条记录和排行榜。切换模式可继续当前练习，刷新后重新开局。

本地文件、网站和不同浏览器的存档相互独立。换设备前，在「记录」中导出 JSON。导入并确认后会替换当前浏览器中的数据。

## 其他项目

| 项目 | README | 网页 |
| --- | --- | --- |
| **Analog Atlas** / 硅海图谱 | [README](../analog-atlas/README.md) | [打开](https://etherealnymph.github.io/web-projects/analog-atlas/) |
| **Bilingual Dictionary** / 中英双语词典 | [README](../bilingual-dictionary/README.md) | [打开](https://etherealnymph.github.io/web-projects/bilingual-dictionary/) |
| **Blog Platform** / 博客平台 | [README](../blog-platform/README.md) | — *(需服务端)* |
| **Circuit Lab** / 观澜电路 | [README](../circuit-lab/README.md) | [打开](https://etherealnymph.github.io/web-projects/circuit-lab/) |
| **Field Drift** / 场海 | [README](../field-drift/README.md) | [打开](https://etherealnymph.github.io/web-projects/field-drift/) |
| **Fourier Contour** / 圆上之圆 | [README](../fourier-contour/README.md) | [打开](https://etherealnymph.github.io/web-projects/fourier-contour/) |
| **GM/ID Studio** / GM/ID 设计工作台 | [README](../gm-id-studio/README.md) | [打开](https://etherealnymph.github.io/web-projects/gm-id-studio/dist/GM-ID-Studio.html) |
| **Insight Space** / 体悟集 | [README](../insight-space/README.md) | [打开](https://etherealnymph.github.io/web-projects/insight-space/) |
| **Life Guide** / 高性价比人生指南 | [README](../life-guide/README.md) | [打开](https://etherealnymph.github.io/web-projects/life-guide/) |
| **Logic Loom** / 逻辑织机 | [README](../logic-loom/README.md) | [打开](https://etherealnymph.github.io/web-projects/logic-loom/) |
| **Math Competition** / 大学生数学竞赛 | [README](../math-competition/README.md) | [打开](https://etherealnymph.github.io/web-projects/math-competition/web/) |
| **Mini World** / 迷你世界 | [README](../mini-world/README.md) | [打开](https://etherealnymph.github.io/web-projects/mini-world/) |
| **Semiconductor Devices** / 半导体物理与器件 | [README](../semiconductor-devices/README.md) | [打开](https://etherealnymph.github.io/web-projects/semiconductor-devices/) |
| **Silicon Notes** / 硅间札记 | [README](../silicon-notes/README.md) | [打开](https://etherealnymph.github.io/web-projects/silicon-notes/) |
| **Tidal Soundscape** / 潮汐声景 | [README](../soundscape/README.md) | [打开](https://etherealnymph.github.io/web-projects/soundscape/) |
| **SPICE RF Calculator** / TSMC RF 器件计算器 | [README](../spice-rf-calculator/README.md) | [打开](https://etherealnymph.github.io/web-projects/spice-rf-calculator/spice-rf-calculator.html) |
| **Stock Trading Simulator** / 股市训练场 | [README](../stock-trading-simulator/README.md) | [打开](https://etherealnymph.github.io/web-projects/stock-trading-simulator/stock-trading-simulator.html) |
| **Stock Quote API** / A 股行情后端 | [README](../stock-quote-api/README.md) | — *(需服务端)* |


更多单页实验、游戏与工具见[仓库根 README](../README.md)。

## 作者

**Etherealnymph** — [2115487769@qq.com](mailto:2115487769@qq.com)

更多项目：[web-projects](https://github.com/Etherealnymph/web-projects) · [项目总入口](https://etherealnymph.github.io/web-projects/index.html#projects)
