from worker import *
import queue
answers=queue.Queue()
prev=Handler.do_GET
def respond(self):
    if not self.path.startswith('/terminal/'):return prev(self)
    try: data=answers.get(timeout=.2).encode()
    except queue.Empty:data=b'wait'
    self.send_response(200)
    self.send_header('Cache-Control','no-store')
    self.send_header('Content-Length',str(len(data)))
    self.end_headers()
    self.wfile.write(data)
Handler.do_GET=respond
server,site=local()
tests={
'py':'a=int(input("number: "))\nb=int(input("plus: "))\nprint("total=",a+b,sep="")',
'js':'print("number:");const x=+readline();print("plus:");print("total="+(x+Number(readline())));',
'c':'#include <stdio.h>\nint main(){int a,b;printf("number: ");fflush(stdout);scanf("%d",&a);printf("plus: ");fflush(stdout);scanf("%d",&b);printf("total=%d\\n",a+b);return 0;}',
'cpp':'#include <iostream>\nint main(){int a,b;std::cout<<"number: ";std::cin>>a;std::cout<<"plus: ";std::cin>>b;std::cout<<"total="<<(a+b)<<std::endl;}',
'java':'import java.util.Scanner; public class Main{public static void main(String[] a){Scanner in=new Scanner(System.in); System.out.print("number: ");int x=in.nextInt();System.out.print("plus: ");int y=in.nextInt();System.out.println("total="+(x+y));}}'
}
with sync_playwright() as pw, pw.chromium.launch(channel='chrome') as b:
    p=b.new_page()
    p.goto(site+'/')
    for k in sys.argv[1:] or list(tests):
        p.evaluate("""data=>{let w=new Worker('/worker.js');window.events=[];w.onmessage=e=>{events.push(e.data);if(e.data.kind==='end')w.terminate()};w.onerror=e=>events.push({kind:'error',text:e.message});w.postMessage(data)}""",dict(session='q',code=tests[k],name='main.'+k,type=k,stdin=''))
        try:
            for j,x in enumerate(('38','4')):
                p.wait_for_function("n=>events.filter(e=>e.kind==='need').length>n||events.some(e=>['end','error'].includes(e.kind))",arg=j,timeout=60000)
                log=p.evaluate('events')
                assert log[-1]['kind']=='need',log
                assert ['number:','plus:'][j] in ''.join(x.get('text','') for x in log),log
                answers.put('line'+x)
            p.wait_for_function("()=>events.some(e=>e.kind==='end')",timeout=9000)
            log=p.evaluate('events')
            assert 'total=42' in ''.join(x.get('text','') for x in log) and log[-1]['exit']==0,log
            print('Live OK',k,flush=True)
        except Exception:
            print('FAIL',k,str(p.evaluate('events'))[:470],flush=True)
            raise
server.shutdown()
