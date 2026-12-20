const {maps,decode,solve,solved,step}=require('../web/extra/runes.js');
const assert=require('node:assert/strict');
for(const rows of maps){
  const m=decode(rows),path=solve(m,m.start);
  console.log(m.title,path?.length??'UNSOLVED');
  assert.ok(rows.slice(1).every(r=>r.length===m.width));
  if(!path){process.exitCode=1;continue;}
  assert.ok(solved(m,[...path].reduce((s,i)=>step(m,s,+i),m.start)));
}
