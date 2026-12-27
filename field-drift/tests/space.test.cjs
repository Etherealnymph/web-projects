const {strict:assert}=require('node:assert'),f=require('../model.js');
const near=(a,b,d=1e-10)=>assert.ok(Math.abs(a-b)<=d*Math.max(1e-13,Math.abs(b)),a+' vs '+b);
const m=f.defaults();
for(const pos of [[.7,1,4],[-3,0,-1],[5,3,2]]){
 const a=f.sample(m,...pos,0),b=f.sample({...m,er:4,mr:2},...pos,0);
 for(let i=0;i<3;i++){
   near(a.E[i],b.E[i]*4);near(a.D[i],b.D[i]);near(a.B[i]*2,b.B[i]);near(a.H[i],b.H[i]);
 }
}
const field=f.sample(m,0,0,0,0);
assert.ok(field.E[0]>0);near(field.E[1],0);near(field.E[2],0);
const tr=f.stream(m,[-2.94,0,0]);assert.ok(tr.length>50&&Math.abs(tr.at(-1)[0]-3.65)<.7);
for(const q of [1,-1]){
 const points=f.launch({speed:5,angle:-13,elevation:7,q},{...m,flux:0},5);
 for(let i=1;i<points.length;i++)near(Math.hypot(...points[i].map((v,j)=>v-points[i-1][j]))*120,5);
}
const wave=f.sample({...m,wave:true},0,0,0,0);near(wave.E[1]/wave.B[2],299792458,1e-8);
console.log('PASS fixed-charge dielectric, prescribed-current permeability, field lines, wave speed and pure magnetic kinetic energy');
near(f.phase({...m,er:4},0,2),f.phase(m,0,1));
const standing=f.sample({...m,wave:true,mirror:true},0,1,2,0);
near(standing.E[1],360);near(standing.H[2],0);near(standing.B[2],0);
for(const layer of f.subtypes.keys())assert.ok(f.sectionMax(m,layer)>0);
console.log('PASS slowed wave in material, standing-wave antinode and section scales');

{
  const m={...f.defaults(),uniform:true};
  const v=[1.3,.4,-.73];
  const b=f.traceParticle(m,[0,0,0],v,1,'B');
  for(const s of b.speeds)near(s,Math.hypot(...v),1e-10);
  const a=f.traceParticle(m,[0,0,0],[2,0,0],1,'B',1);
  const d=f.traceParticle(m,[0,0,0],[2,0,0],-1,'B',1);
  const last=x=>x.positions[x.positions.length-1];
  near(last(a)[0],last(d)[0]);near(last(a)[2],-last(d)[2]);
  assert.ok(last(a)[2]>0&&last(d)[2]<0);
  const e=f.traceParticle(m,[0,0,0],[0,0,0],1,'E',2);
  near(last(e)[0],.28);near(last(e)[1],.08);near(last(e)[2],0);
  const dipole=f.traceParticle(f.defaults(),[.22,-.89,3.2],[-.4,0,-1.5],-1);
  assert.ok(dipole.positions.every(p=>p.every(Number.isFinite)));
  console.log('PASS live test charges, E-only parabolas, charge signs and 3D magnetic speed conservation');
}
