# Tide Rush

[简体中文](README_CN.md) · **English** · [Overview](README.md) · [Games](../portal/docs/sections/games/README_EN.md) · [GitHub Pages](https://etherealnymph.github.io/web-projects/tide-rush/)

A single-player jet-boat racer with three courses, five computer-controlled rivals and a free-ride mode. Keep the project folder intact and open [index.html](index.html) in Chrome or Edge with WebGL 2 and hardware acceleration. All scripts, art and sound generation are local.

![Tide Rush main menu](previews/menu.jpg)

## First race

Choose **Solfjord** (落日峡湾) and start a race. The boat advances automatically. Hold **W** and line up behind another boat to build energy in its slipstream. Move into open water and hold **Space** to pass. After the first cyan gate, steer left for the next one.

| Action | Keyboard |
| --- | --- |
| Steer | A / D or ← / → |
| Accelerate or brake | W / S or ↑ / ↓ |
| Boost | Hold Space or Shift |
| Roll | Boost on a ramp or just after takeoff |
| Pause or resume | Esc |
| Choose a course and start | ← / → and Enter on the menu |

On touch devices, throttle is automatic. Use the left controls to steer and the right controls to brake or boost. The buttons accept simultaneous touches. Landscape orientation works best on small screens.

![A race on Solfjord](previews/race.jpg)

## Courses and scoring

| Course | Distance | Gates | Ramps | What to watch |
| --- | ---: | ---: | ---: | --- |
| Solfjord | 3.2 km | 16 | 4 | Wide turns for learning boosts and drafting |
| Glacier Strait | 4.1 km | 22 | 8 | Ice, snow and tighter consecutive turns |
| Violet Sound | 5.0 km | 29 | 11 | Narrow channels and closely spaced rocks |

- **Race** against five rivals. Finish order determines the result. Crossing near the middle of a gate earns more energy. Missing a gate breaks the combo and lets you keep racing.
- **Free ride** removes the rivals. Hold the brake to stop, then accelerate again. At the finish, retry or choose another course.
- **Jumps** start at the cyan ramps. Red crosses mark rocks. A normal landing restores 18 energy. Landing a roll restores 32 and extends the speed bonus.
- **Records** include best race times and splits per course. Clearing browser data, using private browsing or moving the folder can make records unavailable.

## Sound

[Listen to gameplay](previews/sound.wav) in 48 kHz stereo. Click or press a key to activate audio. The speaker button toggles all sound. Settings let you preview and save separate levels for music, cues, ambience and engine noise.

The motor responds to speed, boost and airtime. Steering shifts spray between channels. A nearby rival changes pitch and position as it passes. Course-specific melodies gain percussion during boosts. The mixer lowers ambient sound during key events. Pausing fades continuous audio and hiding the tab suspends the audio context.

## Rendering and performance

Open the gear menu or pause to change quality. The frame counter shows the internal render dimensions. **Auto** adapts to recent frame times. **Fine** renders at a higher resolution and updates reflections every frame. **Performance** reduces resolution and reflection frequency. If the screen stays black, check hardware acceleration and the local asset folders.

The renderer requests multisampling and uses a mirrored camera, animated surface normals and view-dependent reflections. Terrain streams in sections. Trees and rocks use instancing. Boat motion advances in 120 fixed steps per second and is interpolated for display.

### Recorded benchmark

An earlier run used headless Chrome, an NVIDIA GeForce RTX 5060 Laptop GPU, a 1920 × 1080 viewport and muted audio. Automated steering, throttle and boost covered Solfjord in about 59.4 seconds. Sampling began 0.3 seconds after the start. These numbers measure animation callbacks and depend on the machine and power settings.

| Quality | Render size | Mean FPS | 99th percentile interval | Longest interval |
| --- | --- | ---: | ---: | ---: |
| Auto | 1920 × 1080 | 164.5 | 7.2 ms | 67.5 ms |
| Fine | 2496 × 1404 | 164.4 | 7.2 ms | 59.2 ms |

## Development

Run these from `tide-rush/`. Browser checks use Python, Playwright and an installed Chrome browser.

| Command | Coverage |
| --- | --- |
| `node --test tests/race.test.js` | Courses, jumps, collisions, boosts and results |
| `python tests/smoke.py` | Menu, driving, pause, touch controls and saved settings |
| `python tests/drive.py` | Full 1080p run and saved record |
| `python tests/drive.py --high` | Repeat in Fine mode |

Use `python tests/smoke.py --preview` to refresh the screenshots. [race.js](race.js) handles the rules and physics. [view.js](view.js), [shaders.js](shaders.js), [fjords.js](fjords.js), [boats.js](boats.js) and [effects.js](effects.js) draw the scene. [mix.js](mix.js) and [audio.js](audio.js) schedule music and synthesize audio. [main.js](main.js) coordinates controls, UI and records.

[Three.js license](vendor/three-LICENSE.txt)
