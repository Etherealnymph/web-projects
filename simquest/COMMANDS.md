# SimQuest 语句速查

[返回使用说明](README.md) · [打开练习](index.html) · [LTspice](#ltspice) · [Spectre](#spectre) · [SystemVerilog](#systemverilog) · [ModelSim](#modelsim)

共 128 个练习。点击标题进入对应关卡。表中列出默认语句片段，运行时请从游戏内的「完整示例」取得电路、模型或测试平台。使用浏览器查找功能可搜索命令、器件和用途。

第一次可以依次练习 [瞬态分析](index.html#tran)、[参数扫描](index.html#step) 和 [联动扫描](index.html#steptran)。

## LTspice

### 基础分析

| 进入练习 | 默认片段 | 用途 |
| --- | --- | --- |
| [瞬态分析](index.html#tran) | <code>.tran 0 6m 0 25u</code> | 沿时间观察方波如何给电容充放电。第一个 0 保留默认输出间隔，最后一项限制求解步长。参数扫描请用 .step。 |
| [参数扫描](index.html#step) | <code>.step param RV list 0.5k 1k 3k</code> | 用一次运行比较三只不同的电阻。列表里的每个值都会重跑同一条 .tran，电阻越大，充放电越慢。 |
| [交流小信号](index.html#ac) | <code>.ac dec 20 10 10k</code> | 在每个十倍频程放置相同数量的点。对单位交流源做线性化频率扫描，寻找 RC 低通的 −3 dB 转折点。 |
| [直流扫描](index.html#dc) | <code>.dc V1 0 5 0.1</code> | 逐点改变 V1 的直流值。分压器输出和输入成正比，换电阻能改变直线的斜率。 |
| [直流工作点](index.html#op) | <code>.op</code> | 只计算一个静态解。图中标出当前输入电压和输出电压，虚线延伸表示分压关系。 |
| [直流传输函数](index.html#tf) | <code>.tf V(out) V1</code> | 求 V(out) 对 V1 的小信号增益及输入、输出电阻。曲线斜率就是增益。 |
| [噪声谱密度](index.html#noise) | <code>.noise V(out) V1 dec 20 10 10k</code> | 指定输出节点、参考输入源和频带。这里按热噪声模型显示电阻噪声经过 RC 后的幅度谱密度。 |
| [傅里叶分量](index.html#four) | <code>.four 250 7 V(in)</code> | 指定基频和谐波数。这里用 50% 占空比方波展示各次谐波，理想方波的偶次分量为零。 |

### 扫描与温度

| 进入练习 | 默认片段 | 用途 |
| --- | --- | --- |
| [线性采样](index.html#aclin) | <code>.ac lin 50 10 10k</code> | 在整个频带均匀分配固定数量的频点。 |
| [倍频程采样](index.html#acoct) | <code>.ac oct 6 10 10k</code> | 每当频率翻倍就取指定数量的点。 |
| [等间距扫描](index.html#steplin) | <code>.step param RV 1k 4k 1k</code> | 起点到终点按固定增量取值。改变增量，数一数需要仿真几次。 |
| [工作温度](index.html#temp) | <code>.temp 27</code> | 改变有正温度系数的上臂电阻，观察输出漂移。标称温度是 27 °C，曲线展示整个温区供对照。 |
| [温度角](index.html#steptemp) | <code>.step temp list -20 27 80</code> | 对同一分压器依次做低温、常温和高温分析。 |

### 测量与输出

| 进入练习 | 默认片段 | 用途 |
| --- | --- | --- |
| [平均值](index.html#measAVG) | <code>.meas tran result AVG V(in) FROM 1m TO 7m</code> | 计算窗内的时间平均值。整周期的无偏正弦波均值接近零。 |
| [有效值](index.html#measRMS) | <code>.meas tran result RMS V(in) FROM 1m TO 7m</code> | 先取平方再平均，最后开方。整周期正弦波的有效值约为峰值的 0.707 倍。 |
| [最小值](index.html#measMIN) | <code>.meas tran result MIN V(in) FROM 1m TO 7m</code> | 记录指定时间范围内的最低点。 |
| [最大值](index.html#measMAX) | <code>.meas tran result MAX V(in) FROM 1m TO 7m</code> | 记录指定时间范围内的峰值。 |
| [峰峰值](index.html#measPP) | <code>.meas tran result PP V(in) FROM 1m TO 7m</code> | 窗内的最大值减去最小值。 |
| [电压积分](index.html#measINTEG) | <code>.meas tran result INTEG V(in) FROM 1m TO 7m</code> | 把电压沿时间积分。正负面积会相互抵消。 |
| [定时取值](index.html#find) | <code>.meas tran sample FIND V(out) AT 1m</code> | 指定 AT 后的时间，读取这一时刻的输出。 |
| [寻找交点](index.html#when) | <code>.meas tran crossing WHEN V(out)=1 RISE=1</code> | 报告输出第一次上升到门限的时间。 |
| [传播延时](index.html#trig) | <code>.meas tran delay TRIG V(in) VAL=1.65 RISE=1 TARG V(out) VAL=1.65 RISE=1</code> | 分别指定输入触发和输出目标，计算第一次过阈值的时间差。 |
| [选择保存节点](index.html#save) | <code>.save V(in) V(out)</code> | 只将指定节点写入结果文件，减少大型电路的波形数据量。下方改变仿真时长，保存节点不变。 |

### 信号源

| 进入练习 | 默认片段 | 用途 |
| --- | --- | --- |
| [脉冲激励](index.html#pulse) | <code>V1 in 0 PULSE(0 3.3 0.3m 1u 1u 2m 4m)</code> | 依次设置低电平、高电平、延时、上升时间、下降时间、脉宽与周期。 |
| [正弦源](index.html#sine) | <code>V1 in 0 SINE(0 3.3 1k)</code> | 偏置平移整条曲线，幅值决定峰值，频率决定相同时间里能容纳多少个周期。 |
| [分段线性激励](index.html#pwl) | <code>V1 in 0 PWL(0 0 1m 3.3 3m 3.3 5m 0)</code> | 按时间、电压成对输入折点。直线连接相邻点，最后一个值持续到仿真结束。 |
| [指数激励](index.html#exp) | <code>V1 in 0 EXP(0 3.3 0.1m 0.4m 4m 0.8m)</code> | 两个延时和时间常数分别决定上升、下降。观察信号通过 RC 后的第二次平滑。 |
| [单音调频](index.html#sffm) | <code>V1 in 0 SFFM(0 1 2k 0.8 200)</code> | 调制指数控制相位摆动，瞬时频率随调制信号变化。 |
| [行为电压源](index.html#bsource) | <code>B1 out 0 V=limit(V(in)*2,-2,2)</code> | 让输出按表达式跟随输入。在这里，限幅函数模拟饱和。 |
| [压控电压源](index.html#vcvs) | <code>E1 out 0 in 0 2</code> | 前两个节点是输出，后两个是控制输入。理想源按常数比例放大差分电压。 |
| [压控电流源](index.html#vccs) | <code>G1 0 out in 0 1m</code> | 跨导的单位为西门子。源电流流入 1 kΩ 电阻，在输出端转成电压。 |
| [流控电流源](index.html#cccs) | <code>F1 0 out Vsense 2</code> | 在感测支路串入 0 V 电压源，再按比例复制它的电流。 |
| [流控电压源](index.html#ccvs) | <code>H1 out 0 Vsense 1.5k</code> | 跨阻把感测电流转换为输出电压。输入电阻为 1 kΩ。 |
| [独立电流源](index.html#isource) | <code>I1 0 out 1m</code> | 正电流由第一个节点流向第二个节点。这里从地向负载注入电流。 |

### 器件与模型

| 进入练习 | 默认片段 | 用途 |
| --- | --- | --- |
| [电阻](index.html#resistor) | <code>R1 in out 1k</code> | 更改串联电阻并比较方波和电容电压。RC 时间常数等于 R × C。 |
| [电容](index.html#capacitor) | <code>C1 out 0 470n</code> | 电容储存电荷。相同电流下，容量越大，电压变化越慢。 |
| [电感](index.html#inductor) | <code>L1 in out 30m Rser=0</code> | 观测串联 RL 中的电阻电压。电流不会瞬间跳变，时间常数是 L / R。 |
| [二极管模型](index.html#diode) | <code>.model demo D(Is=1p N=1.3)</code> | 改变饱和电流和理想因子。这里用 27 °C 附近的指数模型展示正向电流。 |
| [场效应管](index.html#nmos) | <code>M1 d g 0 0 nch W=10u L=1u</code> | 端口顺序为漏、栅、源、体。增大宽长比，观察长沟道近似下的转移曲线。 |
| [阈值与跨导](index.html#modelmos) | <code>.model nch NMOS(Level=1 Vto=0.6 Kp=100u)</code> | 定义示例 Level 1 模型。Vto 设置开启门槛，Kp 缩放漏电流。 |
| [封装子电路](index.html#subckt) | <code>.subckt filter a b params: RV=1k</code> | 用 .subckt 和 .ends 包住一段电路，再用 X 元件调用。形参 RV 指定默认阻值。 |
| [子电路实例](index.html#xsub) | <code>X1 in out filter RV=1k CV=470n</code> | 传入节点，覆盖子电路默认参数。节点位置对应子电路声明顺序。 |

### 参数与设置

| 进入练习 | 默认片段 | 用途 |
| --- | --- | --- |
| [命名参数](index.html#param) | <code>.param RV=1k CV=470n</code> | 为阻值和容值命名，再用花括号引用。调整任一参数即可改变时间常数。 |
| [定义函数](index.html#func) | <code>.func scaleSig(x) {x*(1)}</code> | 定义可复用的表达式，再从行为源调用。试着反相并缩小正弦信号。 |
| [初始电压](index.html#ic) | <code>.ic V(out)=2</code> | 用初始条件给电容预充电。放电到初始电压的 36.8% 约需一个时间常数。 |
| [初始猜值](index.html#nodeset) | <code>.nodeset V(out)=0.5</code> | 给直流求解器一个起始猜值。线性分压器最终仍会收敛到相同的工作点。 |
| [相对容差](index.html#reltol) | <code>.options reltol=0.001</code> | 缩小相对容差通常会增加求解开销。图形显示理想 RC 参考曲线，真实迭代误差要在求解器中比较。 |
| [禁用波形压缩](index.html#compression) | <code>.options plotwinsize=300</code> | 设为 0 停止有损波形压缩，有助于频谱与小纹波测量。图上展示压缩前的参考曲线。 |

### 组合实验

| 进入练习 | 默认片段 | 用途 |
| --- | --- | --- |
| [联动扫描](index.html#steptran) | <code>.step param RV list 0.5k 1k 3k<br>.tran 0 8m 0 20u</code> | 先列出 RV 的三种取值，再用 .tran 设定每一轮的时长和最大步长。观察时间轴和三条充电曲线分别受哪一行影响。 |
| [批量取样](index.html#samplelist) | <code>.step param RV list 0.5k 1k 3k<br>.tran 0 8m 0 2u<br>.meas tran vo FIND V(out) AT 1m</code> | 在三条输出曲线上取同一时刻的值。移动竖线，比较放电过程中不同电阻保留的电压。 |
| [电容与带宽](index.html#sweepcap) | <code>.step param CV list 10n 100n 500n<br>.ac dec 40 1 1Meg</code> | 同一个 RC 滤波器，三次改变电容。观察哪条曲线最早下降 3 dB。 |
| [分压器曲线族](index.html#sweepdc) | <code>.step param RV list 0.5k 1k 3k<br>.dc V1 0 3 0.1</code> | 外层 .step 替换串联电阻。内层 .dc 扫描输入电压。三条直线的斜率就是分压比。 |
| [热噪声与带宽](index.html#sweepnoise) | <code>.step param RV list 0.5k 1k 3k<br>.noise V(out) V1 dec 40 1 1Meg</code> | 电阻越大，低频噪声密度越高，带宽却越窄。比较 1 Hz 到 1 MHz 内的积分噪声。 |
| [调谐谐振峰](index.html#sweepcoil) | <code>.step param LV list 2n 3.3n 8n<br>.ac dec 180 100Meg 20G</code> | 串联 RLC 的输出取自电阻。电感改变中心频率，串联电阻影响峰宽。 |
| [晶体管尺寸扫描](index.html#sweepgate) | <code>.step param WN list 5u 10u 25u<br>.dc Vg 0 1.8 0.01</code> | 对同一个长沟道 NMOS 模型改变宽度，再扫描栅压。图中显示漏电流，漏端电源提供的电流是 −I(Vd)。 |
| [自动找带宽](index.html#acwhen) | <code>.ac dec 40 1 1Meg<br>.meas ac fc WHEN mag(V(out))=0.70710678 FALL=1</code> | 在幅值降至通带增益的 0.7071 倍时读出频率。通带增益为 1，图中虚线对应约 −3 dB。 |
| [定频读增益](index.html#acgain) | <code>.ac dec 40 1 1Meg<br>.meas ac gain FIND db(V(out)) AT 500</code> | FIND 提取表达式，AT 指定频率。让测量点移到通带以外，观察电压增益的衰减。 |
| [上升时间](index.html#risetime) | <code>.tran 0 8m 0 1u<br>.meas tran tr TRIG V(out) VAL=0.33 RISE=1 TARG V(out) VAL=2.97 RISE=1</code> | 从 3.3 V 的 10% 到 90% 计时。两次读数都取输出电压的第一次上升沿。 |
| [有效值与功率](index.html#powermeas) | <code>.tran 0 10m 0 2u<br>.meas tran Vr RMS V(in) FROM 0 TO 10m<br>.meas tran Pw PARAM Vr*Vr/(1k)</code> | 先测完整周期的有效值，再用 PARAM 引用测量结果，算出电阻上的平均功率。 |
| [限幅与峰峰值](index.html#limitcheck) | <code>B1 out 0 V=limit(2*V(in),-3,3)<br>.tran 0 8m 0 2u<br>.meas tran swing PP V(out)</code> | 行为源先放大再对称限幅。改变输入或限幅值，看波形平顶与峰峰值的关系。 |

## Spectre

### Spectre 分析

| 进入练习 | 默认片段 | 用途 |
| --- | --- | --- |
| [瞬态与步长](index.html#sptran) | <code>time1 tran stop=30n maxstep=100p</code> | Spectre 用实例名加分析类型。stop 限制总时长，maxstep 约束自适应步长。这里用纳秒和皮秒观察片内 RC。 |
| [偏置解](index.html#spdc) | <code>bias dc</code> | dc 计算静态工作点。用右侧的分压电阻把偏置调到目标电平。 |
| [参数扫描](index.html#spsweep) | <code>transfer dc param=vinp start=0 stop=1.8 step=50m</code> | 在 parameters 中声明 vinp，随后对它做等间距扫描。 |
| [交流频率响应](index.html#spac) | <code>resp ac start=10 stop=20k dec=20</code> | 用交流幅值为 1 V 的源驱动 RC，dec 指定每十倍频的采样点数。 |
| [线性频率响应](index.html#splin) | <code>resp ac start=10 stop=20k lin=50</code> | lin 是全区间的线性采样点数。观察低频转折处需要多高的分辨率。 |
| [输出噪声](index.html#spnoise) | <code>nout (out 0) noise start=10 stop=20k dec=20 iprobe=Vin</code> | 选择输出端口和参考输入源，估算等效噪声。此处只展示电阻热噪声通过低通后的输出。 |
| [嵌套分析](index.html#spnest) | <code>test sweep param=rv values=[0.5k 1k 4k] {<br>  inner tran stop=30n maxstep=50p<br>}</code> | 对不同电阻值重复执行瞬态分析。每条彩线是一组独立的工作条件。 |
| [频谱前的等间隔采样](index.html#spstrobe) | <code>tim tran stop=30n strobeperiod=500p</code> | 指定结果输出的时间间隔，方便后续频谱分析。它与限制求解步长的 maxstep 用途不同。 |
| [精度预设](index.html#spacc) | <code>tim tran stop=30n maxstep=100p errpreset=conservative</code> | conservative 选择较严格的误差预设。图中是理想参考响应，实际开销和误差应在 Spectre 比较。 |

### 片内器件

| 进入练习 | 默认片段 | 用途 |
| --- | --- | --- |
| [片内脉冲](index.html#spvp) | <code>Vin (in 0) vsource type=pulse val0=0 val1=1.8 rise=10p fall=10p width=5n period=10n</code> | 设置低电平、高电平与翻转节奏。固定边沿各为 10 ps。 |
| [正弦小信号](index.html#spvs) | <code>Vin (in 0) vsource type=sine sinedc=0.5 ampl=0.8 freq=1k</code> | sinedc 给出时域偏置，ampl 是峰值。调整偏置让输入落在供电范围内。 |
| [偏置电流](index.html#spvi) | <code>Iin (0 out) isource type=dc dc=0.3m</code> | 向接地负载注入恒流，观察负载电压。 |
| [阻值与延时](index.html#spr) | <code>R1 (in out) resistor r=1k</code> | 在片上负载不变时，提高电阻会增加时间常数。 |
| [片上电容](index.html#spc) | <code>C1 (out 0) capacitor c=1.2p</code> | 加大负载抑制高频分量，但留给电平恢复的时间越来越少。 |
| [串联谐振](index.html#spl) | <code>L1 (in a) inductor l=6.8n</code> | 在串联 RLC 中，电感与电容的电抗相消时负载分到最高电压。 |
| [长沟道转移特性](index.html#spmos) | <code>M1 (d g 0 0) nch w=10u l=1u</code> | 通用一级 NMOS 教学模型，不含工艺库。扫描栅压查看导通后漏电流的上升。 |
| [理想电压增益](index.html#spvcvs) | <code>E1 (out 0 in 0) vcvs gain=2</code> | 用受控源建立理想增益级。这里没有压摆率或电源轨限制。 |

### 运行设置

| 进入练习 | 默认片段 | 用途 |
| --- | --- | --- |
| [设计变量](index.html#spparam) | <code>parameters rv=1k cv=1.2p</code> | 在网表开头统一声明电阻、电容，按名称传给器件。 |
| [层次化模块](index.html#spsub) | <code>subckt cell (a b)<br>parameters rv=1k cv=1.2p<br>R0 (a b) resistor r=rv<br>C0 (b 0) capacitor c=cv<br>ends cell</code> | 把 RC 封装为带参数的模块。端口 a 是输入，b 是输出。 |
| [求解容差](index.html#spopt) | <code>simopt options reltol=0.001 vabstol=5u iabstol=5p</code> | reltol 约束相对误差，vabstol 和 iabstol 控制绝对误差。浏览器显示参考曲线，不模拟迭代过程。 |
| [温度设置](index.html#sptemp) | <code>opts options temp=27 tnom=27</code> | 设仿真温度并保持建模标称温度为 27 °C，观察正温度系数引起的漂移。 |
| [节点初值](index.html#spic) | <code>ic out=1.8</code> | 为无源放电网络指定起始电压。观察第一个时间常数内的电压变化。 |
| [保存信号](index.html#spsave) | <code>save in out Vin:p</code> | 用节点名指定电压，用实例名加端口指定支路电流。预览展示两个电压。 |
| [选择性保存](index.html#spsel) | <code>saveOptions options save=selected<br>save out</code> | 仅保留指定的输出，减少长时间仿真的数据量。输入在预览中仅供参考。 |
| [导出工作点](index.html#spinfo) | <code>finalTimeOP info what=oppoint where=rawfile</code> | 在瞬态完成后记录最终工作点，用于检查器件状态。 |

## SystemVerilog

### 时间与激励

| 进入练习 | 默认片段 | 用途 |
| --- | --- | --- |
| [周期时钟](index.html#svclock) | <code>always #5 clk = ~clk;</code> | 每经过半周期翻转一次时钟。时间单位为 ns，频率等于 1000 除以纳秒周期，单位 MHz。 |
| [时间单位与精度](index.html#svtime) | <code>`timescale 1ns/1ps</code> | 1 ns 是延时单位，1 ps 是舍入精度。#5 就是五个时间单位。 |
| [延时激励](index.html#svdelay) | <code>initial #12 q = 1;</code> | initial 只从零时刻执行一次。等待指定时间后置位 q，随后一直保持。 |
| [定次翻转](index.html#svrep) | <code>initial repeat (6) #5 q = ~q;</code> | 重复指定次数，以半周期为间隔翻转。偶数次翻转后信号回到低电平。 |
| [连续激励](index.html#svforever) | <code>initial forever #5 q = ~q;</code> | forever 内必须有推进仿真时间的等待事件。这里让 q 随时钟同步翻转。 |
| [等待条件](index.html#svwait) | <code>initial begin wait(a &amp;&amp; b); q = 1; end</code> | 等到 A、B 同为 1，再置位 q。条件消失后，q 仍保持高电平。 |
| [计数激励](index.html#svfor) | <code>initial for (int i=0; i&lt;6; i++) #8 q = ~q;</code> | 循环变量控制重复次数，每次等待一个输入间隔并翻转 q。 |
| [门延时](index.html#svassignDelay) | <code>assign #2 q = a;</code> | 给连续赋值增加惯性延迟。短于延迟的脉冲会被滤掉，开头可能处于未知状态。 |

### 组合逻辑

| 进入练习 | 默认片段 | 用途 |
| --- | --- | --- |
| [与门](index.html#svand) | <code>assign q = a &amp; b;</code> | 两个输入均为 1 时输出才为 1。 |
| [或门](index.html#svor) | <code>assign q = a &#124; b;</code> | 至少一个输入为 1 时，输出为 1。 |
| [异或门](index.html#svxor) | <code>assign q = a ^ b;</code> | 两路输入不同时输出为 1。让两路同步翻转，观察异或输出。 |
| [与非门](index.html#svnand) | <code>nand (q, a, b);</code> | 同时为 1 时输出低电平，其余组合为高。 |
| [或非门](index.html#svnor) | <code>nor (q, a, b);</code> | 两路都为 0 时才输出 1。 |
| [相等比较](index.html#svsame) | <code>assign q = a == b;</code> | 两路值相等时输出高电平。此处输入只会取 0 或 1。 |
| [归约与](index.html#svreduce) | <code>assign q = &amp;{a,b,clk};</code> | 拼成三位向量，再把所有位做与运算。 |
| [二选一](index.html#svmux) | <code>assign q = clk ? a : b;</code> | 用时钟电平作为选择位，高电平选 A，低电平选 B。 |
| [局部常量](index.html#svlocal) | <code>localparam bit SEL = 1'b0;</code> | 固定的选择位决定输出跟随哪个输入。localparam 不能在实例化时覆盖。 |
| [组合过程](index.html#svcomb) | <code>always_comb begin<br>    if (clk) q = a;<br>    else q = b;<br>  end</code> | 组合逻辑中为所有输入情况赋值，可以避免意外锁存。 |
| [分支译码](index.html#svcase) | <code>always_comb begin<br>    case ({a,b})<br>      2'b10: q = 1;<br>      default: q = 0;<br>    endcase<br>  end</code> | 把两位输入译码成一个独热输出，只在二进制 10 时置位。 |
| [组合函数](index.html#svfunc) | <code>function automatic logic vote(input logic x,y,z);<br>    return (x &amp; y) &#124; (x &amp; z) &#124; (y &amp; z);<br>  endfunction</code> | 把无时间延迟的组合计算封装成函数，例如三输入多数表决。 |

### 时序逻辑

| 进入练习 | 默认片段 | 用途 |
| --- | --- | --- |
| [上升沿采样](index.html#svposedge) | <code>always @(posedge clk) q &lt;= a;</code> | 上升沿复制 A，其他时间保持 q。 |
| [下降沿采样](index.html#svnegedge) | <code>always @(negedge clk) q &lt;= a;</code> | 下降沿采样。当 A 在同一时刻通过非阻塞赋值翻转，采样读到的是翻转前的值。 |
| [触发器](index.html#svff) | <code>always_ff @(posedge clk) q &lt;= a ^ b;</code> | always_ff 描述单驱动时序逻辑。右值在时钟边沿读取，用非阻塞赋值更新。 |
| [时钟使能](index.html#svenable) | <code>always @(posedge clk) if (b) q &lt;= a;</code> | 只有 B 为高时才在上升沿采样 A，否则保持输出。 |
| [同步复位](index.html#svreset) | <code>always @(posedge clk) q &lt;= b ? 0 : a;</code> | B 充当高有效复位。在下一个上升沿把输出清零。 |
| [异步复位](index.html#svasync) | <code>always @(posedge clk or posedge b) if (b) q &lt;= 0; else q &lt;= a;</code> | B 上升时立即复位，无须等时钟，释放后继续按上升沿采样。 |
| [二分频](index.html#svtoggle) | <code>always @(posedge clk) q &lt;= ~q;</code> | 在每个上升沿取反寄存器，输出频率为时钟的一半。 |

### 测试平台

| 进入练习 | 默认片段 | 用途 |
| --- | --- | --- |
| [激励任务](index.html#svtask) | <code>task automatic pulse;<br>    #12 q = 1;<br>    #2 q = 0;<br>  endtask</code> | 任务可以包含延时。调用一次就能发出一个宽度可调的脉冲。 |
| [变化时打印](index.html#svmonitor) | <code>initial $monitor("%0t  a=%b b=%b q=%b", $time, a, b, q);</code> | 参数发生变化后，在该时刻末尾打印最新值。输出波形为 A 和 B 的异或。 |
| [单次打印](index.html#svdisplay) | <code>initial #12 $display("t=%0t a=%b q=%b", $time, a, q);</code> | 在指定时刻的活动区立即打印。如果输入也在此刻用非阻塞赋值更新，可能读到旧值。 |
| [延后打印](index.html#svstrobe) | <code>initial #12 $strobe("t=%0t a=%b q=%b", $time, a, q);</code> | 在当前时刻的更新完成之后再输出。 |
| [即时断言](index.html#svassert) | <code>initial #11 assert(q == (a &amp; b)) else $error("gate mismatch");</code> | 用断言验证与门结果。示例在稳定的奇数时刻检查已知逻辑。 |
| [指定波形文件](index.html#svdumpfile) | <code>initial begin<br>    $dumpfile("simquest.vcd");<br>    $dumpvars(0, tb);<br>  end</code> | 在支持 VCD 的仿真器上设置输出文件名，并记录测试平台变量。 |
| [记录层次](index.html#svdumpvars) | <code>$dumpvars(0, tb);</code> | 0 表示从指定作用域向下记录全部层次，1 只记录当前层。示例仅有一层。 |
| [结束仿真](index.html#svfinish) | <code>initial #80 $finish;</code> | 达到指定时长后结束仿真。即使时钟仍在运行，进程也会退出。 |

## ModelSim

### 仿真脚本

| 进入练习 | 默认片段 | 用途 |
| --- | --- | --- |
| [设计库](index.html#dovlib) | <code>if {![file isdirectory sq_work]} { vlib sq_work }</code> | 在新目录中建立用于练习的本地库。脚本检查目录存在性，再决定是否创建。 |
| [库映射](index.html#dovmap) | <code>vmap sq_work sq_work</code> | 把逻辑库名映射到本地练习目录。请在单独目录中运行脚本。 |
| [编译测试文件](index.html#dovlog) | <code>vlog -sv -work sq_work tb.sv</code> | 让编译器以 SystemVerilog 语法读取配套的 tb.sv，将结果放入指定库。 |
| [加载顶层](index.html#dovsim) | <code>vsim -voptargs=+acc sq_work.tb</code> | 加载编译好的顶层 tb。开启信号访问，方便观察内部节点。 |
| [添加波形](index.html#doaddwave) | <code>add wave sim:/tb/clk sim:/tb/a sim:/tb/b sim:/tb/q</code> | 在图形界面里把顶层下的信号加入波形窗口。预览显示相同的四条逻辑线。 |
| [推进仿真](index.html#dorun) | <code>run 80 ns</code> | 按指定时间推进仿真。测试平台有持续时钟，采用有限时长便于暂停观察。 |
| [检查节点值](index.html#doexamine) | <code>examine -radix binary sim:/tb/q</code> | 读取仿真停止时的节点值，在命令窗口返回二进制结果。 |
| [强制信号](index.html#doforce) | <code>force -freeze sim:/tb/a 1 0 ns</code> | 临时把 A 固定在指定值，观察异或输出。运行结束后用 noforce 释放。 |
