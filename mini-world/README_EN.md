<div align="center">

[![Live Demo](https://img.shields.io/badge/Live_Demo-Open-2f6feb?style=flat-square)](https://etherealnymph.github.io/web-projects/mini-world/) [![Portal](https://img.shields.io/badge/Portal-All_Projects-6e7781?style=flat-square)](https://etherealnymph.github.io/web-projects/index.html#projects) ![Stack](https://img.shields.io/badge/Stack-Three.js%20%7C%20WebGL-000000?style=flat-square)

# Mini World · Windward Isles

**Fly a seaplane through 49 rings across three island courses, then explore and build in ten sandboxes.**

[![English](https://img.shields.io/badge/English-README__EN-2f6feb?style=flat-square)](README_EN.md) [![中文](https://img.shields.io/badge/%E4%B8%AD%E6%96%87-README__CN-d1492f?style=flat-square)](README_CN.md) [![README](https://img.shields.io/badge/README-index-6e7781?style=flat-square)](README.md)

**English** · [简体中文](README_CN.md) · [README index](README.md) · [All projects](../README.md)

<a href="docs/windward.jpg"><img src="docs/windward.jpg" alt="Mini World screenshot" width="880"></a>

</div>

## Getting started

Open [index.html](index.html) or run `python serve.py` in this directory and visit [localhost](http://127.0.0.1:8123/). Use HTTP for sample imports and online features.

- **Flight** — Choose a course, then use A/D to turn, W/S to climb or dive, Space to boost and Shift to brake. R returns to a checkpoint with a three-second penalty. Esc pauses the run. Touch controls are available. Fly through ring centres for combos or find eight sights in free flight.
- **[Luo River](luoshen.html)** — Drag the original scroll from right to left, use the wheel to zoom and press Space for automatic travel. V toggles a separate 3D interpretation. Move with WASD or the touch joystick and drag to turn. E collects a verse and hangs it over the river. P opens the twelve-stop album, H hides the controls and hanging verses, Esc returns. Progress is local and separate from sandbox saves. See the [scroll](docs/luo-scroll.jpg), [river](docs/luo-river.jpg) and [verse album](docs/luo-book.jpg).
- **Sandboxes** — Choose 沙盒世界 on the main menu to continue, import or start a world. Geographic layouts are selected by default. Press P to open the map and fast travel. Select 经典沙盒 · 旧存档 for earlier saves and classic features such as shops and trains. Each layout saves separately.
- **Maps** — The three city cores, the Forbidden City and two campuses use public street and footprint data. The islands use regional relief, Earth uses a global elevation grid and Tang Chang'an is an approximate historical reconstruction. Interiors and props are designed for play. See the [aerial views](docs/atlas.jpg) and [campus map](docs/atlas-campus.jpg).
- **Settings** — High quality enables supersampling and soft sandbox shadows. Auto adjusts detail and resolution. The five audio sliders control master level, effects, ambience, adaptive music and engine sound.
- **Campus** — Press P on either school map and choose the first teaching building destination. Walk through the automatic doors. The lift is on the left and the stairs are on the right. Press E by the lectern for a quiz. Each classroom awards 15 coins on the first correct answer. Previously exported maps keep their original layout.
- **Workshop** — Press O to rotate the models. Press V on foot to see the equipped backpack and armor in third person.
- [Models](docs/expedition-models.jpg) · [Entrance](docs/campus-hall.jpg) · [Classroom](docs/classroom.jpg) · [Stairs](docs/stairs.jpg) · [Lift](docs/lift.jpg)
- **Scope** — The ten geographic maps contain 110,754 placed props in total, excluding mapped building shells. The ten classic maps have 159,597 props. Counts include repeated models. Small decorations are visual. Intact terrain and structures use smooth meshes over an editable grid. Editing can expose the grid. See [data credits](DATA_SOURCES.md).
- Run `node --test tests/*.test.cjs` for the regression suite.

## Overview

Mini World is a no-build Three.js sandbox. Walk through Beijing, Washington, Tokyo, the Forbidden City and more, build at 0.25–1 m scale, and take vehicles, trains, drones and carriers out for a run — all in one static page.

## Features

- Explore / build / fight with walkable multi-storey buildings, 20 cm staircases and per-floor elevators.
- Ten worlds including Beijing, Washington, Tokyo, the Forbidden City, Chang'an by night, UESTC campus and a global expedition mode.
- Fine construction at 0.25 / 0.5 / 1 m, city props, gardens, markets and a harbour fish market.
- Vehicles, loop trains, drone swarms, anti-air interception and carrier deck take-off.
- AI dialogue building, world notes and a guestbook, weather and seasons, soldier squads and naval combat.
- Import/export for worlds, weapons and characters; only local Three.js r150, no build step.

## Live entry

| Entry | Link |
| --- | --- |
| Project portal | [etherealnymph.github.io/web-projects/index.html#projects](https://etherealnymph.github.io/web-projects/index.html#projects) |
| Direct page | [https://etherealnymph.github.io/web-projects/mini-world/](https://etherealnymph.github.io/web-projects/mini-world/) |
| Local | Run `python serve.py`, or serve the root and open `http://127.0.0.1:8123/mini-world/` (HTTP is needed for model and AI features). |

## Project structure

```text
mini-world/
├─ index.html
├─ css/ / js/                 # engine, world, player, combat, UI
├─ assets/                    # textures, menu art, screenshots source
├─ characters/ / weapons/     # model definitions
├─ worlds/                    # ten world definitions
├─ prompt/ / skills/          # AI builder prompts and rules
├─ tests/                     # node:test + model gallery
├─ vendor/three.min.js
├─ serve.py                   # tiny local server
├─ DATA_SOURCES.md
└─ docs/windward.jpg
```

Original detailed notes (Chinese): [README_ORIGINAL.md](README_ORIGINAL.md).

## Boundaries and notes

- Worlds and landmarks are artistic approximations, not surveyed replicas. WebGL frame rate depends on the device.

## Other projects

| Project | README | Live page |
| --- | --- | --- |
| **Analog Atlas** / 硅海图谱 | [README](../analog-atlas/README.md) | [Open](https://etherealnymph.github.io/web-projects/analog-atlas/) |
| **Bilingual Dictionary** / 中英双语词典 | [README](../bilingual-dictionary/README.md) | [Open](https://etherealnymph.github.io/web-projects/bilingual-dictionary/) |
| **Blog Platform** / 博客平台 | [README](../blog-platform/README.md) | — *(server-side)* |
| **Circuit Lab** / 观澜电路 | [README](../circuit-lab/README.md) | [Open](https://etherealnymph.github.io/web-projects/circuit-lab/) |
| **Field Drift** / 场海 | [README](../field-drift/README.md) | [Open](https://etherealnymph.github.io/web-projects/field-drift/) |
| **Fourier Contour** / 圆上之圆 | [README](../fourier-contour/README.md) | [Open](https://etherealnymph.github.io/web-projects/fourier-contour/) |
| **GM/ID Studio** / GM/ID 设计工作台 | [README](../gm-id-studio/README.md) | [Open](https://etherealnymph.github.io/web-projects/gm-id-studio/dist/GM-ID-Studio.html) |
| **Insight Space** / 体悟集 | [README](../insight-space/README.md) | [Open](https://etherealnymph.github.io/web-projects/insight-space/) |
| **Life Guide** / 高性价比人生指南 | [README](../life-guide/README.md) | [Open](https://etherealnymph.github.io/web-projects/life-guide/) |
| **Logic Loom** / 逻辑织机 | [README](../logic-loom/README.md) | [Open](https://etherealnymph.github.io/web-projects/logic-loom/) |
| **Math Competition** / 大学生数学竞赛 | [README](../math-competition/README.md) | [Open](https://etherealnymph.github.io/web-projects/math-competition/web/) |
| **Number Sense Trainer** / 数感训练场 | [README](../number-sense-trainer/README.md) | [Open](https://etherealnymph.github.io/web-projects/number-sense-trainer/index.html) |
| **Semiconductor Devices** / 半导体物理与器件 | [README](../semiconductor-devices/README.md) | [Open](https://etherealnymph.github.io/web-projects/semiconductor-devices/) |
| **Silicon Notes** / 硅间札记 | [README](../silicon-notes/README.md) | [Open](https://etherealnymph.github.io/web-projects/silicon-notes/) |
| **Tidal Soundscape** / 潮汐声景 | [README](../soundscape/README.md) | [Open](https://etherealnymph.github.io/web-projects/soundscape/) |
| **SPICE RF Calculator** / TSMC RF 器件计算器 | [README](../spice-rf-calculator/README.md) | [Open](https://etherealnymph.github.io/web-projects/spice-rf-calculator/spice-rf-calculator.html) |
| **Stock Trading Simulator** / 股市训练场 | [README](../stock-trading-simulator/README.md) | [Open](https://etherealnymph.github.io/web-projects/stock-trading-simulator/stock-trading-simulator.html) |
| **Stock Quote API** / A 股行情后端 | [README](../stock-quote-api/README.md) | — *(server-side)* |


More single-page labs, games and tools are listed in the [repository README](../README.md).

## Author

**Etherealnymph** — [2115487769@qq.com](mailto:2115487769@qq.com)

More projects: [web-projects](https://github.com/Etherealnymph/web-projects) · [portal](https://etherealnymph.github.io/web-projects/index.html#projects)
