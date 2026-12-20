'use strict';
// Offline rule checks. The source is loaded into a private fixture. The production
// application does not export or store puzzle solutions.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const file=path.join(__dirname,'..','web','games','puzzles.js');
const source=fs.readFileSync(file,'utf8').replace(/\r/g,'')
  .replace('    t.refresh();\n  });\n}', '    t.refresh();return t;\n  });\n}')
  .replace('})();', 'return {list,solve24,stickOptions,stickRead,garages,parkingMoves,tilePairs,pegPlan,laserRoute,mirrors,patterns,turnStrip,archipelagos,archipelago,connected,gearPuzzle,transmission,kakuroPuzzle,latinPuzzle,binaryPuzzle,loopPuzzle,singleLoop,drawings,islands,seaCheck,components,near,lines,routeKnight};})();');
let level=0;
const games={};
function element(){
  const children=[];
  return {children,style:{setProperty(){}},dataset:{},classList:{add(){},remove(){},toggle(){}},
    appendChild(b){children.push(b);},replaceChildren(){children.length=0;},setAttribute(){}};
}
const win={register:(k,h,f)=>games[k]=f};
const kit=Function('window','document','localStorage', 'return '+source)(win,{createElement:element},{getItem(){return String(level)}});
assert.equal(Object.keys(games).length,23);
const {list}=kit;
const sums=a=>a.reduce((v,k)=>v+k,0);
for(const [,walk] of kit.drawings){
  const edges=walk.slice(1).map((v,i)=>[v,walk[i]].sort().join(','));
  assert.equal(edges.length,new Set(edges).size);
}
for(const [n,beam] of kit.mirrors){
  const answer=Array(n*n).fill(0);
  for(let i=1;i<beam.length-1;i++){
    const [a,b]=beam[i-1],[u,v]=beam[i+1],[x,y]=beam[i];
    answer[y*n+x]=(u-a)*(v-b)>0?1:2;
  }
  assert(kit.laserRoute(n,beam,answer,[]).arrived);
}
for(const n of [5,6,8])for(const i of [0,n-1,n*n-1,n*n-n])assert(kit.routeKnight(n,[i]),'no knight route '+n+' from '+i);
for(const i of [0,1,2]){
  const n=4+i*2;
  const rows=kit.lines(n).map(row=>row.map(j=>kit.patterns[i][j]).join(''));
  assert(rows.every(r=>!/(000|111)/.test(r)&&r.split('1').length===n/2+1));
  assert.equal(new Set(rows.slice(0,n)).size,n);assert.equal(new Set(rows.slice(n)).size,n);
  for(const puzzle of kit.islands[i]){
    const a=Array.from(puzzle,Number),clues=a.map(()=>0);
    kit.components(a,1,i+5).forEach(g=>clues[g[0]]=g.length);
    assert(kit.seaCheck(a,i+5,clues).win);
  }
  for(let j=0;j<25;j++){
    const p=kit.loopPuzzle(i+3);assert(kit.singleLoop(p.pairs,p.answer));
    const layout=kit.gearPuzzle(i+4),test=kit.transmission(layout.nodes,layout.answer,0);
    assert(test.connected&&!test.jam.size);
    const {edges,answer}=kit.archipelago(kit.archipelagos[i]);
    assert(kit.connected(kit.archipelagos[i].length,edges.filter((_,i)=>answer[i])));
    const {pairs,pips}=kit.tilePairs(i+4);
    assert.equal(new Set(pairs.flat()).size,pips.length);
    assert(pairs.every(([a,b])=>kit.near(a,i+4,i+5).includes(b)));
    assert.equal(new Set(pairs.map(([a,b])=>[pips[a],pips[b]].sort().join(','))).size,pairs.length);
  }
}
const durations={},rounds=Number(process.argv[2]||2);
let played=0;
for(let rep=0;rep<rounds;rep++)for(const [id,start] of Object.entries(games)){
  for(level=0;level<(id==='parking'?6:id==='hanoi'?4:3);level++){
    let result=null,msg='',score=0;
    const g={root:element(),status(s){msg=s;},score(s){score=s;},sound(){},on(){},end(w){result=w;}};
    const now=performance.now(),t=start(g),s=t.state;
    durations[id]=Math.round(Math.max(performance.now()-now,durations[id]||0));
    assert.equal(result,null,'already solved at start '+id);
    for(let i=0;i<175&&result===null;i++){
      if(id==='balances'&&s.candidates.length===1){t.click(s.candidates[0]);break;}
      t.assist();
      if(id==='balances')t.bar.children[0].onclick();
      if(id==='matchstick'){
        const {move}=kit.stickOptions(s.a).find(o=>o.eq.valid);
        t.click(move[2],move[3]);
      }
    }
    assert.equal(result,true,id+' level '+level+' failed: '+msg+' '+JSON.stringify(s));
    assert(score>0);
    played++;
  }
}
console.log(played+' playable puzzles solved across all 23 games. Peak setup times (ms)');console.log(durations);

