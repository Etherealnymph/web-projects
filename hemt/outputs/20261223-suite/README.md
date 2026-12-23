# 晶圆工坊 · 配电、试衣与过门验收

[进入实验](../../index.html) · [操作与器件说明](../../README.md) · [上版设备动作检查](../20261223-motion/README.md) · [原站功能对应](../20261222-fab/README.md)

## 先看实机录像

| 录像 | 观察点 |
| --- | --- |
| [第一人称，从合闸到外延回放](switch-and-shower.webm)　24.9 秒 | 1.0 秒合闸，1.9 秒开灯，3.4 秒开始穿戴，9.0 秒看左右喷口，15.2 秒取出片盒，19.2 秒关玻璃门。对照[分段时间](switch-and-shower.json)。 |
| [第三人称，走进和走出风淋室](walk-through-airlock.webm)　15 秒 | 竖屏录制。8.7 秒穿过外门，风淋中转身，13.1 秒通过内门去样品柜。对照[行走时间](walk-through-airlock.json)。 |
| [奶龙环绕、步态与换装](dragon-studio.webm)　15.8 秒 | 先在常服状态环绕一周，9.2 秒开始依次穿戴头罩和口罩、连体服、洁净靴和手套。对照[动作时间](dragon-studio.json)。 |

录像来自离线 Chrome 中的本地网页。录制使用固定的 24 帧时间步，实际设备速度取决于图形性能。视频没有配音，单独保存在验收目录，进入实验时不会下载这些文件。网页内的放大器件和试衣镜由实时场景绘制。

## 手动复查

| 操作 | 预期结果 |
| --- | --- |
| 首次访问，按 `P` | [应急照明](emergency.jpg)下能找到更衣柜右侧的[配电箱](supply.jpg)。断开总闸时，照明开关不可用。 |
| 合闸，再按 `L` | [设备先通电](equipment-only.jpg)，随后[顶灯亮起](lit.jpg)。总闸与灯光各有独立机械动作。照明改变不会推进课程。 |
| 在第 30 步 GAA 原子层沉积期间断电 | [设备停住](outage.jpg)，进度和费用固定，气流、舱灯与监视器停止工作。合闸后关面板，正在播放的继续，原本暂停的[保持暂停](resumed.jpg)。本例累计费用由 $1,969.49 变为 $2,073.49，只计一次 $104.00。 |
| 按 `C`，再点「环绕」或左右拖动 | [三维试衣镜](studio.jpg)可以观察[正面](dragon.jpg)、[斜侧](three-quarter.jpg)、[侧面](profile.jpg)、[背面](back.jpg)和[全套装备](suited.jpg)。预览不改变穿戴进度。 |
| 按 `V` 或在设置里选择视角 | 初始为第一人称。主动选择[第三人称](third-person.jpg)后会记住偏好。第一人称旁观时有[同步试衣镜](live-fitting.jpg)。 |
| 进入风淋室 | 自动引导先对准门洞再步行穿过。手动走得太靠近内门时，启动前先走回格栅标记。站位到内门为 2.62 米。可对照[第一人称](air-first.jpg)与[第三人称](air-third.jpg)。 |
| 在 HEMT 预设页载入原站课程参数 | 新预设只影响后续步骤。[课程日程](course.jpg)分为十个时段，列出已用参数、日元余额和单独的美元估价。历史样片可复用，已有未完成实验时会提示确认。 |
| 进入加工区 | 对照[第一人称](../../room.jpg)和[第三人称](cleanroom.jpg)的第 04 步。两张图取自关闭界面浮层后的场景。顶部绿色标牌显示待做步骤，斜看时编号高于铰链。 |
| 领取样片 | 手动和旁观使用同一套[托盘动作](take-sample.jpg)。收回托盘后登记费用。运行中取消可回到先前填写的参数，保持原有累计金额。 |
| 设置中切换语言 | 从[英文更衣区](english-start.jpg)进入实验。在[桌面英文画面](english-process.jpg)将 GAA 第 30 步暂停在 49%，切换到[手机日文画面](japanese-process.jpg)。核对阶段、样片、位置、费用和暂停状态。 |
| 改用小屏或关闭 WebGL | 检查[手机配电箱](mobile-power.jpg)、[竖屏试衣](mobile-model.jpg)、[横屏试衣](landscape-model.jpg)和[二维试衣](fallback-mirror.jpg)。移动端检查使用 Chrome 模拟视口。 |

当前页面按一套实验室配电状态管理四条路线。旧存档缺少开关位置时默认已通电并开灯。实验进行中的断电恢复只在当前页面有效，重新加载会从已完成的步骤继续。场景中的开关、风淋和工艺联锁用于课堂模拟，实际设备应遵守设施操作规程。

## 四条自动路线

下列记录均从新会话的第一人称、总闸断开、关灯状态开始。通过界面选择 4× 旁观，未写入完成进度，也未跳过行走或设备处理。每条路线核查三次供电状态、五次穿戴与五次归还、四道门、每个设备处理阶段、两次电学扫描及最终报告。

| 器件 | 编号步数 | 单片估价 | 浏览器视口 | 证据 |
| --- | ---: | ---: | --- | --- |
| GaN HEMT | 23 | $1,608.43 | 1280 × 720 | [过程与帧数](hemt-walk.json) |
| TSMC 180 RF | 41 | $2,290.15 | 768 × 1024 | [过程与帧数](mos-walk.json) |
| FinFET | 44 | $2,683.68 | 1000 × 665，减少动态效果 | [过程与帧数](fin-walk.json) |
| GAA | 49 | $3,184.01 | 390 × 844 | [过程与帧数](gaa-walk.json) |

