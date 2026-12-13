import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {pathToFileURL} from 'node:url';
import {spawn} from 'node:child_process';
import {config} from './src/config.mjs';
import {connect} from './src/db.mjs';
import {categories,register,act,sweep} from './src/market.mjs';
import {info,board,detail,admin} from './src/views.mjs';
import {authenticate,issue,digest} from './src/auth.mjs';
import {check,Problem} from './src/safety.mjs';

const mime={html:'text/html',js:'text/javascript',css:'text/css',svg:'image/svg+xml'};
const files=['index.html','app.js','art.js','style.css','campus.svg','logo.svg'];
async function input(req) {
  check(req.headers['content-type']?.split(';')[0]==='application/json','需要 JSON 请求',415);
  let length=0; const parts=[];
  for await(const chunk of req) {
    length+=chunk.length;
    check(length<=65536,'内容太长',413);
    parts.push(chunk);
  }
  try {
    const data=JSON.parse(Buffer.concat(parts).toString('utf8'));
    if(data && typeof data==='object' && !Array.isArray(data)) return data;
  } catch {}
  throw new Problem('JSON 格式有误');
}
export async function application(cfg=config(),clock=Date.now,authRequest=fetch,database=connect) {
  const db=await database(cfg);
  const {accounts,seed}=cfg.demo?await import('./src/seed.mjs'):{};
  const limits=new Map();
  const limit=(key,max,ms)=>{
    const now=clock();
    const item=limits.get(key);
    if(!item || item.until<=now) limits.set(key,{hits:1,until:now+ms});
    else check(++item.hits<=max,'操作过于频繁，请稍后重试',429);
  };
  const maintenance=()=>db.tx(q=>sweep({...q,cfg,now:clock()}));
  if(cfg.demo) await db.tx(q=>seed({...q,cfg,categories,now:clock()}));
  await maintenance();
  const timer=setInterval(()=>{
    for(const [key,v] of limits) if(v.until<=clock()) limits.delete(key);
    maintenance().catch(e=>console.error('清理或到期结算失败',e.code));
  },60000);
  timer.unref();
  const server=createServer(async(req,res)=>{
    res.setHeader('Content-Security-Policy',"default-src 'self'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'; form-action 'self'");
    res.setHeader('X-Content-Type-Options','nosniff');
    res.setHeader('Referrer-Policy','no-referrer');
    res.setHeader('Cache-Control','no-store');
    const json=(status,v)=>{
      res.writeHead(status,{'Content-Type':'application/json; charset=utf-8'});
      res.end(JSON.stringify(v));
    };
    try {
      const host=req.headers.host;
      const allowed=cfg.origin?[new URL(cfg.origin).host]:['localhost:'+cfg.port,'127.0.0.1:'+cfg.port];
      check(allowed.includes(host),'无效主机',403);
      if(req.method==='GET') {
        const file=req.url==='/'?'index.html':req.url.slice(1);
        check(files.includes(file),'页面不存在',404);
        const bytes=await readFile(new URL('./public/'+file,import.meta.url));
        res.writeHead(200,{'Content-Type':mime[file.split('.').pop()]+'; charset=utf-8'});
        res.end(bytes); return;
      }
      check(req.method==='POST' && req.url==='/api','未知接口',404);
      check(!req.headers.origin || req.headers.origin===(cfg.origin || 'http://'+host),'请从本站发起操作',403);
      const p=await input(req), action=p.action;
      const ip=req.socket.remoteAddress;
      limit('all:'+ip,400,60000);
      const hash=digest(req.headers.cookie?.match(/(?:^|;\s*)zhi=([a-f0-9]{64})/)?.[1]||'');
      let loginId;
      if(action==='otp'||action==='verify'){
        limit('email:'+ip,30,60000);
        limit('addr:'+digest(String(p.email).trim().toLowerCase()),10,60000);
        loginId=await authenticate(cfg,action,p,authRequest);
        if(action==='otp') return json(200,{message:'验证码已发送，请查收学校邮件'});
      }
      if(action==='demo'){
        check(cfg.demo && Object.hasOwn(accounts,p.account),'演示账号不可用',403);
        loginId=p.account;
      }
      if(p.id!==undefined) check(Number.isSafeInteger(p.id) && p.id>0,'编号无效');
      if(p.parent!==undefined) check(Number.isSafeInteger(p.parent) && p.parent>0,'关联编号无效');
      const result=await db.tx(async q=>{
        const c={...q,cfg,hash,now:clock()};
        await sweep(c);
        if(loginId) {
          await register(c,loginId);
          return {token:await issue(c,loginId)};
        }
        if(action==='logout'){
          await q.all('delete from sessions where digest=$1',hash);
          return {token:''};
        }
        c.uid=(await q.one('select member from sessions where digest=$1',hash))?.member;
        if(!c.uid && action==='board') return {...info(cfg),accounts};
        check(c.uid,'请重新登录',401);
        if(action==='board') return {...await board(c),accounts};
        if(action==='detail') return detail(c,p.id);
        if(action==='admin') return admin(c);
        limit('writes:'+c.uid,60,60000);
        return act(c,action,p);
      });
      if(result.token!==undefined) {
        res.setHeader('Set-Cookie','zhi='+result.token+'; Path=/; HttpOnly; SameSite=Strict; Max-Age='+
          (result.token?43200:0)+(cfg.origin?'; Secure':''));
        return json(200,{ok:true});
      }
      json(result.status||200,result);
    } catch(e) {
      if(e instanceof Problem) return json(e.status,{error:e.message});
      if(e.code==='23505') return json(409,{error:'已存在相同记录，请勿重复操作'});
      console.error('请求失败',e.code||e.name);
      json(500,{error:'服务暂时不可用，请稍后重试'});
    }
  });
  return {server,db,close:async()=>{
    clearInterval(timer);
    if(server.listening) await new Promise(resolve=>server.close(resolve));
    await db.close();
  }};
}
if(process.argv[1] && import.meta.url===pathToFileURL(process.argv[1]).href) {
  const cfg=config();
  const app=await application(cfg);
  app.server.listen(cfg.port,cfg.host,()=>{
    const url=cfg.origin||'http://127.0.0.1:'+cfg.port;
    console.log('知集 · '+(cfg.demo?'本地演示':'Supabase')+'  '+url);
    if(cfg.demo) console.log('演示数据目录 '+cfg.data);
    if(process.argv.includes('--open') && process.platform==='win32')
      spawn('rundll32.exe',['url.dll,FileProtocolHandler',url],{detached:true,stdio:'ignore'}).unref();
  });
  for(const sig of ['SIGINT','SIGTERM']) process.once(sig,async()=>{await app.close(); process.exit(0)});
}
