# SimQuest · 芯片漫游 2.0.0

[进入电路板](index.html) · [Windows 与离线网页](../tools/SimQuest-2.0.0.zip) · [双语仿真实验室](lab.html) · [语句速查](COMMANDS.md) · [手机画面](assets/mobile.jpg)

![整板与巡检探针](assets/board.jpg)

2026-12-27 更新。点发光的元件标记，探针会自动靠近。按 F 检查所选器件，或在整块 PCB、局部跟随和第一视角之间切换。进入 U1 后可以在逻辑单元、时钟电路和存储阵列之间移动。

- 拖动环视，滚轮缩放。WASD 或方向键移动，Q 下降，E 上升，Shift 加速。移动会取消自动导航。触屏使用左侧摇杆、右侧升降按钮和双指缩放。
- 按 V 切换相机，C 回全局，M 打开任务图谱，H 隐藏操作区，R 重新挑战。点「进入芯片」下潜到芯片内部，点「返回 PCB」回到主板。
- 点亮「走线」后直接点铜线，或按 B 从 11 条板上网络、5 条片内网络中选一条。拖动滑杆巡线，按 V 换第一视角。可随时移动探针接管操作。[查看巡线画面](assets/wire.jpg)。示波器显示较近端点的模型读数，进度表示沿线距离，动画速度没有电路传播时延含义。
- 自由探索可以测点、观察各层走线、切换热成像、模拟故障。波形和温度由用于教学的简化电路模型驱动，芯片布局为示意。三维渲染需要 WebGL，资源随包提供。

| 任务 | 可观察的变化 |
| --- | --- |
| 唤醒主板 | 修复 F1，调整主控供电至 3.30 V |
| 异常热斑 | 切到热成像，用读数找出短路的电容 |
| 三线交叉 | 在 J2 恢复时钟、数据、片选连接 |
| 八十兆节拍 | 从 24 MHz 基准调出 80 MHz 时钟 |
| 硅片加法器 | 选择两个逻辑门，对照四组输入的结果 |
| 翻转的比特 | 用行列奇偶校验定位 SRAM 中的坏位 |
| 全链路上线 | 联合检修电源、信号和片内电路 |
| 断线追踪 | 根据方向、距离和探测脉冲找出主板、芯片内的三处断线 |

![芯片内部的时钟、运算核心和存储阵列](assets/die.jpg)

[断线追踪](assets/trace.jpg) · [分层走线](assets/preview.jpg) · [版本记录](release.js)

在 simquest 目录运行 node tests/board.test.cjs 检查电路模型和 128 组初始状态。运行 python tests/spatial.py 以实际浏览器操作完成八组任务。

## 双语仿真实验室

打开[仿真实验室](lab.html)，或在三维场景中按 M 后点「电路与 IC 实验室」。已有实验书签仍能跳到相应练习。设置可切换英文、日间、夜间或跟随系统，也能调整字号与窗口宽度。进度、收藏、草稿和闪电挑战记录保存在当前浏览器。

## 从瞬态到扫参

