'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const F=require('../src/flight.js');
const T=require('../src/terrain.js');
const Tape=require('../src/tape.js');
const flat={height:()=>0};
const near=(a,b,eps=1e-8)=>assert.ok(Math.abs(a-b)<eps,`${a} vs ${b}`);
function recover(t){
  const it=t.rescuePlans();
  let node;
  do node=it.next();while(!node.done);
  return node.value;
}
function checkSeries(frames,terrain,site){
  for(let i=0;i<frames.length;i++){
    const s=frames[i];
    assert.equal(s.tick,i);near(s.t,i/120);
    for(const x of Object.values(s))if(typeof x==='number')assert.ok(Number.isFinite(x));
    assert.ok(s.power>=0&&s.power<=1);
    assert.ok(s.fuel>=0);
    assert.ok(F.tilt(s)<=32+1e-9);
    if(i) assert.ok(s.fuel<=frames[i-1].fuel);
    if(s.end)assert.equal(i,frames.length-1);
    else if(F.altitude(s,terrain)<12)assert.ok(F.footGap(s,terrain)>0,'contact missed');
  }
  const s=frames.at(-1);
  assert.ok(s.end);
  if(s.end.status!=='lost')near(F.footGap(s,terrain),0);
  if(s.end.status==='success') {
    assert.ok(s.end.error<=site.radius);
    assert.ok(s.end.speed<=F.LIMITS.vertical);
    assert.ok(s.end.drift<=F.LIMITS.horizontal);
    assert.ok(s.end.lean<=F.LIMITS.tilt);
  }
}

