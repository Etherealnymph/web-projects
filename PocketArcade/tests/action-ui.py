"""Headless touch, resize, render and teardown checks for the arcade games."""
from pathlib import Path
import os
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
os.chdir(root)
tmp = root / 'build' / 'tmp'
tmp.mkdir(parents=True, exist_ok=True)
os.environ['TMP'] = os.environ['TEMP'] = str(tmp)
errors = []
with sync_playwright() as runner:
    browser = runner.chromium.launch(channel=os.environ.get('BROWSER_CHANNEL', 'msedge'))
    page = browser.new_page(viewport={'width': 1240, 'height': 1200}, has_touch=True)
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.set_content("""<meta charset="utf-8"><style>
    #suite {display:grid;grid-template-columns:repeat(4,1fr);gap:10px;padding:7px}
    .demo {display:flex;flex-direction:column;gap:9px;align-items:center;padding:5px;
          width:100%;min-width:0;background:var(--panel)}
    </style><main id="suite"></main>""")
    for path in ('style.css', 'games/arcade.css', 'games/action.css'):
        page.add_style_tag(path='web/' + path)
    for path in ('session.js', 'games/arcade.js', 'games/action.js'):
        page.add_script_tag(path='web/' + path)
    page.evaluate("""()=>{
      const area=document.getElementById('suite');
      window.runs={};
      for(const [id,game] of games){
        const root=area.appendChild(document.createElement('div'));
        root.className='demo';root.id='demo-'+id;
        const s=new Session(id,root,{end(){},hint(){},sound(){},score(){},tick(){}});
        s.startFrames=()=>{};
        s.run();runs[id]=s;
      }
      window.advance=n=>{for(let i=0;i<n;i++)for(const s of Object.values(runs)) {
        if(!s.suspended&&!s.done)s.frames[0](1/60);
      }};
      window.checkPixels=()=>Object.values(runs).every(s=>{
        const el=s.root.querySelector('canvas');
        const size=Math.max(400,Math.min(1440,Math.round(el.getBoundingClientRect().width*devicePixelRatio)));
        return el.width===size&&el.height===size;
      });
    }""")
    ids=page.evaluate('Object.keys(runs)')
    assert len(ids)==34
    page.wait_for_function('checkPixels()')
    page.screenshot(path=tmp/'action-start.png',full_page=True)
    # Exercise pointer capture with a real tap for every game.
    for game in ids:
        element=page.locator('#demo-'+game+' canvas')
        element.tap(position={'x':145,'y':100})
    page.evaluate('advance(22)')
    page.screenshot(path=tmp/'action-touch.png',full_page=True)
    # Use just one board at a time for high-DPI / orientation changes.
    page.evaluate("""()=>{
      document.documentElement.dataset.theme='dark';
      document.getElementById('suite').style.display='block';
      Object.values(runs).forEach(s=>s.root.hidden=s.id!=='lunar');
      Object.defineProperty(window,'devicePixelRatio',{value:2.5});
    }""")
    for width,height in [(396,828),(844,390),(1220,930)]:
        page.set_viewport_size({'width':width,'height':height})
        page.wait_for_function("""()=>{
          const c=runs.lunar.root.querySelector('canvas');
          return c.width===Math.max(400,Math.min(1440,Math.round(2.5*c.getBoundingClientRect().width)));
        }""",timeout=5000)
    page.evaluate("""()=>{for(const s of Object.values(runs)){s.pause();s.resume();s.destroy()}}""")
    assert not errors,errors
    assert page.locator('canvas').count()==0
    browser.close()
    print('Arcade 34/34: real touch, responsive rendering and teardown passed.')
