import {test,before,after} from 'node:test';
import assert from 'node:assert/strict';
import {config} from '../src/config.mjs';
import {connect} from '../src/db.mjs';
import {filter} from '../src/safety.mjs';
import {act,register,sweep,DAY,HOUR} from '../src/market.mjs';
import {board,detail,admin} from '../src/views.mjs';
import {authenticate} from '../src/auth.mjs';

const cfg=config({CAMPUS_DATA:':memory:'});
let db,now=Date.UTC(2026,11,1,12);
const as=(uid,fn)=>db.tx(async q=>{
  const c={...q,cfg,now,uid};
  await sweep(c);
  return fn(c);
});
const doAs=(uid,op,p)=>as(uid,c=>act(c,op,p));
const balance=async uid=>(await as(uid,board)).me.balance;
const details=(uid,id)=>as(uid,c=>detail(c,id));
const row=(table,id)=>as('admin',c=>c.one('select * from '+table+' where id=$1',id));
const order=entry=>as('admin',c=>c.one('select * from trades where entry=$1 order by id desc',entry));
const product={kind:'product',price:8,title:'如何规划一周课表',category:'选课攻略',tags:'排课 课程',
  summary:'选择自己感兴趣的课程，附详细的选课建议。',body:'只在付款后可见。把排课分为三轮，先确定必修课时间，再分配选修课，最后为实习预留空档。'};
const bounty={kind:'bounty',price:10,title:'分享你的通勤方案',category:'校园生活',tags:'生活',body:'两个校区之间怎么通勤方便？'};
async function createBounty(extra={}) {
  const {id}=await doAs('buyer','publish',{...bounty,...extra});
  return order(id);
}
before(async()=>{
  db=await connect(cfg);
  for (const id of ['buyer','seller','other','admin']) await as(id,c=>register(c,id,id));
});
after(async()=>{await db.close()});

test('余额、重复签到、上海时区和模拟充值上限',async()=>{
  assert.equal(await balance('buyer'),3000);
  await as('buyer',c=>register(c,'buyer'));
  await doAs('buyer','sign');
  await assert.rejects(doAs('buyer','sign'),/已经签到/);
  await doAs('buyer','topup',{amount:100});
  assert.equal(await balance('buyer'),13200);
  for(const amount of [1,0,-5,2.3,'2'])await assert.rejects(doAs('buyer','topup',{amount}),/金额无效/);
  now+=4*HOUR;
  await doAs('buyer','sign');
  assert.equal(await balance('buyer'),13400);
});

test('预览隔离、原子购买、快照、重复购买及 24 小时后结算销毁 5%',async()=>{
  const {id}=await doAs('seller','publish',product);
  const start=await balance('buyer'),income=await balance('seller');
  assert.ok(!JSON.stringify(await as('buyer',board)).includes('只在付款后'));
  assert.equal((await details('buyer',id)).body,'');
  await assert.rejects(doAs('seller','buy',{id}),/无需购买/);
  const pair=await Promise.allSettled([doAs('buyer','buy',{id}),doAs('buyer','buy',{id})]);
  assert.equal(pair.filter(r=>r.status==='fulfilled').length,1);
  assert.equal(await balance('buyer'),start-800);
  assert.equal(await balance('seller'),income);
  await as('admin',c=>c.all("update entries set body='修改后的内容' where id=$1",id));
  assert.equal((await details('buyer',id)).body,product.body);
  assert.equal((await details('other',id)).body,'');
  now+=DAY-1;
  assert.equal((await order(id)).status,'held');
  now++;
  assert.equal((await order(id)).status,'paid');
  assert.equal(await balance('seller'),income+760);
  assert.equal((await as('admin',admin)).stats.burned,40);
  await assert.rejects(doAs('buyer','dispute',{id:(await order(id)).id,reason:'超出申诉时间'}),/申诉期/);
});

