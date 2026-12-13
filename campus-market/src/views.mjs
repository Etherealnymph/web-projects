import {check} from './safety.mjs';
import {categories,dayOf} from './market.mjs';

export function info(cfg) {
  return {school:cfg.school,demo:cfg.demo,domains:cfg.domains,policy:cfg.policy,categories};
}
export async function board(c) {
  const me=await c.one('select nickname,balance from members where id=$1',c.uid);
  me.admin=c.cfg.admins.includes(c.uid);
  const entries=await c.all(`select e.id,e.title,e.summary,e.price,e.kind,e.status,e.category,e.tags,e.created,
    e.author=$1 as mine, m.nickname, exists(select 1 from favorites f where f.member=$1 and f.entry=e.id) as saved,
    exists(select 1 from trades t where t.entry=e.id and buyer=$1 and t.status<>'refunded') as bought,
    (select count(*)::int from trades t where t.entry=e.id and t.status<>'refunded') as sales,
    (select count(*)::int from entries k where k.parent=e.id and k.status='live') as comments,
    b.id as trade,b.status as stage,b.due,b.fee,b.seller=$1 as taken
    from entries e join members m on m.id=e.author left join trades b on e.kind='bounty' and e.id=b.entry
    where e.parent is null and (e.status='live' or e.author=$1 or b.seller=$1)
    order by e.created desc,e.id desc`,c.uid);
  const orders=await c.all(`select t.id,t.entry,t.gross,t.fee,t.status,t.reason,t.decision,t.due,t.created,
    t.buyer=$1 as buying,e.title,e.kind,e.status as visibility from trades t join entries e on e.id=t.entry
    where t.buyer=$1 or t.seller=$1 order by t.id desc`,c.uid);
  const ledger=await c.all('select id,action,amount,balance,day,trade,created from ledger where member=$1 order by id desc',c.uid);
  const today=ledger.filter(l=>l.day===dayOf(c.now));
  me.signed=today.some(l=>l.action==='签到奖励');
  me.charged=today.filter(l=>l.action==='模拟充值').reduce((s,l)=>s+l.amount,0);
  return {...info(c.cfg),me,entries,orders,ledger,now:c.now};
}

export async function detail(c,id) {
  const row=await c.one(`select e.*,m.nickname from entries e join members m on e.author=m.id where e.id=$1`,id);
  check(row && !row.parent,'找不到内容',404);
  const owner=row.author===c.uid;
  const trade=await c.one(`select * from trades where entry=$1 and
    ($3='bounty' or (buyer=$2 and status<>'refunded')) order by id desc limit 1`,id,c.uid,row.kind);
  const party=trade && [trade.buyer,trade.seller].includes(c.uid);
  check(row.status==='live'||owner||party,'无权查看',403);
  const comments=await c.all(`select e.id,e.body,m.nickname,e.created from entries e join members m on e.author=m.id
    where e.parent=$1 and status='live' order by e.id desc`,id);
  const locked=row.kind==='product' && row.price>0 && !owner && !trade;
  return {
    locked,comments,body:locked || (!owner && row.status!=='live')?'':row.kind==='product' && trade?trade.snapshot:row.body,
    delivery:party && row.kind==='bounty' && trade.status!=='refunded'?trade.snapshot:'',
    count:row.body.length
  };
}

export async function admin(c) {
  check(c.cfg.admins.includes(c.uid),'仅管理员可访问',403);
  const review=await c.all(`select e.id,e.kind,e.title,e.summary,e.body,e.category,e.tags,m.nickname from entries e
    join members m on m.id=e.author where e.status='review' order by e.id`);
  const disputes=await c.all(`select t.id,t.gross,t.fee,t.reason,t.snapshot,e.kind,e.title,e.body,e.summary,
    b.nickname as buyer,s.nickname as seller from trades t join entries e on e.id=t.entry
    join members b on b.id=t.buyer left join members s on s.id=t.seller where t.status='disputed'`);
  const flags=await c.all(`select f.id,f.entry,f.reason,e.title,e.body,e.summary,e.kind,e.tags,e.status
    from flags f join entries e on e.id=f.entry where not f.closed order by f.id`);
  const rules=await c.all('select * from rules order by id desc');
  const incidents=await c.all(`select i.id,i.created,i.scope,i.verdict,m.nickname from incidents i
    join members m on m.id=i.member order by i.id desc limit 300`);
  const history=await c.all(`select a.action,m.nickname,a.created from audit a
    join members m on m.id=a.member order by a.id desc limit 300`);
  const stats=await c.one(`select (select count(*)::int from members) as users,
    (select coalesce(sum(fee),0) from trades where status='paid') as burned,
    (select coalesce(sum(gross),0) from trades where status not in ('paid','refunded')) as held`);
  return {review,disputes,flags,rules,incidents,history,stats};
}
