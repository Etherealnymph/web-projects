"""Offline browser regression. Requires Python Playwright and a local Chrome/Edge."""
import os
import shutil
from pathlib import Path
from urllib.parse import urlparse

ROOT=Path(__file__).resolve().parents[1]
os.chdir(ROOT)
WORK=Path('.work')
for folder in ['tmp','cache','shots']:
    (WORK/folder).mkdir(exist_ok=True,parents=True)
os.environ['TEMP']=os.environ['TMP']=str((WORK/'tmp').resolve())
from playwright.sync_api import sync_playwright,expect

def select_site(page,i):
    page.locator('#mission').click()
    page.locator('#siteList button').nth(i-1).click()
    expect(page.locator('#siteId')).to_have_text(f'{i:02d}')
    expect(page.locator('#loading')).to_be_hidden(timeout=30000)

def seek(page,tick='end'):
    page.locator('#time').evaluate("""(e,t)=> {
        e.value=t==='end'?e.max:t; e.dispatchEvent(new Event('input',{bubbles:true}));
    }""",tick)

def snap(page,name):
    page.wait_for_timeout(360)
    page.screenshot(path=WORK/'shots'/f'{name}.png',animations='disabled')

def report(page):
    page.locator('#report').click()
    expect(page.locator('#analysis')).to_be_visible()
    expect(page.locator('#charts canvas')).to_have_count(4)
    with page.expect_download() as dl:
        page.locator('#export').click()
    csv=WORK/'test.csv'
    dl.value.save_as(csv)
    rows=csv.read_text().strip().splitlines()
    assert len(rows)>10 and all(len(r.split(','))==16 for r in rows)
    assert rows[-1].split(',')[-1]=='success'
    print('CSV rows',len(rows)-1)
    page.locator('#charts canvas').first.click(position={'x':80,'y':45})
    expect(page.locator('#analysis')).to_be_hidden()
    assert 0<int(page.locator('#time').input_value())<1200

def controls(page):
    q=page.locator
    expect(q('#stage')).to_have_text('准备就绪')
    expect(q('#siteName')).to_have_text('静海基地')
    assert float(q('#height').inner_text())>70
    q('#help').click()
    expect(q('#guide')).to_be_visible()
    page.keyboard.press('Escape')
    q('#play').click()
    page.wait_for_function("()=>Number(document.getElementById('time').value)>30")
    page.keyboard.press('Space')
    expect(q('#stage')).to_have_text('已暂停')
    paused=q('#timer').inner_text()
    page.wait_for_timeout(230)
    assert q('#timer').inner_text()==paused
    for view in (1,2,0):
        q(f'[data-view="{view}"]').click()
        expect(q(f'[data-view="{view}"]')).to_have_attribute('aria-pressed','true')
    page.mouse.move(668,410)
    page.mouse.down();page.mouse.move(823,366,steps=7);page.mouse.up()
    page.mouse.wheel(0,-90)
    page.mouse.dblclick(700,340)
    q('#audio').click()
    expect(q('#audio')).to_have_attribute('aria-label','关闭音效')
    q('#audio').click()
    seek(page,1200)
    page.keyboard.press('f')
    expect(q('#manualPanel')).to_be_visible()
    thrust=float(q('#throttle').inner_text())
    page.keyboard.down('ArrowUp')
    page.wait_for_timeout(440)
    page.keyboard.up('ArrowUp')
    assert float(q('#throttle').inner_text())>thrust
    page.keyboard.down('a');page.wait_for_timeout(200);page.keyboard.up('a')
    page.keyboard.press('f')
    expect(q('#manualPanel')).to_be_hidden()
    page.keyboard.press('r')
    assert int(q('#time').input_value())<1200
    q('#fault').click()
    expect(q('#fault')).to_be_disabled()
    page.keyboard.press('Space')
    expect(q('#stage')).to_have_text('已暂停')
    page.keyboard.press('r')
    expect(q('#fault')).to_be_enabled()
    q('#reset').click()
    for _ in range(2): q('#speed').click()
    expect(q('#speed')).to_have_text('4×')
    q('#play').click()
    expect(q('#outcome')).to_have_text('软着陆成功',timeout=32000)
    expect(q('#result')).to_be_visible(timeout=6000)
    print('Autopilot landed',q('#resultStats').inner_text().replace('\n',' '))
    report(page)

