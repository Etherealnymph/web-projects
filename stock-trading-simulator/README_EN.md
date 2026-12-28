<div align="center">

[![Live Demo](https://img.shields.io/badge/Live_Demo-Open-2f6feb?style=flat-square)](https://etherealnymph.github.io/web-projects/stock-trading-simulator/stock-trading-simulator.html) [![Portal](https://img.shields.io/badge/Portal-All_Projects-6e7781?style=flat-square)](https://etherealnymph.github.io/web-projects/index.html#projects) ![Stack](https://img.shields.io/badge/Stack-JavaScript%20%7C%20FastAPI-009688?style=flat-square)

# Stock Trading Simulator

**A simulated A-share trading terminal with an optional FastAPI + AKShare quote service.**

[![English](https://img.shields.io/badge/English-README__EN-2f6feb?style=flat-square)](README_EN.md) [![中文](https://img.shields.io/badge/%E4%B8%AD%E6%96%87-README__CN-d1492f?style=flat-square)](README_CN.md) [![README](https://img.shields.io/badge/README-index-6e7781?style=flat-square)](README.md)

**English** · [简体中文](README_CN.md) · [README index](README.md) · [All projects](../README.md)

<a href="docs/screenshot.png"><img src="docs/screenshot.png" alt="Stock Trading Simulator screenshot" width="880"></a>

</div>

## Overview

A practice terminal for A-share investing: quotes, watchlist, simulated orders, positions, trade history and personal cash-flow. It runs offline on built-in snapshots and can connect to a local FastAPI service for live quotes.

## Features

- Dashboard with total assets, cash, position value and cumulative return; intraday / 5-day / monthly quote charts.
- Watchlist, simulated order ticket, positions, trade history and profit/loss accounting.
- Personal finance: daily expense tracking alongside the trading account.
- Beginner course and training hints such as position sizing and a 2 % single-trade risk cap.
- Works offline with built-in snapshots; the FastAPI backend adds live AKShare quotes with a 30-second cache.
- Explicitly educational: no broker connection, no real orders, not investment advice.

## Live entry

| Entry | Link |
| --- | --- |
| Project portal | [etherealnymph.github.io/web-projects/index.html#projects](https://etherealnymph.github.io/web-projects/index.html#projects) |
| Direct page | [https://etherealnymph.github.io/web-projects/stock-trading-simulator/stock-trading-simulator.html](https://etherealnymph.github.io/web-projects/stock-trading-simulator/stock-trading-simulator.html) |
| Local | Open `stock-trading-simulator/stock-trading-simulator.html`, or serve the root and open `http://127.0.0.1:8123/stock-trading-simulator/stock-trading-simulator.html`. |

## Project structure

```text
stock-trading-simulator/
├─ stock-trading-simulator.html   # front end, open directly
├─ backend/                       # FastAPI + AKShare quote service
│  ├─ main.py
│  ├─ requirements.txt
│  └─ README.md
├─ docs/screenshot.png
└─ README.md / README_EN.md / README_CN.md
```

Original detailed notes (Chinese): [README_ORIGINAL.md](README_ORIGINAL.md).

## Boundaries and notes

- Quotes come from public Eastmoney data via AKShare and may be delayed or unavailable outside trading hours.

## Other projects

| Project | README | Live page |
| --- | --- | --- |
| **Analog Atlas** / 硅海图谱 | [README](https://github.com/Etherealnymph/web-education/blob/main/analog-atlas/README.md) | [Open](https://etherealnymph.github.io/web-education/analog-atlas/) |
| **Bilingual Dictionary** / 中英双语词典 | [README](https://github.com/Etherealnymph/web-education/blob/main/bilingual-dictionary/README.md) | [Open](https://etherealnymph.github.io/web-education/bilingual-dictionary/) |
| **Blog Platform** / 博客平台 | [README](../blog-platform/README.md) | — *(server-side)* |
| **Circuit Lab** / 观澜电路 | [README](https://github.com/Etherealnymph/web-education/blob/main/circuit-lab/README.md) | [Open](https://etherealnymph.github.io/web-education/circuit-lab/) |
| **Field Drift** / 场海 | [README](https://github.com/Etherealnymph/web-education/blob/main/field-drift/README.md) | [Open](https://etherealnymph.github.io/web-education/field-drift/) |
| **Fourier Contour** / 圆上之圆 | [README](https://github.com/Etherealnymph/web-education/blob/main/fourier-contour/README.md) | [Open](https://etherealnymph.github.io/web-education/fourier-contour/) |
| **GM/ID Studio** / GM/ID 设计工作台 | [README](https://github.com/Etherealnymph/web-education/blob/main/gm-id-studio/README.md) | [Open](https://etherealnymph.github.io/web-education/gm-id-studio/dist/GM-ID-Studio.html) |
| **Insight Space** / 体悟集 | [README](../insight-space/README.md) | [Open](https://etherealnymph.github.io/web-projects/insight-space/) |
| **Life Guide** / 高性价比人生指南 | [README](../life-guide/README.md) | [Open](https://etherealnymph.github.io/web-projects/life-guide/) |
| **Logic Loom** / 逻辑织机 | [README](https://github.com/Etherealnymph/web-education/blob/main/logic-loom/README.md) | [Open](https://etherealnymph.github.io/web-education/logic-loom/) |
| **Math Competition** / 大学生数学竞赛 | [README](https://github.com/Etherealnymph/web-education/blob/main/math-competition/README.md) | [Open](https://etherealnymph.github.io/web-education/math-competition/web/) |
| **Mini World** / 迷你世界 | [README](https://github.com/Etherealnymph/web-games/blob/main/mini-world/README.md) | [Open](https://etherealnymph.github.io/web-games/mini-world/) |
| **Number Sense Trainer** / 数感训练场 | [README](https://github.com/Etherealnymph/web-education/blob/main/number-sense-trainer/README.md) | [Open](https://etherealnymph.github.io/web-education/number-sense-trainer/index.html) |
| **Semiconductor Devices** / 半导体物理与器件 | [README](https://github.com/Etherealnymph/web-education/blob/main/semiconductor-devices/README.md) | [Open](https://etherealnymph.github.io/web-education/semiconductor-devices/) |
| **Silicon Notes** / 硅间札记 | [README](https://github.com/Etherealnymph/web-education/blob/main/silicon-notes/README.md) | [Open](https://etherealnymph.github.io/web-education/silicon-notes/) |
| **Tidal Soundscape** / 潮汐声景 | [README](../soundscape/README.md) | [Open](https://etherealnymph.github.io/web-projects/soundscape/) |
| **SPICE RF Calculator** / TSMC RF 器件计算器 | [README](https://github.com/Etherealnymph/web-education/blob/main/spice-rf-calculator/README.md) | [Open](https://etherealnymph.github.io/web-education/spice-rf-calculator/spice-rf-calculator.html) |
| **Stock Quote API** / A 股行情后端 | [README](../stock-quote-api/README.md) | — *(server-side)* |


More single-page labs, games and tools are listed in the [repository README](../README.md).

## Author

**Etherealnymph**

More projects: [web-projects](https://github.com/Etherealnymph/web-projects) · [portal](https://etherealnymph.github.io/web-projects/index.html#projects)
