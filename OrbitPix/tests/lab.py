"""Offline editor integration tests. Use only the generated sample and a local API stub."""
from pathlib import Path
from playwright.sync_api import sync_playwright
from PIL import Image
import base64,io,os
os.chdir(Path(__file__).resolve().parents[1])
out=Path('build/test');out.mkdir(parents=True,exist_ok=True)
with sync_playwright() as pw, pw.chromium.launch(channel='chrome',args=['--enable-unsafe-swiftshader']) as b:
 p=b.new_page(viewport=dict(width=1260,height=810),color_scheme='dark')
 p.set_default_timeout(12000)
 errors=[]
 p.on('pageerror',lambda e: errors.append(str(e)))
 p.on('console',lambda e:print(e.text[:185]) if e.type=='error' else None)
 def shot(k):p.screenshot(path=out/('lab-'+k+'.png'))
 def until():
    p.wait_for_function("!document.getElementById('photoLab').classList.contains('working')")
    print(p.inner_text('#labStatus'),flush=True)
    assert not p.locator('#labStatus.bad').count(),p.inner_text('#labStatus')
 def pane(k):p.click('[data-lab="'+k+'"]')
 def save(t,w,h):
    p.select_option('#labType',t)
    with p.expect_download() as d:p.click('#labSave')
    f=out/('lab-'+t+'.'+t)
    d.value.save_as(f)
    i=Image.open(f);print(i.format,i.size,f.stat().st_size,flush=True)
    assert i.size==(w,h) and i.format==t.upper()
    return f
 def paint():
    box=p.locator('#labPaint').bounding_box()
    a,b=box['x']+box['width']*.46,box['y']+box['height']*.5
    p.mouse.move(a,b);p.mouse.down()
    p.mouse.move(a+box['width']*.12,b-10,steps=25);p.mouse.up()
 try:
    p.goto(Path('app/index.html').resolve().as_uri())
    p.wait_for_selector('.photo')
    p.click('#openLab');until()
    shot('desktop')
    p.set_viewport_size({'width':365,'height':744});p.wait_for_timeout(400);shot('phone')
    for key in ('clean','cut','ai','format'):
        pane(key)
        assert p.evaluate("['labAdjust','photoLab'].every(id=>document.getElementById(id).scrollWidth<=document.getElementById(id).clientWidth+1)")
    p.set_viewport_size({'width':1260,'height':810})
    p.fill('#labW','222')
    assert p.input_value('#labH')=='222'
    p.click('#labResize');until()
    p.click('#labScale');until()
    assert p.input_value('#labH')=='444'
    p.select_option('#labType','jpeg')
    p.fill('#labBudget','14')
    f=save('jpeg',444,444)
    assert f.stat().st_size<=14*1024
    p.fill('#labBudget','')
    save('webp',444,444)
    pane('clean');paint();shot('masked')
    p.click('#labRepair');until()
    p.click('#labUndo');until()
    pane('cut');p.click('#labBrushCut');paint()
    p.click('#labErase');until()
    f=save('png',444,444)
    assert Image.open(f).getpixel((218,217))[-1]==0
    p.click('#labUndo');until()
    pane('format')
    p.set_input_files('#labFile',str(out/'lab-jpeg.jpeg'));until()
    pane('cut');p.click('#labDrop')
    p.click('#labFlood');until()
    f=save('png',444,444)
    assert Image.open(f).getpixel((0,0))[-1]==0
    data=base64.b64encode(f.read_bytes()).decode()
    requests=[]
    def stub(r):
        req=r.request
        assert req.headers.get('authorization')=='Bearer mock-only'
        if 'multipart' in req.headers['content-type']: assert b'name="image"' in req.post_data_buffer
        else:
            body=req.post_data_json
            assert body['task']=='repair' and body['mask'].startswith('data:image/png')
        requests.append(1)
        r.fulfill(status=200,json={'data':[{'b64_json':data}]})
    p.route('https://tests.invalid/edits',stub)
    pane('clean');paint();p.click('[data-ai-task=repair]')
    p.fill('#labKey','mock-only');p.fill('#labUrl','https://tests.invalid/edits');p.fill('#labModel','mock')
    p.select_option('#labProtocol','json')
    p.click('#labAsk')
    assert not requests
    p.click('#labSend');until()
    assert len(requests)==1
    p.select_option('#labTask','back');p.locator('#labDetails summary').click();p.select_option('#labProtocol','form')
    p.click('#labAsk');p.click('#labSend');until()
    assert len(requests)==2
    p.click('#labPair')
    p.wait_for_function("results[0]?.data?.estimate==='AI 背面估算'")
    assert not p.locator('#photoLab').is_visible()
    assert 'mock-only' not in p.evaluate("JSON.stringify(localStorage)")
    assert not errors,errors
    print('Lab OK')
 except Exception:
    shot('failed');print('FAIL',errors,p.inner_text('#labStatus'));raise
