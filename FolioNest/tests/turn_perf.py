"""A local, repeatable frame-time probe for drag/settle. No timing gate depends on the host's refresh rate."""
from stage import *
import statistics,json

probe="""async()=>{
 const area=document.querySelector('.leafStage'),box=area.getBoundingClientRect();
 const next=()=>new Promise(requestAnimationFrame);
 let times=[],first=[],n=0,held=0,moved=false;
 const e=(kind,dx)=>area.dispatchEvent(new PointerEvent('pointer'+kind,{pointerId:17,pointerType:'touch',
    isPrimary:true,button:0,buttons:kind==='up'?0:1,bubbles:true,cancelable:true,
    clientX:box.left+box.width*(.9-dx),clientY:box.top+box.height*.69}));
 const origin=document.querySelector('.words'),x0=origin.getBoundingClientRect().left;
 for(let i=0;i<8;i++){
   e('down',0);
   const before=await next();
   let prior=before, start=performance.now();
   for(let k=1;k<=25;k++){
      e('move',.56*Math.sin(k/26*Math.PI));
      if(k===1)first.push(performance.now()-start);
      const t=await next();
      if(k>1)times.push(t-prior);
      if(k===13&&origin.style.clipPath)held++;
      if(k===13&&(origin.getBoundingClientRect().left!==x0||origin.scrollLeft!==0))moved=true;
      prior=t;n++;
   }
   e('move',0);e('up',0);await next();await next();
 }
 return {times,first,held,n,moved,remains:document.querySelectorAll('.paperFold').length,
   scroll:origin.scrollLeft,nodes:document.querySelectorAll('*').length,
   retained:document.querySelectorAll('.turnCopy').length}
}"""
def snapshot(s):
    return {a['name']:a['value'] for a in s.send('Performance.getMetrics')['metrics']}
with browser() as (b,url):
    p=page(b,390,844,'light',True)
    p.add_init_script("localStorage.folioLook=JSON.stringify({flip:'curl',paper:'warm'})")
    p.goto(url+'FolioNest/')
    p.click('.shelfTop .main')
    with p.expect_file_chooser() as c:p.click('dialog .actions button')
    text='\n'.join('第%d章 岛屿\n'%n+('沿着海边的石阶往东走，\n可以见到航船归港。\n'*80) for n in range(1,100))
    c.value.set_files(dict(name='群岛.txt',mimeType='text/plain',buffer=text.encode()))
    p.locator('.bookCard').filter(has_text='群岛').first.click()
    p.wait_for_selector('.flowPage p');p.wait_for_timeout(1350)
    s=p.context.new_cdp_session(p);s.send('Performance.enable')
    speed=int(sys.argv[1]) if len(sys.argv)>1 else 4
    s.send('Emulation.setCPUThrottlingRate',{'rate':speed})
    start=snapshot(s);result=p.evaluate(probe);end=snapshot(s)
    assert result['n']==200 and result['held']==8 and not result['moved'] and not result['remains'] and not result['scroll']
    assert result['retained']<=1 and not p.errors,(result,p.errors)
    times=sorted(result.pop('times'));first=result.pop('first')
    print('CPU x',speed,'200 moves',json.dumps(result))
    print('drag ms median',round(statistics.median(times),2),'p95',round(times[int(len(times)*.95)],2),
        'over 33ms',sum(v>33.4 for v in times),'prepare ms',round(statistics.median(first),2))
    print('cost', {k:round(end[k]-start[k],3) for k in ('LayoutCount','RecalcStyleCount','LayoutDuration','RecalcStyleDuration','ScriptDuration','TaskDuration')})