四条路线共 157 步，包含 145 次设备和风淋演示。浏览器记录了 721 个加工或扫描子阶段，每个子阶段至少调用 27 次场景绘制。每次穿过门槛时都记录了 8 帧，门扇已打开，角色位于门洞中线。实际帧数会随机器和倍速变化。

- [开关与暂停检查](controls.json)记录位置、切电时间点和费用。1366 × 768 更衣区静止时，第一人称主画面报告 29 次绘制调用，第三人称为 60 次。静止期间不连续重绘主场景，试衣镜只在打开时播放动画。
- [转向性能对比](turns.log)在 Chrome 的 SwiftShader 软件渲染下对照本次修改前的本地版本。相同的第一人称拖动轨迹各取 48 帧，窗口为 1366 × 768，两版移动时绘制宽度均为 805 像素。四轮旧版帧间隔中位数依次为 133、133、127、127 毫秒，新版均为 103 毫秒。停下后都恢复到全宽，未检测到空闲重绘。结果仅代表这一台机器和测试视角。
- [门禁与喷嘴检查](shower-views.json)覆盖 7 种窗口、两个视角与送风和回风两阶段。左右各两列、每列 5 个喷口。4× 且每秒 8 帧的测试中，每个门槛至少有 2 帧，四道门的横向偏差均为 0。
- [设备动作检查](visibility.json)在 35 个案例中比较机器有效区域内的帧间差异，排除文字和进度条。可对照[滴胶](watch-wash.jpg)、[蒸镀](watch-deposit.jpg)、[离子注入](watch-well.jpg)、[纳米片释放](watch-release.jpg)、[探针曲线](watch-probe-out.jpg)和竖屏下的[风淋](air-jet-390.jpg)及[吹扫](ald-390x844.jpg)。另对 2,309 组可达起点与工位做导航检查，验证移动步长和两门互锁。二维手动回归用加速时钟完成四条路线，分别检查两组扫描和 605 行数据。
- [异常恢复测试](../../tests/recovery.py)在设备画面的设置窗口内中断 WebGL，上下文恢复后核对当前步骤、加工时间和位置。行走时也测试了三维切到平面导览、进入风淋室、恢复三维再去样品柜。连续三轮进入清洗、曝光、蒸镀、退火和探针台共 15 次，每轮退出后主场景均为 134 个几何体和 18 张纹理。
- [RF018 复算](rf018.log)使用工作区原有的 `rf018.scs` 和 ngspice 46 WebAssembly 核对 360 组确定性扫描。省略的参数、仿真条件和模型边界见[使用说明](../../README.md)。美元金额为公开费率折算的教学估价。

## 实现说明

- [配电控制](../../power.js)和[场景配电箱](../../supply-scene.js)连接到同一组开关。设备在[操作时间轴](../../journey.js)上冻结与恢复，显示器和舱内粒子按实际供电状态显示。
- 造型以用户提供的正面图片为主要依据。浏览器未能载入网上的原始大图，侧背轮廓按[官方资料](https://www.nailoong.com/business/overseasBusiness/)及[三视图检索说明](https://www.yiyebang.com/index/demand_detail/id/47680.html)手工推定。[角色网格](../../dragon.js)包含连续的腹部与腿部曲面、弧形吻部、眼睑和虹膜、脚爪、尾部与可穿脱的防护装备。没有载入外部角色模型或贴图。
- [语言测试](../../tests/languages.py)在 320 × 568、最大字号下按中文、英文、日文分别检查 383 个界面状态，检查弹窗横向溢出，并对英文正文、说明和动画阶段检查漏译。这部分使用测试数据定位到各工序。播放期间切换语言的测试在真实浏览器计时下运行。另以 9 种窗口、3 种语言检查任务卡、旁观按钮和设备面板，共 27 组布局。用同一组 PMOS 参数导出三种语言的报告，归一化 I–V 文件逐字节一致，每份含 605 行数据。
- 本地版独立实现[奥村研究室 HEMT](https://okumura-lab.github.io/hemt/)课程功能，保留原站入口。场景、教学近似和具体评分数值可能不同。

## 复查命令

在仓库根目录用 Node.js 和已安装 Playwright 的 Python 运行。浏览器测试使用本机 Chrome 的隔离会话。为保留这里的验收文件，可把 `WAFERLAB_OUTPUT` 设为临时目录。

```powershell
$env:WAFERLAB_OUTPUT = Join-Path $env:TEMP 'waferlab-retest'
node hemt/tests/core.cjs
node hemt/tests/paths.cjs
python -B hemt/tests/suite.py
python -B hemt/tests/languages.py
python -B hemt/tests/check.py --native
python -B hemt/tests/airlock.py
python -B hemt/tests/observer_actions.py
python -B hemt/tests/route.py
python -B hemt/tests/inspection.py
python -B hemt/tests/visibility.py
python -B hemt/tests/recovery.py
python -B hemt/tests/hosting.py
python -B hemt/tests/render.py
```

有本地模型和转换工具的环境可另外执行 `node hemt/tools/characterize.mjs --verify`。
