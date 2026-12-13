'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const P = require('./puzzles');
const N = require('./core');

test('24 points supports fractional solutions, zero protection and ordered subtraction', () => {
  const [a,b]=P.numbers([2,3]);
  assert.equal(P.combine(a,b,'−').label,'-1');
  assert.equal(P.combine(a,P.combine(a,a,'−'),'÷'),null);
  const sol=P.solve(P.numbers([3,3,8,8]));
  assert.equal(sol.moves.length,3);
  assert(sol.moves.some(m=>m.label.includes('/')));
  assert.equal(P.solve(P.numbers([1,1,1,1])),null);
});

test('each suggested move uses two current cards and always reaches exactly 24', () => {
  const rng=P.seeded('card check');
  for(let i=0;i<200;i++){
    const q=P.cards(rng,1+i%4);
    let hand=P.numbers(q.values);
    for(const m of P.solve(hand).moves){
      const v=P.combine(hand[m.i],hand[m.j],m.op);
      hand=[...hand.filter((_,j)=>j!==m.i&&j!==m.j),v];
    }
    assert.equal(hand.length,1);
    assert.equal(hand[0].label,'24');
    const result=N.tryEvaluate(q.answer.replaceAll('−','-'));
    assert.ok(result.ok && Math.abs(result.value-24)<1e-8,q.answer);
  }
});
test('all stages and date seeds are deterministic and have five questions', () => {
  for(let i=0;i<50;i++){
    const key='session-'+i;
    const list=P.expedition(i%12,key);
    assert.equal(list.length,5);
    assert.deepEqual(list,P.expedition(i%12,key));
  }
  assert.notDeepEqual(P.expedition(6,'a'),P.expedition(6,'b'));
});
test('line questions fit the axis, and the 8 percent boundary is inclusive', () => {
  const rng=P.seeded(345);
  for(let i=0;i<500;i++){
    const q=P.line(rng,1+i%4);
    const pos=(q.truth-q.min)/(q.max-q.min);
    assert.ok(pos>0 && pos<1);
    assert.equal(P.pinpoint(q,pos).score,120);
    assert.equal(P.pinpoint(q,pos+.08).ok,true);
    assert.equal(P.pinpoint(q,pos+.081).ok,false);
    const v=N.tryEvaluate(q.expr.replaceAll('−','-'));
    assert.ok(v.ok&&Math.abs(v.value-q.truth)<1e-9,q.expr);
  }
});
test('choice questions always have one distinct correct option', () => {
  const rng=P.seeded(768);
  for(let i=0;i<1500;i++){
    const kind=['math','sequence','max'][i%3];
    const q=P.choice(rng,kind,1+i%4);
    assert.equal(new Set(q.options).size,4);
    assert.equal(q.options.filter(s=>s===q.answer).length,1);
    if(kind==='max')assert.equal(Math.max(...q.options.map(o=>N.evaluate(o))),N.evaluate(q.answer));
    if(kind==='math')assert.equal(N.evaluate(q.expr.replace('−','-').replace('%','/100')),Number(q.answer));
  }
});
