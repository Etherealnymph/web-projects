<div align="center">

[![Live Demo](https://img.shields.io/badge/Live_Demo-Open-2f6feb?style=flat-square)](https://etherealnymph.github.io/web-projects/field-drift/) [![Portal](https://img.shields.io/badge/Portal-All_Projects-6e7781?style=flat-square)](https://etherealnymph.github.io/web-projects/index.html#projects) ![Stack](https://img.shields.io/badge/Stack-JavaScript%20%7C%20WebGL-f1e05a?style=flat-square)

# Field Drift

[Explore the 3D field](index.html) · [Windows and offline web 2.0.0](../tools/FieldDrift-2.0.0.zip) · [Physics lab](lab.html)

![Probe, field lines, dipole, coil and intensity slice](docs/spatial.jpg)

Updated 2026-12-27. The probe stays still until you move it. Drag to look around, scroll to zoom, use WASD to move and Q/E to descend or climb. Hold Shift to accelerate. Press V for overview, follow or first-person mode. On a touchscreen use the left joystick and right altitude buttons, drag to look and pinch to zoom.

**Take a measurement.** Select a gold beacon to approach it. Choose E, D, B or H and press F to perform the current action. Record up to three locations in the measurement panel. Return to a location by choosing its reading. Use XZ, XY and YZ slices to inspect the distribution on a fixed plane or follow the probe.

**Compare charged particles.** Press J to fire a red positive and a blue negative particle. Open the particle panel to set their initial speed or replay from the same point. With only the magnetic force enabled they bend in opposite directions and retain their speeds. Press T for slow motion.

**Try seven missions.** Tune the medium and coil, aim charged particles through a receiver, catch field peaks and track moving targets. Press M to choose a mission or a sandbox, C to restore the overview, H to hide controls and R to retry.

**Units and scope.** The displays give magnitudes of electric field E (V/m), displacement D (nC/m²), magnetic flux density B (μT) and magnetic field H (A/m). D = ε₀εᵣE and B = μ₀μᵣH in a linear, homogeneous, isotropic material. Fields near source centers are bounded. Intensity colors are nonlinear. Wave and trajectory time are scaled for interaction. The game loads Three.js locally and requires WebGL.

[Paired particles](docs/beam.jpg) · [Wave and slice](docs/wave.jpg) · [Phone](docs/mobile.jpg) · [Model notes](DESIGN.md)

## Physics lab


**An electromagnetic sandbox: drift through q(E+v×B) fields, run nine intuition labs, and build your own field sources.**

[![English](https://img.shields.io/badge/English-README__EN-2f6feb?style=flat-square)](README_EN.md) [![中文](https://img.shields.io/badge/%E4%B8%AD%E6%96%87-README__CN-d1492f?style=flat-square)](README_CN.md) [![README](https://img.shields.io/badge/README-index-6e7781?style=flat-square)](README.md)

**English** · [简体中文](README_CN.md) · [README index](README.md) · [All projects](../README.md)

<a href="docs/screenshot.png"><img src="docs/screenshot.png" alt="Field Drift screenshot" width="880"></a>

</div>

## Overview

The [3D field](index.html) contains seven missions and a sandbox. The [original lab](lab.html) retains nine guided experiments, a field studio with charge and current sources and the earlier campaign.

## Features

- Nine guided labs: cyclotron motion, velocity selector, drag & Hall drift, pendulum, driven resonance, projectile with drag, orbits to escape, magnetic induction and standing waves.
- Seven-level drift campaign on a relativistic Boris integrator, fixed 1/120 s steps, a 0.93c speed limit and gates timed by completed physics steps.
- Field studio: place charges, dipoles, line/surface/volume currents and solenoids; inspect φ potential and A vector-potential slices in real time.
- Trajectory, force, energy and power readouts, with the equations and validity range shown for every case.
- Desktop and touch controls; prediction prompts stay local to the page.

## Live entry

| Entry | Link |
| --- | --- |
| Project portal | [etherealnymph.github.io/web-projects/index.html#projects](https://etherealnymph.github.io/web-projects/index.html#projects) |
| Direct page | [https://etherealnymph.github.io/web-projects/field-drift/](https://etherealnymph.github.io/web-projects/field-drift/) |
| Local | Open `field-drift/index.html`, or serve the root and open `http://127.0.0.1:8123/field-drift/`. |

## Project structure

```text
field-drift/
├─ index.html              # 3D exploration and missions
├─ model.js, world.js, game.js
├─ shared/                 # controls, camera and progress
├─ lab.html                # original experiments and field studio
├─ css/
├─ js/                     # integrators, field sources, rendering, UI
├─ docs/screenshot.png
├─ DESIGN.md               # physics models, units and boundaries
└─ tests/                  # node:test physics and UI tests
```

## Boundaries and notes

- Mechanics labs use SI units; electromagnetic trajectories use c = m = 1. Each lab states its own conventions.
- Vector arrows use a compressed length mapping — direction is faithful, magnitudes should be read from the numbers.

## Other projects

| Project | README | Live page |
| --- | --- | --- |
| **Analog Atlas** / 硅海图谱 | [README](../analog-atlas/README.md) | [Open](https://etherealnymph.github.io/web-projects/analog-atlas/) |
| **Bilingual Dictionary** / 中英双语词典 | [README](../bilingual-dictionary/README.md) | [Open](https://etherealnymph.github.io/web-projects/bilingual-dictionary/) |
| **Blog Platform** / 博客平台 | [README](../blog-platform/README.md) | — *(server-side)* |
| **Circuit Lab** / 观澜电路 | [README](../circuit-lab/README.md) | [Open](https://etherealnymph.github.io/web-projects/circuit-lab/) |
| **Fourier Contour** / 圆上之圆 | [README](../fourier-contour/README.md) | [Open](https://etherealnymph.github.io/web-projects/fourier-contour/) |
| **GM/ID Studio** / GM/ID 设计工作台 | [README](../gm-id-studio/README.md) | [Open](https://etherealnymph.github.io/web-projects/gm-id-studio/dist/GM-ID-Studio.html) |
| **Insight Space** / 体悟集 | [README](../insight-space/README.md) | [Open](https://etherealnymph.github.io/web-projects/insight-space/) |
| **Life Guide** / 高性价比人生指南 | [README](../life-guide/README.md) | [Open](https://etherealnymph.github.io/web-projects/life-guide/) |
| **Logic Loom** / 逻辑织机 | [README](../logic-loom/README.md) | [Open](https://etherealnymph.github.io/web-projects/logic-loom/) |
| **Math Competition** / 大学生数学竞赛 | [README](../math-competition/README.md) | [Open](https://etherealnymph.github.io/web-projects/math-competition/web/) |
| **Mini World** / 迷你世界 | [README](../mini-world/README.md) | [Open](https://etherealnymph.github.io/web-projects/mini-world/) |
| **Number Sense Trainer** / 数感训练场 | [README](../number-sense-trainer/README.md) | [Open](https://etherealnymph.github.io/web-projects/number-sense-trainer/index.html) |
| **Semiconductor Devices** / 半导体物理与器件 | [README](../semiconductor-devices/README.md) | [Open](https://etherealnymph.github.io/web-projects/semiconductor-devices/) |
| **Silicon Notes** / 硅间札记 | [README](../silicon-notes/README.md) | [Open](https://etherealnymph.github.io/web-projects/silicon-notes/) |
| **Tidal Soundscape** / 潮汐声景 | [README](../soundscape/README.md) | [Open](https://etherealnymph.github.io/web-projects/soundscape/) |
| **SPICE RF Calculator** / TSMC RF 器件计算器 | [README](../spice-rf-calculator/README.md) | [Open](https://etherealnymph.github.io/web-projects/spice-rf-calculator/spice-rf-calculator.html) |
| **Stock Trading Simulator** / 股市训练场 | [README](../stock-trading-simulator/README.md) | [Open](https://etherealnymph.github.io/web-projects/stock-trading-simulator/stock-trading-simulator.html) |
| **Stock Quote API** / A 股行情后端 | [README](../stock-quote-api/README.md) | — *(server-side)* |


More single-page labs, games and tools are listed in the [repository README](../README.md).

## Author

**Etherealnymph**

More projects: [web-projects](https://github.com/Etherealnymph/web-projects) · [portal](https://etherealnymph.github.io/web-projects/index.html#projects)
