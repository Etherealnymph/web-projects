'use strict';
const assert=require('node:assert/strict');
const C=require('../model.js');
const ok=(a,b)=>assert.ok(Math.abs(a-b)<1e-5);
for(let seed=0;seed<128;seed++){
  const clean=C.config(0,seed,true);
  const signal=C.simulate(clean);
  assert.ok(signal.valid&&signal.passed.boot);
  ok(signal.rail,3.3);ok(signal.freq,80);ok(signal.current,.15);
  for(const [i,level] of C.levels.entries()){
    const q=C.config(i,seed);
    let state=C.simulate(q);
    assert.ok(!state.valid);
    for(const k of level.steps){
      assert.ok(!state.passed[k]);
      switch(k){
        case 'supplyTrace':case 'clockTrace':case 'flashTrace':{
          const f=C.fault(k,seed);
          assert.ok(Math.abs(f.x)<8.6&&Math.abs(f.z)<5.7);
          q.cuts=q.cuts.filter(t=>t!==k);break;
        }
        case 'fuse':assert.equal(state.rail,0);assert.equal(state.freq,0);q.fuse=true;break;
        case 'short':{
          ok(state.current,.55);
          const readings=['C1','C2','C3'].map(state.temperature);
          assert.ok(Math.max(...readings)>65);
          assert.equal(readings.indexOf(Math.max(...readings)),q.short-1);
          q.short=0;break;
        }
        case 'reg':q.rt=2*q.rb;break;
        case 'bus':q.pins=[2,0,1];break;
        case 'pll':q.n=10;q.d=3;break;
        case 'logic':assert.equal(state.tt.length,4);q.sum='XOR';q.carry='AND';break;
        case 'memory':{
          const {rows,columns}=C.parity(q.cells),index=rows.indexOf(1)*4+columns.indexOf(1);
          assert.ok(index>=0&&index<16);
          q.cells[index]^=1;assert.deepEqual(q.cells,C.grid(seed));break;
        }
        case 'boot':q.boot=true;break;
        default:throw Error(k);
      }
      state=C.simulate(q);
      assert.equal(state.passed[k],true);
    }
    assert.ok(state.valid&&state.passed.boot);
  }
}
console.log('PASS 128 starting states × all tasks, failed rails, thermal model, pins, PLL, truth table and parity repair');

