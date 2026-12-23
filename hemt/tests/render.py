"""Sample the cost of a turn and idle rendering. An earlier local build is optional."""
from pathlib import Path
import sys
from statistics import median
from playwright.sync_api import sync_playwright
from check import ROOT

COUNT = """()=>{
  window.draws=0
  for(const k of ['drawElements','drawArrays','drawElementsInstanced','drawArraysInstanced']){
    const proto=WebGL2RenderingContext.prototype
    const original=proto[k]
    proto[k]=function(...a){
      if(this.canvas.id==='view')window.draws++
      return original.apply(this,a)
    }
  }
}"""


def turn(browser,root,legacy=False):
    p=browser.new_page(viewport={'width':1366,'height':768})
    p.context.set_offline(True)
    p.add_init_script('('+COUNT+')()')
    errors=[]
    p.on('pageerror',lambda e:errors.append(e.stack or str(e)))
    p.on('console',lambda m:errors.append(m.text[:1200]) if m.type=='error' else None)
    p.goto((root/'index.html').resolve().as_uri())
    p.wait_for_function('!!lab && draws>0')
    if not legacy:
        assert p.evaluate("state.camera==='first'")
    p.wait_for_timeout(550)
    p.mouse.move(682,380)
    p.evaluate("document.querySelector('#view').addEventListener('pointerdown',e=>window.activePointer=e.pointerId,{once:true})")
    p.mouse.down()
    p.evaluate("""()=>{
      window.data=[]
      const target=document.querySelector('#view')
      const drag=()=>target.dispatchEvent(new PointerEvent('pointermove',{
        clientX:682+174*Math.sin(data.length*Math.PI/12),clientY:380,pointerId:activePointer,buttons:1
      }))
      let prev=performance.now(), count=draws
      const tick=t=>{
        if(draws>count)data.push([Math.round(t-prev),draws-count,document.querySelector('#view').width])
        prev=t;count=draws
        if(data.length<60){drag();requestAnimationFrame(tick)}
      }
      drag();requestAnimationFrame(tick)
    }""")
    p.wait_for_function("data.length>=60",timeout=90000)
    p.mouse.move(759,380)
    p.mouse.up()
    p.wait_for_timeout(1100)
    samples=p.evaluate('data.slice(-48)')
    idle=p.evaluate('draws')
    p.wait_for_timeout(640)
    assert idle==p.evaluate('draws')
    assert p.evaluate("document.querySelector('#view').width") == 1366
    counts=[v[1] for v in samples]
    elapsed=[v[0] for v in samples]
    print('previous' if legacy else 'current','· 48 fixed-angle samples · median draws',median(counts),
          '· median frame interval',median(elapsed),'ms · buffer widths',sorted(set(v[2] for v in samples)))
    print('PASS stopped at full resolution with no idle draw calls')
    assert not errors, errors
    p.close()


if __name__=='__main__':
    with sync_playwright() as pw:
        b=pw.chromium.launch(channel='chrome',args=['--use-angle=swiftshader','--enable-unsafe-swiftshader'])
        print('Chrome',b.version,'· SwiftShader, 1366 x 768, first-person camera')
        if len(sys.argv)>1:turn(b,Path(sys.argv[1]),True)
        turn(b,ROOT)
        b.close()
