const assert = require('node:assert/strict'),fs=require('node:fs');
const games={};
global.window={register:(id,desc,fn)=>{assert(!games[id]);games[id]=fn}};
const src=fs.readFileSync('web/games/table.js','utf8');
const tests=()=>{
assert.equal(Object.keys(games).length,10);
for(let test=0;test<100;test++){
 const s=dealSpider();
 assert.equal(s.stock.length,50);
 assert.deepEqual(s.hidden,[5,5,5,5,4,4,4,4,4,4]);
 for(let i=0;i<110;i++){
   const hints=spiderHints(s);
   const canDeal=s.stock.length>0&&s.piles.every(p=>p.length);
   if(canDeal&&(!hints.length||Math.random()<0.15))s.piles.forEach(p=>p.push(s.stock.pop()));
   else if(hints.length){
     const m=Math.random()<0.2?pick(hints):hints[0];
     assert(canPlace(s,m.from,m.at,m.to));
     s.piles[m.to].push(...s.piles[m.from].splice(m.at));
   }else break;
   tidySpider(s);
   const all=[...s.stock,...s.piles.flat()];
   assert.equal(all.length+s.sets*13,104);
   assert.equal(new Set(all).size,all.length);
   s.piles.forEach((pile,i)=>assert(s.hidden[i]>=0&&s.hidden[i]<=Math.max(0,pile.length-1)));
 }
}
const completed={piles:[[1,5,...indices(13).reverse()]],hidden:[2],sets:7};tidySpider(completed);
assert.equal(completed.sets,8);assert.equal(completed.hidden[0],1);
assert.equal(completed.piles[0].length,2);
for(const pyramid of [true,false]){
 const s=setupPatience(pyramid);
 assert.equal(new Set([...s.stock,...s.waste,...s.cards]).size,52);
 assert.equal(indices(s.cards.length).filter(i=>uncovered(s,i,pyramid)).length,7);
 if(pyramid){
   s.cards[21]=null;
   assert(!uncovered(s,15,true));s.cards[22]=null;assert(uncovered(s,15,true));
 }
}
assert.deepEqual(feedback([0,2,2,1],[2,1,2,2]),[1,2]);
assert.deepEqual(feedback([0,0,0,1],[0,1,1,0]),[1,2]);
assert.deepEqual(feedback([2,3,4,5],[5,4,3,2]),[0,4]);
const reverse={b:Array(64).fill(0)};reversi.init(reverse);
assert.deepEqual(reversi.legal(reverse,1),[19,26,37,44]);
for(const game of [gomoku,reversi,connect,morris,dots]){
  let total=0,ai=0,slow=0;
  for(let round=0;round<20;round++){
    const s={b:Array(game.w*game.h).fill(0),player:1,last:-1,turn:0};
    if(game.init)game.init(s);
    while(++total){
      let moves=game.legal(s,s.player);
      if(!moves.length&&game===reversi){s.player=3-s.player;moves=game.legal(s,s.player)}
      if(!moves.length)break;
      const st=performance.now(),m=s.player===1?pick(moves):game.choose(s,moves);
      if(s.player===2){ai++;slow=Math.max(slow,performance.now()-st);}
      assert(moves.includes(m),game.id);
      s.extra=false;game.apply(s,m);
      s.turn++;
      if(!s.extra)s.player=3-s.player;
      assert(s.turn<200);
      if(s.win||s.draw)break;
    }
    if(game===dots)assert.equal(count(s.owners,0),0);
  }
  console.log(game.id+' 20 simulated games, '+ai+' AI moves (max '+slow.toFixed(1)+'ms)');
}
assert.equal(gomoku.w,15);assert.equal(gomoku.h,15);
const five=Array(225).fill(0);
for(const i of [108,109,110,112])five[i]=1;
assert.equal(gAdvice(five,2,2),111);
for(const i of [91,92,93,94])five[i]=2;
assert([90,95].includes(gAdvice(five,2,2)),'finish a winning pattern before blocking');
const before=five.slice();gAdvice(five,1,2);assert.deepEqual(five,before);
const broken=Array(225).fill(0);
for(const i of [69,83,111,125])broken[i]=2;
assert.equal(gAdvice(broken,2,2),97);
const diagonal={b:broken,player:2};gomoku.apply(diagonal,97);assert.equal(diagonal.win.length,5);
const con={b:Array(42).fill(0),player:2}; con.b.fill(1,35,38);
assert.equal(connect.choose(con,drops(con.b)),38);
console.log('10 games, core rules PASS');
};
eval(src.slice(0,src.lastIndexOf('})();'))+';('+tests.toString()+')();})();');
