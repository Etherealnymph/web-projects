# Bridge Lab 2 · Cadence 桥接工具箱

直接打开 [离线页面](index.html) 查看波形和验证数据。请将 [第二版工具包](cadence-bridge-v2.zip) 解压到个人工作目录，进入 toolkit 阅读 [操作手册](toolkit/README.md)。首次运行需安装 Python 依赖。请勿在网站目录中初始化密钥、连接配置或工作数据。

## 本次交付记录

2026-12-13 固定 [上游提交 2dca183b](https://github.com/Arcadia-1/virtuoso-bridge-lite/tree/2dca183b3975a816a09a52fccf370820420f9f05)，515 个文件逐项比对 Git 摘要。完整源码见 toolkit/dependencies/lite.zip。扩展层使用相对配置，未更改上游源码。第三方依赖保留其标准系统路径、文档示例以及部分 API 的运行时路径要求。

1. 修正 init、install-daemon 和显式 --env 转调，核查 27 个一级命令、39 个命令路径。Debian 上实际完成独立初始化和一次守护进程安装测试。IC618 的真实 CIW 验证了身份校验、SKILL、OA 原理图和 Symbol 写入读回。MCP 枚举 26 个工具并完成 evaluate。
2. 通过自动切换模式验证 SSH 直连、模拟直连失败后的 HGFS 转发、恢复直连。未修改 VPN 和系统路由。两个不同配置分片运行 12 个 RC 参数样本并回收合并，使用同一台 IC618。
3. 运放试跑 18 项，续跑 18 项复用。独立的 505 项完整扫描在来宾端用时 245 秒，全部分析成功。新导出的 PVT、合规、电流基准表与历史表的 SHA-256 相同。详见[仿真报告](report/index.html)。四个可选模块各实测 1 项，附带可生成 180 项的网表插件。
4. 真实运行两颗传输门的 OA、GDS、Calibre DRC / LVS、xRC 和 Spectre。每个单元 LVS 正确，仍有 7 条密度结果、1 条图层映射警告和 52 行 xRC 警告。[前后延迟波形](data/pex-comparison.png) 对应 1 pF、TT、27 ℃ 测试台，不代表完整 ADC、DAC 的签核。
5. 原版 Debian 离线套件通过 3473 项、跳过 153 项。Windows 原生离线套件通过 3196 项、跳过 281 项、失败 110 项、错误 2 项。系统权限、文件路径、环境变量和脚本行为等均可能影响测试，未对每项根因作结论。详见[Windows 例外列表](data/windows-upstream.csv)。提供 posix_lab.py 供已装 WSL 的 Windows 主机使用。

查看[版本验证记录](data/v2-verification.json)、[命令检查](data/upstream-commands.json)、[实时控制台实测截图](data/console-live.png)和[参数扫描数据](data/sweep-results.csv)。

## 连接和执行

- 通过 OpenSSH 直连 IC618，或经 VMware HGFS 转发 SSH 字节流。无需调整 VPN 路由。
- 批量压缩提交 Spectre 分析，验证输入输出校验值，支持并行仿真、断点复用、结果回传、波形分析与报告生成。
- 直接使用内含的完整 Lite 源码。可独立批量生成两个开关子单元、运行 Calibre 并回传 GDS 和报告。
- 所有配置示例都使用相对路径。网页不含本机账户、身份文件、许可证、工艺模型或 PDK。请将运行副本和 .local 配置保留在个人工作目录。

## 第一版留档

[IC618 验证](data/verification.json) 和 [复跑数据](data/ic618-replay.csv) 记录了 2026-12-13 的工作。相同的 TT、SS 两组工况各执行两轮，每轮共 18 项分析。两轮各 18 项成功，续跑时全部复用。两次汇总文件一致。SS、0 ℃、1.62 V 的 ICMR 为 0.70 V，低于 0.80 V 要求。两个开关子单元 LVS 通过，每个仍有 7 条密度结果和 1 条图层映射警告。

网页中的 45 组运放 PVT、LDO、DAC、ADC 和 PLL 指标来自 2026-11-28 的 TSMC RF018 工程。五个 MOS 工艺角分别为 TT、SS、FF、FS、SF。运放 34 组全部达标，1.80 V 下 15 组全部达标。ADC 和 PLL 示例含行为级模型。网页展示的 685 份波形检查对应历史工程的 505 份运放及参考源输出和 180 份附加模块输出。查看 [逐类一致性统计](data/regression.json)。

## 旧版常规读取器的速度基准

另与固定上游的可选 parse_file_fast 比较，交付读取器第一次加载 ADC 样本快 1.77 倍，阶跃快 2.26 倍，AC 快 1.13 倍，小型 DC 耗时约为对方的 1.79 倍。下表采用早期常规读取器，不能解读为整体求解或与最新快速读取器的对比。

| 输入 | 原读取器 | 新版首次读取 | 同一进程内缓存命中 |
| --- | ---: | ---: | ---: |
| [46.01 MB ADC](data/adc-benchmark.json) | 4554.38 ms | 1696.65 ms，2.68 倍 | 0.174 ms，26123 倍 |
| [1.88 MB 阶跃](data/step-benchmark.json) | 201.59 ms | 64.28 ms，3.14 倍 | 0.181 ms，1115 倍 |

以原读取器重新解析为基准，每项测量 3 轮取中位数。每轮缓存测试重复读取 1000 次，取每次平均耗时。数据对比覆盖信号名和全部采样点。万倍加速仅在较大样本的本地重复读取中测得，SSH、Spectre、版图生成和 Calibre 用时未计入。下载 [ADC 样本](data/adc-sine.zip) 后，可按手册自行复测。
