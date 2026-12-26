// Never give user-authored markup access to the editor or its origin.
const id=location.hash.slice(1);
const output=document.querySelector('p');
const expired=()=>output.textContent='预览已过期，请返回 InkRun 重新打开网页。';
if(!/^[a-f0-9]{32}$/.test(id))expired();
else{
  const bc=new BroadcastChannel('inkrun-preview-'+id);
  const timeout=setTimeout(()=>{bc.close();expired()},18000);
  bc.onmessage=e=>{
    const {html,network,name}=e.data||{};
    if(typeof html!=='string')return;
    clearTimeout(timeout);
    const frame=document.createElement('iframe');
    const caps=network?' allow-forms allow-popups allow-popups-to-escape-sandbox':'';
    frame.setAttribute('sandbox','allow-scripts allow-modals'+caps);
    frame.referrerPolicy='no-referrer';
    frame.title=document.title=name||'InkRun';
    const offline=`<meta http-equiv="Content-Security-Policy" content="default-src 'none';script-src 'unsafe-inline' 'unsafe-eval' data: blob:;img-src data: blob:;font-src data:;style-src 'unsafe-inline' data:;media-src data: blob:;form-action 'none';base-uri 'none'">`;
    frame.srcdoc=network?html:'<!doctype html>'+offline+html.replace(/^\s*<!doctype[^>]*>/i,'');
    output.replaceWith(frame);
    bc.postMessage('done');bc.close();
  };
  bc.postMessage('ready');
}
