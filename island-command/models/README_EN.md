# Island Command model library

[简体中文](README_CN.md) · **English** · [Overview](README.md)

Copy this directory to use it on its own. Open [index.html](./index.html) in a browser, drag to orbit and scroll to zoom. Filter by Chinese name, filename, category or team. The download button links to the selected GLB.

## Read the manifest

[manifest.json](./manifest.json) lists **145 GLBs**, including team variants and assemblies. **50** files contain animation. Look up each asset by `items[].id`, group variants by `key` and resolve `file` relative to this directory. The `side` field uses 1 for blue, −1 for red and 0 for shared assets.

Each item includes its Chinese `name`, `category`, `notes`, animation flag `animated`, node count `nodes`, axis-aligned bounds `min` and `max`, file size `bytes` and checksum `sha256`.

| Directory | GLBs | Contents |
| --- | ---: | --- |
| [soldiers](./soldiers/) | 14 | Infantry, mountain and airborne personnel, medics, engineers, flag bearers and signalers in two colors |
| [units](./units/) | 64 | 32 mobile unit types per team, including squads, robotic dogs, aircraft, drones and ships |
| [formations](./formations/) | 14 | Seven groups per team with relative positions and node hierarchies intact |
| [facilities](./facilities/) | 23 | Bases, three control points, deployable facilities, hangar, tower, depot, helipad and components |
| [props](./props/) | 13 | Individual quadcopter and robotic dog, parachutes, crates, containers, flags and lights |
| [environment](./environment/) | 14 | Eight bridges, palms, evergreens, snowy trees and coastal rocks |
| [maps](./maps/) | 3 | Three island scenes with terrain, sea, bases, bridges and foliage |

Try a [soldier](./soldiers/person_squad_blue.glb), [squad](./units/squad_blue.glb), [unmanned formation](./formations/automata_blue.glb), [blue base](./facilities/island_0_blue.glb), [hangar](./facilities/hangar.glb) or [complete map](./maps/archipelago_0.glb).

## Import settings

- Each file is a self-contained binary glTF 2.0 asset. Preserve vertex colors (`COLOR_0`) and use material preview to see the PBR materials. No external textures are required.
- Y points up. Most mobile assets face local −Z. A soldier is about 2.5 game units tall. Assets are sized for readability from above. Use the manifest bounds to rescale them for your scene.
- Soldier origins are near the feet. Aircraft and ships use their own local origins. Formations retain their layout. Map origins are at the world center. A standalone bridge runs along local Z.
- The head, torso, shoulders, hips and knees rotate as rigid parts. There is no skinning, facial animation or standard humanoid rig. Rotorcraft have animated rotors. Walk cycles loop in place, so the host application supplies translation.
- Exported maps use 256 × 256 terrain segments and a static water material. The game uses 448 × 448 segments and adds waves, foam, flag motion and control-point state at runtime. The browser viewer constructs previews using the same source modules as the exporter.

## Edit and validate

| Source | Purpose |
| --- | --- |
| [src/catalog.js](./src/catalog.js) | Unit definitions, map layouts and math helpers |
| [src/units.js](./src/units.js) | Geometry batching, vehicles, robots, aircraft, ships and support facilities |
| [src/soldiers.js](./src/soldiers.js) | Personnel, formations, parachutes and walk cycles |
| [src/bases.js](./src/bases.js) | Bases, control points, flags, helipads and supplies |
| [src/terrain.js](./src/terrain.js) | Terrain, trees, bridges and water shaders |
| [src/library.js](./src/library.js) | Asset list and assembly functions |
| [glb.cjs](./glb.cjs) | GLB serialization, vertex colors and animation channels |
| [export.cjs](./export.cjs) | Batch export and manifest generation |
| [check.cjs](./check.cjs) | Binary structure, ranges, hierarchy, animation and hash checks |

Run `node check.cjs` from this directory to validate existing files. After changing the source, use the following commands to rebuild and check the library. **Export overwrites the manifest and matching GLBs.** Save manual edits separately first.

```bash
node export.cjs
node check.cjs
```

The scripts run locally with Node.js. Three.js r152 is bundled in [vendor](./vendor/). See its [license](./vendor/three-LICENSE.txt).
