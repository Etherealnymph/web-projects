<div align="center">

[![Live Demo](https://img.shields.io/badge/Live_Demo-Open-2f6feb?style=flat-square)](https://etherealnymph.github.io/web-projects/field-drift/) [![Portal](https://img.shields.io/badge/Portal-All_Projects-6e7781?style=flat-square)](https://etherealnymph.github.io/web-projects/index.html#projects) ![Stack](https://img.shields.io/badge/Stack-JavaScript%20%7C%20WebGL-f1e05a?style=flat-square)

# Field Drift · 场海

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


**An electromagnetic sandbox: drift through q(E+v×B) fields, run nine intuition labs, and build your own field sources.**

电磁场沙盒：在 q(E+v×B) 场中漂流，做九个物理直觉实验，并搭建自己的场源。

[![English](https://img.shields.io/badge/English-README__EN-2f6feb?style=flat-square)](README_EN.md) [![中文](https://img.shields.io/badge/%E4%B8%AD%E6%96%87-README__CN-d1492f?style=flat-square)](README_CN.md) [![README](https://img.shields.io/badge/README-index-6e7781?style=flat-square)](README.md)

**English** · [简体中文](README_CN.md) · [README index](README.md) · [All projects](../README.md)

<a href="docs/screenshot.png"><img src="docs/screenshot.png" alt="Field Drift screenshot" width="880"></a>

</div>

## Quick links · 快速入口

| | |
| --- | --- |
| Project portal · 项目总入口 | [etherealnymph.github.io/web-projects/index.html#projects](https://etherealnymph.github.io/web-projects/index.html#projects) |
| Live page · 在线页面 | [https://etherealnymph.github.io/web-projects/field-drift/](https://etherealnymph.github.io/web-projects/field-drift/) |
| English | [README_EN.md](README_EN.md) |
| 简体中文 | [README_CN.md](README_CN.md) |

### English

The [3D field](index.html) contains seven missions and a sandbox. The [original lab](lab.html) retains nine guided experiments, a field studio with charge and current sources and the earlier campaign.

### 简体中文

[三维漫游](index.html)提供七组任务与自由探索。另可打开[原版实验室](lab.html)，进行九个物理实验、查看电势和磁矢势，或重玩旧版关卡。

---

**Contact · 联系方式:** Etherealnymph