test('争议冻结、管理员退款撤权、仲裁幂等及免费商品',async()=>{
  const {id}=await doAs('seller','publish',product);
  const start=await balance('buyer');
  await doAs('buyer','buy',{id});
  const t=await order(id);
  await doAs('buyer','dispute',{id:t.id,reason:'实际内容和描述不符'});
  now+=2*DAY;
  assert.equal((await order(id)).status,'disputed');
  const p={id:t.id,reason:'描述不符',verdict:'refund'};
  await assert.rejects(doAs('seller','resolve',p),/管理员/);
  await doAs('admin','resolve',p);
  await assert.rejects(doAs('admin','resolve',p),/仲裁/);
  assert.equal(await balance('buyer'),start);
  assert.equal((await details('buyer',id)).locked,true);
  const free=await doAs('seller','publish',{...product,price:0});
  assert.equal((await details('other',free.id)).body,product.body);
});

test('超额悬赏整笔回滚，取消、超时退还和接单互斥',async()=>{
  const start=await balance('buyer'),count=(await as('buyer',board)).entries.length;
  await assert.rejects(createBounty({price:300}),/余额|不足/);
  assert.equal((await as('buyer',board)).entries.length,count);
  let t=await createBounty();
  await doAs('buyer','cancel',{id:t.id});
  assert.equal(await balance('buyer'),start);
  t=await createBounty();now+=7*DAY;
  assert.equal((await order(t.entry)).status,'refunded');
  assert.equal(await balance('buyer'),start);
  t=await createBounty();
  await assert.rejects(doAs('buyer','take',{id:t.id}),/无法接单/);
  const pair=await Promise.allSettled(['other','seller'].map(uid=>doAs(uid,'take',{id:t.id})));
  assert.equal(pair.filter(r=>r.status==='fulfilled').length,1);
  await assert.rejects(doAs('buyer','cancel',{id:t.id}),/接单前/);
  now+=2*DAY;
  assert.equal((await order(t.entry)).status,'refunded');
  assert.equal(await balance('buyer'),start);
});

test('交付仅双方可读，48 小时自动验收，主动验收只结算一次',async()=>{
  const start=await balance('seller');
  for(const auto of [false,true]){
    const {id,entry}=await createBounty({price:1});
    await doAs('seller','take',{id});
    const body='从南门进入，向右走五分钟即可到达。';
    await assert.rejects(doAs('other','deliver',{id,body}),/无法交付/);
    assert.equal((await doAs('seller','deliver',{id,body:'请查看我的保密资料'})).status,422);
    await doAs('seller','deliver',{id,body});
    assert.equal((await details('buyer',entry)).delivery,body);
    assert.equal((await details('seller',entry)).delivery,body);
    for(const uid of ['admin','other'])assert.equal((await details(uid,entry)).delivery,'');
    await assert.rejects(doAs('seller','accept',{id}),/发布者/);
    if(auto) now+=2*DAY;
    else await doAs('buyer','accept',{id});
    assert.equal((await order(entry)).status,'paid');
    await assert.rejects(doAs('buyer','accept',{id}),/发布者/);
  }
  assert.equal(await balance('seller'),start+190);
});

test('导师及实验室内容不能绕过审核，审核等待不消耗接单时限，驳回退币',async()=>{
  const start=await balance('buyer');
  const t=await createBounty({title:'分享实验室阅读经验'});
  assert.equal(t.due,null);
  now+=10*DAY;
  await assert.rejects(details('other',t.entry),/无权/);
  await assert.rejects(doAs('other','take',{id:t.id}),/无法/);
  await doAs('admin','moderate',{id:t.entry,verdict:'approve'});
  assert.equal((await order(t.entry)).due,now+7*DAY);
  await doAs('buyer','cancel',{id:t.id});
  const pending=await createBounty({tags:'导师'});
  await doAs('admin','moderate',{id:pending.entry,verdict:'reject'});
  assert.equal(await balance('buyer'),start);
});
test('仲裁暂停自动验收，裁定付款并按订单原费率结算',async()=>{
  const t=await createBounty(),start=await balance('other');
  await doAs('other','take',{id:t.id});
  await doAs('other','deliver',{id:t.id,body:'到图书馆路口坐校车，每天共八班。'});
  await doAs('buyer','dispute',{id:t.id,reason:'没有写具体的时间'});
  now+=3*DAY;
  assert.equal((await order(t.entry)).status,'disputed');
  cfg.policy.bps=400;
  await doAs('admin','resolve',{id:t.id,verdict:'pay',reason:'已满足原需求'});
  assert.equal(await balance('other'),start+950);
  cfg.policy.bps=500;
});

