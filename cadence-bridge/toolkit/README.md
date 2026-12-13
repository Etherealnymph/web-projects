# Cadence 桥接工具箱

从 Windows 通过 OpenSSH 接入 VMware 中的 IC618，提交 Spectre 仿真并取回 PSF ASCII。在直连受 VPN 影响时可选用 VMware 共享目录 HGFS。Virtuoso SKILL 使用上游 virtuoso-bridge-lite 的可选接口。

## 初次使用

先解压整个压缩包。下方命令从解压后的 `toolkit` 目录执行。主机端使用 Python 3.12 或 3.13、OpenSSH、NumPy 和 Matplotlib。来宾端使用 Linux、Python 3.6+、tar、sha256sum、sshd 及已配置许可证的 Spectre。版图样例另需 Virtuoso、Calibre 与对应的 PDK。

```powershell
python -m pip install -r requirements.txt
python selftest.py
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

需要图形环境或 SKILL 接口时，在本机安装原项目所用的 virtuoso-bridge-lite 1.0.0。可直接从已有项目的 vendor 目录安装，按实际相对目录关系调整示例。也可把上游源码目录命名为 `upstream` 放在工具包内，再执行 `python -m pip install ./upstream`。

```powershell
python -m pip install ../vendor/virtuoso-bridge-lite-main
python bridge.py vb start
```

在目标 CIW 载入 start 打印的 SKILL 启动表达式。等待守护进程就绪后检查身份和版本。若 status 显示 Spectre OK 但 daemon 未就绪，独立仿真仍可运行。

```powershell
python bridge.py vb status
python bridge.py vb eval "list(1+2 getVersion())"
python bridge.py vb stop
```

最后一条命令在使用完桥接隧道后运行。上游会依据当前系统计算启动脚本位置。CIW 环境无需写入发布目录。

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

续跑读取虚拟机中同一批次的网表，自动沿用前次模型路径。每个任务以网表、Verilog-A、模型文件、Spectre 版本和运行脚本摘要建立指纹。已提交成功的输出还要验证退出码文件、日志和波形 SHA-256。缺失或损坏的结果会重算。修改本地设计后，请重新生成网表并使用新批次名提交。额外的外部依赖如模型内部的其他 include 文件须由使用者维护，变更后使用新批次名。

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

若要用于其他电路，可按目录提供自己的 `jobs.txt`，每行写一个唯一相对任务名。该目录下放置 `test.scs` 和所需的同目录 `.va` 文件。每项应至少生成一个 `.ac`、`.dc` 或 `.tran` 的 PSF ASCII 文件。上面的专用指标脚本按所附运放命名读取信号。通用读取可使用 `bridge.py inspect` 或下面的 Python 接口。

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

## 来源与扩展

[virtuoso-bridge-lite 上游项目](https://github.com/Arcadia-1/virtuoso-bridge-lite)提供可选的 CIW 客户端和原解析逻辑。`reference_reader.py` 节选其 1.0.0 版 Spectre 解析函数，保留 [MIT 许可](LICENSE.virtuoso-bridge)。本地扩展包括 HGFS 传输、相对配置、批量校验和续跑、PSF 快速解析与缓存、PVT 示例和自测。Cadence、VMware 和 Calibre 由使用环境提供。
