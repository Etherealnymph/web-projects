"""Render an HTML handoff report from the simulator CSVs and generated figures."""
import argparse
from html import escape
from pathlib import Path

from spectre_plots import load
from spectre_pvt import CORNERS, METRICS
from verify import ROOT

LABELS = {
    "A0_dB": ("开环增益", "dB", 2),
    "GBW_MHz": ("单位增益带宽", "MHz", 2),
    "PM_deg": ("差模相位裕度", "°", 2),
    "CMRR_cm_dB": ("CMRR（输出共模）", "dB", 2),
    "PSRRp_cm_dB": ("PSRR+（输出共模）", "dB", 2),
    "PSRRn_cm_dB": ("PSRR−（输出共模）", "dB", 2),
    "ICMR_V": ("输入共模范围", "V", 2),
    "OSR_each_Vpp": ("输出摆幅（每端）", "Vpp", 2),
    "power_mW": ("联合静态功耗", "mW", 2),
    "SR_up_V_us": ("上升压摆率", "V/µs", 2),
    "SR_down_V_us": ("下降压摆率", "V/µs", 2),
    "settle_us": ("0.1% 建立时间", "µs", 3),
}

CSS = """
@page { size:A4; margin:0; } * { box-sizing:border-box; }
body { margin:0; color:#15344a; font:10pt/1.5 "Microsoft YaHei","Noto Sans CJK SC",sans-serif; }
.page { width:210mm; min-height:297mm; position:relative; padding:14mm 15mm 17mm;
        break-after:page; border-top:4mm solid #147f92; background:#fff; }
.page:last-child { break-after:auto; }
h1 { font-size:25pt; margin:3mm 0 5mm; color:#173747; line-height:1.22; }
h2 { font-size:13pt; margin:5mm 0 2mm; color:#106570; }
p { margin:0 0 2.5mm; }
.eyebrow { color:#116a79; font-weight:700; letter-spacing:0.5pt; }
.box { background:#e7f2f4; border-left:1.3mm solid #147f92; padding:3mm 4mm; margin:3mm 0; }
table { width:100%; border-collapse:collapse; font-size:9pt; margin:2mm 0 4mm; }
td,th { text-align:left; padding:1mm 1.8mm; border-bottom:0.25mm solid #dbe8ee; }
th { background:#dcf0f2; color:#114c58; } tr:nth-child(even) { background:#f4f8fa; }
.good { color:#186448; font-weight:700; } .bad { color:#9a3528; font-weight:700; }
.small,figcaption { font-size:8.5pt; color:#476578; }
figure { margin:3mm 0 4mm; } figcaption { margin-top:1mm; }
img { width:100%; display:block; }
footer { position:absolute; bottom:8mm; left:15mm; right:15mm; border-top:0.3mm solid #dce7ed;
         display:flex; justify-content:space-between; padding-top:1.5mm; color:#496579; font-size:8pt; }
a { color:#126a83; }
@media print { * { print-color-adjust:exact; -webkit-print-color-adjust:exact; } }
@media screen { body { background:#e5eef2; } .page { margin:6mm auto; } }
"""


def table(headers, rows):
    head = "<tr>" + "".join(f"<th>{h}</th>" for h in headers) + "</tr>"
    body = "".join("<tr>" + "".join(f"<td>{v}</td>" for v in row) + "</tr>" for row in rows)
    return f"<table><thead>{head}</thead><tbody>{body}</tbody></table>"


def page(n, label, title, body):
    return (f'<section class="page"><div class="eyebrow">{label}</div><h1>{title}</h1>'
            f'{body}<footer><span>1.8 V CMOS 运放 / 100 µA 电流基准</span><span>{n} / 7</span></footer></section>')


def figure(image, caption):
    return f'<figure><img src="figures/{image}.png" alt="{caption}"><figcaption>{caption}</figcaption></figure>'


def show(row, key, precision=None):
    raw = row.get(key)
    if raw is None or raw == "":
        return "—"
    digits = LABELS.get(key, ("", "", 2))[2] if precision is None else precision
    return f"{float(raw):.{digits}f}"


def condition(row):
    return f"{row['corner'].upper()} · {row['temp_C']} ℃ · {float(row['VDD_V']):.2f} V"


def status(value):
    return {"PASS": '<span class="good">通过</span>', "FAIL": '<span class="bad">未达标</span>',
            "MISSING": "未测", "INCOMPLETE": "测量不完整"}.get(value, "—")


