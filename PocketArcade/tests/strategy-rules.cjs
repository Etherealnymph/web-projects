'use strict';
// Run from the project root with node tests/strategy-rules.cjs.
const assert=require('node:assert/strict');
const fs=require('node:fs');
const registry=new Map();
global.window={register:(id,help,start)=>{assert(!registry.has(id));registry.set(id,{help,start});}};
let seed=41805;
Math.random=()=>((seed=(1664525*seed+1013904223)>>>0)/4294967296);
function test(){
  assert.equal(registry.size,18);
  for(const r of [checkers,mills,fox,mancala,nim,hex,bridgit,ataxx,fleet,backgammon,ludo,sevens]){
    let turns=0,slow=0;
    for(let round=0;round<10;round++){
      const s={player:1,turns:0,winner:null,...r.start()};
      while(s.winner==null){
        const p=s.player,legal=r.moves(s,p);
        if(!legal.length){
          assert([checkers,mills,fox].includes(r),r.id+' has no available moves');
          s.winner=other(p);break;
        }
        const t=performance.now();
        const action=p===1?pick(legal):r.choose(s,legal);
        slow=Math.max(slow,performance.now()-t);
        assert(legal.includes(action),r.id+' selected illegal move');
        s.extra=false;s.last=action;
        r.play(s,action,p);s.turns++;
        if(!s.extra)s.player=other(p);
        if(r===mancala)assert.equal(sum(s.board),48);
        if(r===backgammon)for(const q of [1,2]){
          const sign=q===1?1:-1;
          assert.equal(sum(s.board.map(v=>Math.max(v*sign,0)))+s.out[q],15);
        }
        if(r===sevens)assert.equal(s.hands[1].length+s.hands[2].length+s.board.filter(Boolean).length,52);
        if(r===mills)for(const q of [1,2])assert(count(s.board,q)+s.left[q]<=9);
        if(r===ludo)assert(s.board.every(i=>i>=-1&&i<=27));
        assert(s.turns<1500,r.id+' did not finish');
      }
      assert([0,1,2].includes(s.winner));
      turns+=s.turns;
    }
    console.log(r.id,turns+' moves across 10 games, slowest decision '+slow.toFixed(2)+' ms');
  }
  const m={board:blank(26)};
  m.board[24]=1;m.board[23]=-2;m.board[22]=-1;
  assert.deepEqual(bgOptions(m.board,1,[1,2]).map(m=>m.die),[2]);
  bgStep(m.board,1,bgOptions(m.board,1,[1,2])[0]);
  assert.equal(m.board[25],-1);
  const d=blank(64);d[42]=1;d[33]=2;d[19]=2;
  assert.deepEqual(draughts(d,1),[move(24,42,{take:33})]);
  const h=blank(49);for(let i=0;i<7;i++)h[7*i+2]=1;
  assert.equal(hexPath(h,1).distance,0);
  const z=blank(81);for(let i=0;i<4;i++)z[(i*2+1)*9+1]=1;
  assert.equal(bridgePath(z,1).distance,0);
  assert.equal(value21([0,13,8]),21);
  assert.equal(value21([0,13,9]),12);
  assert.equal(dicePoints([6,6,6,6,6])[11],50);
  assert.equal(dicePoints([2,3,4,5,6])[10],40);
  assert.equal(dicePoints([2,2,2,3,3])[8],25);
  assert.equal(tally([3,6,9,12,15,18]).bonus,35);
  assert.equal(pattern([2,3,4,5,6]).kind,'顺子');
  assert.equal(pattern([10,11,12,0,1]),null);
  assert(beats(pattern([4,17,30,43]),pattern([1])));
  assert.equal(peakUnits.filter(i=>peakOpen(makePeaks().b,i)).length,10);
  for(const free of [true,false]){
    for(let round=0;round<5;round++){
      const s=setupSolitaire(free);
      for(let i=0;i<90;i++){
        const hints=solHints(s);
        if(!free&&s.stock.length&&(!hints.length||Math.random()<.2))s.waste.push(s.stock.pop());
        else if(hints.length){
          const m=pick(hints),arr=sequence(s,m.src,m.at);
          if(m.dest>=12){
            assert.equal(suitOf(arr[0]),m.dest-12);
            assert.equal(s.home[m.dest-12]+1,rankOf(arr[0]));
          }
          transfer(s,m.src,m.at,m.dest);
        }else break;
        const held=[...s.stock,...s.waste,...s.cols.flat(),...s.free.filter(v=>v!=null),...s.home.flatMap((n,k)=>range(n,j=>j+13*k))];
        assert.deepEqual(held.sort((a,b)=>a-b),range(52));
        for(let k=0;k<s.cols.length;k++)assert(s.hidden[k]<=Math.max(0,s.cols[k].length-1));
      }
    }
  }
  console.log('18 strategy games: rules passed');
}
const src=fs.readFileSync('web/games/strategy.js','utf8');
eval(src.slice(0,src.lastIndexOf('})();'))+';('+test.toString()+')();})();');
