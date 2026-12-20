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

- **[洛神世界](luoshen.html)**　从主菜单或沙盒选单进入。长卷从右向左展开，拖动移卷，滚轮缩放，点“适窗”切到 1∶1。空格自动展卷，V 切换到 3D 漫游。用 WASD 或触屏摇杆移动，拖动环视，按 E 钤印，在水边留下一句赋文。P 打开集句册，H 隐藏界面和题签，Esc 返回。十二景的位置和印记在本机单独保存。[原卷模式](docs/luo-scroll.jpg) · [洛水漫游](docs/luo-river.jpg) · [水边题签](docs/luo-verse.jpg) · [集句册](docs/luo-book.jpg)
- **计时挑战**　用左右箭头选择三条航线。A / D 转向，W / S 爬升和俯冲，空格加速，Shift 减速，R 返回检查点并罚时 3 秒，Esc 暂停。触屏可用虚拟摇杆。靠近海面回充能量，穿环中心获得连击。自由飞行有八处风景可收集。
- **沙盒世界**　从主菜单底部打开，默认选择“地理布局与历史复原”。按 P 查看北向地图、缩放和快速旅行。老地图和原来的商店、列车、关卡等内容可从“经典沙盒 · 旧存档”进入。相同世界的两种布局分别保存，继续游戏会自动选择上次使用的布局。用 H 查看操作。
- **地图覆盖**　三座城市的核心区、故宫与两所校园按公开街区和建筑轮廓重建，外围精度较低。日本、台湾展示缩尺地貌，世界大陆展示全球高程，唐长安按史料复原街坊关系。楼层、室内与小型装饰按游戏需求设计。[俯视预览](docs/atlas.jpg) · [清水河地图](docs/atlas-campus.jpg) · [资料和精度说明](DATA_SOURCES.md)
- **画面与声音**　高画质开启超采样和沙盒柔和阴影。自动档会根据负载调节分辨率、阴影、地形和森林距离。均衡与节能档关闭动态阴影。音量分为总音量、动作、环境、配乐和引擎五项。第一次点击后启动 Web Audio。
- **校园探索**　在电子科技大学或珠海一中按 P，选择“主教学楼 · 互动课堂”。靠近入口和教室的感应门会自动开门。左侧候梯区按 E 选层，右侧为折返楼梯。抵达讲台按 E 答题，每个教室首次答对奖励 15 金币。旧版导出的完整地图保留原建筑布局。
- **模型工坊**　按 O 查看人物、载具与装备，拖动旋转。按 V 切换到第三人称，查看不同背包和护甲的穿戴效果。
- [模型一览](docs/expedition-models.jpg) · [主楼入口](docs/campus-hall.jpg) · [教室](docs/classroom.jpg) · [楼梯](docs/stairs.jpg) · [电梯](docs/lift.jpg)
- **世界规模**　地理布局的十张地图共生成 110,754 件场景物件，另有按地理轮廓生成的外墙和屋顶。十张经典沙盒地图共生成 159,597 件场景物件。这里按完整实例计数，同款物品重复摆放也计入。建筑、家具等采用近似碰撞，小型陈列品只作装饰。独立飞行地图另有 11,975 棵树。可编辑结构仍按网格保存，拆改时局部会恢复方块外观。
- **验证**　在项目目录运行 `node --test tests/*.test.cjs`。参见 [数据来源和精度范围](DATA_SOURCES.md)。

## 建筑师与模型工坊的对话

- 进入沙盒后按 B 打开世界建筑师，按 O 并选择“武器建模”进入模型工坊。两个入口都有各自的对话列表。新建对话会保留原来的草稿，切换时停止未完成的请求和剩余建造。
- 在线模式下，助手可引用同一对话、同一连接最近三轮已完成的在线需求及结果摘要。建筑师开启联网资料后还会查询维基百科。切换接口、密钥或模型会隔离之前的上下文。
- 选择“删除对话”并确认后会清除本地消息、草稿、检索参考、上下文和未完成的计划。删除最后一条会自动留下空白对话。已放置的方块、已加入工坊的模型和另存的文件保留。
- 对话只保留在当前页面。共享连接按原有设置保存在本机，打开“设置 → 清空 API 连接与全部对话”可连同密钥一起移除。外部服务已经收到的数据需要在服务端管理。
- `python tests/conversations.py` 在临时浏览器会话中验证对话切换、删除、延迟响应和小屏确认窗口。测试使用模拟接口，需要本机 Chrome 和 Python Playwright。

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

**Contact · 联系方式:** Etherealnymph