def report(args):
    base = args.directory
    data = base / "results"
    pvt = load(data / "pvt.csv")
    comp = load(data / "compliance.csv")
    ref = load(data / "reference_by_corner.csv")
    miss = load(data / "mismatch.csv")
    run_status = load(data / "analysis_status.csv")
    nominal = next(r for r in pvt if (r["corner"], r["temp_C"], float(r["VDD_V"])) == ("tt", "27", 1.8))
    nominal_status = next(r for r in comp if (r["corner"], r["temp_C"], float(r["VDD_V"])) == ("tt", "27", 1.8))
    ref_tt = next((r for r in ref if r["corner"] == "tt"), {})
    condition_count = len(pvt)
    pass_count = sum(r["status"] == "PASS" for r in comp)
    nominal_rail = [r for r in comp if float(r["VDD_V"]) == 1.8]
    rail_pass = sum(r["status"] == "PASS" for r in nominal_rail)
    errors = sum(r["status"] == "ERROR" for r in run_status)

    pretty = []
    worst = []
    for key, (op, threshold) in METRICS.items():
        label, unit, digits = LABELS[key]
        pretty.append([label, f"{escape(op)} {threshold:g} {unit}",
                       f"{show(nominal, key)} {unit}", status(nominal_status.get(key))])
        candidates = [r for r in pvt if r.get(key)]
        if candidates:
            w = (min if op == ">" else max)(candidates, key=lambda r: float(r[key]))
            worst.append([label, f"{show(w,key,digits)} {unit}", condition(w),
                          sum(r.get(key) == "FAIL" for r in comp), len(pvt)-len(candidates)])
    ref_table = table(["工艺", "27 ℃ 电流 (µA)", "0～80 ℃ 电流范围 (µA)",
                       "TC (ppm/℃)", "线灵敏度 (%/V)"],
                      [[r["corner"].upper(), show(r,"Iref_uA",4),
                        f"{show(r,'Imin_uA',4)}～{show(r,'Imax_uA',4)}",
                        show(r,"TC_ppm_C",2), show(r,"LS_percent_V",3)] for r in ref])
    by_corner = [r for r in pvt if r["temp_C"] == "27" and float(r["VDD_V"]) == 1.8]
    corners_table = table(["工艺", "A0 (dB)", "GBW (MHz)", "PM (°)", "ICMR (V)", "建立 (µs)", "功耗 (mW)"],
                         [[r["corner"].upper(), *[show(r,k) for k in
                           ("A0_dB","GBW_MHz","PM_deg","ICMR_V","settle_us","power_mW")]] for r in by_corner])
    rejection_table = table(["工艺", "CMRR (dB)", "PSRR+ (dB)", "PSRR− (dB)", "0.1% 建立 (µs)"],
                             [[r["corner"].upper(), *[show(r,k) for k in
                               ("CMRR_dm_dB","PSRRp_dm_dB","PSRRn_dm_dB","settle_us")]] for r in miss])
    sections = [
        page(1,"Spectre 仿真交付报告","1.8 V 全差分运放<br>与 100 µA 电流基准",f"""
<p class="box">{escape(args.provenance)}</p>
<p>TT、27 ℃、1.80 V，每端 10 pF。Phase I 基准直接驱动 Phase II 的电流镜。典型输出电流
<strong>{show(ref_tt,'Iref_uA',4)} µA</strong>，基准温度系数 <strong>{show(ref_tt,'TC_ppm_C')} ppm/℃</strong>。</p>
{table(["指标","题目要求","典型结果","判定"],pretty)}
<p class="small">输出摆幅按每端核查。抑制比主表取输出共模作为耦合监测。M1 尺寸扰动后差模输出数据见第 7 页。</p>
"""),
        page(2,"复现口径","被测电路与九类测试",f"""
<p>被测电路是带隙参考、V–I 转换与两级全差分折叠共源共栅运放构成的联合电路。参考单元输出接入运放 NMOS 二极管镜。负载是每个输出端各 10 pF，基准单测使用同尺寸二极管负载。</p>
{table(["测试","定义与采样"],[
("REF / STARTUP","直流工作点测实际镜像电流。电源从 0 V 斜升至指定 VDD，观察至 100 µs"),
("AC","直流反馈建立工作点，交流差模输入幅值 1 V。1 Hz 读开环增益，0 dB 处插值读取带宽与 PM"),
("CM / PSP / PSN","独立注入 1 Hz 输入共模、VDD 和 VSS 激励。按开环差模增益与对应扰动增益之比计算"),
("ICMR","按 50 mV 步进扫输入共模，连续区间相对中心下降不超过 3 dB 且增益 ≥60 dB"),
("OSR","差分单位增益扫命令，差模误差 ≤10 mV 且输出共模漂移 ≤20 mV"),
("STEP","差分命令 0→1 V。进入并保持在 1 V ±1 mV 的首个时刻为 0.1% 建立时间。压摆率读取 20%～80% 区间"),
])}
<h2>扫描矩阵与结果字段</h2>
<p>工艺为 TT、SS、FF、FS、SF，温度为 0/27/80 ℃，电源为 1.62/1.80/1.98 V。每个工艺另外做 1.8 V 密集温扫。FS/SF 每组使用独立 MOS 工艺角与 TT PNP 模型。</p>
<p>分析任务 {len(run_status)} 项，执行或读取未完成 {errors} 项。状态表在 results 目录，原始日志在所选批次目录。</p>
<div class="box">被测网表与本报告中的测试程序可分别在 <code>circuit/</code> 和 <code>sim/</code> 中查看。</div>
"""),
        page(3,"PHASE I　参考电流","温度、电源与上电",f"""
<p>参考输出来自带隙电压与电流镜，R3 标称 12.8 kΩ。温扫横跨 0～80 ℃，按 5 ℃ 步进并额外采用 27 ℃。线灵敏度取 27 ℃ 三个电源电压的电流峰峰值，按 0.36 V 与该工艺的 27 ℃ 电流归一化。</p>
{ref_table}
{figure("05_reference","各工艺的参考电流温扫、线灵敏度和 1.8 V 上电波形。")}
<p class="small">上电波形的电源斜坡从 5 µs 起到 25 µs 结束。TC 使用 0～80 ℃ 区间最大与最小样点的差，除以 27 ℃ 电流及 80 ℃。</p>
"""),
        page(4,"PHASE II　小信号","频率响应与共模范围",f"""
{figure("01_bode","五工艺开环波特图。每条曲线为 1.8 V、27 ℃、每端 10 pF。")}
{figure("02_icmr","五工艺输入共模扫描。ICMR 依据同一工况 0.9 V 的增益基准判定。")}
{corners_table}
"""),
        page(5,"PHASE II　大信号","1 V 阶跃与输出摆幅",f"""
{figure("03_transient","左图为闭环差模阶跃，右图为偏差绝对值。虚线为 1 mV 建立界限。")}
{figure("04_swing","差分单位增益直流扫幅。误差图虚线为 ±10 mV 跟踪界限。")}
<p>名义差分摆幅下界 {show(nominal,'OSR_diff_Vpp')} Vpp，每端下界 {show(nominal,'OSR_each_Vpp')} Vpp。扫幅命令覆盖 −1.7 到 +1.7 V。摆幅判定同时使用输出共模漂移条件。</p>
"""),
        page(6,"PVT　极限工况","扫描结果与最差值",f"""
<p>覆盖 {condition_count} 组，全部表内指标通过 {pass_count} 组。1.80 V 组通过 {rail_pass}/{len(nominal_rail)}。最差值只从有测量数据的工况取值。</p>
{table(["指标","最差读数","所在工况","未达标组数","缺数"],worst)}
{figure("06_pvt_heatmaps","工况热图。绿色为通过，红色为未达标，灰色为缺测。")}
"""),
        page(7,"失配探针与交付证据","CMRR、PSRR 与证据索引",f"""
<p>对称名义结构的差分扰动会相消，主表记录输出共模耦合。每个 MOS 工艺在 1.8 V、27 ℃ 下另做一次 M1 宽度增加 1% 的确定性扰动，表内抑制比读差分输出。该组结果用于观察敏感通路。</p>
{rejection_table}
{figure("07_rejection","名义共模耦合和确定性失配下的差模耦合。每个扰动都在 1 Hz 单独施加。")}
<h2>复查文件</h2>
<p class="small">逐工况指标 <code>results/pvt.csv</code>，合规 <code>results/compliance.csv</code>，逐分析状态 <code>results/analysis_status.csv</code>，波形 <code>results/waveforms/</code>，运行方式见工具包 README。</p>
<p class="small">参考资料为课程《Analog Integrated Circuit Design Final Project, Spring 2025》及 Brokaw 的带隙参考论文。<a href="https://doi.org/10.1109/JSSC.1974.1050532">A Simple Three-Terminal IC Bandgap Reference</a></p>
"""),
    ]
    html = ('<!doctype html><html lang="zh-CN"><meta charset="utf-8">'
            '<title>运放仿真交付报告</title><style>' + CSS + '</style><body>'
            + "".join(sections) + '</body></html>')
    (base / "仿真交付报告.html").write_text(html, encoding="utf-8")


if __name__ == "__main__":
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("--directory", type=Path, default=ROOT)
    p.add_argument("--provenance", required=True)
    report(p.parse_args())
