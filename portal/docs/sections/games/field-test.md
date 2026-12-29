# 三款网页游戏实测 · 2026-12-27

[观澜首页](../../../../index.html) · [游戏分区](../../../games.html) · [前一版四款游戏实测](verification.md)

《云岫列车》现已更新至 1.1.0，见[实机试驾与新版性能记录](https://github.com/Etherealnymph/web-games/blob/main/railvista/DRIVE-TEST.md)。本页保留 1.0.0 的测量数据，游戏入口和游戏截图指向当前版本。

![首页的五个游戏入口](five-games.jpg)

| 版本 | 可直接验证的变化 |
| --- | --- |
| [云岫列车 1.0.0](https://github.com/Etherealnymph/web-games/blob/main/railvista/README_cn.md) | [坐到窗边](https://etherealnymph.github.io/web-games/railvista/index.html?route=sea&train=express&view=3)、[进站挑战](https://etherealnymph.github.io/web-games/railvista/index.html?mode=3&view=2) 或 [手动值乘五站](https://etherealnymph.github.io/web-games/railvista/index.html?mode=4&train=metro) |
| [潮汐战线 1.1.0](https://github.com/Etherealnymph/web-games/blob/main/breakwater/README_cn.md) | 初次部署默认轻松，单机可在暂停菜单切换难度。训练时电脑攻击不扣玩家和所驾载具的生命或耐久 |
| [远空航线 1.1.0](https://github.com/Etherealnymph/web-games/blob/main/skyarc/README_cn.md) | 从首页进入[敌机拦截](https://etherealnymph.github.io/web-games/skyarc/index.html#intercept)或[靶场投弹](https://etherealnymph.github.io/web-games/skyarc/index.html#strike)。键鼠和触摸可同时使用 |

本页记录本地游戏的测量结果。下文的版本对比仅针对《远空航线》首页的同一计时点。没有三方游戏在相同设备和场景的测试基线，玩法和画质也没有统一的倍率尺度。

## 帧率与长帧

Windows，Chromium 145.0.7632.6，NVIDIA GeForce RTX 5060 Laptop GPU，ANGLE D3D11。通过[入口脚本](../../../tests/game_frames.py)从首页逐一启动，离线、高画质、设备像素比 1、1920 × 1080，等待 1.8 秒再采样 18 秒。记录相邻动画帧回调的间隔，P95 表示 95% 的间隔不超过所列数值。系统负载、显示器刷新率与画质会影响结果。

| 场景 | 采样帧 | 平均 FPS | P95 | 最长 | 超过 33.34 ms |
| --- | ---: | ---: | ---: | ---: | ---: |
| 云岫列车，蒸汽客车驶过石拱桥 | 2785 | 154.7 | 12.1 ms | 18.2 ms | 0 |
| 潮汐战线，100 对 100 步兵前进、射击、呼叫齐射 | 2943 | 163.4 | 6.2 ms | 36.3 ms | 1 |
| 远空航线，空中巡航 | 2971 | 165.0 | 6.2 ms | 7.9 ms | 0 |

## 远空航线

### 从菜单到第一帧

[操纵和地面测试](https://github.com/Etherealnymph/web-games/blob/main/skyarc/tests/pilot.py)用 1280 × 720 的本地文件页面启动，每次新建离线浏览器上下文，检查主按钮可见并已绑定点击处理，再读取页面的 `DOMContentLoaded` 时间。每一组有七次启动，单位毫秒。这个时间不含点击后的 WebGL 场景构建。

| 本地页面 | 七次样本 | 中位数 |
| --- | --- | ---: |
| 修改前 | 3491.2、3383.3、3462.9、3449.5、3914.3、3679.7、3675.9 | 3491.2 |
| 1.1.0 | 64.0、222.6、199.2、143.4、57.5、122.2、57.9 | 122.2 |

中位耗时降低约 96.5%，两组耗时之比约 28.6。启动时先准备菜单，在首屏之后载入三维库和海岸线数据。海岸线用差分坐标保存，地形按纬度使用必要的边。

点击「开始巡航」到第一次 WebGL 绘制返回，1075 × 1057 桌面触摸布局的一次记录为 767 ms，390 × 844 模拟手机为 708 ms。纽约航线高画质场景更重，1920 × 1080 的一次记录为 1964.7 ms。脚本计时到绘制调用返回，不含显示器扫描输出。

### 操纵和航线

- 无触屏桌面窗口 1400 × 800，切换强制摇杆、隐藏摇杆、55% 灵敏度和反转俯仰，实际使用鼠标连按、右键连射、方向键和右 Shift，再刷新检查偏好。
- 1075 × 1057 和 390 × 844 两个窗口，测试左转连点与长按、按键与鼠标同时操作、射击、跟弹、敌机入场和退出、锁定、干扰、击落、投弹命中以及恢复未完成的任务。
- [两局完整任务](https://github.com/Etherealnymph/web-games/blob/main/skyarc/tests/sorties.py)从分享链接进入，到任务结算为止。浦东拦截用 P 辅助跟踪、空格连射、F 发射追踪弹，击退三波六架敌机。羽田靶场在 390 × 844 视口通过触摸事件投弹四次，命中四次。两局的积分、飞行日志和完成后清除续飞状态均通过检查。
- [视角响应](https://github.com/Etherealnymph/web-games/blob/main/skyarc/tests/interaction.py)每组切换 64 次。从输入事件到首次绘制新视角，1920 × 1080 键盘组的中位、P95 和最大值为 4.8、6.4 和 9.3 ms。1688 × 780 模拟触摸组为 5.7、6.9 和 10.7 ms。
- [进近和航线](https://github.com/Etherealnymph/web-games/blob/main/skyarc/tests/browser.py)检查 149 座机场各一组自动和手动进近、12 条航线与穿环任务，共 310 组通过。手动进近从稳定的训练预设开始。
- [跨洋巡航](https://github.com/Etherealnymph/web-games/blob/main/skyarc/tests/cruise.py)以 1024 倍模拟时间从旧金山飞往羽田，约 8279 公里。3164 次帧间隔的中位为 6.1 ms，P95 为 6.7 ms，最大 43 ms，其中 3 次超过 33 ms。126 次巡航地形生成的 P95 为 8.5 ms，最慢 27.3 ms。

### 浦东地面闪烁

在默认机场附近设置三组位置、航向和高度，离地后分别采样 70 帧。对 WebGL 画面下方 34% 区域缩小到 128 × 36 读取像素，排除单独绘制的仪表层。近白指 RGB 三通道均大于 235。平均亮度以 0 至 255 计。每组以所列的起始高度进入飞行，随后继续前进和爬升。

| 起始高度 | 近白像素占比峰值 | 相邻帧平均亮度变化峰值 |
| --- | ---: | ---: |
| 155 m | 2.82% | 0.49 |
| 301 m | 1.26% | 0.26 |
| 360 m | 1.24% | 0.01 |

在[浦东低空](https://etherealnymph.github.io/web-games/skyarc/assets/takeoff.jpg)检查了机库、楼群、货运场和海岸。样本中未出现大面积白闪。这个检查不能排除所有硬件、拍摄方向与局部纹理的闪动。

## 云岫列车 1.0.0

以下是首版的测试范围。链接指向持续维护的测试，当前的双向单手柄和定速功能见[新版试驾](https://github.com/Etherealnymph/web-games/blob/main/railvista/DRIVE-TEST.md)。

在同一个 Chromium 进程中依次建立七个新的离线上下文，视口 1450 × 818。从页面开始导航到实景可操纵，七个样本分别为 1705.4、923.1、900.1、928.1、921.6、915.6、967.4 ms，中位为 923.1 ms。浏览器和系统缓存会影响后续启动。

[线路和自动驾驶测试](https://github.com/Etherealnymph/web-games/blob/main/railvista/tests/rail.test.cjs)遍历八条线路、八种列车和三种附着条件，共 960 次自动停靠，最大位置误差约 0.21 米。[值乘测试](https://github.com/Etherealnymph/web-games/blob/main/railvista/tests/service.test.cjs)用模拟司机逐步调牵引、惰行和制动，八条线与八种车各值乘五站，共 320 次。最大停车误差约 7.36 米，全部在计划前后 8 秒内。模拟司机的结果不能推断玩家的实际得分。

[真实浏览器操作](https://github.com/Etherealnymph/web-games/blob/main/railvista/tests/browser.py)覆盖八个机位、七种天气、鸣笛、自动停靠、跨刷新续玩、精准停靠成功和冲站重试。全线值乘用 W 发车、V 制动，第二站后刷新继续，最后核对[五站成绩](https://etherealnymph.github.io/web-games/railvista/assets/service.jpg)与重开。摄影检查了八个取景任务、JPEG 导出、相册重开和删除。另测模拟触屏长按、连按和六种尺寸。首版操纵台在 320 × 568 至 1920 × 780 的七种尺寸下使用触摸或鼠标拖动两根手柄，核对驾驶接管、互锁、满档与回零，也测试了键盘操作。

## 潮汐战线

第一次在战场看到爆炸时，检测到着色程序编译和一次约 78 ms 的绘制。部署时预编译后，开火和爆炸时未再看到新增程序。对比同一 18 秒行进路线，调整小地图、图标和受击绘制前的一轮最长间隔 54.4 ms，共两次超过 33.34 ms。上表为调整后的一轮，仍有一次长帧。两轮数据只反映该机器上的实测波动。

[难度规则](https://github.com/Etherealnymph/web-games/blob/main/breakwater/tests/levels.test.cjs)检查了训练保护、轻松档脱战恢复与敌人反应。射击和载具测试覆盖 200 个席位、建筑损毁、抢滩、空投、火箭齐射与下车中止。房间脚本使用 50 个 WebSocket 客户端，另用[两个浏览器页面](https://github.com/Etherealnymph/web-games/blob/main/breakwater/tests/browser.py)检查同房战斗、单机切换难度与联机固定标准档。没有进行 50 台真机的网络压测。

## 入口、更新与复测范围

三款游戏的 Node.js 规则和房间测试共 33 项，全部通过。新版修改的项目各自独立运行，均可从首页或项目文件夹打开。

[门户测试](../../../tests/game_updates.py)用 15 种宽度检查首页入口布局，验证五款游戏的链接、封面和搜索。三个游戏的手动更新检查使用本地拦截的测试响应，覆盖同版、新版、无效数据、断网、超时与重试，并确认暂停状态不受影响。这里没有验证外网更新服务器已发布新版本。触屏测试使用 Chromium 设备模拟，尚未用实体手机和 Safari 复测。

在仓库根目录运行以下命令。要求安装 Node.js、Python、Playwright 及 Chromium，房间测试还需要在 `breakwater` 中安装锁文件所列的依赖。

```powershell
node --test railvista/tests/*.test.cjs skyarc/tests/*.test.cjs breakwater/tests/*.test.cjs
python -B railvista/tests/browser.py
python -B railvista/tests/browser.py --benchmark 7
python -B skyarc/tests/pilot.py
python -B skyarc/tests/sorties.py
python -B skyarc/tests/browser.py --all-airports
python -B skyarc/tests/interaction.py
python -B skyarc/tests/cruise.py
python -B breakwater/tests/browser.py
python -B portal/tests/game_updates.py
python -B portal/tests/portal.py
python -B portal/tests/game_frames.py --game railvista --seconds 18 --width 1920 --height 1080 --quality high
python -B portal/tests/game_frames.py --game breakwater --seconds 18 --width 1920 --height 1080 --quality high
python -B portal/tests/game_frames.py --game skyarc --seconds 18 --width 1920 --height 1080 --quality high
```
