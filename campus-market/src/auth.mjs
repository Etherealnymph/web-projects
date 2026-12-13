import { randomBytes,createHash } from 'node:crypto';
import {check,field} from './safety.mjs';

export const digest = token=>createHash('sha256').update(token).digest('hex');
export async function authenticate(cfg,action,input,request=fetch) {
  check(!cfg.demo,'演示模式不发送邮件');
  const email=field(input.email,'邮箱',254).toLowerCase();
  check(/^[a-z0-9._-]+@[a-z0-9.-]+$/.test(email) && cfg.domains.includes(email.split('@')[1]),'请使用指定的学校邮箱');
  const verify=action==='verify';
  if(verify) check(typeof input.code==='string' && /^\d{6,10}$/.test(input.code),'请输入邮件中的数字验证码');
  const resp=await request(cfg.url+'/auth/v1/'+(verify?'verify':'otp'),{
    method:'POST',headers:{'Content-Type':'application/json',apikey:cfg.apiKey},
    body:JSON.stringify(verify?{email,token:input.code,type:'email'}:{email,create_user:true}),
    signal:AbortSignal.timeout(12000)
  });
  check(resp.ok,resp.status===429?'操作频繁，请稍后再试':verify?'验证码错误或已过期':'邮件发送失败，请检查邮件服务设置',403);
  if(!verify) return null;
  const {user,access_token}=await resp.json();
  check(access_token && user?.id && user.email_confirmed_at && user.email?.toLowerCase()===email,'学校邮箱验证失败',403);
  return user.id;
}
export async function issue(ctx,id) {
  const token=randomBytes(32).toString('hex');
  await ctx.all('delete from sessions where digest=$1',ctx.hash);
  await ctx.all('insert into sessions values($1,$2,$3)',digest(token),id,ctx.now+12*3600000);
  return token;
}
