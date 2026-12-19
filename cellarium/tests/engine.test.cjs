const test = require('node:test');
const assert = require('node:assert/strict');
const { WIDTH: W, HEIGHT: H, LIFE, Engine, Timeline, parseRule, capture,
  bounds, decodeRLE, encodeRLE, place, rotate } = require('../engine.js');
const { rules, patterns } = require('../patterns.js');

const pattern = id => patterns.find(p => p.id===id);
function simulate(id,n) {
  const p = pattern(id);
  const t = new Timeline(new Engine(),place(p),p.rule);
  for (let i=0;i<n;i++) t.step();
  return t;
}
function shifted(original,dx,dy) {
  const cells = new Uint8Array(original.length);
  for (let i=0;i<cells.length;i++) if (original[i]) cells[i+dy*W+dx] = 1;
  return cells;
}
test('canonical B/S, legacy S/B, sorting, duplicates, empty sets and invalid inputs',() => {
  for (const s of ['b3/s32',' b3 / s23 ','S23/B3','23/3','B333/S2233'])
    assert.equal(parseRule(s).code,LIFE);
  for (const code of ['B/S','B0/S8','B2/S','B/S012345678','B012345678/S012345678'])
    assert.equal(parseRule(code).code,code);
  for (const s of ['B9/S2','B3S23','',null,'B3/S2-3','B2/3','B/SB','B3/S23!'])
    assert.throws(() => parseRule(s));
  assert.equal(rules.length,12);
  assert.equal(new Set(rules.map(r => parseRule(r.code).code)).size,rules.length);
});
test('all 18 sample patterns fit, have distinct live coordinates and rotate reversibly',() => {
  assert.equal(patterns.length,18);
  assert.equal(new Set(patterns.map(p => p.id)).size,patterns.length);
  for (const p of patterns) {
    assert.ok(rules.some(r => r.code===p.rule));
    assert.ok(p.points.length>0);
    for (const [x,y] of p.points) assert.ok(x>=0 && x<p.w && y>=0 && y<p.h,p.id);
    assert.equal(capture(place(p)).count,p.points.length,p.id);
    assert.deepEqual(rotate(rotate(rotate(rotate(p)))),p);
  }
});
test('oscillators have their promised minimal periods',() => {
  for (const [id,period] of [['blink',2],['toad',2],['beacon',2],['pulsar',3]]) {
    const t = simulate(id,period);
    for (let i=1;i<period;i++) assert.notDeepEqual(t.frames[i].cells,t.origin.cells);
    assert.deepEqual(t.frame.cells,t.origin.cells,id);
    if (id==='pulsar') assert.deepEqual(t.frames.map(f=>f.count),[48,56,72,48]);
  }
  const t = simulate('pentadecathlon',45);
  assert.deepEqual(t.frames[30].cells,t.frames[45].cells);
});
test('four generations translate a glider one cell diagonally and a ship two cells left',() => {
  for (const [id,dx,dy] of [['glider',1,1],['ship',-2,0]]) {
    const t = simulate(id,4);
    assert.deepEqual(t.frame.cells,shifted(t.origin.cells,dx,dy));
  }
});
test('Gosper gun emits an additional five cells every 30 generations',() => {
  const t = simulate('gun',120);
  for (let i=0; i<=4;i++) assert.equal(t.frames[30*i].count,36+i*5);
});
test('HighLife replicator and the identical seed under ordinary Life diverge',() => {
  const t = simulate('replicator',12);
  const a = shifted(t.origin.cells,-2,-2), b = shifted(t.origin.cells,2,2);
  assert.equal(t.frame.count,24);
  assert.deepEqual(t.frame.cells,a.map((c,i) => c|b[i]));
  const normal = new Timeline(t.engine,t.origin.cells,LIFE);
  for (let i=0;i<12;i++) normal.step();
  assert.notDeepEqual(normal.frame.cells,t.frame.cells);
});
test('B0 births on the empty board, including edges. S8 and fixed boundaries differ',() => {
  const engine = new Engine(6,4), start = capture(new Uint8Array(24)), rule = parseRule('B0/S8');
  const full = engine.step(start,rule,true);
  assert.equal(full.count,24);
  assert.equal(engine.step(full,rule,true).count,24);
  assert.equal(engine.step(full,rule,false).count,8);
  assert.equal(engine.step(full,rule,true).count,24);
  assert.equal(engine.step(full,parseRule('B/S'),true).died,24);
  assert.equal(bounds(start.cells,6),null);
});
test('optimized engine agrees with a direct Moore-neighborhood count across boundaries',() => {
  let state=421;
  const next = () => { state=(state*48271)%2147483647; return state; };
  for (const [w,h] of [[3,3],[4,7],[13,10],[37,18]]) {
    const e = new Engine(w,h);
    for (let trial=0;trial<60;trial++) {
      const cells = Uint8Array.from({length:w*h},() => next()%2);
      const initial = capture(cells.slice());
      const birth = next()%512, survive = next()%512;
      const digits = n => [...'012345678'].filter(i=>n & (1<<i)).join('');
      const rule = parseRule('B'+digits(birth)+'/S'+digits(survive));
      const wrap = trial%2===0;
      const actual = e.step(initial,rule,wrap);
      const expected = cells.map((v,i) => {
        let n=0;
        for (let a=-1;a<=1;a++) for (let b=-1;b<=1;b++) {
          if (!a && !b) continue;
          const x=i%w+a,y=Math.floor(i/w)+b;
          if (!wrap && (x<0 || x>=w || y<0 || y>=h)) continue;
          n += cells[((y+h)%h)*w+(x+w)%w];
        }
        return ((v?survive:birth)>>n)&1;
      });
      assert.deepEqual(actual.cells,expected);
      assert.deepEqual(initial.cells,cells);
      assert.equal(actual.count,initial.count + actual.born - actual.died);
      assert.equal(actual.count,capture(expected).count);
    }
  }
});
test('ring history seeks, replays and resets after its origin is evicted',() => {
  const t = simulate('glider',540);
  assert.equal(t.frames.length,512); assert.equal(t.cursor,511);
  const recent = t.frame;
  t.seek(-1); assert.equal(t.frame.generation,29);
  t.seek(510); assert.equal(t.step(),recent);
  t.step(); assert.equal(t.frame.generation,541);
  assert.equal(t.reset(),t.origin); assert.equal(t.frames.length,1);
  assert.equal(t.step().generation,1);
});
test('RLE round trips empty grids, all demonstrations, sparse borders and dense rows',() => {
  const data = [new Uint8Array(W*H),new Uint8Array(W*H).fill(1),Uint8Array.from({length:W*H},(_,i)=>+(i%2===0)),
    ...patterns.map(p=>place(p))];
  data[2][W*H-1] = 1;
  for (const cells of data) {
    for (const crop of [false,true]) {
      const text = encodeRLE(cells,'B2/S',W,crop);
      assert.ok(text.split('\n').every(line=>line.length<=70));
      const decoded = decodeRLE('#N 测试\n#C comment\n'+text);
      assert.equal(decoded.title,'测试'); assert.equal(decoded.rule,'B2/S');
      assert.equal(decoded.points.length,capture(cells).count);
      const restored = place(decoded);
      if (!crop) assert.deepEqual(restored,cells);
      else assert.equal(encodeRLE(restored,'B2/S'),text);
    }
  }
});
test('RLE rejects bad headers, out-of-bounds runs and unsupported states',() => {
  for (const text of ['x=0,y=1\n!','x=1,y=129\n!','x=193,y=1\n!','x=1,y=1\n2o!',
    'x=2,y=1\no$o!','x=1,y=1\no','x=1,y=1\n0o!','x=1,y=1\n99999999999o!',
    'x=1,y=1\nA!','x=1,y=1,rule=B9/S\n!','nonsense']) assert.throws(()=>decodeRLE(text));
});
