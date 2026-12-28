<div align="center">

[![Live Demo](https://img.shields.io/badge/Live_Demo-Open-2f6feb?style=flat-square)](https://etherealnymph.github.io/web-projects/soundscape/) [![Portal](https://img.shields.io/badge/Portal-All_Projects-6e7781?style=flat-square)](https://etherealnymph.github.io/web-projects/index.html#projects) ![Stack](https://img.shields.io/badge/Stack-Web%20Audio%20%7C%20JavaScript-8a2be2?style=flat-square)

# 潮汐声景

**实时合成的潮汐声景：混合 18 种自然、空间、音乐与噪声层，用于专注、睡眠与放松。**

[![English](https://img.shields.io/badge/English-README__EN-2f6feb?style=flat-square)](README_EN.md) [![中文](https://img.shields.io/badge/%E4%B8%AD%E6%96%87-README__CN-d1492f?style=flat-square)](README_CN.md) [![README](https://img.shields.io/badge/README-index-6e7781?style=flat-square)](README.md)

[English](README_EN.md) · **简体中文** · [README 索引](README.md) · [全部项目](../README.md)

<a href="docs/screenshot.png"><img src="docs/screenshot.png" alt="潮汐声景 截图" width="880"></a>

</div>

## 项目简介

所有声音都由 Web Audio API 实时合成。按喜好混合雨、风、炉火、咖啡馆、列车与合成器铺底，保存场景、设置自动停止——不下载音频文件，也不上传任何内容。

## 功能

- 18 种程序化声源：细雨、远雷、海浪、溪流、山风、鸟鸣、炉火、城市、咖啡馆、列车与合成器铺底等。
- 四个分类（自然 / 空间 / 音乐 / 噪声）与六个一键场景：深度专注、窗边雨夜、柔和入眠、咖啡馆、海岸线、清空。
- 每个声源与总音量独立调节，支持自动停止、随机混音、波形与频谱视图。
- 全部由浏览器 Web Audio API 合成，不上传任何内容。
- 快捷键：空格播放 / 暂停，R 随机混音；适配手机布局。

## 网页入口

| 入口 | 链接 |
| --- | --- |
| 项目总入口 | [etherealnymph.github.io/web-projects/index.html#projects](https://etherealnymph.github.io/web-projects/index.html#projects) |
| 直接页面 | [https://etherealnymph.github.io/web-projects/soundscape/](https://etherealnymph.github.io/web-projects/soundscape/) |
| 本地 | 直接打开 `soundscape/index.html`，或在根目录起服务后打开 `http://127.0.0.1:8123/soundscape/`（需要用户点击后才会出声）。 |

## 项目结构

```text
soundscape/
├─ index.html              # the whole app (synthesis, mixer, scenes, UI)
├─ docs/screenshot.png
└─ README.md / README_EN.md / README_CN.md
```

## 其他项目

| 项目 | README | 网页 |
| --- | --- | --- |
| **Analog Atlas** / 硅海图谱 | [README](https://github.com/Etherealnymph/web-education/blob/main/analog-atlas/README.md) | [打开](https://etherealnymph.github.io/web-education/analog-atlas/) |
| **Bilingual Dictionary** / 中英双语词典 | [README](https://github.com/Etherealnymph/web-education/blob/main/bilingual-dictionary/README.md) | [打开](https://etherealnymph.github.io/web-education/bilingual-dictionary/) |
| **Blog Platform** / 博客平台 | [README](../blog-platform/README.md) | — *(需服务端)* |
| **Circuit Lab** / 观澜电路 | [README](https://github.com/Etherealnymph/web-education/blob/main/circuit-lab/README.md) | [打开](https://etherealnymph.github.io/web-education/circuit-lab/) |
| **Field Drift** / 场海 | [README](https://github.com/Etherealnymph/web-education/blob/main/field-drift/README.md) | [打开](https://etherealnymph.github.io/web-education/field-drift/) |
| **Fourier Contour** / 圆上之圆 | [README](https://github.com/Etherealnymph/web-education/blob/main/fourier-contour/README.md) | [打开](https://etherealnymph.github.io/web-education/fourier-contour/) |
| **GM/ID Studio** / GM/ID 设计工作台 | [README](https://github.com/Etherealnymph/web-education/blob/main/gm-id-studio/README.md) | [打开](https://etherealnymph.github.io/web-education/gm-id-studio/dist/GM-ID-Studio.html) |
| **Insight Space** / 体悟集 | [README](../insight-space/README.md) | [打开](https://etherealnymph.github.io/web-projects/insight-space/) |
| **Life Guide** / 高性价比人生指南 | [README](../life-guide/README.md) | [打开](https://etherealnymph.github.io/web-projects/life-guide/) |
| **Logic Loom** / 逻辑织机 | [README](https://github.com/Etherealnymph/web-education/blob/main/logic-loom/README.md) | [打开](https://etherealnymph.github.io/web-education/logic-loom/) |
| **Math Competition** / 大学生数学竞赛 | [README](https://github.com/Etherealnymph/web-education/blob/main/math-competition/README.md) | [打开](https://etherealnymph.github.io/web-education/math-competition/web/) |
| **Mini World** / 迷你世界 | [README](https://github.com/Etherealnymph/web-games/blob/main/mini-world/README.md) | [打开](https://etherealnymph.github.io/web-games/mini-world/) |
| **Number Sense Trainer** / 数感训练场 | [README](https://github.com/Etherealnymph/web-education/blob/main/number-sense-trainer/README.md) | [打开](https://etherealnymph.github.io/web-education/number-sense-trainer/index.html) |
| **Semiconductor Devices** / 半导体物理与器件 | [README](https://github.com/Etherealnymph/web-education/blob/main/semiconductor-devices/README.md) | [打开](https://etherealnymph.github.io/web-education/semiconductor-devices/) |
| **Silicon Notes** / 硅间札记 | [README](https://github.com/Etherealnymph/web-education/blob/main/silicon-notes/README.md) | [打开](https://etherealnymph.github.io/web-education/silicon-notes/) |
| **SPICE RF Calculator** / TSMC RF 器件计算器 | [README](https://github.com/Etherealnymph/web-education/blob/main/spice-rf-calculator/README.md) | [打开](https://etherealnymph.github.io/web-education/spice-rf-calculator/spice-rf-calculator.html) |
| **Stock Trading Simulator** / 股市训练场 | [README](../stock-trading-simulator/README.md) | [打开](https://etherealnymph.github.io/web-projects/stock-trading-simulator/stock-trading-simulator.html) |
| **Stock Quote API** / A 股行情后端 | [README](../stock-quote-api/README.md) | — *(需服务端)* |


更多单页实验、游戏与工具见[仓库根 README](../README.md)。

## 作者

**Etherealnymph**

更多项目：[web-projects](https://github.com/Etherealnymph/web-projects) · [项目总入口](https://etherealnymph.github.io/web-projects/index.html#projects)
