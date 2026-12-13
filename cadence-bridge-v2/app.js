"use strict";
const byId = id => document.getElementById(id);
const chart = byId("chart");
const context = chart.getContext("2d");
const colors = {TT:"#69f3c8", SS:"#ffb564", FF:"#68bffa", FS:"#db9aff", SF:"#fb859f"};
const corners = Object.keys(colors);
const visible = new Set(corners);
const modes = {
  step: {y:"V", x:"µs", min:0.16, max:0.48, lo:-0.06, hi:1.08,
         xs:[0.16,0.24,0.32,0.40,0.48], ys:[0,0.25,0.5,0.75,1], label:"差分阶跃响应"},
  ac: {y:"dB", x:"Hz", min:0, max:9, lo:-50, hi:100,
       xs:[0,2,4,6,8,9], ys:[-40,0,40,80], label:"开环增益"},
  icmr: {y:"dB", x:"V", min:0, max:1.8, lo:-220, hi:110,
         xs:[0,0.45,0.9,1.35,1.8], ys:[-200,-100,0,100], label:"共模扫描"}
};
let mode = "step";
let cursor = null;
let area;
function choose(group, button) {
  group.querySelectorAll("button").forEach(b => b.setAttribute("aria-pressed", String(button===b)));
}
function closest(points,x) {
  let low=0, high=points.length-1;
  while (low<high) {
    const mid=(low+high)>>1;
    if (points[mid][0]<x) low=mid+1;
    else high=mid;
  }
  if (low && Math.abs(points[low-1][0]-x)<Math.abs(points[low][0]-x)) return low-1;
  return low;
}
function axisLabel(v) {
  if (mode==="ac") return ({0:"1",2:"100",4:"10k",6:"1M",8:"100M",9:"1G"})[v];
  return v.toFixed(2);
}
function draw() {
  const m=modes[mode], data=measurements[mode];
  const w=chart.clientWidth, h=chart.clientHeight;
  const ratio=window.devicePixelRatio||1;
  chart.width=Math.round(w*ratio);
  chart.height=Math.round(h*ratio);
  context.scale(ratio,ratio);
  const left=40, right=w-19, top=19, bottom=h-32;
  area={left,right};
  const X=v=>left+(v-m.min)/(m.max-m.min)*(right-left);
  const Y=v=>bottom-(v-m.lo)/(m.hi-m.lo)*(bottom-top);
  const line=(x1,y1,x2,y2,color)=>{
    context.strokeStyle=color;
    context.beginPath();
    context.moveTo(x1,y1);
    context.lineTo(x2,y2);
    context.stroke();
  };
  context.fillStyle="#a7c0ca";
  context.font=(w<370?"10":"11")+"px Consolas,monospace";
  context.textAlign="right";
  context.fillText(m.y,left-10,12);
  m.ys.forEach(y=>{
    line(left,Y(y),right,Y(y),y===0?"#3f6570":"#24454f");
    context.fillText(String(y),left-10,Y(y)+4);
  });
  context.textAlign="center";
  m.xs.forEach(x=>{
    line(X(x),top,X(x),bottom,"#24454f");
    context.fillText(axisLabel(x),X(x),bottom+16);
  });
  context.fillText(m.x,(right+left)/2,h-1);
  if(mode==="step"){
    context.setLineDash([5,4]);
    line(X(.2),Y(0),X(.2),Y(1),"#93abb3");
    line(X(.2),Y(1),right,Y(1),"#93abb3");
    context.setLineDash([]);
  }
  for(const key of ["FS","SF","SS","FF","TT"]){
    if(!visible.has(key))continue;
    context.beginPath();
    data[key].forEach(([x,y],i)=>{
      if(i===0)context.moveTo(X(x),Y(y));
      else context.lineTo(X(x),Y(y));
    });
    context.lineWidth=key==="TT"?2.6:1.8;
    context.strokeStyle=colors[key];
    context.lineJoin="round";
    context.stroke();
  }
  const tip=byId("readout");
  tip.hidden=cursor===null;
  if(cursor===null)return;
  const reference=data.TT[cursor][0];
  const xx=X(reference);
  context.lineWidth=1;
  line(xx,top,xx,bottom,"#b1d7d6");
  const details=[(mode==="ac"?(10**reference).toPrecision(4):reference.toFixed(4))+" "+m.x];
  for(const key of visible){
    const [px,py]=data[key][closest(data[key],reference)];
    context.fillStyle=colors[key];
    context.beginPath();
    context.arc(X(px),Y(py),3.1,0,Math.PI*2);
    context.fill();
    details.push(key+"  "+py.toFixed(3)+" "+m.y);
  }
  tip.textContent=details.join("\n");
  tip.style.left=Math.max(0,Math.min(w-tip.offsetWidth,xx>w/2?xx-tip.offsetWidth-10:xx+10))+"px";
}
for(const key of corners){
  const button=document.createElement("button");
  button.innerHTML='<i style="background:'+colors[key]+'"></i>'+key;
  button.setAttribute("aria-pressed","true");
  button.onclick=()=>{
    if(visible.has(key)){
      if(visible.size===1)return;
      visible.delete(key);
    }else visible.add(key);
    button.setAttribute("aria-pressed",String(visible.has(key)));
    draw();
  };
  byId("legend").append(button);
}
byId("modes").querySelectorAll("button").forEach(b=>{
  b.onclick=()=>{
    mode=b.dataset.mode;
    cursor=null;
    choose(byId("modes"),b);
    chart.setAttribute("aria-label",modes[mode].label+"，左右方向键可逐点查看。");
    draw();
  };
});
chart.onpointermove=e=>{
  const m=modes[mode];
  const x=m.min+(e.offsetX-area.left)/(area.right-area.left)*(m.max-m.min);
  cursor=closest(measurements[mode].TT,x);
  draw();
};
chart.onpointerleave=chart.onblur=()=>{cursor=null;draw();};
chart.onkeydown=e=>{
  if(e.key==="Escape"){cursor=null;draw();return;}
  if(!["ArrowLeft","ArrowRight"].includes(e.key))return;
  e.preventDefault();
  const n=measurements[mode].TT.length;
  cursor=Math.max(0, Math.min(n-1,(cursor??Math.floor(n/2))+(e.key==="ArrowLeft"?-1:1)));
  draw();
};
new ResizeObserver(draw).observe(chart);
draw();

