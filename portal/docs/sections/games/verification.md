# 四款网页游戏实测

[2026-12-27 三款游戏的新测试](field-test.md)覆盖云岫列车、潮汐战线 1.1.0 和远空航线 1.1.0。以下数据保留初版的测试条件。

[从首页启动](../../../../index.html) · [游戏分区](../../../games.html) · [浏览器帧率脚本](../../../tests/game_frames.py)

测试日期为 2026-12-26。四个项目版本均为 1.0.0。单机运行使用本地页面和项目内资源，房间测试使用临时本机服务。

## 画面流畅度

测试环境为 Windows、Chromium 145.0.7632.6、NVIDIA GeForce RTX 5060 Laptop GPU、ANGLE D3D11。脚本逐个进入游戏，设备像素比为 1，等待 1.8 秒后记录浏览器连续两次动画帧回调的时间间隔。表中的场景均从观澜入口启动。最后一行在修改着色器准备和地形加载方式后复测。

| 实机场景 | 分辨率和画质 | 时长 | 平均 FPS | 第 95 百分位帧间隔 | 最长帧间隔 |
| --- | --- | ---: | ---: | ---: | ---: |
| [100 对 100](https://etherealnymph.github.io/web-games/breakwater/assets/preview.jpg) · 前进、开火、火箭齐射 | 1280 × 720 自动 | 10 s | 164.1 | 6.2 ms | 30.3 ms |
| [城市巡航](https://etherealnymph.github.io/web-games/skyarc/assets/preview.jpg) · 上海市区 | 1280 × 720 自动 | 10 s | 165.0 | 6.2 ms | 6.8 ms |
| [铜线海峡](https://etherealnymph.github.io/web-games/signal-journey/assets/preview.jpg) · 接入四个器件并移动 | 1280 × 720 自动 | 10 s | 165.0 | 6.2 ms | 7.0 ms |
| 100 对 100 | 1920 × 1080 高 | 18 s | 164.3 | 6.2 ms | 29.5 ms |
| 城市巡航 | 1920 × 1080 高 | 18 s | 164.9 | 6.2 ms | 12.1 ms |
| 铜线海峡 | 1920 × 1080 高 | 18 s | 164.9 | 6.2 ms | 12.1 ms |
| 城市巡航 | 3840 × 2160 高 | 18 s | 164.9 | 6.2 ms | 18.2 ms |
| 城市巡航 · 优化后复测 | 3840 × 2160 高 | 18 s | 165.0 | 6.2 ms | 7.3 ms |

第 95 百分位为 6.2 ms，表示至少 95% 的帧间隔没有超过这个值。此前测 1080p 战场时出现过一次 48.6 ms 的帧间隔，不能把单次采样作为峰值保证。刷新率、窗口状态、图形驱动和设备性能都会影响结果。采样聚焦于进入场景后的流畅度，不包含首屏等待，也没有测量输入到显示的完整延迟。下文单独测量远航地形切换。未模拟多人弱网。没有参考游戏的可比基线，无法推算提升倍数。

在仓库根目录、已安装 Python Playwright 与 Chromium 的环境中运行以下命令。单测飞行可追加 `--game skyarc`。

```powershell
python portal/tests/game_frames.py --seconds 10
python portal/tests/game_frames.py --seconds 18 --width 1920 --height 1080 --quality high
python portal/tests/game_frames.py --game skyarc --seconds 18 --width 3840 --height 2160 --quality high
```

## 飞行交互与跨洋巡航

[纽约巡航实机图](https://etherealnymph.github.io/web-games/skyarc/assets/manhattan.jpg) · [预填纽约航线](https://etherealnymph.github.io/web-games/skyarc/index.html#manhattan) · [切换测试](https://github.com/Etherealnymph/web-games/blob/main/skyarc/tests/interaction.py) · [巡航测试](https://github.com/Etherealnymph/web-games/blob/main/skyarc/tests/cruise.py)

高画质下轮换追尾、座舱、侧后和俯视四个视角。用 Playwright 触发真实页面按键和触屏事件，分别测量 64 次。计时从浏览器页面收到 `keydown` 或 `pointerdown` 开始，到首次绘制目标视角的函数返回。这个数值不包含输入设备、图形队列等待与显示器扫描的全部耗时。

| 操作 | 绘图缓冲区 | 点击开始至首帧绘制返回 | 视角切换中位数 | 第 95 百分位 | 最慢一次 |
| --- | --- | ---: | ---: | ---: | ---: |
| 键盘 V | 1920 × 1080 | 1200.1 ms | 4.4 ms | 6.2 ms | 7.1 ms |
| 模拟触屏 | 1688 × 780 | 459.4 ms | 5.7 ms | 6.5 ms | 9.1 ms |

两轮都使用同一台电脑，触屏使用 844 × 390 视口和 2 倍像素比，排在键盘测试之后。驱动缓存与执行顺序会影响首帧耗时。优化前，第一次切到侧后方会现场编译着色器，曾测得 116.7 ms。现在在起飞准备页预编译，切换测试中两种输入都成功更新了 64 次。

在 1360 × 800 自动画质下用[跨洋速递预设](https://etherealnymph.github.io/web-games/skyarc/index.html#pacific)从旧金山起飞，开启自动驾驶并加速到 1024 倍，飞至东京羽田的进近点。游戏累计航程约 8279 公里。从加速段相邻两次地形更新开始的时间差取样，排除进出加速状态的切换帧。结果与同一项目早期版本对比如下。

| 本项目版本 | 采样间隔数 | 中位数 | 第 95 百分位 | 最长间隔 | 超过 33.34 ms |
| --- | ---: | ---: | ---: | ---: | ---: |
| 逐块重建 | 2412 | 6.1 ms | 42.4 ms | 117.5 ms | 127 |
| 复用地形缓冲区，分批准备目的地 | 3172 | 6.1 ms | 6.7 ms | 34.1 ms | 1 |

优化后进入加速状态时重建地形耗时 22.9 ms，离开时启用已准备机场耗时 0.3 ms。这两项只测场景更新函数。切换时 GPU 提交与呈现还会占用时间。旧版本可能多次生成进近场景，当前版本仍会在手动提前退出、目的地更换且预加载尚未完成时按需生成。

## 可玩性与兼容性

| 项目 | 已完成的检查 | 范围 |
| --- | --- | --- |
| [潮汐战线](https://github.com/Etherealnymph/web-games/blob/main/breakwater/README_cn.md) | 三种地形、步兵与载具、炮车齐射、越肩视角、预设选择、登陆、空降、房屋损毁、重生、计分、战局结算，再次进入后保留战绩 | 50 个 WebSocket 客户端测试席位与离线补位，两个独立浏览器页面验证同房实战。未用 50 台真机压测 |
| [远空航线](https://github.com/Etherealnymph/web-games/blob/main/skyarc/README_cn.md) | 149 座机场各一组手动和自动进近，另有 12 组速递与穿环，共 310 组，全部通过。另测存档、回放、手动接管与中途改飞洛杉矶 | 手动进近从训练预设的稳定下滑状态开始，保留初始操纵量。地形、跑道与飞行模型为游戏化近似 |
| [信号之旅](https://github.com/Etherealnymph/web-games/blob/main/signal-journey/README_cn.md) | 鼠标放置、拖放、调参、自激失败和重试、窄屏器件翻页、四段通关与分数保存。另测射频支路和局部滤波奖励 | 使用解谜模型，器件数值与关卡尺度不能直接用于设计签核 |
| [仿真闯关](https://github.com/Etherealnymph/web-games/blob/main/simquest/README_cn.md) | 中文默认、跟随系统、中英文切换、手机联动、非法输入提示、下载、闪电挑战、128 关通关及 6800 XP 保存 | 练习使用受限模板与浏览器模型。外部工具验证范围见下文 |

桌面端与移动端均使用 Chromium。手机测试通过视口与多点触控模拟，覆盖 320 × 568、390 × 844、844 × 390，以及摇杆与动作键同时操作。尚未在实体手机和 Safari 上测试。

## 仿真文件

- 60 个 LTspice 示例分别用默认值、通关值、最小值和最大值运行，共 240 组。批处理与日志检查全部通过，未对模拟波形做逐采样点误差验证。
- 35 个 SystemVerilog 示例用同样四组参数，通过 Icarus Verilog 编译和运行，共 140 组。检查测试平台输出事件与浏览器数字模型，排除仿真结束的同一时间槽，全部通过。
- 25 个 Spectre 和 8 个 ModelSim 练习通过浏览器参数、生成及通关流程。尚未在各自的原厂工具中运行。各类文件的复测方法见[仿真闯关说明](https://github.com/Etherealnymph/web-games/blob/main/simquest/README_cn.md)。

## 复查流程

以下命令从仓库根目录执行。首次运行房间测试需在 `breakwater` 目录执行 `npm ci` 安装 Node.js 依赖。

```powershell
node --test breakwater/tests/*.test.cjs skyarc/tests/*.test.cjs signal-journey/tests/*.test.cjs simquest/tests/*.test.cjs
node simquest/tests/build_reference.cjs --check
python breakwater/tests/browser.py
python skyarc/tests/browser.py --all-airports
python skyarc/tests/interaction.py
python skyarc/tests/cruise.py
python signal-journey/tests/browser.py
python simquest/tests/browser.py
python portal/tests/portal.py
python portal/tests/ui_effects.py
```
