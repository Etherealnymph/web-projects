"""Keep dialog actions visible when rotating or showing an input method."""
from screen import local, launch, do, act, image, sync_playwright
from pathlib import Path
import os

os.chdir(Path(__file__).resolve().parents[1])
sizes=[(320,568),(640,320),(700,220),(600,177),(360,280),(392,820)]
server,site=local()
with sync_playwright() as pw:
    p,browser,errors=launch(pw,site)
    try:
        def verify(title):
            for w,h in sizes:
                p.set_viewport_size(dict(width=w,height=h))
                p.wait_for_timeout(130)
                check=p.evaluate("""() => {
                  const modal=document.querySelector('#sheet')
                  const body=modal.querySelector('#sheetBody')
                  const footer=modal.querySelector('#sheetFooter')
                  const bad=[]
                  const rect=e=>e.getBoundingClientRect()
                  if(rect(modal).left<-.5||rect(modal).right>innerWidth+.5||
                      rect(modal).top<-.5||rect(modal).bottom>innerHeight+.5) bad.push('frame')
                  if(Math.abs(rect(modal).left+rect(modal).right-innerWidth)>1.5)bad.push('center')
                  if(footer.hidden||body.clientHeight<36)bad.push('collapsed form')
                  if(body.scrollWidth>body.clientWidth+1||footer.scrollWidth>footer.clientWidth+1)bad.push('wide')
                  for(const offset of [0,body.scrollHeight]){
                    body.scrollTop=offset
                    for(const e of modal.querySelectorAll('.sheet-head button,#sheetFooter button:not([hidden]),.settings+.author')){
                      const v=rect(e)
                      const hit=document.elementFromPoint(v.left+v.width/2,v.top+v.height/2)
                      if(!e.contains(hit)||v.bottom>innerHeight+1||v.top<0)bad.push(e.outerHTML.slice(0,95))
                    }
                  }
                  return bad
                }""")
                if w==640: image(p,'landscape-'+title)
                if check:
                    image(p,'popup-failure')
                    print(p.evaluate('''Array.from(document.querySelectorAll("#sheet *")).filter(e=>e.clientWidth&&e.scrollWidth>e.clientWidth+1).map(e=>[e.className,e.id,e.clientWidth,e.scrollWidth])'''))
                assert not check,(title,w,h,check)
            print(title,len(sizes),'layouts OK',flush=True)

        do(p,'menu');act(p,'settings')
        p.locator('[data-option=ui]').evaluate("e=>{e.value=18;e.dispatchEvent(new Event('input',{bubbles:true}))}")
        verify('settings')
        p.locator('#sheetFooter .primary').tap()
        do(p,'new');act(p,'ext-c')
        verify('new')
        p.fill('#filename','new-test.c')
        p.locator('#filename').press('Enter')
        p.locator('#hintCode').wait_for()
        assert p.locator('#shade').is_hidden()
        do(p,'menu');act(p,'convert')
        verify('convert')
        p.keyboard.press('Escape')
        do(p,'menu');act(p,'chat')
        verify('api')
        p.fill('#aiURL','https://api.development.example-service.invalid/v1')
        p.fill('#aiModel','example')
        act(p,'save')
        verify('chat')
        p.keyboard.press('Escape')
        p.set_viewport_size(dict(width=844,height=390))
        for ext in ['cpp','ts','java']:
            do(p,'new');act(p,'ext-'+ext);act(p,'create')
        for width,height in [(320,640),(740,350),(390,810)]:
            p.set_viewport_size(dict(width=width,height=height))
            p.wait_for_timeout(180)
            assert p.evaluate('''() => {
                const b=document.querySelector('#tabs').getBoundingClientRect()
                const v=document.querySelector('#tabs .active').getBoundingClientRect()
                return v.left>=b.left-1 && v.right<=b.right+1
            }'''),(width,height)
        print('Current file stays visible across 3 rotations')
        assert not errors,errors
    finally:
        browser.close()
        server.shutdown()