1. 打开 [瞬态分析](lab.html#tran)，将停止时间改为 12 ms，最大步长改为 5 µs，观察三个充放电周期。也可以点铅笔输入 `.tran 0 12m 0 5u`。
2. 切到 [参数扫描](lab.html#step)，改变三个电阻值。各条曲线使用相同的电源和电容。点图例可逐条隐藏曲线，移动游标读出同一时刻的电压。
3. 在 [联动扫描](lab.html#steptran) 里一次配置两条语句。`.tran` 决定时间响应的计算范围与步长上限，`.step` 让同一分析对不同参数值重复执行。下面的例子对三个电阻值各算 12 ms。

```spice
* RC sweep
V1 in 0 PULSE(0 3.3 0 1u 1u 2m 4m)
R1 in out {RV}
C1 out 0 470n
.step param RV list 0.2k 1k 5k
.tran 0 12m 0 5u
.end
```

打开「完整示例」即可复制或下载带电源、器件、测试平台和分析设置的文本。在 LTspice 里，毫用 `m`，微用 `u`，百万写 `Meg`。在参数数字框内直接按标注的单位填写。手机竖屏时，参数区上方会随时显示语句和波形缩略图。点缩略图即可返回完整图表。

## 128 个练习

练习覆盖独立命令、参数变体、器件行、语言结构和组合实验。部分关卡复用同一条指令来练习不同用途。

| 分区 | 环境 | 关卡 | 示例 |
| --- | --- | ---: | --- |
| 电路仿真 | LTspice | 60 | [交流响应](lab.html#ac)、[传播延时](lab.html#trig)、[RMS](lab.html#measRMS)、[定频增益](lab.html#acgain)、[扫参噪声](lab.html#sweepnoise) |
| 模拟 IC | Cadence Spectre | 25 | [瞬态分析](lab.html#sptran)、[等间隔取样](lab.html#spstrobe)、[片上谐振](lab.html#spl)、[MOS](lab.html#spmos) |
| 数字 IC | SystemVerilog | 35 | [时钟](lab.html#svclock)、[非阻塞采样](lab.html#svnegedge)、[异步复位](lab.html#svasync)、[断言](lab.html#svassert) |
| 数字 IC | ModelSim | 8 | [编译](lab.html#dovlog)、[加载](lab.html#dovsim)、[添加波形](lab.html#doaddwave)、[强制激励](lab.html#doforce) |

## 读图与闯关

- 按 `/` 查找关键词。点击命令中的高亮数值可定位到相应参数。滑块、数值框和模板编辑器双向联动。只允许修改当前模板开放的数值位置。
- 在图表上移动或轻点读取数值。按住 Shift 滚轮缩放，放大后拖动平移。点固定按钮，改变参数后用虚线对比。支持回放、全屏图表、CSV 下载和方向键移动游标。
- 同时满足右侧目标后点「验证答案」或按 Ctrl+Enter。每关首次通过获得 50 或 75 XP，全通 6800 XP。点击「提示」可查看一组可行设置。
- 闪电挑战每轮五题，按当前分区抽题。答完可跳回错题继续练。

## 精度与导出

浏览器用解析公式、分段线性积分和离散事件模型预览。MOS 使用长沟道近似，噪声模型只含电阻热噪声。理想波形可能不随数值求解器的精度参数变化。浏览器不执行任意网表、HDL 或 Tcl 脚本。设计验证请在相应仿真环境使用实际模型和工艺参数复核。

- LTspice 导出 `.cir`。批处理测试检查示例能否运行及日志中是否有错误或警告。它不代表每条预览曲线都与数值求解器逐点一致。
- SystemVerilog 导出 `.sv` 测试平台。使用 Icarus Verilog 可先运行 `iverilog -g2012 -o lab 文件名.sv`，再运行 `vvp lab`。
- Spectre 导出 `.scs` 通用模板。ModelSim 的 `.do` 和对应 `tb.sv` 要下载到同一目录。两类模板尚未在各自原厂环境验证。

## 本地检查

在本目录运行 `node --test tests/*.test.cjs`，检查目标可达、命令回读、数值边界、典型电路与时序。若机器上安装了 LTspice 或 Icarus，可选用下面的外部检查，保留需要的工具参数。

```powershell
python tests/check_exports.py --ltspice "C:\路径\LTspice.exe" --iverilog iverilog --profiles default solution min max
```

脚本在独立临时目录中运行本项目生成的示例，对比数字测试平台输出事件和浏览器模型。它不会执行用户在网页中输入的自由文本。

安装 Python Playwright 和 Chromium 后运行 `python tests/browser.py`。测试覆盖中文默认界面、手写命令校验、深浅色跟随、文件下载、全部 128 关的英文界面与参数联动、得分保存和闪电挑战。

## 参考资料

LTspice 的分析命令见 [Analog Devices 快捷参考第 3 页](https://www.analog.com/media/en/news-marketing-collateral/solutions-bulletins-brochures/ltspice-keyboard-shortcuts-ink-saver.pdf#page=3)。模拟示例参考 Cadence 社区的 [LC 电路与分析](https://community.cadence.com/cadence_technology_forums/f/rf-design/32224/lc-parallel-circuit-at-resonant-frequency) 和 [Spectre 动态参数](https://community.cadence.com/cadence_technology_forums/f/custom-ic-design/38408/dynamic-parameter-in-spectremdl)。数字仿真流程可参照 [Intel ModelSim 使用示例](https://cdrdv2-public.intel.com/666727/ug-20093-683305-666727.pdf#page=7)。
