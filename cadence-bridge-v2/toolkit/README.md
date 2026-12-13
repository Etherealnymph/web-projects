# Bridge Lab 2 · 操作手册

从 Windows 通过 OpenSSH 接入 VMware 中的 IC618，提交 Spectre 仿真并取回 PSF ASCII。在直连受 VPN 影响时可选用 VMware 共享目录 HGFS。工具包自带完整的 virtuoso-bridge-lite 源码、CLI、Python API、MCP、示例和上游测试。

## 初次使用

先解压整个压缩包。下方命令从解压后的 `toolkit` 目录执行。主机端使用 Python 3.12 或 3.13、OpenSSH、NumPy 和 Matplotlib。来宾端使用 Linux、Python 3.6+、tar、sha256sum、sshd 及已配置许可证的 Spectre。版图样例另需 Virtuoso、Calibre 与对应的 PDK。

```powershell
python -m pip install -r requirements.txt
python -m unittest selftest test_v2
python bridge.py compat
python bridge.py inspect example/ref.dc example/ac.ac example/step.tran
python benchmark.py example/step.tran
```

`bridge.py` 的文件参数相对于工具包根目录。`--model` 相对于来宾账户的登录目录。其余脚本的文件参数相对于运行目录。工具调用环境 PATH 中的命令。移动文件夹时，保留子目录结构即可。另一个磁盘上的共享目录可以通过把工具包解压到共享目录所在磁盘来使用。

## 两种连接方式

使用已授权的虚拟机账户。请将示例主机名、用户名和目录改为自己的值。OpenSSH 使用严格的主机密钥校验和非交互模式，先由可信记录核对来宾主机指纹，并准备相应的 known_hosts 和 SSH 身份。默认使用系统的 SSH 身份或代理。要使用现有项目的专用密钥，在 init 命令末尾追加 `--identity ../ssh/id_ed25519_ic618 --known-hosts ../ssh/known_hosts`。这里的目录关系仅作示例。

### 直接 SSH

```powershell
python bridge.py init --host ic618.example --user icuser
python bridge.py check
```

`init` 仅写入工具包的 `.local` 连接配置。SSH 非标准端口由 `--port` 指定。连接成功会返回来宾端 Python 版本和 Spectre 版本。

### VMware HGFS

在 Windows 运行下面的命令。共享文件夹应由当前用户和目标来宾账户控制，使用专用子目录。

```powershell
python bridge.py init --host ic618.example --user icuser --share ../Shared/bridge
```

初始化会将转发脚本放到指定共享目录。进入 IC618 中挂载的同一子目录后运行

```bash
python3 ssh_hgfs.py serve
```

回到 Windows 运行 `python bridge.py check`。HGFS 只传递 OpenSSH 字节流，来宾端固定连接自己的 sshd 22 端口。原有 VPN 可以继续工作。连接期间保留来宾终端，按 Ctrl+C 结束。服务在 3 小时后停止接收新会话。若上次意外中断，请先核对来宾端 relay 进程和 `spool/server.running` 的 PID，再处理过期的锁。每次重新运行 init 都会更新工具包的当前配置。

## Virtuoso CIW

