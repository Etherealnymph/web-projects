"""Single-batch loopback dashboard. API actions cannot supply programs or file paths."""
from http.server import HTTPServer,BaseHTTPRequestHandler
from pathlib import Path
from concurrent.futures import ThreadPoolExecutor
import secrets
import subprocess
import json
import sys
import csv
import threading


def serve(args,query,guest_cmd,read_window):
    token=secrets.token_urlsafe(32)
    base=Path(__file__).parent
    output=args.output
    report=output.with_name(output.name+"-report")
    prefix=[sys.executable,'bridge.py','--node',args.node]
    worker=ThreadPoolExecutor(max_workers=1)
    task=None
    def command(action):
        if action=='resume':
            cli=['resume',args.name,'--workers',str(args.workers)]
        elif action=='submit' and args.batch:
            cli=['submit',args.name,str(args.batch),'--workers',str(args.workers)]
            if args.model:
                cli.extend(['--model',str(args.model)])
        elif action=='fetch':
            cli=['fetch',args.name,str(output)]
        elif action=='report':
            cli=['report',str(output),str(report)]
        else:
            raise ValueError('Action unavailable')
        result=subprocess.run(prefix+cli,stdout=subprocess.PIPE,stderr=subprocess.STDOUT)
        return {'action':action,'exit':result.returncode,'message':result.stdout.decode(errors='replace')[-550:]}

    def api(payload):
        nonlocal task
        action=payload.get("action")
        if action=="close":
            if task and not task.done():
                raise ValueError("Wait until the local command returns")
            threading.Thread(target=httpd.shutdown,daemon=True).start()
            return {'closed':True}
        if action=="window":
            return read_window(args.name,payload['job'],payload['signals'],
                               float(payload['start']),float(payload['stop']),850)
        if action=='status':
            try:
                state=query(guest_cmd(args.name,'status'))
            except (ValueError,OSError,subprocess.SubprocessError) as exc:
                state={'phase':'unavailable','note':str(exc)[-300:]}
            state.update(name=args.name,node=args.node,canSubmit=bool(args.batch),
                         running=bool(task and not task.done()),fetched=output.is_dir(),reported=report.is_dir())
            if task and task.done():
                state['operation']=task.result()
            for file in ('pvt.csv','signals.csv'):
                path=report/'results'/file
                if path.is_file():
                    with path.open(encoding='utf-8-sig') as src:
                        from itertools import islice
                        state['summary']=list(islice(csv.DictReader(src),100))
                    break
            return state
        if action not in ('fetch','resume','submit','report') or payload.get("confirm")!=args.name:
            raise ValueError("Confirm the bound batch before running")
        if task and not task.done():
            raise ValueError("Local action in progress")
        task=worker.submit(command,action)
        return {'queued':action}

    class Handler(BaseHTTPRequestHandler):
        def log_message(self,*args):
            pass
        def send_bytes(self,body,mime):
            self.send_response(200)
            self.send_header('Content-Type',mime+'; charset=utf-8')
            self.send_header('Cache-Control','no-store')
            self.send_header('X-Frame-Options','DENY')
            self.send_header('X-Content-Type-Options','nosniff')
            self.send_header('Content-Security-Policy',"default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; frame-ancestors 'none'; base-uri 'none'")
            self.send_header('Content-Length',str(len(body)))
            self.end_headers()
            self.wfile.write(body)
        def do_GET(self):
            if self.headers.get('Host')!=host or self.path not in ('/','/console.js'):
                return self.send_error(404)
            file='console.html' if self.path=='/' else 'console.js'
            self.send_bytes((base/file).read_bytes(),'text/html' if file.endswith('html') else 'text/javascript')
        def do_POST(self):
            if (self.path!='/api' or self.headers.get('Host')!=host or self.headers.get('Origin')!=origin
                or not secrets.compare_digest(self.headers.get('X-Lab-Key',''),token)):
                return self.send_error(403)
            try:
                size=int(self.headers.get('Content-Length','0'))
                if not 0<size<=4096:
                    raise ValueError("Invalid request size")
                data=api(json.loads(self.rfile.read(size)))
            except Exception as exc:
                data={'error':str(exc)[-400:]}
            self.send_bytes(json.dumps(data).encode(),'application/json')
    with HTTPServer(('127.0.0.1',args.port),Handler) as httpd:
        host='127.0.0.1:'+str(httpd.server_port)
        origin='http://'+host
        print(origin+'/#'+token,flush=True)
        try:
            httpd.serve_forever()
        finally:
            worker.shutdown()
