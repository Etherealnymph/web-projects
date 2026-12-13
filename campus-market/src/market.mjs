import { randomBytes } from 'node:crypto';
import {check, field, compact, inspect, decrypt} from './safety.mjs';

export const categories=['选课攻略','升学保研','竞赛指南','实习就业','科研实验','校园生活','学习资料'];
export const HOUR=3600000, DAY=24*HOUR;
export const dayOf=ms=>new Date(ms+8*HOUR).toISOString().slice(0,10);
const blocked={error:'发布被拦截。请移除隐私、试卷、保密资料、站外链接或其他禁发内容。',status:422};
const feeFor=(c,price)=>Math.round(price*c.cfg.policy.bps/10000);
const requireAdmin=c=>check(c.cfg.admins.includes(c.uid),'需要管理员权限',403);
const audit=(c,action)=>c.all('insert into audit(member,action,created) values($1,$2,$3)',c.uid,action,c.now);
const nameOf={product:'商品',bounty:'悬赏',post:'帖子',comment:'评论'};

async function ledger(c,id,action,amount,trade=null) {
  const m=await c.one('update members set balance=balance+$1 where id=$2 and balance+$1>=0 returning balance',amount,id);
  check(m,'可用信息币不足，请先前往钱包');
  await c.all(`insert into ledger(member,action,trade,amount,balance,day,created)
    values($1,$2,$3,$4,$5,$6,$7)`,id,action,trade,amount,m.balance,dayOf(c.now),c.now);
}
export async function register(c,id,name='同学'+randomBytes(5).toString('hex')) {
  const saved=await c.one('insert into members(id,nickname,created) values($1,$2,$3) on conflict (id) do nothing returning id',id,name,c.now);
  if(saved) await ledger(c,id,'新生礼包',c.cfg.policy.welcome*100);
}
async function createTrade(c,e,bounty) {
  const t=await c.one(`insert into trades(entry,buyer,seller,gross,fee,status,snapshot,due,created)
    values($1,$2,$3,$4,$5,$6,$7,$8,$9) returning id`,e.id,c.uid,bounty?null:e.author,e.price,
    feeFor(c,e.price),bounty?'open':'held',bounty?'':e.body,bounty?null:c.now+DAY,c.now);
  await ledger(c,c.uid,bounty?'悬赏冻结':'购买经验',-e.price,t.id);
  if(bounty && e.status==='live') await startBounty(c,e.id);
}
async function startBounty(c,id) {
  await c.all("update trades set due=$1 where entry=$2 and status='open'",c.now+7*DAY,id);
}
async function finish(c,t,refund,decision) {
  check(!['paid','refunded'].includes(t.status),'交易已结束');
  if(refund) await ledger(c,t.buyer,'退回信息币',t.gross,t.id);
  else {
    check(t.seller && t.snapshot,'尚未交付');
    await ledger(c,t.seller,'交易收入',t.gross,t.id);
    if(t.fee) await ledger(c,t.seller,'平台抽成销毁',-t.fee,t.id);
  }
  await c.all('update trades set status=$1,due=null,decision=$2 where id=$3',refund?'refunded':'paid',decision,t.id);
}
export async function sweep(c) {
  const due=await c.all('select * from trades where due <= $1 order by id',c.now);
  for(const t of due) await finish(c,t,['open','working'].includes(t.status),'到期自动处理');
  await c.all('delete from sessions where expires <= $1',c.now);
  await c.all('delete from incidents where created <= $1',c.now-c.cfg.policy.days*DAY);
}

