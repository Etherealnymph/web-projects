const fs=require("fs"),vm=require("vm");
const ctx={window:{register(){}},console};
const source=fs.readFileSync("web/games/classics.js","utf8");
vm.runInNewContext(source.replace(/\}\)\(\);\s*$/,"Object.assign(this,{levels,pixelArt,bottles,runs});})();"),ctx);
function solveBoxes(map) {
  const text=map.join(""),n=map[0].length,dir=[-n,1,n,-1];
  const q=[[text.indexOf("@"),[...text].map((v,i)=>v==="$"?i:-1).filter(i=>i>=0),""]];
  const seen=new Set();
  for(let k=0;k<q.length;k++) {
    const [p,b,path]=q[k],hash=p+"|"+b.join(",");
    if(seen.has(hash))continue;
    if(b.every(i=>text[i]==="."))return path;
    seen.add(hash);
    for(const [d,offset] of dir.entries()) {
      const x=p+offset,y=x+offset;
      if(text[x]==="#")continue;
      let boxes=b;
      if(b.includes(x)) {
        if(b.includes(y)||text[y]==="#") continue;
        if(text[y]!=="."&&(text[y-1]==="#"||text[y+1]==="#")&&(text[y-n]==="#"||text[y+n]==="#"))continue;
        boxes=b.map(i=>i===x?y:i).sort((a,b)=>a-b);
      }
      q.push([x,boxes,path+"URDL"[d]]);
    }
  }
  return null;
}
for(const m of ctx.levels) console.log("Box",solveBoxes(m));
function countArt(rows){
  const n=rows.length;
  const options={};
  for(let i=0;i<(1<<n);i++) {
    const bits=i.toString(2).padStart(n,"0"),clue=ctx.runs([...bits]);
    (options[clue]??=[]).push(bits);
  }
  const choices=rows.map(row=>options[ctx.runs([...row])]);
  const cols=rows.map((_,x)=>options[ctx.runs(rows.map(row=>row[x]))]);
  function rec(k,lists){
    if(k===n)return 1;
    let total=0;
    for(const row of choices[k]){
      const next=lists.map((list,i)=>list.filter(s=>s[k]===row[i]));
      if(next.every(list=>list.length))total+=rec(k+1,next);
      if(total>1)return 2;
    }
    return total;
  }
  return rec(0,cols);
}
for(const [name,...rows] of ctx.pixelArt) console.log(name,countArt(rows));
for(const n of [4,6,8]){
  const t=Date.now();
  const list=Array.from({length:100},()=>ctx.bottles(n));
  console.log(n,"colors",list[0],Date.now()-t,'ms',list.filter(a=>a.filter(v=>v.length===0).length===2).length,'double blanks');
}