const steps={
  local:["检查环境和样例波形","在工具包目录运行下列命令。自测会验证波形解析、缓存失效、批次打包及交流激励转换。",[
    "python -m pip install -r requirements.txt",
    "python -m unittest selftest test_v2",
      "python bridge.py compat",
    "python bridge.py inspect example/step.tran",
    "python benchmark.py example/step.tran"
  ],"离线步骤使用随包样例。基准程序会先比较每个采样值，再输出原始耗时和加速比。"],
  direct:["通过 OpenSSH 连接","把 ic618.example 与 icuser 替换为已授权的虚拟机地址和账户。先核对 SSH 主机指纹，并配置密钥或 SSH 代理。",[
    "python bridge.py init --host ic618.example --user icuser",
    "python bridge.py check"
  ],"如需指定已有密钥和主机公钥记录，追加 --identity ../ssh/key --known-hosts ../ssh/known_hosts。路径相对于工具包目录。"],
  share:["通过 VMware 共享目录连接","当 VPN 影响直连时，可以把 ../Shared/bridge 设为专用共享目录。先在 Windows 初始化，再到虚拟机挂载的同一目录运行第二条命令。",[
    "python bridge.py init --host ic618.example --user icuser --share ../Shared/bridge",
    "# 在 IC618 的共享目录中运行并保持终端开启",
    "python3 ssh_hgfs.py serve",
    "# 回到 Windows 的工具包目录",
    "python bridge.py check"
  ],"共享目录传递 SSH 字节流，来宾端固定连接本机 sshd 的 22 端口。仍需原有的 SSH 身份及主机密钥校验。"],
  virtuoso:["接入 Virtuoso CIW","工具包自带完整上游源码。首次启动时，将命令返回的 load 表达式粘贴到目标 CIW。",[
    "python bridge.py compat",
    "python bridge.py vb start",
    "# 在目标 CIW 加载启动命令输出的 SKILL 文件后继续",
    "python bridge.py vb status",
    'python bridge.py vb eval "1+2"'
  ],"算式应返回 3。独立 Spectre 批处理只依赖 SSH 和虚拟机中的仿真环境。"],
  pvt:["提交一组 18 项试跑","默认试跑 TT、27 ℃、1.80 V 和 SS、0 ℃、1.62 V。模型文件名与网表一致，按来宾账户登录目录的相对位置填写。",[
    "python opamp/sim/spectre_pvt.py prepare --batch work/pilot --pilot",
    "python bridge.py submit pilot-01 work/pilot --model rf018.scs --workers 2",
    "python bridge.py wait pilot-01"
  ],"生成完整 505 项时去掉 --pilot，使用新批次名。已有批次可用 python bridge.py resume pilot-01 复核和续跑。"],
  fetch:["下载结果并复核","状态变为 complete 后，取回测试台、日志、PSF 和校验清单。选择一个尚未使用的结果目录。",[
    "python bridge.py fetch pilot-01 work/readback",
    "python opamp/sim/spectre_pvt.py collect --batch work/readback --output work/results --waveforms"
  ],"检查 analysis_status.csv 确认执行完整性，查看 compliance.csv 判断设计是否达到表列指标。"],
  full:["运行 505 项分析并生成报告","涵盖 TT、SS、FF、FS、SF。上一步成功后再执行下一步，wait 只读取远程状态。",[
    "python bridge.py prepare opamp work/full",
    "python bridge.py submit pvt-01 work/full --model rf018.scs --workers 2",
    "python bridge.py wait pvt-01",
    "python bridge.py fetch pvt-01 work/full-readback",
    "python bridge.py report work/full-readback work/full-report"
  ],"结果包含 CSV、七张图和 HTML。请使用新批次名和空闲结果目录。"],
  console:["启动本机实时控制台","先完成连接配置和试跑。运行下方命令后，在本机浏览器打开终端打印的完整链接。",[
    "python bridge.py console pilot-01 --output work/readback"
  ],"控制台只绑定回环地址。不要把含临时访问令牌的链接发给他人。"],
  module:["运行四个独立模块","每个模块选取一个仿真任务。删除 --quick 可生成全部 180 项。",[
    "python bridge.py prepare modules work/modules --quick",
    "python bridge.py submit mods-01 work/modules --model rf018.scs",
    "python bridge.py wait mods-01",
    "python bridge.py fetch mods-01 work/devices",
    "python bridge.py report work/devices work/module-report"
  ],"也可将 modules 改成 ldo、adc、dac 或 pll。PLL 采用行为模型。"],
  sweep:["扫描与随机参数","示例包含三个电源电压，每个电压对电阻做 4 次高斯抽样。",[
    "python bridge.py sweep example/sweep/spec.json work/random",
    "python bridge.py submit rand-01 work/random",
    "python bridge.py wait rand-01",
    "python bridge.py fetch rand-01 work/samples",
    "python bridge.py report work/samples work/statistics"
  ],"这是用户参数的 Monte Carlo 示例。工艺失配统计还需相应的 PDK 和统计模型。"],
  mcp:["完整 Lite 接口","上游的 Python API 和 26 个 MCP 工具均从固定源码载入。下方第一行用于验证 Python 导入，第二行是 MCP 客户端的标准输入输出服务命令。",[
    'python -c "import lite; lite.activate(); from virtuoso_bridge import VirtuosoClient; print(VirtuosoClient)"',
    "python bridge.py mcp"
  ],"MCP 客户端的工作目录设为 toolkit。脚本不读取发布网站上的个人连接配置。"],
  physical:["生成传输门并检查版图","将 models/tsmc18rf-pdk 替换为来宾登录目录下的 PDK 相对位置。使用独立 Virtuoso 实例生成两个开关单元，并取回 GDS、DRC 和 LVS 报告。",[
    "python bridge.py layout cells-01 work/cells --pdk models/tsmc18rf-pdk --pex-model rf018.scs",
    "# 需要再次下载时只执行下一行",
    "python bridge.py layout cells-01 work/cells-copy --fetch-only"
  ],"结果见 physical.json 和 post_comparison.json。退出码 2 表示已取回数据但有待核查项。实测两个传输门各有 7 条密度结果，均未完成 DRC 签核。"]
};
let copyTimer;
function showStep(button){
  const [title,details,lines,hint]=steps[button.dataset.step];
  choose(byId("steps"),button);
  byId("step-title").textContent=title;
  byId("details").textContent=details;
  byId("snippet").textContent=lines.join("\n");
  byId("hint").textContent=hint;
  byId("copy").textContent="复制命令";
}
byId("steps").querySelectorAll("button").forEach(b=>b.onclick=()=>showStep(b));
showStep(byId("steps").firstElementChild);
byId("copy").onclick=async()=>{
  let success=false;
  const code=byId("snippet");
  try{
    await navigator.clipboard.writeText(code.textContent);
    success=true;
  }catch{
    const selection=window.getSelection();
    selection.removeAllRanges();
    selection.selectAllChildren(code);
    success=document.execCommand("copy");
    if(success)selection.removeAllRanges();
  }
  byId("copy").textContent=success?"已复制":"请按 Ctrl+C";
  clearTimeout(copyTimer);
  copyTimer=setTimeout(()=>byId("copy").textContent="复制命令",2200);
};

