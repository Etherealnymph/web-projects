<div align="center">

[![Live Demo](https://img.shields.io/badge/Live_Demo-Open-2f6feb?style=flat-square)](https://etherealnymph.github.io/web-projects/number-sense-trainer.html) [![Portal](https://img.shields.io/badge/Portal-All_Projects-6e7781?style=flat-square)](https://etherealnymph.github.io/web-projects/index.html#projects) ![Stack](https://img.shields.io/badge/Stack-JavaScript-f1e05a?style=flat-square)

# Number Sense Trainer

**Recognize π/2 in 1.5708, make 24 with four cards, and collect 36 stars along a mountain trail.**

[![English](https://img.shields.io/badge/English-README__EN-2f6feb?style=flat-square)](README_EN.md) [![中文](https://img.shields.io/badge/%E4%B8%AD%E6%96%87-README__CN-d1492f?style=flat-square)](README_CN.md) [![README](https://img.shields.io/badge/README-index-6e7781?style=flat-square)](README.md)

**English** · [简体中文](README_CN.md) · [README index](README.md) · [All projects](../README.md)

<a href="docs/screenshot.png"><img src="docs/screenshot.png" alt="Number Sense Trainer screenshot" width="880"></a>

</div>

## First puzzle

When the game shows `1.5708`, enter `pi/2` or tap `π`, `/`, and `2`, then press Enter. You can experiment with decimals, fractions and functions in the calculator. Use fractions for decimals in a submitted expression. The game interface is in Chinese.

[Mobile view](docs/mobile.png) · [Trail at night](docs/trail.png) · [Music and effects (WAV)](docs/preview.wav)

## Seven modes

| Mode | How to play |
| --- | --- |
| Expression recovery | Reconstruct ten expressions. Choose 4, 6, 8 or 10 decimal places, or adaptive difficulty. Answers must be within half a unit of the last displayed place of the original value. |
| Comparison | Pick the larger expression in 15 seconds with a tap or the arrow keys. Compare both values after answering. |
| Estimation | Estimate eight values. A relative error of 3% or less counts as correct. |
| Make 24 | Select a card, an operator and a second card. Each of the six hands has a solution. Undo a move, reset the hand or request a hint. |
| Number line | Place six estimates on a slider using touch or the arrow keys. A marker shows the true value. The tolerance is 8% of the line length. |
| Mental sprint | Choose 30, 60 or 90 seconds and press 1–4 to answer. Streaks earn extra points. |
| Mountain trail | Play five mixed puzzles at each of 12 stops. Three, four or five correct answers earn one, two or three stars. A single star unlocks the next stop. |

- **Daily challenge** uses the local date to select five puzzles. Get at least three right on your first completed run of the day for 150 extra XP.
- **Review** keeps up to 60 missed or revealed puzzles. Replay up to ten at a time. Correct answers leave the queue.
- **Progress** awards a level every 1,000 XP. Open the medal next to the avatar to view eight achievements. Save scores to a local leaderboard after a round.
- **Sound** starts after an interaction. Music defaults to off. Settings include separate music and effects levels, with a master mute in the toolbar.
- **Pause** by clicking the timer or pressing `P` outside a text field. Switching modes or hiding the page pauses the previous timer. Settings also include reduced motion and auto-advance for the first three modes.

## Live entry

| Entry | Link |
| --- | --- |
| Project portal | [etherealnymph.github.io/web-projects/index.html#projects](https://etherealnymph.github.io/web-projects/index.html#projects) |
| Direct page | [https://etherealnymph.github.io/web-projects/number-sense-trainer.html](https://etherealnymph.github.io/web-projects/number-sense-trainer.html) |
| Local | Open the generated page at the repository root (`../number-sense-trainer.html`), or rebuild it with `node build.js`. |

## Build and test

Run these commands in `number-sense-trainer.src/`. The build and the first two test suites use Node.js. Browser tests also require Python, Playwright and a local Google Chrome installation.

```sh
node build.js
node test-core.js
node --test test-puzzles.js
python test-browser.py
```

| File | Purpose |
| --- | --- |
| `shell.html`, `styles.css`, `landscape.svg` | Layout, light and dark themes, and vector scenery |
| `core.js`, `puzzles.js` | Constants, expression parser, scoring, rational arithmetic and puzzle generators |
| `ui.js`, `minigames.js`, `arcade.js` | Game flow, clocks, progress and review |
| `sound.js` | Web Audio synthesis, stereo placement and mixing |
| `build.js` | Inlines the game and the shared `../courses/glossary.js`, overwriting `../number-sense-trainer.html` |
| `test-core.js`, `test-puzzles.js`, `test-browser.py`, `e2e-driver.js` | Logic, puzzle, browser, audio and save tests |
| `docs/` | Screenshots and an audio sample. The game runs independently of these files. |

## Saves and offline play

The generated HTML works on its own. Edit the sources here and rebuild. Progress, the last 200 recorded answers and the local leaderboard use the original browser storage keys `ns.profile.v1`, `ns.log.v1` and `ns.rank.v1`. Switching modes preserves an active round. Reloading starts a new one.

Local files, hosted pages and other browsers have separate saves. Use the records tab (记录) to export a JSON backup before moving to another browser. Confirming an import replaces existing data.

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
| **Mini World** / 迷你世界 | [README](../mini-world/README.md) | [Open](https://etherealnymph.github.io/web-projects/mini-world/) |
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
