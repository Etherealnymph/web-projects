// Only mediate the blocking terminal reads of a running code worker.
self.addEventListener('install',event=>event.waitUntil(self.skipWaiting()));
self.addEventListener('activate',event=>event.waitUntil(self.clients.claim()));
self.addEventListener('fetch',event=>{
  const base=self.registration.scope+'terminal/';
  if(event.request.method!=='GET'||!event.request.url.startsWith(base))return;
  const input=event.request.url.slice(base.length);
  if(!/^[a-f0-9]{24}$/.test(input))return;
  event.respondWith((async()=>{
    const tabs=(await self.clients.matchAll({type:'window'})).filter(t=>t.url.startsWith(self.registration.scope));
    const data=!tabs.length?'end':await new Promise(resolve=>{
      const ports=[];
      const finish=answer=>{clearTimeout(timer);for(const p of ports)p.close();resolve(answer)};
      const timer=setTimeout(()=>finish('wait'),14000);
      for(const tab of tabs){
        const pipe=new MessageChannel();
        ports.push(pipe.port1);pipe.port1.onmessage=e=>finish(e.data);
        tab.postMessage({input},[pipe.port2]);
      }
    });
    return new Response(data,{headers:{'Content-Type':'text/plain; charset=utf-8','Cache-Control':'no-store'}});
  })());
});
