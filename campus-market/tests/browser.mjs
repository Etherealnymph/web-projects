import {chromium} from 'playwright-core';
import {existsSync,mkdirSync} from 'node:fs';
import assert from 'node:assert/strict';
import {application} from '../server.mjs';
import {config} from '../src/config.mjs';
import {connect} from '../src/db.mjs';
const cfg=config({CAMPUS_DATA:':memory:',PORT:8398});
const app=await application(cfg);
await new Promise((ok,no)=>app.server.once('error',no).listen(0,cfg.host,ok));
cfg.port=app.server.address().port;
const executablePath=[process.env.BROWSER_PATH,'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe','/usr/bin/chromium','/usr/bin/google-chrome'].find(x=>x&&existsSync(x));
const errors=[];
let browser,p;
try {
  browser=await chromium.launch({executablePath,headless:true});
  p=await browser.newPage({viewport:{width:1440,height:950}});
  p.setDefaultTimeout(5500);
  p.on('pageerror',err=>errors.push(err.message));
  p.on('response',res=>{if(!res.ok()) errors.push(res.status()+' '+res.url())});
  await p.goto('http://127.0.0.1:'+cfg.port+'/');
  const btn=name=>p.getByRole('button',{name,exact:true}).first();
  const click=async name=>btn(name).click();
  const show=async s=>p.getByText(s,{exact:false}).first().waitFor();
  const grab=async name=>p.screenshot({path:'test-results/'+name+'.png'});
  await show('发现经验');await grab('desktop');
  for (const width of [1280,1024,800,768,430,390,360]) {
    await p.setViewportSize({width,height:844});
    assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),width);
    if(width===390) await grab('mobile');
    if(width===1024) await grab('tablet');
  }
  await click('选课避坑');
  await show('2 条');
  await click('清除');
  await click('比价');
  await p.locator('.card .stretch').nth(0).click();
  await p.locator('.card .stretch').nth(1).click();
  await click('开始比价');
  await show('组内最低价');
  assert.equal(await p.locator('.comparisons article').count(),2);
  await click('关闭');await click('退出比价');
  await click('价格');
  assert.equal(await p.locator('.card .price').first().innerText(),'免费');
  await click('最新');
  await p.locator('.card .stretch').first().click();
  await show('内容预览');
  await grab('detail');
  await click('8 币解锁');
  await p.locator('dialog button[data-do=confirm]').click();
  await show('先把必修课');await click('关闭');
  await p.locator('.balance').click();await show('新生礼包');
  await click('签到 +2');await show('今日已签到');
  await click('模拟充值');await click('确认模拟充值');await show('今日已模拟充值 30');
  await p.setViewportSize({width:1360,height:870});
  await click('悬赏大厅');await p.locator('.feed .stretch').first().click();
  await p.locator('[data-do=take]').click();await p.locator('[data-do=confirm]').click();
  await click('提交交付');await p.locator('textarea').fill('先安排基础课，再按周复盘，逐月补齐材料。');
  await click('确认提交交付');await show('等待验收');
  await click('账号与设置');await click('舟舟');await show('发现经验');
  await click('个人中心');await click('查看详情');await show('逐月补齐材料');
  await p.locator('dialog [data-do=accept]').click();await p.locator('[data-do=confirm]').click();await show('已结算');
  await click('发布');await p.locator('input[name=title]').fill('我在实验室学习的读书方法');
  await p.locator('textarea[name=summary]').fill('整理了一份有用的阅读顺序');
  await p.locator('textarea[name=body]').fill('先按摘要确认研究方向，再按图表理解核心结果，最后梳理可以复用的方法和流程。');
  await click('确认发布经验商品');await show('待审核');
  await click('账号与设置');await click('知集小管家');await show('发现经验');
  await click('账号与设置');await click('管理后台');await show('我在实验室学习的读书方法');
  await click('同意发布');await show('暂无记录');
  assert.deepEqual(errors,[]);
  // Exercise the real HTTP authentication flow without a live school mailbox or cloud database.
  const authCfg={...cfg,demo:false,domains:['students.example.edu'],admins:['uuid-admin'],
    url:'https://example.supabase.co',apiKey:'test'};
  let sends=0;
  const mock=async(url,opt)=>{
    const payload=JSON.parse(opt.body);
    if(url.endsWith('/otp')){sends++;return {ok:true}}
    return {ok:payload.token==='698251',json:async()=>({access_token:'server-only',
      user:{id:'uuid-student',email:payload.email,email_confirmed_at:'2026-12-01'}})};
  };
  const school=await application(authCfg,Date.now,mock,()=>connect(cfg));
  try {
    await new Promise((ok,no)=>school.server.once('error',no).listen(0,cfg.host,ok));
    authCfg.port=school.server.address().port;
    const url='http://127.0.0.1:'+authCfg.port;
    const u=await browser.newPage({viewport:{width:390,height:844}});
    u.setDefaultTimeout(5000);
    const post=(data)=>u.request.post(url+'/api',{data});
    await u.goto(url);
    assert.equal((await post({action:'demo',account:'admin'})).status(),403);
    assert.equal((await post({action:'publish'})).status(),401);
    assert.equal((await u.request.get(url+'/src/config.mjs')).status(),404);
    const email=u.locator('input[name=email]');
    const send=u.getByRole('button',{name:'发送验证码'});
    await email.fill('test@students.example.edu.other');
    await send.click();
    await u.getByText('请使用指定的学校邮箱').waitFor();
    assert.equal(sends,0);
    await email.fill('test@students.example.edu');
    await send.click();
    await u.getByText('重新发送').waitFor();
    assert.equal(sends,1);
    await u.locator('input[name=code]').fill('698251');
    await u.getByRole('button',{name:'验证并登录'}).click();
    await u.getByText('发现经验').waitFor();
    const profile=await (await post({action:'board'})).json();
    assert.equal(profile.me.balance,3000);
    assert.equal(profile.me.admin,false);
    assert.equal(profile.accounts,undefined);
    assert.equal((await post({action:'admin'})).status(),403);
    await u.getByRole('button',{name:'账号与设置'}).click();
    await u.getByRole('button',{name:'退出登录'}).click();
    await u.getByText('学校邮箱登录').waitFor();
    assert.equal((await (await post({action:'board'})).json()).me,undefined);
    await u.close();
  }finally{await school.close()}
  console.log('桌面及手机交互检查通过');
} catch(e) {
  console.error(errors);
  if(p){
    mkdirSync('test-results',{recursive:true});
    await p.screenshot({path:'test-results/error.png'});
    console.error((await p.locator('body').innerText()).slice(-600));
  }
  throw e;
} finally{
  await browser?.close();await app.close();
}
