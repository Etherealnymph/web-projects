# 群岛前线 · Island Command 3D Assets

[简体中文](README_CN.md) · [English](README_EN.md)

**145 个 GLB，其中 50 个带动画。** 从[模型预览](./index.html)挑选单兵、编队、设施和整张地图。可单独导入一个 GLB，也可复制整个目录进行编辑。

**145 GLBs, including 50 animated assets.** Open the [viewer](./index.html) to browse soldiers, formations, facilities and maps. Import a single file or copy this directory to edit the source.

| 用途 · Task | 入口 · File |
| --- | --- |
| 读取清单 · Read metadata | [manifest.json](./manifest.json) |
| 查看步态 · Inspect a walking cycle | [person_squad_blue.glb](./soldiers/person_squad_blue.glb) |
| 复用编队 · Import a formation | [automata_blue.glb](./formations/automata_blue.glb) |
| 导入建筑 · Import a building | [hangar.glb](./facilities/hangar.glb) |
| 查看场景 · Open a map | [archipelago_0.glb](./maps/archipelago_0.glb) |
| 校验文件 · Validate files | [check.cjs](./check.cjs) |

```bash
node check.cjs
```

[Three.js license](./vendor/three-LICENSE.txt)
