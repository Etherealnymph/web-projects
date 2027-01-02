"""The first submitted speech buffer must come from the visible editor."""
from screen import launch,local,do,sync_playwright
import base64
server,site=local()
with sync_playwright() as pw:
    p,b,errors=launch(pw,site)
    data="第一段不应朗读。\n"+"\n".join("可见正文第%d段。 Hello there."%n for n in range(100))
    p.evaluate("""data=>{
      window.mockFiles=[{name:"visible.txt",uri:"content://visible",data}];
      const send=Worker.prototype.postMessage;
      window.sent=[];
      Worker.prototype.postMessage=function(m,...a){if(m.text)sent.push(m);return send.call(this,m,...a)};
      Object.defineProperty(window,'speechSynthesis',{value:null});
    }""",base64.b64encode(data.encode()).decode())
    do(p,"open")
    p.wait_for_selector(".cm-line:has-text('第一段')")
    p.eval_on_selector(".cm-scroller","e=>e.scrollTop=1600")
    p.wait_for_timeout(220)
    do(p,"speak")
    p.wait_for_selector("#talkPause:enabled")
    print("First phrase",p.evaluate("sent[0].text"))
    assert p.evaluate("sent[0].text").startswith("可见正文") and "第0段" not in p.evaluate("sent[0].text")
    assert p.locator(".cm-narrating").count()
    p.wait_for_function("sent.some(x=>x.lang==='en')")
    start=p.inner_text('.cm-narrating')
    p.click("#talkPause")
    p.wait_for_timeout(600)
    assert p.inner_text('.cm-narrating')==start
    p.click("#talkPause")
    p.wait_for_function("s=>document.querySelector('.cm-narrating')?.innerText!==s",arg=start,timeout=16000)
    p.click("#talkStop")
    assert not p.locator(".cm-narrating").count() and not errors
    do(p,'read')
    p.wait_for_timeout(200)
    p.eval_on_selector('#bookPage','e=>e.scrollTop=1500')
    p.click('#listen');p.wait_for_selector('.activePart')
    assert '第一段' not in p.inner_text('.activePart')
    start=p.inner_text('.activePart')
    p.wait_for_function("s=>document.querySelector('.activePart')?.innerText!==s",arg=start,timeout=16000)
    assert p.locator('.activePart').count()==1
    p.click('#listen')
    assert not p.locator('.activePart').count() and not errors
    print('PASS editor and reader follow active paragraphs, pause, resume, stop')
    b.close()
server.shutdown()
