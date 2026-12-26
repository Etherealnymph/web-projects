# SimQuest · 仿真闯关

[开始练习](index.html) · [语句速查](COMMANDS.md) · [联动扫描](index.html#steptran) · [手机示波器](assets/mobile.jpg) · [版本记录](release.js)

直接打开 `index.html`，无需安装仿真器。初始界面为中文、深色。右上角设置可切换 English、浅色或跟随系统，也可调整字号与窗口宽度。进度、收藏、草稿和闪电挑战最佳成绩保存在当前浏览器。

![瞬态分析、RC 电路、生成语句与波形预览](assets/preview.jpg)

## 从瞬态到扫参

1. 打开 [瞬态分析](index.html#tran)，将停止时间改为 12 ms，最大步长改为 5 µs，观察三个充放电周期。也可以点铅笔输入 `.tran 0 12m 0 5u`。
2. 切到 [参数扫描](index.html#step)，改变三个电阻值。各条曲线使用相同的电源和电容。点图例可逐条隐藏曲线，移动游标读出同一时刻的电压。
3. 在 [联动扫描](index.html#steptran) 里一次配置两条语句。`.tran` 决定时间响应的计算范围与步长上限，`.step` 让同一分析对不同参数值重复执行。下面的例子对三个电阻值各算 12 ms。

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
| 电路仿真 | LTspice | 60 | [交流响应](index.html#ac)、[传播延时](index.html#trig)、[RMS](index.html#measRMS)、[定频增益](index.html#acgain)、[扫参噪声](index.html#sweepnoise) |
| 模拟 IC | Cadence Spectre | 25 | [瞬态分析](index.html#sptran)、[等间隔取样](index.html#spstrobe)、[片上谐振](index.html#spl)、[MOS](index.html#spmos) |
| 数字 IC | SystemVerilog | 35 | [时钟](index.html#svclock)、[非阻塞采样](index.html#svnegedge)、[异步复位](index.html#svasync)、[断言](index.html#svassert) |
| 数字 IC | ModelSim | 8 | [编译](index.html#dovlog)、[加载](index.html#dovsim)、[添加波形](index.html#doaddwave)、[强制激励](index.html#doforce) |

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
