const fs=require('fs'),assert=require('assert');
const source=fs.readFileSync('web/games/classics.js','utf8');
const games={};global.window={register(id,help,fn){games[id]=fn}};
const hook=(str,dump)=>'g.debug=()=>({'+dump+'});'+str;
let patch=source;
const hooks=[
  ['function setFlag(i)','bombs,adj,flip,flags,setFlag,seen,size,count'],
  ['function input(k,force','answer,fixed,solutions,a,input,selected,cells'],
  ['function slide(i,back','a,empty,n,slide'],
  ['const board=seq(n*n,()=>0),left','left,cells,n'],
  ['function play(i)','a,group,play,turn,target'],
  ['function paint(i)','answer,paint,set(v){ink=v;}'],
  ['function turn(i)','original,board,cells,turn'],
  ['function move(d) {','move,p,boxes,tiles'],
  ['function move(d,distance=1)','route,move,p,key,goal,n'],
  ['function tap(i)','a,tap'],
];
for(const [s,v] of hooks){if(!patch.includes(s))throw Error(s);patch=patch.replace(s,hook(s,v));}
patch=patch.replace('let best,quality=-1;', 'let best,quality=-1;global.plan=[];')
  .replace('const a=seq(n+2','let path=[]; const a=seq(n+2')
  .replace('a[j].push(...a[i].splice(-k));','path.push([j,i]); a[j].push(...a[i].splice(-k));')
  .replace('best=a.map(v=>v.slice());quality=score;','best=a.map(v=>v.slice());quality=score;global.plan=path.slice().reverse();')
  .replace('return mix(best);','return best;');
function fake(){
  return {style:{setProperty(){}},dataset:{},classList:{toggle(){},add(){}},firstChild:{style:{}},
  addEventListener(){},appendChild(){},insertAdjacentHTML(){},setAttribute(){}};
}
global.document={createElement:fake};global.localStorage={getItem(){return global.d;}};
eval(patch);
function init(id,d=0){
  global.d=d;
  const g={root:fake(),score(s){assert(Number.isInteger(s)&&s>=0)},end(win,detail){g.result=win;},on(){},sound(){},status(){},elapsed(){return 10}};
  games[id](g);
  return g;
}
for(let d=0;d<3;d++){
  for(let i=0;i<25;i++){
    const g=init('mines',d),{size,flip,adj,flags,bombs,setFlag,seen,count}=g.debug();
    const first=Math.floor(Math.random()*size);flip(first);
    assert(adj[first]===0&&seen.has(first)&&bombs.size===count);
    for(const b of bombs)setFlag(b);
    for(const x of seen)flip(x);
    for(let x=0;x<size;x++)if(!seen.has(x)&&!bombs.has(x))flip(x);
    assert(g.result);
  }
  for(let i=0;i<10;i++){
    const g=init('sudoku',d),{answer,fixed,solutions,input,cells}=g.debug();
    assert.equal(solutions(fixed),1);
    answer.forEach((x,j)=>{if(!fixed[j]){cells[j].onclick();input(x)}});
    assert(g.result);
  }
  for(let i=0;i<100;i++){
    const g=init('slide',d),{a,empty,n}=g.debug();let inversions=0;
    a.forEach((x,i)=>a.slice(i+1).forEach(y=>{if(x>y&&y)inversions++;}));
    assert(n%2?inversions%2===0:(inversions+Math.floor(empty/n))%2===1);
  }
  for(let i=0;i<12;i++){
    const g=init('lights',d),{left,cells}=g.debug();for(const k of [...left])cells[k].onclick();
    assert(g.result);
  }
  let scores=[];
  for(let i=0;i<100;i++){
    const g=init('merge',d);
    while(g.result===undefined){
      const {a,turn,group,play}=g.debug(),seen=new Set();let best=0,bestIndex;
      for(let j=0;j<a.length;j++){
        if(seen.has(j))continue;
        const u=group(j);for(const v of u)seen.add(v);
        const score=a[j]+Math.log2(u.size);
        if(u.size>=2&&score>best){best=score;bestIndex=j;}
      }
      assert(bestIndex!==undefined);play(bestIndex);
    }
    scores.push(Math.max(...g.debug().a));
  }
  console.log('merge',d,'greedy wins out of 100',scores.filter(k=>k>=7+d).length,'max',Math.max(...scores));
  for(let i=0;i<12;i++){
    const g=init('nonogram',d),{answer,paint,set}=g.debug();set(1);
    answer.forEach((x,k)=>{if(x)paint(k)});
    assert(g.result);
  }
  for(let i=0;i<12;i++){
    const g=init('pipes',d),{original,board,cells}=g.debug();
    for(let k=0;k<board.length;k++)while(board[k]!==original[k])cells[k].onclick();
    assert(g.result);
  }
  for(let i=0;i<12;i++){
    const g=init('maze',d),{route,move,key,goal,n}=g.debug();
    for(const to of [key,goal])for(const k of route(g.debug().p,to))move([-n,1,n,-1].indexOf(k-g.debug().p));
    assert(g.result);
  }
  for(let i=0;i<25;i++){
    const g=init('colors',d),{a,tap}=g.debug();
    for(const [u,v] of global.plan){tap(u);tap(v);}
    assert(a.every(v=>!v.length||v.length===4&&new Set(v).size===1));
    assert(g.result);
  }
  console.log('Passed difficulty',d);
}
['URRDLLDRR','LUUDRDRUU','UURRRDDUULLLDDRRRDULLLDDRRRURUU','URDRUULDLU','LURRUURULDDRURDDLLLLULD','LURDRULURDDRDLULDRDL'].forEach((path,i)=>{
  const g=init('boxes',i);
  for(const ch of path)g.debug().move('URDL'.indexOf(ch));
  assert(g.result);
});
console.log('All 10 games passed')

