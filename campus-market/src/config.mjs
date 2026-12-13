import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { homedir } from 'node:os';
import { randomBytes } from 'node:crypto';

export const home = join(process.env.LOCALAPPDATA || join(homedir(),'.local','share'), 'zhiji-market');
const configFile = join(home, 'config.env');
if (existsSync(configFile)) process.loadEnvFile(configFile);

export function config(env = process.env) {
  const demo = (env.CAMPUS_MODE || 'demo') === 'demo';
  if (!demo && env.CAMPUS_MODE !== 'supabase') throw Error('CAMPUS_MODE 应为 demo 或 supabase');
  function number(name, fallback, min, max) {
    const n = Number(env[name] ?? fallback);
    if (!Number.isSafeInteger(n) || n < min || n > max) throw Error('无效设置 ' + name);
    return n;
  }
  const port = number('PORT',8317,1,65535);
  const data = env.CAMPUS_DATA || join(home, 'demo');
  let key;
  if (demo) {
    if (data === ':memory:') key = randomBytes(32);
    else {
      mkdirSync(data,{recursive:true,mode:0o700});
      const file = join(data,'audit.key');
      if (!existsSync(file)) writeFileSync(file, randomBytes(32), {mode:0o600,flag:'wx'});
      key = readFileSync(file);
    }
  } else {
    for (const v of ['SCHOOL_NAME','SCHOOL_DOMAINS','SUPABASE_URL','SUPABASE_PUBLISHABLE_KEY','DATABASE_URL','LOG_KEY']) {
      if (!env[v]?.trim()) throw Error('缺少正式配置 ' + v);
    }
    key = Buffer.from(env.LOG_KEY,'base64');
    if (new URL(env.SUPABASE_URL).protocol !== 'https:') throw Error('Supabase 需要 HTTPS');
    if (env.PUBLIC_ORIGIN && !/^https:\/\/[^/]+$/.test(env.PUBLIC_ORIGIN)) throw Error('PUBLIC_ORIGIN 需要 HTTPS 且无尾斜杠');
    if (env.HOST && env.HOST !== '127.0.0.1' && !env.PUBLIC_ORIGIN) throw Error('对外服务需设置 PUBLIC_ORIGIN');
  }
  if (key.length !== 32) throw Error('LOG_KEY 需要 32 字节随机密钥的 Base64 编码');
  const list = s => (s || '').toLowerCase().split(',').map(x => x.trim()).filter(Boolean);
  return {
    demo, port, data, key, host:demo ? '127.0.0.1' : env.HOST || '127.0.0.1',
    origin:demo ? '' : env.PUBLIC_ORIGIN, school:env.SCHOOL_NAME || '南川大学',
    domains:list(env.SCHOOL_DOMAINS), admins:demo ? ['admin'] : list(env.ADMIN_IDS),
    url:env.SUPABASE_URL?.replace(/\/$/,''), apiKey:env.SUPABASE_PUBLISHABLE_KEY,
    dbUrl:env.DATABASE_URL, ca:env.PG_CA_FILE,
    policy:{
      bps:number('FEE_BPS',500,0,9900), welcome:number('WELCOME',30,0,10000),
      daily:number('DAILY',2,1,100), topup:number('TOPUP_LIMIT',100,1,10000),
      product:number('PRODUCT_MAX',100,1,10000), bounty:number('BOUNTY_MAX',300,1,10000),
      days:number('LOG_DAYS',30,1,365)
    }
  };
}
