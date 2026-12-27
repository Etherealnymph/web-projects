<div align="center">

[![Live Demo](https://img.shields.io/badge/Live_Demo-Open-2f6feb?style=flat-square)](https://etherealnymph.github.io/web-projects/field-drift/) [![Portal](https://img.shields.io/badge/Portal-All_Projects-6e7781?style=flat-square)](https://etherealnymph.github.io/web-projects/index.html#projects) ![Stack](https://img.shields.io/badge/Stack-JavaScript%20%7C%20WebGL-f1e05a?style=flat-square)

# 场海

[开始三维漫游](index.html) · [Windows 与离线网页 2.0.0](../tools/FieldDrift-2.0.0.zip) · [原版物理实验室](lab.html)

![双极场、线圈、探针与场强截面](docs/spatial.jpg)

2026-12-27 更新。打开后可以停在原地观察，或把探针移动到任意采样点。拖动旋转、滚轮缩放，WASD 或方向键移动，Q 下降，E 升高，Shift 加速。V 在全局、跟随和第一视角之间切换。触屏用左侧摇杆移动、右侧按钮升降，拖动空白处看向不同方向，两指缩放。

**第一次测量**　点击金色采样站靠近，按下方的 E、D、B、H 切换显示，按 F 执行当前操作。点「测量」记录当前位置。移动后再记录两次，可比较 A、B、C 三处的读数，点记录能回到该处。切面可以取 XZ、XY、YZ，既能跟随探针，也能固定。

**对照粒子轨迹**　打开「粒子束」，设置初速度，在同一点发射红色正粒子和蓝色负粒子。也可直接按 J 发射。切换到「仅 B」再原位重放，可看到两条轨迹向相反方向弯曲，两个速率读数保持不变。按 T 慢放。

**七组任务**　从双极引航开始，先调介电常数和磁导率，再用洛伦兹力改变粒子弹道、捕捉波峰、联合校准场量。最后一关要追上移动信标。按 M 可直接选关或进入自由探索，按 C 回到全局，H 隐藏界面，R 重来。

**读数的物理意义**　底部四个数值为探针处的矢量模。电场强度 E 用 V/m，电位移 D 用 nC/m²，磁感应强度 B 用 μT，磁场强度 H 用 A/m。在线性、均匀、各向同性介质中，D = ε₀εᵣE，B = μ₀μᵣH。同向的场线会重合。切换介质时，对比两个点的数值比只看场线更有用。

三维模型对点电荷和磁偶极子中心做了有限化处理。色标采用非线性映射，波速和弹道时间按交互需要缩放。定量轨道实验见下方实验室。运行时从本机加载 Three.js 和着色器，三维画面需支持 WebGL。

[正负粒子轨迹](docs/beam.jpg) · [波峰与切面](docs/wave.jpg) · [手机视图](docs/mobile.jpg) · [模型与测试](DESIGN.md)

## 物理实验室


**电磁场沙盒：在 q(E+v×B) 场中漂流，做九个物理直觉实验，并搭建自己的场源。**

[![English](https://img.shields.io/badge/English-README__EN-2f6feb?style=flat-square)](README_EN.md) [![中文](https://img.shields.io/badge/%E4%B8%AD%E6%96%87-README__CN-d1492f?style=flat-square)](README_CN.md) [![README](https://img.shields.io/badge/README-index-6e7781?style=flat-square)](README.md)

[English](README_EN.md) · **简体中文** · [README 索引](README.md) · [全部项目](../README.md)

<a href="docs/screenshot.png"><img src="docs/screenshot.png" alt="场海 截图" width="880"></a>

</div>

## 项目简介

[三维漫游](index.html)提供七组任务与自由探索。另可打开[原版实验室](lab.html)，进行九个物理实验、查看电势和磁矢势，或重玩旧版关卡。

## 功能

- 九个引导实验：磁场回旋、速度选择器、阻力与霍耳漂移、单摆、受迫共振、带阻力抛体、圆轨道到逃逸、磁通感应与驻波。
- 七关漂流战役使用相对论 Boris 积分器、固定 1/120 秒步长、0.93c 速度上限，门的计时按实际完成的物理步长计算。
- 场实验室：放置电荷、偶极子、线 / 面 / 体电流与螺线管，实时查看 φ 电势与 A 磁矢势切面。
- 给出轨迹、受力、能量与功率读数，每个案例都显示方程与适用范围。
- 支持鼠标、键盘与触屏；预测提示只保留在当前页面。

## 网页入口

| 入口 | 链接 |
| --- | --- |
| 项目总入口 | [etherealnymph.github.io/web-projects/index.html#projects](https://etherealnymph.github.io/web-projects/index.html#projects) |
| 直接页面 | [https://etherealnymph.github.io/web-projects/field-drift/](https://etherealnymph.github.io/web-projects/field-drift/) |
| 本地 | 直接打开 `field-drift/index.html`，或在根目录起服务后打开 `http://127.0.0.1:8123/field-drift/`。 |

## 项目结构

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

## 边界与说明

- 力学实验使用 SI 单位；电磁轨迹采用 c = m = 1。每个实验页都写有自己的约定。
- 矢量箭头使用压缩长度映射——方向可靠，大小应以读数为准。

## 其他项目

| 项目 | README | 网页 |
| --- | --- | --- |
| **Analog Atlas** / 硅海图谱 | [README](../analog-atlas/README.md) | [打开](https://etherealnymph.github.io/web-projects/analog-atlas/) |
| **Bilingual Dictionary** / 中英双语词典 | [README](../bilingual-dictionary/README.md) | [打开](https://etherealnymph.github.io/web-projects/bilingual-dictionary/) |
| **Blog Platform** / 博客平台 | [README](../blog-platform/README.md) | — *(需服务端)* |
| **Circuit Lab** / 观澜电路 | [README](../circuit-lab/README.md) | [打开](https://etherealnymph.github.io/web-projects/circuit-lab/) |
| **Fourier Contour** / 圆上之圆 | [README](../fourier-contour/README.md) | [打开](https://etherealnymph.github.io/web-projects/fourier-contour/) |
| **GM/ID Studio** / GM/ID 设计工作台 | [README](../gm-id-studio/README.md) | [打开](https://etherealnymph.github.io/web-projects/gm-id-studio/dist/GM-ID-Studio.html) |
| **Insight Space** / 体悟集 | [README](../insight-space/README.md) | [打开](https://etherealnymph.github.io/web-projects/insight-space/) |
| **Life Guide** / 高性价比人生指南 | [README](../life-guide/README.md) | [打开](https://etherealnymph.github.io/web-projects/life-guide/) |
| **Logic Loom** / 逻辑织机 | [README](../logic-loom/README.md) | [打开](https://etherealnymph.github.io/web-projects/logic-loom/) |
| **Math Competition** / 大学生数学竞赛 | [README](../math-competition/README.md) | [打开](https://etherealnymph.github.io/web-projects/math-competition/web/) |
| **Mini World** / 迷你世界 | [README](../mini-world/README.md) | [打开](https://etherealnymph.github.io/web-projects/mini-world/) |
| **Number Sense Trainer** / 数感训练场 | [README](../number-sense-trainer/README.md) | [打开](https://etherealnymph.github.io/web-projects/number-sense-trainer/index.html) |
| **Semiconductor Devices** / 半导体物理与器件 | [README](../semiconductor-devices/README.md) | [打开](https://etherealnymph.github.io/web-projects/semiconductor-devices/) |
| **Silicon Notes** / 硅间札记 | [README](../silicon-notes/README.md) | [打开](https://etherealnymph.github.io/web-projects/silicon-notes/) |
| **Tidal Soundscape** / 潮汐声景 | [README](../soundscape/README.md) | [打开](https://etherealnymph.github.io/web-projects/soundscape/) |
| **SPICE RF Calculator** / TSMC RF 器件计算器 | [README](../spice-rf-calculator/README.md) | [打开](https://etherealnymph.github.io/web-projects/spice-rf-calculator/spice-rf-calculator.html) |
| **Stock Trading Simulator** / 股市训练场 | [README](../stock-trading-simulator/README.md) | [打开](https://etherealnymph.github.io/web-projects/stock-trading-simulator/stock-trading-simulator.html) |
| **Stock Quote API** / A 股行情后端 | [README](../stock-quote-api/README.md) | — *(需服务端)* |


更多单页实验、游戏与工具见[仓库根 README](../README.md)。

## 作者

**Etherealnymph**

更多项目：[web-projects](https://github.com/Etherealnymph/web-projects) · [项目总入口](https://etherealnymph.github.io/web-projects/index.html#projects)