test('free fall in vacuum follows y = y0 + v0 t - g t²/2',()=>{
  const site=F.sites[0],s=F.start(site,flat);
  const initial={...s};
  F.control(s,false);
  s.fuel=0;
  for(let i=0;i<360;i++)F.step(s,site,flat,{thrust:1});
  near(s.y,initial.y+3*initial.vy-F.G*4.5);
  near(s.vy,initial.vy-F.G*3);near(s.z,initial.z+3*initial.vz);
  assert.equal(s.power,0);assert.equal(s.fuel,0);
});
test('fuel consumption includes the side thruster and cannot exceed remaining mass',()=>{
  const site=F.sites[0],s=F.start(site,flat);
  F.control(s,false);
  F.disturb(s);
  const initial=s.fuel;
  F.step(s,site,flat);
  near(initial-s.fuel,(s.power*F.FMAX+3550)*F.DT/F.EXHAUST);
  s.fuel=1e-6;F.step(s,site,flat);
  assert.equal(s.fuel,0);assert.equal(s.power,0);assert.equal(s.fault,0);
});
test('four rotated pads contact before the vehicle centre when tilted',()=>{
  const s={...F.start(F.sites[0],flat),y:F.BASE,tx:0,tz:0};
  near(F.footGap(s,flat),0);
  s.tx=.2;
  assert.ok(F.footGap(s,flat)<-.4);
  const sloped={height:(x,z)=>.12*(x-s.x)+.09*(z-s.z)};
  s.tx=0;
  assert.ok(F.footGap(s,sloped)<-.25);
});
test('landing envelope checks each condition and separates a miss from a crash',()=>{
  const site=F.sites[0];
  const state={x:site.radius,z:0,vx:1.35,vz:0,vy:-2,tx:0,tz:0};
  assert.equal(F.result(state,site).status,'success');
  assert.equal(F.result({...state,x:site.radius+.01},site).status,'miss');
  for(const diff of [{vx:1.35001},{vy:-2.01},{vy:2.01},{tx:.22}]){
    assert.equal(F.result({...state,...diff},site).status,'crash');
  }
});
test('manual throttle, attitude, hover assist and range termination',()=>{
  const site=F.sites[0],s=F.start(site,flat);F.control(s,false);
  const start=s.lever;
  for(let i=0;i<70;i++)F.step(s,site,flat,{x:1,z:-1,thrust:1});
  assert.ok(s.lever>start&&s.tx>0&&s.tz<0);
  for(let i=0;i<70;i++)F.step(s,site,flat,{thrust:-1});
  near(s.lever,start);
  const initial=F.horizontal(s);
  for(let i=0;i<360;i++)F.step(s,site,flat,{hold:true});
  assert.ok(F.horizontal(s)<initial);
  assert.ok(Math.abs(s.vy)<0.15);
  s.x=1801;F.step(s,site,flat);assert.equal(s.end.status,'lost');
  const snapshot={...s};F.step(s,site,flat);assert.deepEqual(s,snapshot);
});
test('fixed seed and triangle interpolation match renderer vertex positions',()=>{
  const site=F.sites[0],a=T.create(site,true),b=T.create(site,true);
  assert.deepEqual(a.heights,b.heights);
  for(const [x,z] of [[0,0],[2,-3],[-1,9]])near(a.height(x,z),0);
  const i=a.xs.findIndex(v=>v>60),j=a.zs.findIndex(v=>v>115),k=i+a.w*j;
  const {xs,zs,heights:h,w}=a;
  near(a.height(xs[i],zs[j]),h[k]);
  for(const t of [.2,.67]){
    const sample=a.height(xs[i]*(1-t)+xs[i+1]*t,zs[j]*(1-t)+zs[j+1]*t);
    near(sample,t<=.5?(1-2*t)*h[k]+t*(h[k+1]+h[k+w]):
      (2*t-1)*h[k+w+1]+(1-t)*(h[k+1]+h[k+w]));
  }
});
for(const low of [false,true])for(const [i,site] of F.sites.entries()){
  test(`${site.id} ${site.en} (${low?'low':'high'}) deterministic touchdown and fault schedule`,()=>{
    const terrain=T.create(site,low),tape=new Tape(site,terrain);
    checkSeries(tape.frames,terrain,site);
    const independent=F.simulate(F.start(site,terrain),site,terrain);
    assert.deepEqual(tape.last,independent.state);
    assert.equal(tape.last.end.status,i===3?'crash':'success');
    if(i===2||i===3){
      const tick=site.fault*120;
      assert.equal(tape.frames[tick].fault,0);
      assert.equal(tape.frames[tick+1].fault,287);
      assert.equal(tape.frames[tick+288].fault,0);
    }
    if(i===3){
      tape.seek(tape.last.tick);
      const before=tape.last,plan=recover(tape);
      assert.equal(plan.count,83);
      near((before.tick-plan.i)/120,4.25);
      assert.equal(tape.last,before,'search must preserve failed flight');
      assert.equal(tape.applyRescue(plan),true);
      assert.equal(tape.applyRescue(plan),false);
      assert.equal(tape.last.end.status,'success');
      assert.ok(tape.last.end.error<.05);
      assert.equal(tape.last.events,before.events);
      for(const a of [tape.frames,tape.comparison.frames]){
        assert.equal(a.filter(s=>s.outage).length,240);
        assert.ok(a.slice(2641,2881).every(s=>s.power===0));
        assert.equal(a[2641].fault,287);
      }
      checkSeries(tape.frames,terrain,site);
      const again=F.simulate({...tape.frames[plan.i]},site,terrain);
      assert.deepEqual(again.state,tape.last);
    }
  });
}
test('early and late disturbances differ, rewind restores all state before the fault',()=>{
  const site=F.sites[0],terrain=T.create(site),t=new Tape(site,terrain),baseline={...t.last};
  t.seek(20*120);t.disturb();assert.ok(!t.disturb());t.predict();
  assert.equal(t.last.end.status,'success');assert.ok(t.last.fuel<baseline.fuel);
  t.seek(18*120);t.fork();t.predict();assert.deepEqual(t.last,baseline);
  t.seek(26*120);t.disturb();t.predict();t.seek(t.last.tick);
  assert.equal(t.now.end.status,'crash');
  const plan=recover(t);
  assert.ok(plan&&plan.replay.at(-1).events===1);
  t.undo(5);assert.equal(t.now.events,0);
  assert.deepEqual(t.last,baseline);
  assert.ok(!t.applyRescue(plan),'stale plan must not replace new flight');
});
test('seek is non-destructive, a new input branches, exported CSV excludes future predictions',()=>{
  const t=new Tape(F.sites[0],flat);
  assert.equal(t.csv().trim().split('\r\n').length,2);
  t.advance(120);
  t.advance(90,{thrust:-1,x:1});t.predict();
  assert.equal(t.now.auto,false);
  const frame={...t.now};
  t.seek(10);t.advance(200);
  assert.deepEqual(t.now,frame);
  t.seek(120);t.setAuto(true);t.predict();
  assert.notEqual(t.last.tick,frame.tick);
  assert.equal(t.recorded,120);
  const lines=t.csv().trim().split('\r\n');
  assert.equal(lines.length,12);assert.equal(lines.at(-1).split(',')[0],'1.00000');
  assert.ok(lines.every(row=>row.split(',').length===16));
  t.advance(13);t.predict();assert.equal(t.csv().trim().split('\r\n').at(-1).split(',')[0],'1.10833');
});

test('150 perturbed approaches across three sites use live feedback instead of a fixed path',()=>{
  const random=T.random(6171);
  let worst=0;
  for(const site of F.sites.slice(0,3)){
    const ground=T.create(site);
    for(let j=0;j<50;j++){
      const s=F.start(site,ground);
      s.x+=20*(random()-.5);s.y+=10*(random()-.5);s.z+=20*(random()-.5);
      s.vx+=3*(random()-.5);s.vz+=3*(random()-.5);s.vy+=2*(random()-.5);
      const result=F.simulate(s,site,ground).state;
      assert.equal(result.end?.status,'success',site.en+' sample '+j);
      worst=Math.max(worst,result.end.error);
    }
  }
  assert.ok(worst<.03);
});

