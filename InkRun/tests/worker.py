import sys, threading, functools, time
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from playwright.sync_api import sync_playwright

class Handler(SimpleHTTPRequestHandler):
    def do_GET(self):
        if self.path=='/favicon.ico':
            self.send_response(204)
            self.end_headers()
            return
        super().do_GET()
    def log_message(self,*args): pass
    def handle(self):
        try: super().handle()
        except ConnectionError: pass

def local():
    server=ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Handler,directory='.work/assets'))
    threading.Thread(target=server.serve_forever,daemon=True).start()
    return server,'http://127.0.0.1:%d/'%server.server_port

execute="""data=>new Promise(resolve=>{
 const events=[];
 const worker=new Worker('/worker.js');
 const finish=()=>{worker.terminate();resolve(events)};
 const guard=setTimeout(()=>{events.push({kind:'timeout'});finish()},60000);
 worker.onerror=e=>{events.push({kind:'error',msg:e.message});clearTimeout(guard);finish()};
 worker.onmessage=e=>{events.push(e.data);if(e.data.kind==='end'){clearTimeout(guard);finish()}};
 worker.postMessage(data)
})"""
examples=[
 ('py','x=int(input())\nprint("中文",x*x)\n','7\n','中文 49',0),
 ('py','print(1/0)','', 'ZeroDivisionError',1),
 ('js','console.log("JS",Number(readline()) + 1)','9','JS 10',0),
 ('c','#include <stdio.h>\nint main(void){int n;scanf("%d",&n);printf("C 中文 %d\\n",n+100);return 0;}', '3\n','C 中文 103',0),
 ('c','int main() { return banana; }','','banana',1),
 ('cpp','#include <iostream>\nint main(){std::cout << "C++ 42" << std::endl;}', '', 'C++ 42',0)
]
if __name__=='__main__':
    server,site=local()
    failures=[]
    with sync_playwright() as pw:
        browser=pw.chromium.launch(channel='chrome',headless=True)
        page=browser.new_page()
        page.on("console",lambda msg:print(msg.type,msg.text[:150]) if msg.type=='error' else None)
        page.goto(site+'notices.txt')
        for typ,code,stdin,needle,rc in examples:
            if len(sys.argv)>1 and typ not in sys.argv[1:]:continue
            start=time.monotonic()
            events=page.evaluate(execute,dict(name='测试.'+typ,type=typ,code=code,stdin=stdin))
            out=''.join(e.get('text','') for e in events)
            print(typ,round(time.monotonic()-start,2),str(events)[:650],flush=True)
            if needle not in out or events[-1].get('exit')!=rc:failures.append(typ)
        browser.close()
    server.shutdown()
    assert not failures,failures

