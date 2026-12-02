(() => {
  const script = document.currentScript;
  const base = new URL(".", script.src || location.href);
  const section = (title, summary, tools, terms) => ({ title, summary, tools, terms });
  const catalog = {
    math: section("数学与数感", "从数感训练到竞赛题，练习估算、推导和证明。", [
      ["大学生数学竞赛", "math-competition/web/index.html", "竞赛题、完整解答与错题复习"],
      ["数感训练场", "number-sense-trainer.html", "限时心算、多种解法与自适应训练"],
    ], [
      ["数感", "Number sense", "直观理解数值大小、数量关系和运算结果的能力。"],
      ["数量级", "Order of magnitude", "用 10 的幂描述量的尺度，便于估算和比较。"],
      ["极限", "Limit", "当变量逼近指定位置时，函数值或数列项趋近的值。"],
      ["连续性", "Continuity", "函数在某点有定义，且该点的极限等于其函数值。"],
      ["导数", "Derivative", "函数关于自变量的瞬时变化率。"],
      ["反常积分", "Improper integral", "把无界区间或含奇点的积分定义为相应的极限。"],
      ["收敛级数", "Convergent series", "部分和序列存在有限极限的级数。"],
      ["秩", "Rank", "矩阵列空间的维数，也等于行空间的维数。"],
      ["特征值", "Eigenvalue", "线性变换作用于某个非零向量时保持其方向所在直线所对应的缩放系数。"],
      ["充要条件", "Necessary and sufficient condition", "可以正反两个方向推出结论的条件。"],
      ["反证法", "Proof by contradiction", "由结论的否定导出矛盾，从而证明结论。"],
    ]),
    circuits: section("电路与 EDA", "从原理图和网表出发，完成分析、测量和实验复跑。", [
      ["观澜电路", "circuit-lab/index.html", "SPICE 教学实验、基准波形和实验交接"],
      ["OpenCircuit EDA", "opencircuit-eda/index.html", "分层工程、原理图、工艺库与测量"],
      ["OpenCircuit 经典版", "opencircuit-eda/classic.html", "交互原理图与基础电路仿真"],
      ["EMC 滤波实验室", "emc-filter-lab.html", "对照共模、差模信号与滤波器"],
    ], [
      ["网表", "Netlist", "描述器件、端口节点、参数和模型引用的电路文本。"],
      ["直流工作点", "DC operating point · OP", "在直流激励下求得的稳态节点电压和支路电流。"],
      ["瞬态分析", "Transient analysis · TRAN", "求解电路在激励和初始条件下随时间的响应。"],
      ["交流小信号分析", "AC small-signal analysis", "以工作点附近的线性化模型计算频率响应。"],
      ["戴维南等效", "Thévenin equivalent", "把线性二端网络等效为电压源串联一只电阻或阻抗。"],
      ["基尔霍夫电流定律", "Kirchhoff's current law · KCL", "流入节点的电流代数和等于流出节点的电流代数和。"],
      ["节点电压法", "Nodal analysis", "以参考节点为基准，通过节点电流方程求解电压。"],
      ["截止频率", "Cutoff frequency", "低通电路常以相对通带下降 3 dB 的频率标记通带边缘。"],
      ["共模", "Common mode · CM", "多根导线上相对公共参考同向变化的信号分量。"],
      ["差模", "Differential mode · DM", "两根导线之间的电压差所对应的信号分量。"],
      ["去耦", "Decoupling", "降低供电或信号路径之间的耦合和相互干扰。"],
      ["模型卡", "Model card", "供仿真器使用的一组器件模型类型与参数。"],
    ]),
    semiconductor: section("半导体与模拟集成电路", "把器件物理、模型和模拟电路的设计指标联系起来。", [
      ["半导体物理与器件", "semiconductor-devices/index.html", "期末题库、关联知识点与自测"],
      ["PN 结实验室", "pn-junction-lab.html", "观察耗尽层、偏置和电流电压关系"],
      ["硅海图谱", "analog-atlas/index.html", "振荡器、基准源与 PLL 的设计取舍"],
      ["GM/ID 设计工作台", "gm-id-studio/dist/GM-ID-Studio.html", "MOS 器件扫参与工作点选择"],
      ["RF 器件计算器", "spice-rf-calculator/spice-rf-calculator.html", "BSIM3 直流、小信号与射频量"],
      ["硅间札记", "silicon-notes/index.html", "实验记录、证据与温故卡"],
      ["集成电路资料", "IC.html", "芯片设计方向的参考入口"],
    ], [
      ["耗尽层", "Depletion region", "PN 结附近可移动载流子浓度较低、由固定离子电荷主导的区域。"],
      ["费米能级", "Fermi level", "热平衡下表征电子占据概率的化学势。"],
      ["漂移电流", "Drift current", "载流子在电场作用下产生的电流。"],
      ["扩散电流", "Diffusion current", "载流子浓度不均匀导致扩散而产生的电流。"],
      ["雪崩击穿", "Avalanche breakdown", "高场载流子通过碰撞电离产生更多载流子的过程。"],
      ["跨导", "Transconductance · gm", "在给定偏置附近，输出电流对输入控制电压的微分。"],
      ["跨导效率", "Transconductance efficiency · gm/ID", "单位直流偏置电流提供的跨导，单位为 V⁻¹。"],
      ["输出电导", "Output conductance · gds", "在给定偏置附近，漏极电流随漏源电压变化的微分。"],
      ["本征增益", "Intrinsic gain · gm·ro", "器件小信号跨导与输出电阻的乘积。"],
      ["过驱电压", "Overdrive voltage · Vov", "常用 VGS 相对阈值电压 VTH 的余量表示。"],
      ["单位电流增益频率", "Transit frequency · fT", "短路小信号电流增益幅度下降到 1 对应的频率。"],
      ["工艺角", "Process corner", "用来评估工艺变化影响的一组代表性模型参数。"],
      ["锁相环", "Phase-locked loop · PLL", "通过反馈使受控振荡器的相位与参考信号保持指定关系。"],
    ]),
    signals: section("信号、测量与控制", "在时域和频域读波形，用实验观察反馈系统。", [
      ["示波器与 FFT", "ds-2000-oscilloscope-fft.html", "双通道波形、触发与频谱"],
      ["数字存储示波器", "ds-2000-oscilloscope.html", "时基、触发、电压与时间测量"],
      ["圆上之圆", "fourier-contour/index.html", "用傅里叶系数重建轮廓"],
      ["傅里叶旧版实验", "fourier-legacy.html", "观察谐波叠加与频率成分"],
      ["PID 控制实验室", "pid-control-lab.html", "参数调节、阶跃响应与稳定性"],
    ], [
      ["采样率", "Sampling rate", "每秒取得的离散样本数。"],
      ["混叠", "Aliasing", "采样后，不同原始频率映射为无法区分的离散频率。"],
      ["触发", "Trigger", "选定波形采集或显示的时间参考事件。"],
      ["快速傅里叶变换", "Fast Fourier transform · FFT", "高效计算离散傅里叶变换的一类算法。"],
      ["频谱泄漏", "Spectral leakage", "截取有限长度信号时，能量分散到多个频率单元的现象。"],
      ["窗函数", "Window function", "对有限采样序列加权，用于权衡主瓣宽度和旁瓣泄漏。"],
      ["传递函数", "Transfer function", "零初始条件下，线性时不变系统输出与输入在变换域中的比值。"],
      ["比例积分微分控制", "Proportional–integral–derivative control · PID", "按误差、误差累积和变化率组合控制量的方法。"],
      ["超调量", "Overshoot", "响应峰值超过最终目标值的幅度，常以百分比表示。"],
      ["稳态误差", "Steady-state error", "暂态结束后，参考输入与系统输出之间的偏差。"],
      ["相位裕度", "Phase margin", "在开环增益交越频率处，离临界相位 −180° 的余量。"],
    ]),
    physics: section("物理与自然科学", "通过模型观察电磁场、光、天体演化和生态系统。", [
      ["场海", "field-drift/index.html", "带电粒子、场线与电磁实验"],
      ["光散射实验室", "light-scattering-lab.html", "瑞利、米氏与几何光学情形"],
      ["太阳系演化", "cosmic-history.html", "太阳系形成与演化的交互时间线"],
      ["生态系统模拟器", "ecosystem-simulator.html", "观察种群与资源的变化"],
    ], [
      ["洛伦兹力", "Lorentz force", "电荷在电场和磁场中所受的力，磁力分量与速度和磁感应强度的叉积有关。"],
      ["电势", "Electric potential", "单位正电荷在电场中的势能，以选定参考电势为基准。"],
      ["回旋运动", "Cyclotron motion", "带电粒子在均匀磁场中因垂直速度分量产生的圆周运动。"],
      ["瑞利散射", "Rayleigh scattering", "散射粒子的尺寸远小于光波波长时的散射近似。"],
      ["米氏散射", "Mie scattering", "描述电磁波被均匀球形粒子散射的理论解。"],
      ["粒径参数", "Size parameter", "散射粒子的尺度相对于入射波长的无量纲量，球粒子常写成 2πr/λ。"],
      ["原行星盘", "Protoplanetary disk", "围绕年轻恒星旋转的气体与尘埃盘，可形成行星等天体。"],
      ["吸积", "Accretion", "物质受引力等作用聚集，在原有天体或结构上累积。"],
      ["轨道共振", "Orbital resonance", "天体轨道周期近似呈小整数比，从而产生反复的相互扰动。"],
      ["环境容纳量", "Carrying capacity", "在既定环境和资源条件下能够长期维持的种群规模。"],
      ["捕食压力", "Predation pressure", "捕食活动对猎物存活数量、分布和行为的影响。"],
    ]),
    computing: section("数字逻辑与嵌入式", "从逻辑门到时序电路，用开发板面板理解硬件接口。", [
      ["逻辑织机", "logic-loom/index.html", "搭建数字逻辑并逐关验证"],
      ["ESP32-C3 面板", "esp32c3-panel.html", "开发板引脚与接口实验"],
      ["模块资料", "modules.html", "开发板资料与 SDK 入口"],
    ], [
      ["与非门", "NAND gate", "仅当所有输入为高电平时输出低电平。"],
      ["组合逻辑", "Combinational logic", "输出由当前输入决定的逻辑电路。"],
      ["时序逻辑", "Sequential logic", "输出与当前输入及电路储存的状态相关。"],
      ["触发器", "Flip-flop", "可存储一位状态的时序电路，常在时钟边沿采样。"],
      ["建立时间", "Setup time", "时钟采样边沿前，输入信号至少需要保持稳定的时间。"],
      ["保持时间", "Hold time", "时钟采样边沿后，输入信号至少需要保持稳定的时间。"],
      ["通用输入输出", "General-purpose input/output · GPIO", "可按软件配置用作输入或输出的通用引脚。"],
      ["通用异步收发器", "Universal asynchronous receiver/transmitter · UART", "通过预定速率和起止位进行异步串行收发的接口硬件。"],
      ["串行外设接口", "Serial peripheral interface · SPI", "通常使用时钟、片选及串行数据线连接主机与外设的同步接口。"],
      ["脉宽调制", "Pulse-width modulation · PWM", "通过改变周期内脉冲高电平所占比例控制平均输出。"],
      ["中断", "Interrupt", "事件请求处理器暂时转去执行相应处理程序的机制。"],
    ]),
    english: section("技术英语与双语词汇", "结合专业上下文查词、理解缩写并练习回忆。", [
      ["中英双语词典", "bilingual-dictionary/index.html", "带读音、词形与例句的电子和计算机词典"],
      ["英语词汇 180", "vocabulary-quiz-180.html", "词汇自测与本机错题库"],
    ], [
      ["数据手册", "Datasheet", "器件厂商提供的电气指标、封装和使用条件说明。"],
      ["典型值", "Typical value · typ.", "给定条件下的代表值，通常应与保证的最大最小值分开理解。"],
      ["额定值", "Rating", "在规定条件下标出的电压、电流、功率或其他限制。"],
      ["容差", "Tolerance", "规格允许的参数偏离范围。"],
      ["基准测试", "Benchmark", "使用固定任务与条件测量和比较指标的方法。"],
      ["吞吐量", "Throughput", "单位时间内处理或传输的工作量。"],
      ["延迟", "Latency", "从触发事件到取得对应响应的时间。"],
      ["复现性", "Reproducibility", "依照记录的条件和步骤重复得到兼容结果的能力。"],
      ["缩写", "Abbreviation", "用简短词形代替完整表达，用法常取决于语境。"],
      ["搭配", "Collocation", "语言中经常共同出现、用法自然的词语组合。"],
    ]),
  };
  const normalize = value => String(value).normalize("NFKC").toLocaleLowerCase();
  const element = (tag, value) => {
    const node = document.createElement(tag);
    if (value !== undefined) node.textContent = value;
    return node;
  };

  function render(container, terms) {
    container.classList.add("course-glossary");
    const label = element("label", "搜索词汇");
    const field = element("input");
    field.type = "search";
    field.placeholder = "输入中文、英文、缩写或解释";
    label.append(field);
    const count = element("p");
    count.setAttribute("aria-live", "polite");
    const scroll = element("div");
    scroll.className = "course-glossary-scroll";
    const table = element("table");
    table.setAttribute("aria-label", "专业词汇查询表");
    const head = table.createTHead().insertRow();
    for (const value of ["中文术语", "英文／缩写", "解释"]) {
      const th = element("th", value);
      th.scope = "col";
      head.append(th);
    }
    const body = table.createTBody();
    scroll.append(table);
    container.replaceChildren(label, count, scroll);
    const rows = terms.map(term => ({ term, search: normalize(term.join(" ")) }));
    function refresh() {
      const query = normalize(field.value).trim().split(/\s+/).filter(Boolean);
      const matches = rows.filter(row => query.every(part => row.search.includes(part)));
      body.replaceChildren();
      count.textContent = matches.length ? "共 " + matches.length + " 条词汇" :
        terms.length ? "没有匹配的词汇。" : "暂无词条。可以在课程管理中录入专业词汇。";
      for (const { term } of matches) {
        const row = body.insertRow();
        for (const value of term) row.insertCell().textContent = value;
      }
    }
    field.addEventListener("input", refresh);
    refresh();
    return field;
  }

  function attach(source) {
    const course = catalog[source];
    if (!course) return;
    const style = element("style", `
.course-glossary-launch{position:fixed;right:max(.75rem,env(safe-area-inset-right));bottom:4.2rem;z-index:1800;padding:.5rem .8rem;border:1px solid #84b4c0;border-radius:99px;background:#183c51;color:#fff;cursor:pointer;font:600 13px system-ui;box-shadow:0 3px 14px #152c4250}
.course-glossary-dialog{box-sizing:border-box;width:min(54rem,calc(100vw - 1.5rem));max-height:86dvh;padding:1rem;border:1px solid #aebec9;border-radius:14px;background:#fffdf8;color:#202e3f;font:15px/1.55 system-ui,sans-serif}
.course-glossary-dialog::backdrop{background:#0d192bbb}
.course-glossary-dialog form{display:flex;align-items:center;justify-content:space-between;gap:.5rem;margin:0 0 1rem}
.course-glossary-dialog h2{font:600 1.15rem system-ui;margin:0;color:inherit}
.course-glossary-dialog button{border:1px solid #aebec9;background:#eff4f7;color:#202e3f;padding:.35rem .65rem;border-radius:6px;cursor:pointer}
.course-glossary label{display:grid;gap:.3rem;font-weight:600}
.course-glossary input{padding:.6rem .7rem;border:1px solid #aebec9;border-radius:7px;background:#fff;color:#202e3f;font:inherit;max-width:100%;box-sizing:border-box}
.course-glossary :is(p,table){font:inherit;color:inherit;text-align:left}
.course-glossary-scroll{overflow:auto}
.course-glossary table{width:100%;min-width:29rem;border-collapse:collapse}
.course-glossary :is(th,td){padding:.5rem .6rem;border-bottom:1px solid #d4dfdf;text-align:left;vertical-align:top}
.course-glossary td:nth-child(1){min-width:6rem;font-weight:600}
.course-glossary td:nth-child(2){min-width:8rem}
@media print{.course-glossary-launch,.course-glossary-dialog{display:none!important}}
`);
    document.head.append(style);
    const button = element("button", "专业词汇");
    button.type = "button";
    button.className = "course-glossary-launch";
    button.setAttribute("aria-haspopup", "dialog");
    const dialog = element("dialog");
    dialog.className = "course-glossary-dialog";
    dialog.setAttribute("aria-labelledby", "course-glossary-title");
    const form = element("form");
    form.method = "dialog";
    const title = element("h2", course.title + " · 专业词汇");
    title.id = "course-glossary-title";
    form.append(title, element("button", "关闭"));
    const content = element("div");
    dialog.append(form, content);
    document.body.append(button, dialog);
    let field;
    button.addEventListener("click", () => {
      field ||= render(content, course.terms);
      dialog.showModal();
      field.focus();
    });
    dialog.addEventListener("keydown", event => {
      event.stopPropagation();
      if (event.key === "Escape") {
        event.preventDefault();
        dialog.close();
      }
    });
  }

  window.CourseCatalog = { catalog, render, base };
  if (script.dataset.course) attach(script.dataset.course);
})();
