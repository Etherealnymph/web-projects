"use strict";
const el=id=>document.getElementById(id);
const key=location.hash.slice(1);
let state={}, wave, pending=false, timer;
const actions=[...document.querySelectorAll("[data-action]")];
async function call(action,extra={}){
  const response=await fetch("/api",{method:"POST",headers:{"Content-Type":"application/json","X-Lab-Key":key},
    body:JSON.stringify({action,...extra})});
  if(!response.ok) throw Error("请使用终端打印的完整本机链接。");
  const value=await response.json();
  if(value.error) throw Error(value.error);
  return value;
}
const error=e=>{el('alert').textContent=e.message;};
function table(rows){
  if(!rows?.length)return;
  const t=el("summary"),cols=Object.keys(rows[0]);
  t.replaceChildren();
  for(const [i,vals] of [cols,...rows.map(row=>cols.map(k=>row[k]))].entries()){
    const tr=document.createElement("tr");
    vals.forEach(v=>{const c=document.createElement(i?"td":"th");c.textContent=v;tr.append(c);});
    t.append(tr);
  }
  el("hint").textContent="显示 "+rows.length+" 行，完整精度结果见本机报告目录。";
}
async function refresh(){
  if(pending)return;
  pending=true;
  try{
    const s=state=await call("status");
    el("batch").textContent=s.name;
    el("phase").textContent=({complete:"已结束",failed:"有失败项",running:"仿真中",starting:"启动中",unavailable:"未找到批次或连接异常",error:"执行错误"})[s.phase]||s.phase;
    el("node").textContent=s.node+" · "+(s.spectre||"SPECTRE");
    for(const k of ["total","completed","reused","failed"]) el(k).textContent=s[k]??"—";
    el("bar").value=s.total?(s.completed+s.reused+s.failed)/s.total:0;
    el("log").textContent=s.running?"正在执行命令…":(s.operation?.message||s.note||s.message||"");
    const ready=["failed","complete","error"].includes(s.phase);
    const enabled={resume:ready,fetch:ready&&!s.fetched&&s.phase!="error",report:s.fetched&&!s.reported,submit:s.canSubmit&&s.phase=="unavailable"};
    actions.forEach(b=>{b.disabled=s.running||!enabled[b.dataset.action];});
    table(s.summary);
  }catch(e){error(e);}finally{pending=false;}
}
actions.forEach(button=>button.onclick=async()=>{
  const act=button.dataset.action;
  if(!confirm(button.textContent+" · "+state.name+"？"))return;
  actions.forEach(b=>b.disabled=true);
  try{await call(act,{confirm:state.name});el("alert").textContent="";await refresh();}catch(e){error(e);}
});
el("refresh").onclick=refresh;
el("close").onclick=async()=>{try{await call("close");clearInterval(timer);el("phase").textContent="已结束控制台";}catch(e){error(e);}};
const colors=["#6bf5cd","#ffbc77","#80baff","#d9a0ff","#ef9eaa"];
function draw(){
  const c=el("plot"), d=devicePixelRatio||1, w=c.clientWidth, h=c.clientHeight;
  c.width=w*d;c.height=h*d;
  const ctx=c.getContext("2d");ctx.scale(d,d);ctx.font="12px monospace";
  if(!wave){ctx.fillStyle="#b4cec9";ctx.fillText("等待窗口数据",28,42);return;}
  const p=wave.points, ys=p.flatMap(row=>row.slice(1));
  let a=p[0][0],b=p[p.length-1][0],lo=Math.min(...ys),hi=Math.max(...ys);
  if(hi===lo){hi+=.5;lo-=.5;}
  const X=x=>64+(x-a)/(b-a||1)*(w-86),Y=y=>h-34-(y-lo)/(hi-lo)*(h-80);
  ctx.strokeStyle="#254551";ctx.fillStyle="#abc4ca";
  for(let j=0;j<=4;j++){
    const y=lo+(hi-lo)*j/4,x=a+(b-a)*j/4;
    ctx.beginPath();ctx.moveTo(63,Y(y));ctx.lineTo(w-20,Y(y));ctx.stroke();
    ctx.fillText(y.toPrecision(3),6,Y(y)+4);
    if(w>460||!(j%2))ctx.fillText((x*1e9).toFixed(1),X(x)-15,h-11);
  }
  wave.signals.forEach((name,i)=>{
    ctx.strokeStyle=ctx.fillStyle=colors[i%colors.length];ctx.lineWidth=2;
    ctx.fillText(name,64+i*95,24);ctx.beginPath();
    p.forEach((row,j)=>ctx[j?"lineTo":"moveTo"](X(row[0]),Y(row[i+1])));ctx.stroke();
  });
}
document.querySelector("form").onsubmit=async e=>{
  e.preventDefault();
  try{
    const signals=el("signals").value.trim().split(/[\s,]+/);
    if(signals.length>5)throw Error("控制台最多同时显示五个信号。");
    wave=await call("window",{job:el("job").value.trim(),signals,start:el("lo").value,stop:el("hi").value});
    draw();el("alert").textContent="";
    el("info").textContent="时间单位 ns · 命中 "+wave.matched+" 点 · 每 "+wave.stride+" 点取 1 点，共 "+wave.points.length+" 点。窗口抽样用于预览，测量请使用完整数据。";
    el("download").disabled=false;
  }catch(e){error(e);}
};
el("download").onclick=()=>{
  const escape=x=>'"'+String(x).replace(/^[=+@-]/,"'$&").replaceAll('"','""')+'"';
  const csv=["time_s,"+wave.signals.map(escape).join(","),...wave.points.map(r=>r.join(","))].join("\n");
  const a=document.createElement("a");a.download="window.csv";a.href=URL.createObjectURL(new Blob([csv],{type:"text/csv"}));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1200);
};
window.addEventListener("resize",draw);
draw();refresh();timer=setInterval(refresh,5000);