def inspect_layout(page):
    # Check live bounding boxes, not a set of expected absolute screen coordinates.
    for w,h in [(1920,1080),(1366,768),(1024,680),(912,800),(823,638),(768,1024),(844,390),
                (667,375),(568,320),(414,896),(390,844),(360,740),(320,568)]:
        page.set_viewport_size({'width':w,'height':h})
        page.wait_for_timeout(110)
        clashes=page.evaluate("""()=>{
          const names=['.brand','#mission','.utilities','.telemetry','.navigation',
            '#pilot','#fault','.transport','.views','.readout'];
          const rects=names.map(n=>document.querySelector(n).getBoundingClientRect());
          let bad=[];
          for(let i=0;i<names.length;i++){
            const a=rects[i];
            if(a.x<-.5||a.y<-.5||a.right>innerWidth+.5||a.bottom>innerHeight+.5)bad.push(names[i]+' clipped');
            for(let j=i+1;j<rects.length;j++){
              const b=rects[j];
              const dx=Math.min(a.right,b.right)-Math.max(a.left,b.left);
              const dy=Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top);
              if(dx>1&&dy>1)bad.push([names[i],names[j],dx,dy]);
            }
          }
          return bad;
        }""")
        if clashes:print('Layout issue',w,h,clashes)
        assert not clashes,(w,h,clashes)
        if w in (1366,390,844):snap(page,str(w))
    print('Layout checks passed')

def rescue(page):
    q=page.locator
    select_site(page,4)
    expect(q('#predTitle')).to_have_text('预计撞击')
    seek(page,2700)
    expect(q('#throttle')).to_have_text('0')
    expect(q('#notice')).to_contain_text('停推')
    seek(page)
    expect(q('#outcome')).to_have_text('硬着陆')
    expect(q('#rescue')).to_be_enabled(timeout=15000)
    expect(q('#rescueTitle')).to_contain_text('83')
    expect(q('#rescueTitle')).to_contain_text('4.25')
    snap(page,'impact'+str(page.viewport_size['width']))
    q('#rescue').click()
    expect(q('#predTitle')).to_have_text('预计接地')
    seek(page,2700)
    expect(q('#throttle')).to_have_text('0')
    seek(page,2920)
    snap(page,'recovery'+str(page.viewport_size['width']))
    seek(page)
    expect(q('#outcome')).to_have_text('救援成功')
    expect(q('#resultStats')).to_contain_text('0.05')
    snap(page,'success'+str(page.viewport_size['width']))
    q('#analyse').click()
    snap(page,'charts'+str(page.viewport_size['width']))
    q('#restartReplay').click()
    page.wait_for_function("()=>Number(document.getElementById('time').value)>20")
    q('#play').click()
    assert int(q('#time').input_value())<640
    print('Rescue verified',q('#reason').inner_text())

def main():
    with sync_playwright() as p:
        b=p.chromium.launch(channel=os.getenv('BROWSER','chrome'),headless=True,args=[
            '--disable-background-networking','--disable-sync','--no-first-run','--enable-unsafe-swiftshader',
            '--disk-cache-dir='+str((WORK/'cache').resolve())])
        errors=[]
        def open_page(file,mobile=False):
            context=b.new_context(viewport={'width':390,'height':844} if mobile else {'width':1440,'height':900},
                has_touch=mobile,is_mobile=mobile,device_scale_factor=1,accept_downloads=True,offline=True)
            page=context.new_page()
            page.set_default_timeout(15000)
            page.on('pageerror',lambda err:errors.append(str(err)))
            page.on('console',lambda msg:errors.append(msg.text) if msg.type=='error' else None)
            page.on('request',lambda req:errors.append('Unexpected resource '+req.url[:80])
                if urlparse(req.url).scheme in ('http','https') else None)
            page.goto((ROOT/file).as_uri())
            expect(page.locator('#loading')).to_be_hidden(timeout=30000)
            assert not errors,errors
            return page
        page=open_page('index.html')
        snap(page,'main')
        controls(page)
        for i in (2,3):
            select_site(page,i)
            seek(page)
            expect(page.locator('#outcome')).to_have_text('软着陆成功')
        rescue(page)
        page.locator('#reset').click()
        select_site(page,1)
        inspect_layout(page)
        page.context.close()
        isolated=WORK/'isolated'/'demo.html'
        isolated.parent.mkdir(exist_ok=True)
        shutil.copyfile('近月点.html',isolated)
        mobile=open_page(isolated,True)
        snap(mobile,'phone')
        mobile.locator('#pilot').tap()
        expect(mobile.locator('#manualPanel')).to_be_visible()
        expect(mobile.locator('#radar')).to_be_visible()
        expect(mobile.locator('#range')).to_be_visible()
        snap(mobile,'touch')
        mobile.locator('[data-key=KeyW]').tap()
        mobile.wait_for_function("()=>Number(document.getElementById('time').value)>0")
        mobile.locator('#play').tap()
        mobile.locator('#reset').tap()
        rescue(mobile)
        mobile.context.close();b.close()
        assert not errors,errors
        print('Offline desktop and touch controls passed')

if __name__=='__main__':main()
