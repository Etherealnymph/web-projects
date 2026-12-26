"""Cold Chrome startup under a loopback static server, without cache or a user profile."""
from contextlib import ExitStack
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from statistics import median
from threading import Thread
import argparse, json
from playwright.sync_api import sync_playwright

class Static(SimpleHTTPRequestHandler):
    def log_message(self,*args):pass

# Observe useful controls and real draw calls, not the loader or DOMContentLoaded.
PROBE="""(()=>{
  window.cold={}
  const measure=()=>{
    const action=document.querySelector('#action')
    if(!cold.controls&&action?.onclick&&action.textContent&&!action.closest('[inert]')&&action.offsetWidth)
      cold.controls=performance.now()
    if(!cold.controls)requestAnimationFrame(measure)
  }
  requestAnimationFrame(measure)
  const get=HTMLCanvasElement.prototype.getContext
  HTMLCanvasElement.prototype.getContext=function(...args){
    const main=this.id==='view'&&args[0].startsWith('webgl')&&!cold.gl
    if(main)cold.gl=performance.now()
    const ctx=get.apply(this,args)
    if(main&&ctx){
      cold.context=performance.now()
      const fn=ctx.drawElements
      ctx.drawElements=function(...args){
        const result=fn.apply(this,args)
        if(!cold.draw){
          cold.draw=performance.now()
          requestAnimationFrame(()=>cold.frame=performance.now())
        }
        return result
      }
    }
    return ctx
  }
})()"""

def trial(browser,url,phone,slow):
    context=browser.new_context(viewport=dict(width=390,height=844) if phone else dict(width=1366,height=768),
                                device_scale_factor=2 if phone else 1,is_mobile=phone,has_touch=phone)
    p=context.new_page()
    problems=[]
    p.on('pageerror',lambda err:problems.append(str(err)))
    c=context.new_cdp_session(p)
    c.send('Network.enable')
    c.send('Network.setCacheDisabled',{'cacheDisabled':True})
    if slow:
        c.send('Network.emulateNetworkConditions',dict(offline=False,latency=100 if phone else 50,
            downloadThroughput=(4 if phone else 10)*125000,uploadThroughput=500000))
    if phone:c.send('Emulation.setCPUThrottlingRate',dict(rate=4))
    p.add_init_script(PROBE)
    p.goto(url,wait_until='commit')
    p.wait_for_function('cold.frame&&cold.controls&&lab&&!lab.plan&&near')
    row=p.evaluate("""()=>{
      const r=performance.getEntriesByType('resource')
      const paint=performance.getEntriesByName('first-contentful-paint')[0]?.startTime
      return {...cold,paint,requests:r.length,bytes:r.reduce((s,x)=>s+x.encodedBodySize,0),
        last:Math.max(...r.map(x=>x.responseEnd)),lastJS:r.filter(x=>x.name.includes('.js')).sort((a,b)=>b.responseEnd-a.responseEnd)[0].name.split('/').pop()}
    }""")
    p.click('#action')
    p.wait_for_selector('#breaker')
    assert not problems,problems
    context.close()
    return {k:round(v) if isinstance(v,float) else v for k,v in row.items()}

def main():
    args=argparse.ArgumentParser()
    args.add_argument('root',nargs='?',type=Path,default=Path(__file__).resolve().parents[2])
    args.add_argument('--repeat',type=int,default=1)
    args.add_argument('--local',action='store_true')
    args.add_argument('--compare',type=Path,help='Parent of an older hemt/ for paired measurements')
    opt=args.parse_args()
    # Same open browser, new empty browser context and disabled cache each trial.
    # Alternate order so shader / process warmup does not always favour the same build.
    with ExitStack() as stack, sync_playwright() as pw:
        builds=[('current',opt.root)]
        if opt.compare:builds.insert(0,('previous',opt.compare))
        urls={}
        samples={}
        for name,path in builds:
            server=stack.enter_context(ThreadingHTTPServer(('127.0.0.1',0),partial(Static,directory=str(path))))
            Thread(target=server.serve_forever,daemon=True).start()
            stack.callback(server.shutdown)
            urls[name]='http://127.0.0.1:%d/hemt/'%server.server_port
        browser=pw.chromium.launch(channel='chrome')
        print('Chrome',browser.version,'· cache disabled · ms · local' if opt.local else '· cache disabled · ms · 10 / 4 Mbps')
        for i in range(opt.repeat):
            for phone in (False,True):
                device='phone' if phone else 'desktop'
                for name in (reversed(urls) if i%2 else urls):
                    result=trial(browser,urls[name],phone,not opt.local)
                    samples.setdefault((device,name),[]).append(result)
                    print(device,name,json.dumps(result),flush=True)
        browser.close()
        for key,rows in samples.items():
            print(*key,'median', {k:median(row[k] for row in rows) for k in ['controls','frame','bytes']})

if __name__=='__main__':main()
