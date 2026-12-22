// 从可编辑题库逐项枚举图案、编号、版本。使用独立的坐标和排列规则复算答案。
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const assert=require('node:assert/strict');
const root=path.join(__dirname,'..');
const source=fs.readFileSync(path.join(root,'questions.js'),'utf8');
const rnd=Object.create(Math);
const ctx={Math:rnd};
vm.runInNewContext(source+';this.api={bank,stamp,overlay,cube,makePaper}',ctx);
const {bank,stamp,overlay,cube,makePaper}=ctx.api;
function valid(q){
  assert.equal(new Set(q.choices).size,4,q.prompt);
  assert.equal(q.choices.filter(v=>v===q.answer).length,1);
  assert(q.why.length>10);
  assert(!q.lines?.some(line=>!line.includes('　')));
}
function positions(bits,xy){
  const out=Array(9).fill('0');
  Array.from(bits).forEach((v,i)=>{
    const [x,y]=xy(i%3,Math.floor(i/3));
    out[3*y+x]=v;
  });
  return out.join('');
}
function permutations(nums){
  if(!nums.length)return [[]];
  return nums.flatMap(n=>permutations(nums.filter(t=>t!==n)).map(t=>[n,...t]));
}
assert.equal(bank.length,27);
const shapes=new Set(),layers=new Set();
for(let which=0;which<2;which++){
  for(let a=0;a<4;a++)for(let b=0;b<4;b++){
    const series=[a/4,b/4];
    rnd.random=()=>series.shift();
    const q=stamp(which);
    valid(q);
    assert.equal(q.answer,positions(q.matrix,(x,y)=>which?[2-y,2-x]:[x,2-y]));
    shapes.add([which,q.matrix].join());
  }
  for(let x=0;x<3;x++)for(let y=0;y<6;y++){
    const series=[x/3,y/6];
    rnd.random=()=>series.shift();
    const q=overlay(which);
    valid(q);
    const [left,b]=q.layers;
    const right=which?positions(b,(x,y)=>[2-y,x]):b;
    const expected=[...left].map((v,i)=>Number(which?v==='1'&&right[i]==='1':v!==right[i])).join('');
    assert.equal(q.answer,expected);
    layers.add([which,left,b].join());
  }
}
const nets=new Set();
for(let a=0;a<6;a++)for(let b=0;b<5;b++)for(let c=0;c<4;c++)
for(let d=0;d<3;d++)for(let e=0;e<2;e++)for(let which=0;which<2;which++){
  const series=[a/6,b/5,c/4,d/3,e/2];
  rnd.random=()=>series.shift()??0;
  const q=cube(which);
  valid(q);
  nets.add([which,...q.net].join());
  if(which){
    const opposite=[[0,5],[1,3],[2,4]];
    const impossible=q.choices.filter(str=>opposite.some(pair=>pair.every(i=>str.includes(q.net[i]))));
    assert.equal(impossible.length,1);
    assert.equal(impossible[0],q.answer);
  }else assert.equal(q.answer,q.net[2]);
}
assert.equal(nets.size,1440);
rnd.random=Math.random;
const first=makePaper(),second=makePaper(first);
for(let i=0;i<27;i++){
  valid(first[i]);valid(second[i]);
  assert.notEqual(first[i].variant,second[i].variant);
  assert.equal(first[i].dim,i%6);
}
const schedules=permutations([1,2,3,4]).filter(p=>p.indexOf(2)===p.indexOf(4)+1&&p.indexOf(1)<p.indexOf(3)&&p[0]!==4&&p[3]!==3);
assert.deepEqual(schedules,[[1,3,4,2]]);
assert.equal(bank[24][1].answer,'丁');
assert.equal(bank[24][2].answer,[1,2,3,4].filter(i=>[i<=2,i===2||i===3,i!==1,i===2].filter(Boolean).length===2)[0]+' 号');
const deranged=permutations([1,2,3,4]).filter(p=>p.every((n,i)=>n!==i+1));
assert.equal(bank[25][1].answer,deranged.length+' 种');
assert.equal(bank[25][2].answer,2*(30-4)-22-19+' 道');
assert.equal(bank[2][1].answer,String('Strawberry River'.match(/r/gi).length));
assert.equal(bank[2][2].answer,'Mississippi'.replaceAll('i',''));
assert.deepEqual(JSON.parse(bank[26][1].answer),['K1','K2','K5']);
assert.deepEqual(JSON.parse(bank[26][2].answer),[1,2,4]);
const data={tasks:bank.map(([title])=>title),templates:bank.length*2,stampCases:shapes.size,overlayCases:layers.size,cubeCases:nets.size,adjacentRepeats:0};
fs.writeFileSync(path.join(root,'outputs/20261222-humanbench/evidence/bank.json'),JSON.stringify(data,null,2)+'\n');
console.log(data);