上游源码固定为 [2dca183b](https://github.com/Arcadia-1/virtuoso-bridge-lite/tree/2dca183b3975a816a09a52fccf370820420f9f05)，515 个文件与该提交的 Git 摘要一致。首次激活时核对 `dependencies/lite.zip` 的 SHA-256 并展开到 `.runtime`。不需要在其他位置安装旧版 Lite。保留原始依赖内部的系统约定、文档与测试样例。桥接扩展、连接配置和项目输入使用相对路径。OpenSSH、CIW 和原版某些 API 在运行时需要完整位置，路径由当前主机或来宾环境解析。禁止在公开网页目录中初始化真实连接，请将运行副本解压到私人工作目录。

```powershell
python bridge.py vb start
```

在目标 CIW 载入 start 打印的 SKILL 启动表达式。等待守护进程就绪后检查身份和版本。若 status 显示 Spectre OK 但 daemon 未就绪，独立仿真仍可运行。

```powershell
python bridge.py vb status
python bridge.py vb eval "list(1+2 getVersion())"
python bridge.py vb stop
```

最后一条命令在使用完桥接隧道后运行。上游会依据当前系统计算启动脚本位置。CIW 环境无需写入发布目录。

### 上游入口与兼容性

`python bridge.py vb --help` 查看 27 个一级命令。默认使用本工具初始化的连接。附带的转调入口对 init、install-daemon 不附加 --env。显式 --env（包括等号形式）优先。直接调用原版 init 时，默认写在当前配置的 lite.env 中，主连接 bridge.env 的优先级较高。这两个配置可分别用 --node 隔离。安装共享守护进程只应在具备所需权限的 Linux 环境中使用新建的受保护目录。普通直连无需安装共享守护进程。

```powershell
python bridge.py --node separate vb init icuser@ic618.example
python bridge.py vb status --env .local/bridge.env
python bridge.py vb gui --help
python bridge.py vb doctor --help
python bridge.py vb install-daemon --help
```

在 toolkit 目录的 Python 中调用完整原版接口。下面仅演示导入，继续使用原版的原理图、Symbol、版图、Maestro、Monte Carlo、工艺库及文档工具。更多例子见展开后的 examples 和 skills。若需要注册原版命令行，可在自己的环境 `python -m pip install .runtime/2dca183b3975`。注册的命令直接使用上游配置规则。

```python
from pathlib import Path
import lite
lite.activate(Path(".local/bridge.env"))
from virtuoso_bridge import VirtuosoClient
from virtuoso_bridge.spectre.runner import SpectreSimulator
from virtuoso_bridge.spectre.waveform import read_transient_window
```

MCP 客户端工作目录选择 toolkit，命令填 python，参数依次填 bridge.py、mcp。可选 `--env .local/bridge.env`。服务使用标准输入输出。实测枚举 26 个工具并执行 evaluate。图形操作依赖 X11 与相应工具，Visio 导出需 Windows、Visio 和 COM，SOS、Maestro 和统计模型需要相应站点配置。

### Windows 上的 Linux 兼容入口

上游原生 Windows 测试存在 POSIX 路径、文件权限、外部命令、换行和环境变量等差异。遇到这些功能时可在原生 Linux 环境运行，或使用已有 WSL 发行版，需要 Python 3.12+ 和 pip。第一次执行 --setup 仅将 Linux 依赖放入本副本的 .runtime，原生 Windows 的依赖保持独立。把 Debian 换成已安装的发行版名称。在 Linux 中使用独立的 --node 配置，按 Linux 的 SSH 身份和文件权限要求配置。依赖的应用和许可证须在对应系统上可用。

```powershell
python posix_lab.py --distro Debian --setup
python posix_lab.py --distro Debian compat
python posix_lab.py --distro Debian vb gui --help
```

### 选择连接与处理断线

为 init 指定 --auto 和 --share 后，先验证直连，失败时尝试 HGFS。若发现主机密钥或认证错误，会直接报错。不会更改系统路由。共享目录位于其他盘时可在系统中定义环境变量 LAB_SHARE 指向共享根目录，再加 `--share-var LAB_SHARE --share bridge`。配置仅存变量名和相对子目录。guest 仍须运行上面的 serve。只读的 status、wait、window 有限次重试，提交、执行和续跑不会在结果不明时自动重放。

## 原生 Spectre 试跑与回传

从 18 项试跑开始，覆盖 TT 27 ℃ 1.80 V 和 SS 0 ℃ 1.62 V。样例采用 TSMC RF018，需来宾端可读的模型文件，内含对应 MOS 与 PNP section。示例使用登录目录中的 `rf018.scs`。如放在子目录中，可改为 `--model models/rf018.scs`，文件名须与生成网表的 include 一致。工具包不含代工厂模型、许可证、密钥或用户配置。

```powershell
python opamp/sim/spectre_pvt.py prepare --batch work/pilot --pilot
python bridge.py submit pilot-01 work/pilot --model rf018.scs --workers 2
python bridge.py status pilot-01
```

状态为 `complete` 时，使用空闲的新目录取回和汇总。若为 `failed`，仍能读取诊断日志，fetch 将返回非零退出码。若为 `error`，先检查来宾端批次的 worker.log。输入包与输出均放在来宾账户下的 `.cadence-bridge/批次名` 中。

```powershell
python bridge.py fetch pilot-01 work/readback
python opamp/sim/spectre_pvt.py collect --batch work/readback --output work/results --waveforms
```

`analysis_status.csv` 表示各分析的退出及解析状态。设计指标见 `pvt.csv` 和 `compliance.csv`。45 个 PVT 工况的全部判定与波形由完整批次产生。试跑只生成其覆盖的两组结果。

### 断点续跑与完整批次

```powershell
python bridge.py resume pilot-01 --workers 2
python bridge.py status pilot-01
```

续跑读取虚拟机中同一批次的网表，自动沿用前次模型路径。每个任务以网表、Verilog-A、模型文件、Spectre 版本和运行脚本摘要建立指纹。已提交成功的输出还要验证退出码文件、日志和波形 SHA-256。缺失或损坏的结果会重算。修改本地设计后，请重新生成网表并使用新批次名提交。会递归计算模型中常见 include 引用的摘要并处理循环。若发现无法解析的引用则关闭该批复用。复杂预处理器、外部生成文件、环境变量或工艺配置更改后，请使用新批次。

```powershell
python opamp/sim/spectre_pvt.py prepare --batch work/full
python bridge.py submit pvt-01 work/full --model rf018.scs --workers 2
python bridge.py status pvt-01
```

完整批次结束后执行

```powershell
python bridge.py fetch pvt-01 work/full-readback
python opamp/sim/spectre_pvt.py collect --batch work/full-readback --output opamp/results --waveforms
python opamp/sim/spectre_plots.py
python opamp/sim/spectre_report.py --provenance "IC618 Spectre / RF018"
```

若要用于其他电路，可按目录提供自己的 `jobs.txt`，每行写一个唯一相对任务名。任务目录中放 test.scs、同目录的 scs、va、vams、inc、lib、sp、pwl、v 文件和可选的 assets 子目录。只把已授权、确实要发送给仿真节点的文件放入任务目录。每项应至少生成一个 `.ac`、`.dc` 或 `.tran` 的 PSF ASCII 文件。上面的专用指标脚本按所附运放命名读取信号。通用读取可使用 `bridge.py inspect` 或下面的 Python 接口。

## 实时控制台与远程窗口

```powershell
python bridge.py console pilot-01 --output work/readback
python bridge.py window pilot-01 pvt/tt_27C_1.8V/step op on --start 1.8e-7 --stop 5e-7 --limit 850
python bridge.py report work/readback work/pilot-report
```

在浏览器打开 console 打印的临时本机链接。一次控制一个已指定的批次，支持刷新、续跑、取回、生成报告和导出窗口。--output 指向取回目录。若允许首次提交，另加 `--batch work/pilot --model rf018.scs`。控制台在取回目录旁生成带 -report 后缀的结果目录。窗口读取只支持新版批次中已完成且校验成功的单个实数瞬态文件。时间单位秒，服务端对原始点等间隔抽样，不插值。极值与最终测量需使用完整波形。原版的 OCEAN 时间窗口接口仍然保留。

## 插件、扫描与分片

```powershell
python bridge.py prepare modules work/devices --quick
python bridge.py submit modules-01 work/devices --model rf018.scs
python bridge.py wait modules-01
python bridge.py fetch modules-01 work/devices-data
python bridge.py report work/devices-data work/devices-report
python bridge.py sweep example/sweep/spec.json work/random
```

每条命令成功后再运行下一条。prepare 支持 opamp（505 项，快速模式 18 项）、ldo（120）、dac（45）、adc（10）、pll（5）和 modules（四模块共 180）。--quick 用于快速验证。ADC 覆盖采样保持，PLL 是行为模型。模块报告显示原始信号统计，不能代替 ADC 精度或 PLL 锁定的专项测量。插件是 plugins 下的 ZIP，每个任务放在独立目录中，入口 test.scs，按需带同目录的 .va。自定义插件用文件名去掉后缀作为标识。只运行可信网表。

sweep 读取 JSON 与同目录 template.scs，以双大括号内的参数名替换有限数值。grid 做笛卡尔积，gaussian 按 seed 与 samples 复现每个点的正态抽样。随包 RC 示例为三电压、每点四次电阻抽样。PDK Monte Carlo 请用上游 Maestro 接口及真实统计模型。

```powershell
python bridge.py --node a init --host sim-a.example --user icuser --local-port 26544
python bridge.py --node b init --host sim-b.example --user icuser --local-port 26545
python bridge.py fleet submit rand-01 --batch work/random --nodes a b --workers 2
python bridge.py fleet wait rand-01
python bridge.py fleet fetch rand-01 --output work/joined
python bridge.py report work/joined work/random-report
```

分片按顺序轮流分配，--workers 是每节点并发数。各节点的模型位置须一致，按需指定 --model。状态和续跑分别用 fleet status、fleet resume。保留 .local/fleet 的分配单。分片命名为批次名加 -n00、-n01 等。中断时先查询实际状态，再单独处理缺失分片。跨节点测试使用同一台虚拟机上的两套连接配置，未验证物理多机带宽或许可证调度。

## 波形读取与性能复核

```python
from pathlib import Path
from psf import WaveStore

store = WaveStore(max_bytes=128 * 1024 * 1024)
file = Path("example/step.tran")
data = store.read(file)
output = data["op"] - data["on"]
print(data["time"].size, output.max())
print(store.read(file)["time"][-1])
store.clear()
```

结果为只读映射，向量为只读 NumPy 数组。优先解析键序完整的实数波形，复数、GROUP 和增量压缩输出使用兼容解析。默认最多 128 个文件或 128 MiB 向量数据。缓存仅存在于当前 Python 进程，依据文件标识、长度与时间戳自动失效。若外部工具原位改写数据且保留全部文件属性，调用 `store.clear()`。

原读取器与新版的样本比对及计时程序在 `benchmark.py`。下载网页提供的 ADC 样本并解压到 example 后可执行 `python benchmark.py example/adc-sine.tran`。每个文件测 3 轮，分别比较原解析、首次解析和缓存命中的单次耗时，使用中位数。按轮重复 1,000 次计算缓存平均值。重复打开 Python 进程会重新建缓存。

## Virtuoso 版图和 Calibre 检查

连接检查成功后，在 Windows 端执行以下命令。将 `models/tsmc18rf-pdk` 替换为来宾登录目录下已授权的 PDK 相对位置。该目录应包含 tsmc18rf、Calibre_DRC 和 Calibre_LVS，具体文件名见 `layout/check_switch_cells.sh`。虚拟机需要能在登录环境直接运行 virtuoso、strmout 和 calibre。

```powershell
python bridge.py layout cells-01 work/cells --pdk models/tsmc18rf-pdk
```

命令会在来宾新建独立目录，建立 PDK 相对链接，写入独立 cds.lib。它会启动单独的无图形 Virtuoso 实例，生成两个传输门，导出 GDS 并运行 Calibre。取回时复核 SHA-256 并在主机上重新解析报告。请保留连接至任务结束。输出见 `work/cells/physical.json` 和 `work/cells/checks_final`。版图的完整 OA 库保留在来宾端的 `.cadence-bridge/cells-01/layout`。仅需再次取回已有结果时可以执行

```powershell
python bridge.py layout cells-01 work/cells-copy --fetch-only
```

退出码 0 表示本脚本检查的报告项目均无异常。退出码 2 表示结果已取回，但有 DRC、LVS、导出警告或工具错误待复查。其他运行错误可查看批次下的 build.stdout、run.log 和子单元日志。原始报告可能含本地路径与工艺信息，请仅在授权环境内保存。要手动检查 PDK 和生成版图，请在独立工作目录中调用 `layout/inspect_pdk.il` 和 `layout/build_switch_cells.il`。两者末尾含 `exit()`，仅限独立批处理实例。

2026-12-13，IC618 对两个子单元的两轮检查结论一致。

| 单元 | GDS 字节 | LVS | DRC 条数 | 导出警告 |
| --- | ---: | --- | ---: | --- |
| ADC_SAMPLING_TG | 16,384 | CORRECT | 7 | XSTRM-35 |
| DAC_SWITCH_TG | 28,672 | CORRECT | 7 | XSTRM-35 |

每个单元的 PO.R.3、M1.R.1 至 M5.R.1、_M6T.R.1 各报告一条密度结果。图层映射表未指定 text:drawing，该层对象在导出时被忽略。检查仅覆盖两个传输门，仍需处理密度项并核对图层映射，不能据此认定完整 ADC 或 DAC 已通过物理验证。

### 可选的 xRC 与后仿真

```powershell
python bridge.py layout cells-02 work/pex --pdk models/tsmc18rf-pdk --pex-model rf018.scs
```

仅在 LVS 正确后启动 xRC。使用 6M RCX 规则，先生成 PHDB、PDB，再生成分布式 RC 网表，并核对六个端口。后仿真与按宽长比建立的基线同时运行，1.8 V、TT、27 ℃、1 pF 负载，0.2→1.2 V 阶跃，测量 0.7 V 交越。post_comparison.json 给出前后延迟和峰值差。提取网表也包含扩散区几何，不能把全部差异都归因于布线。每个示例有 52 行 xRC 警告，包括过时规则指令及未出现的供电网。没有完成 DRC 签核，不能作为流片依据。

## 来源与扩展

[virtuoso-bridge-lite 上游项目](https://github.com/Arcadia-1/virtuoso-bridge-lite)提供 CIW 客户端、完整 API、MCP 和原解析逻辑。`reference_reader.py` 节选其 1.0.0 版 Spectre 解析函数，保留 [MIT 许可](LICENSE.virtuoso-bridge)。本地扩展包括 HGFS 传输、相对配置、批量校验和续跑、PSF 快速解析与缓存、PVT 示例和自测。Cadence、VMware 和 Calibre 由使用环境提供。
