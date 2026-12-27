"""True touch input over fixed PDF and slide pages, in addition to tests/drag.py."""
from stage import *
from playwright.sync_api import expect

def test(b,url,filename,kind,w,h):
    p=page(b,w,h,'light',True)
    p.add_init_script("localStorage.folioLook=JSON.stringify({flip:'"+kind+"',paper:'warm'})")
    p.goto(url+'FolioNest/')
    p.get_by_role('button',name='导入书籍',exact=True).first.click()
    with p.expect_file_chooser() as c:p.click('dialog .actions button')
    c.value.set_files(project/'build/fixtures'/filename)
    p.wait_for_selector('.bookCard .cardCore')
    p.locator('.bookCard .cardCore').first.click()
    target='.pdfPage canvas' if filename.endswith('.pdf') else '.slide'
    p.wait_for_selector('.activeSheet '+target)
    p.wait_for_selector('.waitingSheet[data-leaf="1"] '+target,state='attached')
    p.wait_for_timeout(190)
    assert p.locator('.words').count()==1
    cdp=p.context.new_cdp_session(p)
    def touch(what,x=None,y=None,delay=24):
        cdp.send('Input.dispatchTouchEvent',dict(type='touch'+what,touchPoints=[] if x is None else [dict(x=x,y=y)]))
        p.wait_for_timeout(delay)
    def active(n):
        expect(p.locator('.activeSheet')).to_have_attribute('data-leaf',str(n))
        assert not p.locator('.paperFold').count()
        assert p.locator('.fixedDeck .paperContent').count()<=3
    active(0)
    area=p.locator('.activeSheet').bounding_box()
    left=area['x']+area['width']*.10
    right=area['x']+area['width']*.90
    y=area['y']+min(area['height']*.48,h*.39)
    p.evaluate("(q)=>{window.nextCanvas=document.querySelector('.waitingSheet[data-leaf=\"1\"] '+q)}",target)
    touch('Start',right,y)
    touch('Move',w*.72,y+3)
    touch('Move',w*.55,y-4,250)
    assert p.locator('.waitingSheet[data-leaf="1"]').is_visible()
    if kind=='curl':
        assert p.locator('.paperFold').is_visible()
        assert p.locator('.activeSheet').bounding_box()==area
        assert 'polygon' in p.locator('.activeSheet').evaluate("e=>getComputedStyle(e).clipPath")
    else:
        assert p.locator('.activeSheet').bounding_box()['x']<area['x']-15
    p.screenshot(path=qa/('touch-'+filename+'-'+kind+'.png'))
    touch('Move',right-2,y)
    touch('End',delay=330)
    active(0)
    assert not p.locator('.waitingSheet[data-leaf="1"]').is_visible()
    touch('Start',right,y);touch('Move',w*.62,y);touch('Cancel',delay=170)
    active(0)
    touch('Start',right,y);touch('Move',w*.68,y);touch('Move',left,y)
    touch('End',delay=380)
    active(1)
    assert p.evaluate("q=>document.querySelector('.activeSheet '+q)===window.nextCanvas",target)
    touch('Start',left,y);touch('Move',w*.4,y);touch('Move',right,y);touch('End',delay=350)
    active(0)
    assert p.locator('.words').count()==1
    p.locator('.turnBar button[title="放大"]').click()
    p.wait_for_selector('.fixedDeck',state='detached')
    assert p.locator('.words').count()==1
    assert not p.errors,p.errors
    print('PASS',filename,kind,w,'held, reversed, cancelled, forward, cached surface promotion, backward, zoom',flush=True)
    p.close()

with browser() as (b,url):
    test(b,url,'science.pdf','curl',390,844)
    test(b,url,'scan-library.pdf','cover',375,784)
    test(b,url,'class.pptx','curl',1024,768)

