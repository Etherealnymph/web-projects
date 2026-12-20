"""Render all additional logic games with the production styles and session.
Run with Python and Playwright installed. No web server or internet is used.
"""
from pathlib import Path
import os, io, sys
from playwright.sync_api import sync_playwright
from PIL import Image, ImageDraw
root=Path(__file__).resolve().parents[1]
os.chdir(root)
tmp=root/'build'/'tmp'
tmp.mkdir(parents=True,exist_ok=True)
os.environ['TEMP']=os.environ['TMP']=str(tmp)
origin='https://puzzles.test/'
fixture='''<!doctype html><html lang="zh-CN"><meta charset="utf-8">
<link rel="stylesheet" href="style.css"><link rel="stylesheet" href="games/puzzles.css">
<body><main id="room"><div id="stage"><div id="hint"></div><div id="board"></div></div></main>
<script src="session.js"></script><script src="games/puzzles.js"></script>
<script>
let s,result;
window.play=(id,level)=>{
  if(s)s.destroy();
  result=null;
  localStorage.setItem('pocket.puzzles.'+id,level);
  s=new Session(id,document.getElementById('board'),{
    tick(){},score(){},sound(){},hint:t=>document.getElementById('hint').textContent=t,
    end:win=>result=win,restart:()=>play(id,+localStorage.getItem('pocket.puzzles.'+id))});
  s.run();
}
</script>'''
assets={origin:('text/html',fixture)}
for p in ['style.css','session.js','games/puzzles.css','games/puzzles.js']:
    assets[origin+p]=('text/css' if p.endswith('.css') else 'text/javascript',(root/'web'/p).read_bytes())
def fulfill(route):
    mime,data=assets[route.request.url]
    route.fulfill(status=200,body=data,content_type=mime)
errors=[]
with sync_playwright() as pw:
    browser=pw.chromium.launch(channel=os.getenv("PUZZLE_BROWSER","msedge"),headless=True,args=['--disable-gpu'])
    page=browser.new_page(viewport={'width':360,'height':755},has_touch=True)
    page.route('**/*',fulfill)
    page.on('pageerror',lambda exc:errors.append(exc.stack))
    page.goto(origin)
    names=page.evaluate('Array.from(games.keys())')
    assert len(names)==23
    def drag(source,destination):
        a,b=source.bounding_box(),destination.bounding_box()
        page.mouse.move(a['x']+a['width']/2,a['y']+.78*a['height'])
        page.mouse.down()
        page.mouse.move(b['x']+b['width']/2,b['y']+b['height']/2,steps=6)
        page.mouse.up()
    page.evaluate("play('hanoi',0)")
    posts=page.locator('.pz-post')
    drag(posts.first,posts.last)
    assert posts.last.locator('span').count()==1
    page.get_by_text('撤销',exact=True).tap()
    assert posts.first.locator('span').count()==3
    trace=[]
    for i in [0,2,0,1,2,1,0,2,1,0,1,2,0,2]:
        posts.nth(i).tap()
        trace.append(page.evaluate("Array.from(document.querySelectorAll('.pz-post'),p=>p.className+p.innerText)"))
    assert page.evaluate('result===true'), (trace,errors)
    page.evaluate("play('peg',0)")
    drag(page.locator('[data-idx="28"]'),page.locator('[data-idx="30"]'))
    assert page.locator('.pz-bead').count()==6
    page.evaluate("play('trails',0)")
    for i in [4,0,1,2,3,4,2,0,3]:
        page.locator('.pz-node').nth(i).tap()
    assert page.evaluate('result===true')
    page.evaluate("play('parking',0)")
    car=page.locator('.pz-car').nth(2)
    drag(car,page.locator('[data-idx="23"]'))
    assert '已走 1 步' in page.locator('#hint').inner_text()
    print('Passed input tests for towers, peg jumps, one-stroke drawing and parking',flush=True)
    for screen,(width,height,level,dark,font) in enumerate([(360,755,0,False,16),(320,660,2,True,18),(980,790,1,False,16)]):
        page.set_viewport_size(dict(width=width,height=height))
        page.evaluate('([theme,font])=>{document.documentElement.dataset.theme=theme;document.documentElement.style.fontSize=font+"px"}',['dark' if dark else 'light',font])
        sheet=Image.new('RGB',(4*360,6*540),'#eceef6')
        for i,name in enumerate(names):
            page.evaluate('([id,l])=>play(id,l)',[name,level])
            limits=page.evaluate('''()=>{const board=document.getElementById('board'),box=board.getBoundingClientRect(),
            sizes=[...board.querySelectorAll('button')].map(b=>b.getBoundingClientRect()).filter(b=>b.width);
            return [Math.min(...sizes.map(b=>b.x)),Math.max(...sizes.map(b=>b.right)),Math.round(box.height)]}''')
            if limits[0]<-1 or limits[1]>width+1:errors.append([name,limits])
            snap=Image.open(io.BytesIO(page.locator('#room').screenshot(animations='disabled')))
            if width>600:snap=snap.crop((int(snap.width/2-255),0,int(snap.width/2+255),snap.height))
            snap.thumbnail((358,520))
            sheet.paste(snap,(i%4*360+(360-snap.width)//2,i//4*540))
            ImageDraw.Draw(sheet).text((i%4*360,i//4*540+521),name+'  '+str(limits[2])+'px',fill='#292846')
            if name=='matchstick':
                page.locator('.pz-struck').first.tap()
                assert page.locator('.pz-picked').count()==1
            elif name=='balances':
                page.locator('.pz-balls button').first.tap()
                assert page.locator('.pz-left').count()==1
            else:
                page.get_by_text('提示',exact=True).tap()
                page.get_by_text('撤销',exact=True).tap()
                if name=='trails':page.locator('.pz-node').first.tap()
            page.locator('.pz-menu button').nth(1 if level!=1 else 0).tap()
            assert page.locator('.pz-menu .pz-active').count()==1
            if errors:print('errors',errors,flush=True)
        sheet.save(tmp/f'puzzles-{screen}.png')
        print('passed screen',screen,len(names),'games',flush=True)
    browser.close()
assert not errors,errors