async function publish(c,p) {
  check(Object.hasOwn(nameOf,p.kind),'不支持的类型');
  const product=p.kind==='product', bounty=p.kind==='bounty', comment=p.kind==='comment';
  const price=product||bounty?p.price:0;
  check(Number.isSafeInteger(price) && price >= (bounty?1:0) && price <= (bounty?c.cfg.policy.bounty:c.cfg.policy.product),'请填写允许范围内的整数币值');
  let parent=null;
  if(comment) {
    parent=await c.one("select * from entries where id=$1 and status='live' and parent is null",p.parent);
    check(parent,'原内容不可用');
  }
  const category=comment?parent.category:p.category;
  check(categories.includes(category),'请选择有效分类');
  const tags=comment?[]:field(p.tags,'标签',60,0).split(/[,，、\s#]+/).filter(Boolean);
  check(tags.length<=5 && tags.every(x=>x.length<=12),'最多 5 个标签，每个不超过 12 字');
  const fields={
    title:comment?'':field(p.title,'标题',55,4),
    summary:product?field(p.summary,'预览',240,8):'',
    body:field(p.body,'正文',comment?500:10000,comment?1:product?30:8),
    tags:tags.join(' ')
  };
  const result=await inspect(c,nameOf[p.kind],fields);
  if(!result) return blocked;
  const {title,summary,body,tags:cleanTags}=result.cleaned;
  const status=result.manual || category==='科研实验'?'review':'live';
  const e=await c.one(`insert into entries(author,kind,parent,title,category,tags,summary,body,price,status,created)
    values($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11) returning *`,c.uid,p.kind,parent?.id??null,
    title,category,cleanTags.split(' ').filter(Boolean),summary,body,price*100,status,c.now);
  if(bounty) await createTrade(c,e,true);
  return {id:e.id,message:(status==='review'?'已提交人工审核':'发布成功')+(result.verdict==='替换'?'，敏感词已替换':'')};
}

async function deal(c,action,p) {
  const t=await c.one('select * from trades where id=$1',p.id);
  check(t,'交易不存在',404);
  const mine=t.buyer===c.uid, seller=t.seller===c.uid;
  if(action==='take'){
    check(!mine && t.status==='open' && t.due,'暂时无法接单');
    await c.all("update trades set status='working',seller=$1,due=$2 where id=$3",c.uid,c.now+2*DAY,t.id);
    return {message:'接单成功，请在 48 小时内交付'};
  }
  if(action==='cancel'){
    check(mine && t.status==='open','只有发布者可以在接单前取消');
    await finish(c,t,true,'发布者取消');
    await c.all("update entries set status='hidden' where id=$1",t.entry);
    return {message:'已取消，信息币已退回'};
  }
  if(action==='deliver'){
    check(seller && t.status==='working','无法交付',403);
    const r=await inspect(c,'悬赏交付',{body:field(p.body,'交付内容',10000,8)});
    if(!r) return blocked;
    await c.all("update trades set snapshot=$1,status='delivered',due=$2 where id=$3",r.cleaned.body,c.now+2*DAY,t.id);
    return {message:r.verdict==='替换'?'已替换敏感词并交付':'已交付，等待验收'};
  }
  if(action==='accept'){
    check(mine && t.status==='delivered','仅发布者可验收待确认的悬赏',403);
    await finish(c,t,false,'发布者验收通过');
    return {message:'验收通过，信息币已结算'};
  }
  if(action==='dispute'){
    check(mine && ['held','delivered'].includes(t.status),'不在申诉期内',403);
    const r=await inspect(c,'申诉',{reason:field(p.reason,'申诉原因',500,4)});
    if(!r) return blocked;
    await c.all("update trades set status='disputed',due=null,reason=$1 where id=$2",r.cleaned.reason,t.id);
    return {message:'结算已暂停，等待管理员仲裁'};
  }
  requireAdmin(c);
  check(!mine && !seller && t.status==='disputed','只能由无关管理员仲裁');
  check(['refund','pay'].includes(p.verdict),'请选择仲裁结果');
  const r=await inspect(c,'仲裁',{reason:field(p.reason,'仲裁说明',500,2)});
  if(!r) return blocked;
  await finish(c,t,p.verdict==='refund',r.cleaned.reason);
  await audit(c,'仲裁交易 #'+t.id+' '+p.verdict);
  return {message:'仲裁完成'};
}

async function moderate(c,id,verdict) {
  requireAdmin(c);
  const e=await c.one('select * from entries where id=$1',id);
  check(e && (verdict==='hide'?e.status==='live':e.status==='review'),'内容状态已变化');
  const status={approve:'live',reject:'rejected',hide:'hidden'}[verdict];
  check(status,'未知审核操作');
  await c.all('update entries set status=$1 where id=$2',status,id);
  if(status==='live' && e.kind==='bounty') await startBounty(c,id);
  if(status!=='live'){
    const frozen=await c.all("select * from trades where entry=$1 and status not in ('paid','refunded','disputed')",id);
    for(const t of frozen) {
      if(['working','delivered'].includes(t.status)) {
        await c.all("update trades set status='disputed',due=null,reason='悬赏下架，待人工处理' where id=$1",t.id);
      } else await finish(c,t,true,'内容未通过或已下架');
    }
    await c.all('update flags set closed=true where entry=$1',id);
  }
  await audit(c,verdict+' 内容 #'+id);
  return {message:'已处理'};
}

async function walletToday(c) {
  return c.one(`select coalesce(sum(amount) filter(where action='模拟充值'),0)::int as charged,
    count(*) filter(where action='签到奖励')::int as done from ledger where member=$1 and day=$2`,c.uid,dayOf(c.now));
}
export async function act(c,action,p={}) {
  if(action==='publish') return publish(c,p);
  if(['take','cancel','deliver','accept','dispute','resolve'].includes(action)) return deal(c,action,p);
  if(action==='moderate') return moderate(c,p.id,p.verdict);
  if(action==='nickname') {
    const r=await inspect(c,'昵称',{name:field(p.name,'昵称',16,2)});
    if(!r) return blocked;
    check(!r.manual && r.verdict==='通过' && /^[\p{L}\d_-]+$/u.test(r.cleaned.name),'请使用普通昵称，仅支持中英文、数字、下划线或短横线');
    await c.all('update members set nickname=$1 where id=$2',r.cleaned.name,c.uid);
    return {message:'昵称已更新'};
  }
  if(action==='sign' || action==='topup') {
    const {charged,done}=await walletToday(c);
    if(action==='sign'){
      check(!done,'今天已经签到过了');
      await ledger(c,c.uid,'签到奖励',c.cfg.policy.daily*100);
    } else {
      check(Number.isSafeInteger(p.amount) && p.amount>0 && charged+p.amount*100<=c.cfg.policy.topup*100,'金额无效或超出当日模拟充值上限');
      await ledger(c,c.uid,'模拟充值',p.amount*100);
    }
    return {message:'信息币已到账'};
  }
  if(['buy','favorite','report'].includes(action)){
    const e=await c.one("select * from entries where id=$1 and status='live'",p.id);
    check(e,'内容已下架',404);
    if(action==='buy'){
      check(e.kind==='product' && e.price>0 && e.author!==c.uid,'无需购买');
      check(!(await c.one("select id from trades where entry=$1 and buyer=$2 and status<>'refunded'",e.id,c.uid)),'已购买，请勿重复付款');
      await createTrade(c,e,false);
      return {message:'购买成功，正文已解锁'};
    }
    if(action==='favorite'){
      check(e.kind!=='comment','不能收藏评论');
      if(p.save) await c.all('insert into favorites values($1,$2) on conflict do nothing',c.uid,e.id);
      else await c.all('delete from favorites where member=$1 and entry=$2',c.uid,e.id);
      return {message:p.save?'已收藏':'已取消收藏'};
    }
    const r=await inspect(c,'举报',{reason:field(p.reason,'举报原因',500,2)});
    if(!r) return blocked;
    await c.all('insert into flags(member,entry,reason,created) values($1,$2,$3,$4)',c.uid,e.id,r.cleaned.reason,c.now);
    return {message:'举报已提交'};
  }
  requireAdmin(c);
  if(action==='dismiss') {
    await c.all('update flags set closed=true where id=$1',p.id);
    await audit(c,'忽略举报 #'+p.id);
  } else if(action==='rule') {
    check(['white','black','mask'].includes(p.kind),'请选择规则类型');
    const word=compact(field(p.word,'词语',32));
    check(word.length>0,'词语无效');
    await c.all('insert into rules(kind,word) values($1,$2)',p.kind,word);
    await audit(c,'新增规则 '+p.kind);
  } else if(action==='removeRule') {
    await c.all('delete from rules where id=$1',p.id);
    await audit(c,'移除规则 #'+p.id);
  } else if(action==='reveal'){
    const row=await c.one('select encrypted from incidents where id=$1',p.id);
    check(row,'日志不存在或已过期');
    const raw=decrypt(c.cfg.key,row.encrypted);
    await audit(c,'查看命中原文 #'+p.id);
    return {raw};
  } else throw new Error('未知操作');
  return {message:'操作成功'};
}
