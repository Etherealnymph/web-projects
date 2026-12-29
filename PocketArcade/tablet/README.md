# PocketArcade 平板版 3.0.0

[简体中文](README_cn.md) · [English](README_en.md) · [打开网站 / Open website](https://etherealnymph.github.io/web-projects/PocketArcade/tablet/web/)

2026-12-29 · [Etherealnymph](https://etherealnymph.github.io/web-projects/index.html)

适用于可以安装 Android APK 的平板，包括兼容 APK 的鸿蒙系统。安装包名为 `app.pocketarcade.tablet`，和平板版 2.4.4 使用同一签名，可直接覆盖安装。通用版独立安装，存档分开保存。请保留原有数据。

本版提供 103 款离线游戏与 54 个在线入口。主界面点「远征」可选三款战役。每款都有三项额外试炼，暂停或离开可在本机继续。打开设置可单独调整远征背景音乐。

在备战页选择「同局挑战」，把六位数告诉朋友，或点「复制挑战链接」。同款游戏、同一码会固定开局装备、规则和地图。每天北京时间零点切换今日码，也可输入旧码。结算后点「同局再战」可复制带最佳分数的链接。记录只保存在本机，最近 12 个码各保留一份。

- **雾港行动**　左摇杆移动，按住右侧开火，拖动瞄准。点地图标记路线，搜两枚密钥，再到信标呼叫救援并守住 10 秒。
- **烬雪行**　长按斩击，敌人闪红时格挡弹反，再按一次斩击穿过敌阵。跳跃躲地波，五关中选择心法叠加。
- **云海战旗**　从 14 张牌中选 8 张。拖牌部署，争夺风井。没有选牌时，可拖动友军到相邻航线，消耗 2 水晶调兵。

「在线游戏 → 新增」可找到 12 个入口。「本机玩」直接启动内置版本。外部游戏需联网，如遇嵌入限制可以点「浏览器」。

本版的普通桌面图标和自适应图标都使用白色底板。在「漫游」中可进入 Field Drift 和 SimQuest。两款游戏都可以离线运行，需要支持 WebGL 的 WebView。

- **Field Drift**　拖动环视，滑动摇杆，选择 E、D、B 或 H 观察场线。可以叠加矢量、打开截面、记录三处场强，也可以自由布置电荷。
- **SimQuest**　点器件自动靠近，在整板、跟随和第一人称之间切换。进入 U1 看芯片内部，跟踪电源、时钟和信号。手动移动可中断导航。
- **更新**　在大厅设置中选择「检查更新」，按系统提示安装。可用「选择本地 APK」核对已下载的平板安装包。

若安装后桌面继续显示旧图标，请先查看应用抽屉。部分桌面会缓存快捷方式，移除桌面快捷方式后可以从应用抽屉重新添加。无需卸载游戏。

<a name="children"></a>

## 子项目与独立入口

| 项目 | 用途 | README | 入口 |
| --- | --- | --- | --- |
| **平板 · PocketArcade 游戏大厅** | 在游戏大厅按名称和标签查找本机游戏，也可以回到最近打开的项目。 | [中文](web/README_cn.md) · [EN](web/README_en.md) | [打开](https://etherealnymph.github.io/web-projects/PocketArcade/tablet/web/index.html) |
| **PocketArcade Tablet · 工程工具<br>`tablet/tools`** | 根据脚本名称找到资源准备、构建与检查入口。运行前核对输入文件和输出目录。 | [中文](tools/README_cn.md) · [EN](tools/README_en.md) | [文件](https://github.com/Etherealnymph/web-projects/tree/main/PocketArcade/tablet/tools) |
| **PocketArcade Tablet · Android 端<br>`tablet/platform/android`** | 在同一个游戏库里解符文、种花园、探访星球。 本目录保存平台入口和相关资源。 | [中文](platform/android/README_cn.md) · [EN](platform/android/README_en.md) | [打开](https://etherealnymph.github.io/web-projects/PocketArcade/web/) |
