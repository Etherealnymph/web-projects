from stage import *

with browser() as (b,url):
    p=page(b,390,800,'light',True)
    p.add_init_script("""localStorage.folioLook=JSON.stringify({flip:'curl',paper:'warm'})""")
    p.goto(url+'FolioNest/')
    p.click('.shelfTop .main')
    with p.expect_file_chooser() as c:p.click('dialog .actions button')
    text='\n'.join('第%d章 独立测试\n'%i+('海面倒映着星辰，沿着岛屿向东行。'*4+'\n')*14 for i in range(1,5))
    c.value.set_files(dict(name='星海.txt',mimeType='text/plain',buffer=text.encode()))
    p.locator('.bookCard').filter(has_text='星海').first.click()
    p.wait_for_selector('.flowPage p');p.wait_for_timeout(320)
    col=p.locator('.words')
    cdp=p.context.new_cdp_session(p)
    def touch(what,x=0,delay=35):
        cdp.send('Input.dispatchTouchEvent',dict(type='touch'+what,touchPoints=[] if what in ('End','Cancel') else [dict(x=x,y=382)]))
        p.wait_for_timeout(delay)
    def state():
        return col.evaluate("""e=>{
          const r=e.getBoundingClientRect(),a=e.querySelector('p').getBoundingClientRect(),copy=document.querySelector('.turnCopy');
          return [e.scrollLeft,r.x,r.width,a.x,getComputedStyle(e).clipPath,copy?.getBoundingClientRect().left,copy?.clientWidth,copy?.scrollLeft];
        }""")
    first=state()
    touch('Start',353);touch('Move',319);touch('Move',280)
    mid=state()
    print('mid drag',mid)
    assert mid[4]!='none' and mid[0:4]==first[:4]
    assert abs(mid[5]-mid[1])<.3 and abs(mid[6]-mid[2])<1
    touch('Move',185,700)
    assert state()[4]!=mid[4] and state()[0]==0
    # The live fold's centerline tracks a held finger within a few CSS pixels.
    import re
    center=re.search(r'([\d.]+)% 50%',state()[4])
    assert center and abs(float(center[1])*.01*mid[2]+mid[1]-185)<6,state()
    p.screenshot(path=qa/'drag-phone.png')
    touch('Move',345);touch('End',delay=285)
    assert state()[:5]==first[:5]
    touch('Start',345);touch('Move',224);touch('Cancel',delay=120)
    assert state()[:5]==first[:5] and not p.locator('.paperFold').count()
    touch('Start',350);touch('Move',240,720);touch('Move',73);touch('End',delay=260)
    assert abs(state()[0]-first[2])<1
    touch('Start',55);touch('Move',182)
    assert p.locator('.paperFold').count()==1 and state()[7]==0
    touch('Move',320);touch('End',delay=260)
    assert state()[:5]==first[:5]
    p.emulate_media(reduced_motion='reduce')
    touch('Start',350);touch('Move',80)
    assert p.locator('.paperFold').count()==0
    touch('End',delay=230);assert state()[0]>0
    assert not p.errors,p.errors
    print('PASS held, reversed, cancelled and reduced motion swipes, stable frame and matching preview')

