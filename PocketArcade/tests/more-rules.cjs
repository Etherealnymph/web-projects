// Run core logic with a repeatable RNG, virtual clock and lightweight controls.
const fs=require('node:fs'),assert=require('node:assert/strict');
const raw=fs.readFileSync('web/games/more.js','utf8').replace(/\r/g,'');
const entries={};
let seed=57391;
Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
const noop=()=>{};
class Element {
  constructor(){
    this.style={setProperty:noop};this.classList={toggle:noop,add:noop,remove:noop};this.children=[];this.dataset={};
    this.firstChild=this.lastChild={style:{}};this.handlers={};this.width=400;this.height=400;
  }
  append(c){this.children.push(c);}
  replaceChildren(){this.children=[];}
  setAttribute(){}
  remove(){}
  getBoundingClientRect(){return {width:400,height:400,left:0,top:0};}
  click(){if(!this.disabled)this.onclick({detail:0});}
}
let difficulty=0;
global.document={createElement:()=>new Element()};
global.window={register:(id,help,fn)=>entries[id]=fn};
global.matchMedia=()=>({matches:true});
global.ResizeObserver=class{observe(){}};
global.localStorage={getItem:()=>difficulty};
Element.prototype.getContext=()=>({});
const instrumented=raw
  .replace('  draw();g.status(\'滑动交换','  g.test=()=>({a,n,cells,move:gemMove(a,n)});draw();g.status(\'滑动交换')
  .replace('  draw();g.status(\'连接相同','  g.test=()=>({cells,pair:linkPair(a,w,h),left});draw();g.status(\'连接相同')
  .replace('  deal();draw();g.status(', '  g.test=()=>({a,hand,sel,lines,drop,placement,rotate,footprint,fullLines,select,turn,undo});deal();draw();g.status(')
  .replace('  start();\n});','  g.test=()=>({word:word(selected),bank,round});start();\n});')
  .replace('  refresh();resize();','  g.test=()=>({pads,canvas,flowers,play,info,towers,tick,coins,wave,life,running});refresh();resize();');
eval(instrumented);
function init(id){
 const g={root:new Element(),end(win,msg){this.won=win;this.msg=msg;},on(el,k,fn){el.handlers[k]=fn;},status:noop,sound:noop,elapsed:()=>1,score(n){assert(n>=0);this.total=n;},after:fn=>fn(),frame:noop,restart:noop};
 entries[id](g);return g;
}
for(difficulty=0;difficulty<3;difficulty++){
 let wins=0;
 for(let j=0;j<32;j++){
   let g=init('gems');
   for(let k=0;k<30&&g.won===undefined;k++){
     const {cells,move}=g.test();assert(move);for(const i of move)cells[i].click();
   }
   assert(g.won!==undefined);wins+=+g.won;
   g=init('link');
   for(let k=0;k<35&&g.won===undefined;k++){
     const {pair,cells}=g.test();assert(pair);for(const i of pair)cells[i].click();
   }
   assert(g.won);
 }
 console.log('link 32/32; gem first legal move wins',difficulty,wins,'/32');
}
for(let i=0;i<12;i++){
 const g=init('idioms');
 for(let j=0;j<24;j++){
   const {word,bank}=g.test();
   bank.children.find(b=>!b.disabled&&b.innerHTML===word).click();
 }
 assert(g.won);
}
console.log('idioms 12/12');
const block=init('blocks');
for(let step=0;step<110&&block.won===undefined;step++){
 const {a,hand,placement,rotate,footprint,fullLines,drop,select,turn,undo}=block.test();
 let best=-1,pick;
 for(let i=0;i<3;i++)if(hand[i]){
   let shape=hand[i].shape;
   for(let r=0;r<4;r++){
     const coords=footprint(shape);
     for(let pos=0;pos<64;pos++){
       const ids=placement(a,pos%8,pos>>3,coords);if(!ids)continue;
       let score=0;const after=[...a];for(const idx of ids)after[idx]=1;
       score+=fullLines(after).length*50;
       for(const idx of ids)for(const delta of [-8,-1,1,8]){
         if(after[idx+delta]!==0)score++;
       }
       if(score>best){best=score;pick={i,r,ids};}
     }
     shape=rotate(shape);
   }
 }
 assert(pick);
 select(pick.i);for(let k=0;k<pick.r;k++)turn.click();
 drop(pick.ids);
 if(!step){undo.click();assert(block.test().a.every(n=>!n));}
}
assert(block.won,block.msg);
console.log('blocks',block.msg);
function defend(waves){
 const g=init('garden');
 let state=g.test();
 const tap=i=>state.canvas.handlers.pointerdown({button:0,clientX:state.pads[i][0],clientY:state.pads[i][1]});
 for(const moves of waves){
   for(const [i,type] of moves){
     if(type===-1){tap(i);state.info.children[0].click();}
     else{state.flowers[type].click();tap(i);}
     state=g.test();
   }
   state.play.click();
   for(let i=0;i<8000&&g.test().running;i++)state.tick(.025);
   state=g.test();
   console.log('wave',state.wave,'hp',state.life,'coins',state.coins);
   if(g.won!==undefined)break;
 }
 return g;
}
const game=defend([[[1,0],[3,2]],[[1,-1]],[[2,0],[4,1]],[[3,-1],[2,-1]],[[1,-1],[3,-1]],[[4,-1],[2,-1],[4,-1]]]);
assert(game.won,game.msg);console.log('garden',game.msg);

