'use strict';

// Run from the project root with: node tests/phase-rules.cjs
// Test the game directly. Only the in-memory copy exposes its private rules.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const file = path.join(__dirname, '..', 'web', 'games', 'phase.js');
const source = fs.readFileSync(file, 'utf8');
assert.equal(source.split('// TEST_HOOK').length, 2, 'Expected a single phase test hook');
const entries = [];
const context = vm.createContext({window: {register: (...args) => entries.push(args)}});
// A reproducible sequence specific to this test process.
vm.runInContext('let phaseSeed = 2903; Math.random = () => ((phaseSeed = (Math.imul(1664525, phaseSeed) + 1013904223) >>> 0) / 4294967296);', context);
const instrumented = source.replace('// TEST_HOOK',
  'globalThis.phaseRules = { around, plant, read, canOpen };');
vm.runInContext(instrumented, context, {filename:'phase.js', timeout:2000});
assert.equal(entries.length, 1, 'Phase should register exactly one game');
assert.equal(entries[0][0], 'phase');
assert.equal(typeof entries[0][2], 'function');

const {around, plant, read, canOpen} = context.phaseRules;
const types = [1, -1, 2, -2];
const count = {neighborhoods:0, boards:0, readings:0, flagChecks:0};

// Determine the neighborhood by comparing every cell's coordinates. This
// catches horizontal wraparound, self-inclusion, corner and edge mistakes.
function neighbors(i, n) {
  const list = [];
  for (let j=0; j<n*n; ++j) {
    const dx = Math.abs(i%n - j%n);
    const dy = Math.abs(Math.floor(i/n) - Math.floor(j/n));
    if (Math.max(dx, dy) === 1) list.push(j);
  }
  return list;
}
for (const n of [1,2,3,4,5,7,8,9,11,12,16,19,24]) {
  for (let i=0; i<n*n; ++i) {
    const found = around(i,n);
    assert(Array.isArray(found));
    assert.deepEqual([...found].sort((a,b)=>a-b), neighbors(i,n), 'around at '+i+' of '+n);
    ++count.neighborhoods;
  }
}

function checkPlant(n, first, counts) {
  const cells = plant(n, counts.slice(), first);
  const where = 'plant '+JSON.stringify({n,first,counts});
  assert(Array.isArray(cells), where);
  assert.equal(cells.length, n*n, where);
  const totals = [0,0,0,0];
  for (const cell of cells) {
    if (cell === 0) continue;
    const type = types.indexOf(cell);
    assert(type >= 0, where+' invalid cell '+String(cell));
    totals[type]++;
  }
  assert.deepEqual(totals, counts, where);
  for (const i of [first,...neighbors(first,n)]) assert.equal(cells[i],0,where+' protected '+i);
  for (const hyper of [false,true]) assert.equal(read(cells,first,n,hyper).label,'',where+' first clue');
  ++count.boards;
}
// Playable difficulties: test every available first tap on each board.
for (const [n, perType] of [[7,2],[9,4],[11,7]]) {
  for (let i=0; i<n*n; ++i) checkPlant(n,i,Array(4).fill(perType));
}
// All start squares on several board sizes, including completely filled legal
// regions, skewed distributions and games where one or more types are absent.
for (const n of [3,5,8,9,12,16]) {
  for (let i=0; i<n*n; ++i) {
    const room = n*n - 1 - neighbors(i,n).length;
    const capacity = [0,0,0,0];
    for (let j=0; j<room; ++j) capacity[j%4]++;
    checkPlant(n,i,capacity);
    checkPlant(n,i,capacity.map((v,k)=>(i+3*k+1)%(v+1)));
    if (i===0 || i===Math.floor(n*n/2) || i===n*n-1) {
      checkPlant(n,i,[0,0,0,0]);
      for (let k=0; k<4; k++) checkPlant(n,i,types.map((_,j)=>j===k?room:0));
    }
  }
}

// Use square divisors of |q| instead of the game's formatting helper.
function radical(q) {
  if (q === 0) return '0';
  const magnitude = Math.abs(q);
  let coefficient = 1;
  for (let d=2; d*d<=magnitude; d++) {
    if (magnitude%(d*d) === 0) coefficient = d;
  }
  const rest = magnitude/(coefficient*coefficient);
  const factor = coefficient !== 1 || (rest === 1 && q > 0) ? String(coefficient) : '';
  return factor + (rest === 1 ? '' : '√'+rest) + (q<0 ? 'i' : '');
}
function expected(totals, hyper) {
  const [rp,rn,vp,vn] = totals;
  const a = rp-rn, b = vp-vn, r = rp+rn, v = vp+vn;
  const q = a*a + (hyper ? -b*b : b*b);
  return {a,b,r,v,q,label:(r+v) ? radical(q) : ''};
}
function checkRead(board, totals, i, n, hyper) {
  const clue = read(board,i,n,hyper);
  const want = expected(totals,hyper);
  if (!clue || clue.a!==want.a || clue.b!==want.b || clue.r!==want.r ||
      clue.v!==want.v || clue.q!==want.q || clue.label!==want.label) {
    assert.fail('clue mismatch '+JSON.stringify({n,i,board,hyper,want,clue}));
  }
  ++count.readings;
  return clue;
}
// Exhaust all 5^8 arrangements, plus complete edge and corner enumerations.
// The examples include zero due to sign cancellation or hyperbolic null lines.
for (const i of [0,1,4]) {
  const adjacent = neighbors(i,3);
  const board = Array(9).fill(-2);
  board[i] = 0;
  for (let code=0; code<5**adjacent.length; ++code) {
    let digits = code;
    const totals = [0,0,0,0];
    for (const j of adjacent) {
      const digit = digits%5;
      digits = Math.floor(digits/5);
      board[j] = digit ? types[digit-1] : 0;
      if (digit) totals[digit-1]++;
    }
    checkRead(board,totals,i,3,false);
    checkRead(board,totals,i,3,true);
  }
}

// For chording, compare all possible mine and flag type histograms. A valid
// clue may read "0" and still require flags. A genuinely blank cell never opens.
function arrangements(i) {
  const adjacent = neighbors(i,3);
  const variants = [];
  for (let rp=0; rp<=adjacent.length; ++rp)
    for (let rn=0; rp+rn<=adjacent.length; ++rn)
      for (let vp=0; rp+rn+vp<=adjacent.length; ++vp)
        for (let vn=0; rp+rn+vp+vn<=adjacent.length; ++vn) {
          const totals = [rp,rn,vp,vn];
          const cells = Array(9).fill(1);
          const mines = totals.flatMap((k,j)=>Array(k).fill(types[j]));
          cells[i] = 0;
          adjacent.forEach((j,k)=>cells[j]=mines[k] || 0);
          variants.push({totals,cells:Object.freeze(cells),r:rp+rn,v:vp+vn});
        }
  return variants;
}
for (const i of [0,1,4]) {
  const variants = arrangements(i);
  for (const hyper of [false,true]) for (const mines of variants) {
    const clue = Object.freeze(checkRead(mines.cells,mines.totals,i,3,hyper));
    for (const flags of variants) {
      const exact = mines.r===flags.r && mines.v===flags.v;
      const swapped = mines.r===flags.v && mines.v===flags.r;
      const want = mines.r+mines.v>0 && (exact || (!hyper && swapped));
      const result = canOpen(clue,flags.cells,i,3,hyper);
      if (result !== want) {
        assert.fail('chord mismatch '+JSON.stringify({i,hyper,mines:mines.totals,flags:flags.totals,clue,want,result}));
      }
      ++count.flagChecks;
    }
  }
}
console.log('Phase rule checks passed', count);

