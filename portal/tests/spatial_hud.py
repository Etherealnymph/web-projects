"""Check touch HUD bounds for both games, including wire, slice and tracking views."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import os

root=Path(__file__).resolve().parents[2]
errors=[]
check="""()=>{
 const r=['#top .brand','#mapLink','#viewOnly','.mainTools','.views','#mission','#stick','#rise','#phaseMeter','#sliceLegend','#instruments','#actions','#go','#side','#traceDial','#wireStrip','#abort'].flatMap(k=>{
 const el=document.querySelector(k);if(!el||!el.offsetWidth||getComputedStyle(el).visibility==='hidden'||el.hidden)return [];
 const {x,y,left,right,top,bottom,width,height}=el.getBoundingClientRect();
 return [{k,x,y,left,right,top,bottom,width,height}]});
 let overlap=[];
 for(let i=0;i<r.length;i++){
  let a=r[i];if(a.left<-1||a.top<-1||a.bottom>innerHeight+1||a.right>innerWidth+1)overlap.push([a.k, 'out']);
  for(let b of r.slice(i+1)){
    let x=Math.round(Math.min(a.right,b.right)-Math.max(a.left,b.left)),y=Math.round(Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top));
    if(x>2&&y>2)overlap.push([a.k,b.k,x,y]);
  }
 }
 let overflow=[...document.querySelectorAll('#hud button:not([hidden]),#mission h1,#objective')].filter(el=>el.offsetWidth>0 && (el.scrollWidth-el.clientWidth>3||el.scrollHeight-el.clientHeight>5)).map(el=>[el.id||el.dataset.do,el.scrollWidth-el.clientWidth,el.scrollHeight-el.clientHeight])
 return [overlap,overflow];
}"""
with sync_playwright() as pw:
 b=pw.chromium.launch(channel=os.getenv('CHROME_CHANNEL','chrome') or None,headless=True,args=['--enable-unsafe-swiftshader'])
 for game in ('field-drift','simquest'):
  p=b.new_page(has_touch=True,viewport={'width':1280,'height':853})
  p.on('pageerror',lambda e:errors.append(str(e)))
  p.goto((root/game/'index.html').as_uri())
  p.wait_for_function("window.Space && document.documentElement.dataset.ready")
  cases=[(320,568),(336,598),(360,640),(390,844),(412,913),(512,680),(650,720),(680,812),(700,1040),(780,980),(800,600),(853,600),(915,640),(1024,768),(1212,860),(1024,600),(1280,720),(1440,900),(844,390),(768,390),(915,412),(640,360),(568,320),(602,323),(740,360),(796,391),(652,530),(676,531),(936,514),(900,510),(720,480),(882,500)]
  for level in ([4,0,3,6] if game=='field-drift' else [0,5,7,3]):
   p.evaluate("(i)=>Space.load(i)",level)
   if game=='field-drift':p.evaluate("Space.act('slice')")
   elif level==3:p.evaluate("Space.act('wire-CLK')")
   for w,h in cases:
    p.set_viewport_size(dict(width=w,height=h))
    for size in (16,20):
     p.evaluate("n=>{Space.settings.controls='yes';Space.settings.font=n;Space.theme()}",size)
     p.evaluate("()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))")
     xy,of=p.evaluate(check)
     if xy or of:errors.append((game,level,w,h,size,xy+of))
  p.close()
 b.close()
assert not errors,errors
print(f'PASS {len(cases)} viewports × 8 scenes × 2 text sizes')
