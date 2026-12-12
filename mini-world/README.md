<div align="center">

[![Live Demo](https://img.shields.io/badge/Live_Demo-Open-2f6feb?style=flat-square)](https://etherealnymph.github.io/web-projects/mini-world/) [![Portal](https://img.shields.io/badge/Portal-All_Projects-6e7781?style=flat-square)](https://etherealnymph.github.io/web-projects/index.html#projects) ![Stack](https://img.shields.io/badge/Stack-Three.js%20%7C%20WebGL-000000?style=flat-square)

# Mini World · 迷你世界 · 逐风群岛

**Fly a seaplane through 49 rings across three island courses, then explore and build in ten sandboxes.**

驾驶水上飞机挑战三条航线、穿越 49 个光环，也可以在十个沙盒世界里旅行和建造。

[![English](https://img.shields.io/badge/English-README__EN-2f6feb?style=flat-square)](README_EN.md) [![中文](https://img.shields.io/badge/%E4%B8%AD%E6%96%87-README__CN-d1492f?style=flat-square)](README_CN.md) [![README](https://img.shields.io/badge/README-index-6e7781?style=flat-square)](README.md)

**English** · [简体中文](README_CN.md) · [README index](README.md) · [All projects](../README.md)

<a href="docs/windward.jpg"><img src="docs/windward.jpg" alt="Mini World screenshot" width="880"></a>

</div>

## 开始游玩

直接打开 [index.html](index.html)，或者在本目录运行 `python serve.py`，访问 [本地游戏](http://127.0.0.1:8123/)。示例世界读取与联网功能使用 HTTP。地图、主场景、飞机和配乐都可离线运行。

- **计时挑战**　用左右箭头选择三条航线。A / D 转向，W / S 爬升和俯冲，空格加速，Shift 减速，R 返回检查点并罚时 3 秒，Esc 暂停。触屏可用虚拟摇杆。靠近海面回充能量，穿环中心获得连击。自由飞行有八处风景可收集。
- **沙盒世界**　原十个世界、继续游戏和导入入口都在主菜单底部。按 P 打开地图，选择集市、书屋或茶楼，进店完成打卡。用 H 查看其他操作。
- **画面与声音**　高画质开启超采样和沙盒柔和阴影。自动档会根据负载调节分辨率、阴影、地形和森林距离。均衡与节能档关闭动态阴影。音量分为总音量、动作、环境、配乐和引擎五项。第一次点击后启动 Web Audio。
- **校园探索**　在电子科技大学或珠海一中按 P，选择“主教学楼 · 互动课堂”。靠近入口和教室的感应门会自动开门。左侧候梯区按 E 选层，右侧为折返楼梯。抵达讲台按 E 答题，每个教室首次答对奖励 15 金币。旧版导出的完整地图保留原建筑布局。
- **模型工坊**　按 O 查看人物、载具与装备，拖动旋转。按 V 切换到第三人称，查看不同背包和护甲的穿戴效果。
- [模型一览](docs/expedition-models.jpg) · [主楼入口](docs/campus-hall.jpg) · [教室](docs/classroom.jpg) · [楼梯](docs/stairs.jpg) · [电梯](docs/lift.jpg)
- **世界规模**　十个新建沙盒共生成 159,597 件场景物件，每个 11,754 至 19,192 件。这里按完整实例计数，同款物品重复摆放也计入。建筑、家具等采用近似碰撞，小型陈列品只作装饰。独立飞行地图另有 11,975 棵树。可编辑结构仍按网格保存，拆改时局部会恢复方块外观。
- **验证**　在项目目录运行 `node --test tests/*.test.cjs`。参见 [数据来源和精度范围](DATA_SOURCES.md)。

## Quick links · 快速入口

| | |
| --- | --- |
| Project portal · 项目总入口 | [etherealnymph.github.io/web-projects/index.html#projects](https://etherealnymph.github.io/web-projects/index.html#projects) |
| Live page · 在线页面 | [https://etherealnymph.github.io/web-projects/mini-world/](https://etherealnymph.github.io/web-projects/mini-world/) |
| English | [README_EN.md](README_EN.md) |
| 简体中文 | [README_CN.md](README_CN.md) |
| Original detailed notes / 原详细说明 | [README_ORIGINAL.md](README_ORIGINAL.md) |

### English

Mini World is a no-build Three.js sandbox. Walk through Beijing, Washington, Tokyo, the Forbidden City and more, build at 0.25–1 m scale, and take vehicles, trains, drones and carriers out for a run — all in one static page.

### 简体中文

迷你世界是一个无需构建的 Three.js 沙盒。你可以走过北京、Washington、Tokyo、紫禁城等场景，用 0.25–1 米的小构件建造，再开出载具、环线列车、无人机与航母——全部在一个静态页面里。

---

**Contact · 联系方式:** Etherealnymph · [2115487769@qq.com](mailto:2115487769@qq.com)
