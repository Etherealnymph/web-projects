import { readFileSync } from 'node:fs';
import { join } from 'node:path';

export async function connect(cfg) {
  let db, transaction, close;
  if (cfg.demo) {
    const {PGlite} = await import('@electric-sql/pglite');
    db = new PGlite(cfg.data === ':memory:' ? undefined : join(cfg.data,'pg'));
    await db.exec(readFileSync(new URL('../supabase/schema.sql',import.meta.url),'utf8'));
    transaction = fn => db.transaction(fn);
    close = () => db.close();
  } else {
    const {Pool,types} = (await import('pg')).default;
    types.setTypeParser(20, Number);
    const url = new URL(cfg.dbUrl);
    for (const k of url.searchParams.keys()) if (k.startsWith('ssl')) throw Error('请从 DATABASE_URL 移除 ssl 参数，驱动已强制校验证书');
    db = new Pool({connectionString:url.href, max:8, connectionTimeoutMillis:10000,
      ssl:{rejectUnauthorized:true,...(cfg.ca ? {ca:readFileSync(cfg.ca,'utf8')} : {})}});
    db.on('error',e=>console.error('空闲数据库连接中断',e.code));
    close = () => db.end();
    transaction = async fn => {
      const c = await db.connect();
      try {
        await c.query('begin');
        const result = await fn(c);
        await c.query('commit');
        return result;
      } catch(e) {
        await c.query('rollback');
        throw e;
      } finally { c.release(); }
    };
  }
  return {
    close,
    async tx(fn) {
      return transaction(async client => {
        const all = async (q,...p) => (await client.query(q,p)).rows;
        const one = async (...args) => (await all(...args))[0];
        await all('SET LOCAL search_path = zhiji, pg_catalog');
        // A single school shares one settlement lock across processes, including the timer.
        await all('SELECT pg_advisory_xact_lock(477103)');
        return fn({all,one});
      });
    }
  };
}
