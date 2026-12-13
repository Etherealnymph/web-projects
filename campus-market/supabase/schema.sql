-- Run on a dedicated Supabase database with the backend database role.
-- Never expose this schema via PostgREST.
create schema if not exists zhiji;
revoke all on schema zhiji from public;
set search_path = zhiji;
create table if not exists members (
  id text primary key, nickname text not null unique,
  balance integer not null default 0 check (balance >= 0), created bigint not null
);
create table if not exists sessions (
  digest text primary key, member text not null references members, expires bigint not null
);
create table if not exists entries (
  id serial primary key, author text not null references members,
  kind text not null check (kind in ('product','bounty','post','comment')),
  parent integer references entries, title text not null, category text not null,
  tags text[] not null, summary text not null, body text not null,
  price integer not null check (price >= 0),
  status text not null check (status in ('review','live','hidden','rejected')),
  created bigint not null
);
create table if not exists favorites (
  member text references members, entry integer references entries,
  primary key (member,entry)
);
create table if not exists trades (
  id serial primary key, entry integer not null references entries,
  buyer text not null references members, seller text references members,
  gross integer not null check (gross > 0), fee integer not null check (fee >= 0 and fee < gross),
  status text not null check (status in ('open','working','delivered','held','disputed','paid','refunded')),
  snapshot text not null default '', reason text not null default '', decision text not null default '',
  due bigint, created bigint not null, check (buyer <> seller)
);
create unique index if not exists unique_purchase on trades(entry,buyer) where status <> 'refunded';
create index if not exists deadlines on trades(due) where due is not null;
create table if not exists ledger (
  id serial primary key, member text not null references members, trade integer references trades,
  action text not null, amount integer not null, balance integer not null check (balance >= 0),
  day text not null, created bigint not null
);
create index if not exists member_ledger on ledger(member,day);
create unique index if not exists once_daily on ledger(member,day) where action='签到奖励';
create table if not exists rules (
  id serial primary key, kind text not null check (kind in ('white','black','mask')),
  word text not null unique
);
create table if not exists flags (
  id serial primary key, member text not null references members,
  entry integer not null references entries, reason text not null,
  closed boolean default false, created bigint not null
);
create unique index if not exists flag_once on flags(member,entry) where not closed;
create table if not exists incidents (
  id serial primary key, member text not null references members, scope text not null,
  verdict text not null, encrypted text not null, created bigint not null
);
create table if not exists audit (
  id serial primary key, member text not null references members, action text not null, created bigint not null
);
create table if not exists migrations (version integer primary key);
with first_install as (
  insert into migrations(version) values(1) on conflict do nothing returning version
)
insert into rules(kind,word)
select kind,word from (values
 ('mask','微信'),('mask','加群'),('mask','傻瓜'),('mask','私聊'),
 ('white','微信公众号'),('white','微信小程序'),
 ('black','代考'),('black','代写论文'),('black','买卖账号')
) as defaults(kind,word) where exists(select 1 from first_install)
on conflict (word) do nothing;
revoke all on all tables in schema zhiji from public;
revoke all on all sequences in schema zhiji from public;
reset search_path;
