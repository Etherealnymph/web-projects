/* Deterministic question sets and exact rational arithmetic. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.Puzzles = factory();
})(globalThis, function () {
  'use strict';
  function seeded(label) {
    let n = 2166136261;
    for (const c of String(label)) n = Math.imul(n ^ c.charCodeAt(0), 16777619);
    return function () {
      n = n + 0x6D2B79F5 | 0;
      let x = Math.imul(n ^ n >>> 15, 1 | n);
      x ^= x + Math.imul(x ^ x >>> 7, 61 | x);
      return ((x ^ x >>> 14) >>> 0) / 4294967296;
    };
  }
  const rand = (rng, a, b) => a + Math.floor(rng() * (b - a + 1));
  const pick = (rng, a) => a[rand(rng, 0, a.length - 1)];
  function shuffle(rng, a) {
    a = a.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = rand(rng, 0, i);
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }
  function fraction(n, d = 1, expr = String(n)) {
    if (!d) return null;
    let x = Math.abs(n), y = Math.abs(d);
    while (y) [x,y] = [y,x % y];
    x *= Math.sign(d);
    n /= x; d /= x;
    return {n, d, expr, label: d === 1 ? String(n) : n + '/' + d};
  }
  function combine(a,b,op) {
    const text = '(' + a.expr + op + b.expr + ')';
    if (op === '+') return fraction(a.n*b.d + b.n*a.d, a.d*b.d, text);
    if (op === '−') return fraction(a.n*b.d - b.n*a.d, a.d*b.d, text);
    if (op === '×') return fraction(a.n*b.n, a.d*b.d, text);
    if (op === '÷') return fraction(a.n*b.d, a.d*b.n, text);
    return null;
  }
  const numbers = values => values.map(n => fraction(n));
  function solve(cards) {
    if (cards.length === 1) return cards[0].n === 24 * cards[0].d ? {expr:cards[0].expr, moves:[]} : null;
    for (let i=0;i<cards.length;i++) for (let j=0;j<cards.length;j++) {
      if (i===j) continue;
      for (const op of ['+','×','−','÷']) {
        if (i>j && (op==='+' || op==='×')) continue;
        const a=cards[i], b=cards[j], v=combine(a,b,op);
        if (!v) continue;
        const rest=cards.filter((_,k)=>k!==i && k!==j);
        const sol=solve([...rest,v]);
        if (sol) {
          sol.moves.unshift({i,j,op,label:a.label+' '+op+' '+b.label+' = '+v.label});
          return sol;
        }
      }
    }
    return null;
  }
  function cards(rng=Math.random, level=1) {
    for(let tries=0; tries<40; tries++) {
      const values=Array.from({length:4},()=>rand(rng,1,level>=3?13:9));
      const answer=solve(numbers(values));
      if (answer) return {kind:'cards',values,answer:answer.expr};
    }
    return {kind:'cards',values:[1,2,3,4],answer:'1×2×3×4'};
  }
  function line(rng=Math.random, level=1) {
    const type=rand(rng,0,Math.min(3,level));
    let expr, truth, min=0, max=1;
    if (type===0) {
      const d=rand(rng,3,18), n=rand(rng,1,d-1);
      expr=n+' / '+d; truth=n/d;
    } else if (type===1) {
      const v=pick(rng,[2,3,5,6,7,8,10,11,12,14,15,17,18,19,20,21,22,23]);
      expr='√'+v; truth=Math.sqrt(v); max=5;
    } else if (type===2) {
      const a=rand(rng,1,9), b=rand(rng,3,12);
      expr=a+'π / '+b; truth=a*Math.PI/b; min=Math.floor(truth)-1; max=min+3;
    } else {
      const a=rand(rng,2,9), b=rand(rng,3,9);
      expr='ln('+a+') − √'+b; truth=Math.log(a)-Math.sqrt(b); min=-3; max=1;
    }
    return {kind:'line',expr,truth,min,max};
  }
  function pinpoint(q,fraction) {
    const value=q.min+(q.max-q.min)*fraction;
    const error=Math.abs(value-q.truth)/(q.max-q.min);
    return {value,error,score:Math.max(0,Math.round(120-600*error)),ok:error<=.08+1e-9};
  }
  function choice(rng, kind='math',level=1) {
    const r=(a,b)=>rand(rng,a,b);
    let expr,answer,note,values;
    if (kind==='sequence') {
      const start=r(1,12), step=r(2,8), change=level===1?0:r(1,5);
      const seq=Array.from({length:5},(_,i)=>start+step*i+change*i*(i-1)/2);
      answer=seq.pop(); expr=seq.join('，')+'，?';
      note=change?'相邻两数的差每次增加 '+change+'，最后一步加 '+(step+change*3)+'。':'每次加 '+step+'。';
    } else if (kind==='max') {
      const base=r(7,18), nums=shuffle(rng,[1,2,3,4]);
      const options=nums.map(n=>({t:(base+n-1)+' / '+(base+n), v:(base+n-1)/(base+n)}));
      values=options.map(o=>o.t); answer=options.find(o=>o.v===Math.max(...options.map(o=>o.v))).t;
      expr='哪个分数最大？'; note='每项都比 1 少一个单位分数。分母越大，差距越小。';
    } else {
      const a=r(3,level*12+6), b=r(2,level*5+5), c=r(2,9);
      switch(r(0,level===1?2:level===2?4:6)){
        case 0: answer=a+b; expr=a+' + '+b; break;
        case 1: answer=a; expr=(a+b)+' − '+b; break;
        case 2: answer=b*c; expr=b+' × '+c; break;
        case 3: answer=a; expr=(a*c)+' ÷ '+c; break;
        case 4: answer=a+b*c; expr=a+' + '+b+' × '+c; note='先算乘法，'+b+' × '+c+' = '+b*c+'。'; break;
        case 5: answer=b*b-c; expr=b+'² − '+c; break;
        case 6: {
          const rate=pick(rng,[5,10,15,20,25,30,40,60,75]), base=b*20;
          answer=base*rate/100;expr=base+' × '+rate+'%';note=rate+'% 等于 '+rate+'/100。';break;
        }
      }
      note=note||expr+' = '+answer;
    }
    if(!values) {
      const offsets=shuffle(rng,[-10,-5,-2,-1,1,2,5,10]);
      values=[answer,...offsets.slice(0,3).map(n=>answer+n)].map(String);
    }
    return {kind:'choice',expr,answer:String(answer),options:shuffle(rng,values),note};
  }
  const stages=['溪谷起点','蕨叶小径','松林木桥','山间驿站','云杉坡','湖畔营地','风铃峡谷','鸟鸣岭','星落山口','日照岩壁','云上栈道','雪线之巅'];
  function expedition(index,seed){
    const rng=seeded(seed), level=Math.min(4,1+Math.floor(index/3));
    const types=shuffle(rng,['math','line','sequence',index>1?'max':'math',index>2?'cards':'line']);
    return types.map(t=>t==='line'?line(rng,level):t==='cards'?cards(rng,level):choice(rng,t,level));
  }
  return {seeded,shuffle,stages,expedition,choice,line,pinpoint,cards,combine,numbers,solve};
});