const railButtons=byId("rails").querySelectorAll("button");
let selectedCorner="TT", selectedTemperature=27;
function chooseCase(button,record) {
  choose(byId("grid"),button);
  const [corner,temp,vdd,status,icmr,gain,gbw,pm,settle,power]=record;
  selectedCorner=corner;
  selectedTemperature=temp;
  const metrics=[
    ["共模范围",icmr.toFixed(2)+" V"],["开环增益",gain.toFixed(2)+" dB"],
    ["单位增益带宽",gbw.toFixed(2)+" MHz"],["相位裕度",pm.toFixed(2)+"°"],
    ["建立时间",(1000*settle).toFixed(1)+" ns"],["静态功耗",power.toFixed(2)+" mW"]
  ];
  const verdict=status==="PASS"?"<small>通过</small>":'<small class="fail">ICMR 未达标</small>';
  byId("case").innerHTML="<h3>"+corner+" · "+temp+" °C · "+vdd.toFixed(2)+" V"+verdict+"</h3><dl>"+
    metrics.map(([label,value])=>"<div><dt>"+label+"</dt><dd>"+value+"</dd></div>").join("")+"</dl>";
}
function buildMatrix(button){
  choose(byId("rails"),button);
  const rows=measurements.pvt.filter(row=>row[2]===Number(button.dataset.rail));
  const passed=rows.filter(row=>row[3]==="PASS").length;
  byId("score").textContent=passed+" / 15 组通过全部表列条件";
  const grid=byId("grid");
  grid.innerHTML="<span></span>"+corners.map(c=>"<span>"+c+"</span>").join("");
  let current;
  for(const temp of [0,27,80]){
    const label=document.createElement("span");
    label.textContent=temp+"°C";
    grid.append(label);
    for(const corner of corners){
      const row=rows.find(r=>r[0]===corner&&r[1]===temp);
      const cell=document.createElement("button");
      cell.textContent=row[4].toFixed(2);
      cell.setAttribute("aria-label",corner+" "+temp+" 摄氏度，输入共模范围 "+cell.textContent+" 伏，"+(row[3]==="PASS"?"通过":"未达标"));
      if(row[3]==="FAIL")cell.className="fail";
      cell.onclick=()=>chooseCase(cell,row);
      grid.append(cell);
      if(corner===selectedCorner&&temp===selectedTemperature)current=cell;
    }
  }
  current.click();
}
railButtons.forEach(b=>b.onclick=()=>buildMatrix(b));
buildMatrix(railButtons[1]);
