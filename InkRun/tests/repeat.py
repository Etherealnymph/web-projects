"""Repeated C runs must pick up new stdin and changed source without retaining output."""
from worker import local, sync_playwright

def check(page):
    events=page.evaluate("""async () => {
      const worker=new Worker('/worker.js');
      function run(n,input){
        const code='#include <stdio.h>\\nint main(void){int x;scanf("%d",&x);printf("%d",x*'+n+');return 0;}';
        return new Promise((resolve,reject)=>{
          const t=performance.now(); let output='';
          const timer=setTimeout(()=>reject(new Error('timeout')),60000);
          worker.onmessage=({data})=>{
            if(data.kind==='out')output+=data.text;
            if(data.kind==='end'){clearTimeout(timer);resolve({output,rc:data.exit,ms:Math.round(performance.now()-t)})}
          };
          worker.onerror=e=>reject(new Error(e.message));
          worker.postMessage({type:'c',name:'test.c',code,stdin:input+'\\n'});
        });
      }
      const result=[await run(3,'2'),await run(3,'11'),await run(4,'11')];
      worker.terminate();
      return result;
    }""")
    print(events,flush=True)
    assert [(e['output'],e['rc']) for e in events]==[('6',0),('33',0),('44',0)]

if __name__=='__main__':
    server,site=local()
    with sync_playwright() as p:
        b=p.chromium.launch(channel='chrome',headless=True)
        page=b.new_page()
        page.goto(site+'notices.txt')
        check(page)
        b.close()
    server.shutdown()
