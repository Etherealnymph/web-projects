# Island Command

[简体中文](README_CN.md) · **English** · [Overview](README.md) · [Games](../portal/docs/sections/games/README_EN.md) · [GitHub Pages](https://etherealnymph.github.io/web-projects/island-command/)

Command the blue team in a fictional capture-the-flag exercise. Six categories cover land, air, sea, unmanned formations, engineering support and soldiers. Choose from **36 formations and facilities**. Each side has 30 formation slots. The map contains three scoring objectives and two protected bases.

Open [index.html](index.html) in Chrome or Edge with WebGL 2 and hardware acceleration. Keep the whole folder, including `models/`. The game runs offline with local scripts, procedural models and synthesized sound.

![Deployment view](previews/islands.jpg)

## First exercise

1. Select the blue base and click A or B to assign the starting mobile formations.
2. Pick a card and click an island. The game sends the formation from the nearest friendly base or objective and deducts its supply cost.
3. Start the exercise with **Space**. Planning has no timer. You can issue orders while paused and switch between half, normal and double speed.
4. Select a blue formation and choose another island to redirect it. Use the eye icon to follow the formation and **R** to return to the overview.
5. Each controlled objective earns a point per second. Reach 300 on 翡翠群岛, 360 on 赤沙港湾 or 420 on 霜峰列岛. The map menu and settings let you change the map and difficulty.

| Input | Action |
| --- | --- |
| Left click or tap | Select, deploy or assign a destination |
| Drag a box, Shift-click or double-click | Select a group, add to a selection or select mobile units on one island |
| WASD, middle drag or touch drag | Pan |
| Right drag, wheel or pinch | Rotate and tilt, or zoom |
| Tab and 1–6 | Cycle categories and select a card |
| Q / E | Select rally or airdrop, then choose an objective |
| Space / Esc / R | Start or pause, cancel, or reset the view |

## Objectives and supplies

Formations contribute to control after arrival. Contested objectives drain stamina. Exhausted formations leave the exercise. Medical teams restore stamina and command formations increase local control. Friendly territory can host supply stations, medical tents, command towers and camps. Recalling a formation refunds up to 60% of its cost based on stamina.

When a crate timer expires, the team controlling that objective receives 115 supplies. Rally raises blue control by 60% for 14 seconds. Airdrop restores stamina and adds up to two temporary drone teams if slots are available.

![Following a squad](previews/squad.png)

## Sound

[Listen to the exercise](previews/sound.wav) in 48 kHz stereo. Activate sound with a click or key press. Settings store separate levels for music, event cues, ambience and movement. Release a slider to preview it.

Planning uses wind and waves. Strings, keys and percussion follow the score and contested objectives. Camera movement changes the position and loudness of footsteps, vehicles, aircraft, drones and boats. Distinct cues signal deployment, changes of control, supplies and results. Opening settings fades continuous audio. Hiding the tab suspends the audio context.

## Reusable models

Use the [viewer](models/index.html) to browse, rotate, filter and download models. The [asset guide](models/README_EN.md) describes import settings, editable sources and export commands. The [manifest](models/manifest.json) covers 145 GLB files, including team colors, individual assets and combined formations. The [ZIP archive](models.zip) contains the complete standalone library.

## Rendering and tests

Water shading uses depth, animated ripples, shoreline foam and highlights. Static shadows, instancing, merged geometry and resolution scaling reduce draw cost. The simulation runs at 60 fixed steps per second with display interpolation. Use the gear menu to show FPS or switch between Auto, Performance and Fine.

An earlier Fine-mode run in headless Chrome used a 1920 × 1080 viewport, a 2572 × 1447 render surface and an NVIDIA GeForce RTX 5060 Laptop GPU. The first map at double speed averaged 164.8 FPS over 12,695 animation intervals in about 77 seconds. The 99th percentile was 6.3 ms and the longest interval was 24.3 ms. Results vary by device and browser.

Run these commands from `island-command/`. Browser checks use Python, Playwright and Chrome.

| Command | Coverage |
| --- | --- |
| `node --test tests/simulation.test.js` | Deployment, routes, cooldowns, resources and all three maps |
| `node models/check.cjs` | GLB geometry, hierarchy, animation and hashes |
| `python tests/browser.py --fine` | Full exercise, performance, restart and map switching |
| `python tests/controls.py` | Camera follow, group selection, settings and touch input |
| `python tests/library.py` | Viewer filters, scene changes and downloads |

[Simulation](sim.js) · [Controls](command.js) · [Rendering](view.js) · [Mixer](mix.js) · [Score and cues](audio.js) · [Three.js license](models/vendor/three-LICENSE.txt)