test('过滤全角、分隔和零宽字符，白名单不覆盖黑名单，原文加密、查阅留痕及自动清理',async()=>{
  const rules=[{kind:'white',word:'微信公众号'},{kind:'mask',word:'微信'},{kind:'black',word:'代考'}];
  assert.equal(filter({v:'微信公众号和微 信'},rules).cleaned.v,'微信公众号和**');
  for(const v of ['代.考','试\u200b卷','求保 密 资 料','HTTPS：//a.cn','１３８００００００００','我发一份试-卷'])assert.equal(filter({v},rules).verdict,'强拦截');
  await doAs('admin','rule',{kind:'black',word:'互换课表'});
  const blocked=await doAs('seller','publish',{...product,tags:'互换课表'});
  assert.equal(blocked.status,422);
  const post=await doAs('seller','publish',{...bounty,kind:'post',body:'欢迎大家私聊讨论通勤'});
  assert.equal((await details('other',post.id)).body,'欢迎大家**讨论通勤');
  const comment=await doAs('buyer','publish',{kind:'comment',parent:post.id,body:'给我微信可以吗'});
  assert.equal((await row('entries',comment.id)).body,'给我**可以吗');
  await assert.rejects(as('buyer',admin),/管理员/);
  const {incidents}=await as('admin',admin);
  const id=incidents[0].id;
  assert.ok(!(await row('incidents',id)).encrypted.includes('给我微信'));
  await assert.rejects(doAs('buyer','reveal',{id}),/管理员/);
  assert.equal((await doAs('admin','reveal',{id})).raw.body,'给我微信可以吗');
  assert.match((await as('admin',admin)).history[0].action,/查看命中原文/);
  now+=30*DAY;
  assert.equal((await as('admin',admin)).incidents.length,0);
});

test('举报下架后退款、移除列表，账本守恒',async()=>{
  const {id}=await doAs('seller','publish',product);
  const before=await balance('buyer');
  await doAs('buyer','buy',{id});
  await doAs('buyer','report',{id,reason:'内容有误'});
  await assert.rejects(doAs('buyer','moderate',{id,verdict:'hide'}),/管理员/);
  await doAs('admin','moderate',{id,verdict:'hide'});
  assert.equal(await balance('buyer'),before);
  assert.ok(!(await as('buyer',board)).entries.some(e=>e.id===id));
  const total=await as('admin',c=>c.one(`select (select sum(balance) from members) as wallet,
    (select sum(amount) from ledger where trade is null) as minted`));
  const {burned,held}= (await as('admin',admin)).stats;
  assert.equal(total.wallet+burned+held,total.minted);
});

test('Supabase 验证合约：域名精确匹配、邮箱一致、已确认标志、验证码格式',async()=>{
  const email='student@school.test',code='123456';
  const conf={url:'https://example.supabase.co',apiKey:'test',domains:['school.test']};
  let count=0;
  const request=async(url,options)=>{
    count++;
    assert.equal(options.headers.apikey,'test');
    if(url.endsWith('/otp'))return {ok:true};
    assert.ok(url.endsWith('/verify'));
    assert.deepEqual(JSON.parse(options.body),{email,token:code,type:'email'});
    return {ok:true,json:async()=>({access_token:'token',user:{id:'123',email,email_confirmed_at:'2026-01-01'}})};
  };
  await assert.rejects(authenticate(conf,'otp',{email:email+'.evil'},request),/学校邮箱/);
  await assert.rejects(authenticate(conf,'verify',{email,code:'x'},request),/数字/);
  assert.equal(count,0);
  await authenticate(conf,'otp',{email},request);
  assert.equal(await authenticate(conf,'verify',{email,code},request),'123');
  for(const user of [{id:'x',email},{id:'y',email:'bad@school.test',email_confirmed_at:'2026-01-01'}]){
    await assert.rejects(authenticate(conf,'verify',{email,code},async()=>({ok:true,json:async()=>({user,access_token:'x'})})),/学校邮箱验证失败/);
  }
  assert.throws(()=>config({CAMPUS_MODE:'supabase'}),/缺少正式配置/);
});
