"""End-to-end browser checks with generated input and a local response stub."""
import base64,json,os,struct
from io import BytesIO
from PIL import Image,ImageDraw,ImageChops
from pathlib import Path
from playwright.sync_api import sync_playwright
os.chdir(Path(__file__).resolve().parent.parent)
out=Path('build/test')
out.mkdir(exist_ok=True)
errors=[]
def glb():
    binary=struct.pack('<9f',-.8,-.5,0.,.8,-.5,0.,0.,.7,0.)
    spec={'asset':{'version':'2.0'},'scene':0,'scenes':[{'nodes':[0]}],'nodes':[{'mesh':0}],
          'meshes':[{'primitives':[{'attributes':{'POSITION':0}}]}],
          'accessors':[{'bufferView':0,'componentType':5126,'count':3,'type':'VEC3','min':[-.8,-.5,0.],'max':[.8,.7,0.]}],
          'bufferViews':[{'buffer':0,'byteLength':len(binary)}],'buffers':[{'byteLength':len(binary)}]}
    text=json.dumps(spec).encode()
    text+=b' '*(-len(text)%4)
    raw=struct.pack('<4sIIII',b'glTF',2,28+len(text)+len(binary),len(text),0x4e4f534a)+text+struct.pack('<II',len(binary),0x004e4942)+binary
    return base64.b64encode(raw).decode()
def listen(p):
    p.on('pageerror',lambda ex:errors.append(str(ex)))
    p.on('console',lambda m:print(m.text[:300]) if m.type=='error' else None)
    p.set_default_timeout(10000)
def check_file(p,file):
    viewer=p.context.new_page()
    listen(viewer)
    viewer.goto(file.resolve().as_uri())
    viewer.wait_for_selector('#loading',state='detached')
    viewer.click('#home')
    a=viewer.locator('#angle').inner_text()
    viewer.mouse.move(420,300)
    viewer.mouse.down()
    viewer.mouse.move(560,320)
    viewer.mouse.up()
    assert viewer.locator('#angle').inner_text()!=a
    viewer.close()
def export(p,kind,file,fields={},presets=None):
    p.click('#export')
    p.click('[data-export="'+kind+'"]')
    for name,value in fields.items(): p.fill('#'+name,str(value))
    if presets:p.click(presets)
    with p.expect_download(timeout=30000) as save:
        p.click('#submit')
    save.value.save_as(file)
    assert file.stat().st_size>500
    print('Export',file,file.stat().st_size,flush=True)
def run(browser):
    assert Path('app/index.html').read_bytes()==Path('build/OrbitPix.html').read_bytes()
    context=browser.new_context(viewport={'width':1320,'height':860},accept_downloads=True,offline=True)
    page=context.new_page()
    listen(page)
    page.goto(Path('app/index.html').resolve().as_uri())
    assert page.evaluate("typeof window.Orbit?.Stage==='function'"),'Missing inline 3D engine'
    page.wait_for_selector('.choice')
    assert page.locator('.photo').count()==6
    page.click('#play')
    page.wait_for_timeout(400)
    page.click('#play')
    assert page.inner_text('#angle')!='25°'
    page.click('#reset')
    page.click('#right');assert page.inner_text('#angle')=='70°'
    page.click('#reset')
    for t in ('clay','wire','solid'):
        page.click('#viewStyle');page.click('[data-view="'+t+'"]')
    page.click('#expand');page.keyboard.press('Escape')
    assert not page.locator('#preview').evaluate("p=>p.classList.contains('full')")
    export(page,'png',out/'front.png',{'width':540,'height':480},'[data-yaw="0"]')
    export(page,'png',out/'back.png',{'width':540,'height':480},'[data-yaw="180"]')
    front,back=Image.open(out/'front.png'),Image.open(out/'back.png')
    assert front.size==back.size==(540,480)
    assert ImageChops.difference(front.convert('RGB'),back.convert('RGB')).getbbox()
    export(page,'gif',out/'spin.gif',{'width':256,'height':200,'frames':24,'fps':12})
    im=Image.open(out/'spin.gif')
    assert im.size==(256,200) and im.n_frames==24 and im.info['loop']==0
    for i in range(im.n_frames):
        im.seek(i);im.load()
        assert im.convert('RGBA').getpixel((0,0))[3]==0
    export(page,'html',out/'fox.html')
    check_file(page,out/'fox.html')
    print('Demo OK',flush=True)
    page.click('#settings');page.select_option('#theme','dark')
    page.select_option('#font','16');page.fill('#cases','2');page.click('#submit')
    page.emulate_media(color_scheme='light')
    page.reload()
    page.wait_for_selector('.photo')
    assert page.get_attribute('html','data-theme')=='dark' and page.inner_text('#amount')=='2'
    assert page.locator('html').evaluate("n=>getComputedStyle(n).fontSize")=='16px'
    page.click('#settings');page.select_option('#theme','light');page.click('#submit')
    page.emulate_media(color_scheme='dark');page.wait_for_timeout(200)
    assert page.get_attribute('html','data-theme')=='light'
    page.click('#settings');page.select_option('#theme','system');page.click('#submit')
    assert page.get_attribute('html','data-theme')=='dark'
    page.emulate_media(color_scheme='light')
    page.wait_for_function("document.documentElement.dataset.theme==='light'")
    print('Preferences OK',flush=True)
    photos=page.locator('.photo img').evaluate_all('nodes=>nodes.map(n=>n.src)')
    names=[]
    for i,s in enumerate(photos):
        name=out/f'photo{i}.webp'
        name.write_bytes(base64.b64decode(s.split(',')[1]))
        names.append(str(name))
    page.set_input_files('#files',names)
    page.wait_for_selector('#placeholder')
    page.click('.photo button')
    page.fill('#photoAngle','10')
    page.click('#submit')
    assert page.locator('.photo button').first.inner_text()=='10°'
    page.click('#even')
    page.click('#generate')
    page.wait_for_selector('.choice')
    assert page.locator('.choice').count()==2
    page.click('#next')
    page.wait_for_function("document.querySelector('#list').children[1].classList.contains('active')")
    export(page,'html',out/'multi.html')
    check_file(page,out/'multi.html')
    export(page,'gif',out/'multi.gif',{'width':200,'height':200,'frames':24})
    assert Image.open(out/'multi.gif').n_frames==24
    print('Multi OK',flush=True)
    page.click('#clear');page.click('#submit')
    single=Image.new('RGB',(500,440),'white')
    dr=ImageDraw.Draw(single)
    dr.ellipse((90,70,410,390),fill='#d34016');dr.ellipse((155,90,300,230),fill='#ffe926')
    single.save(out/'single.png')
    page.set_input_files('#files',str(out/'single.png'))
    page.wait_for_selector('.photo')
    page.click('#generate');page.wait_for_selector('.choice')
    assert page.locator('.choice').count()==2
    export(page,'png',out/'relief.png',{'width':380,'height':380,'yaw':50})
    export(page,'html',out/'relief.html')
    check_file(page,out/'relief.html')
    print('Relief OK',flush=True)
    context.set_offline(False)
    requests=[]
    def intercept(route):
        req=route.request
        data=req.post_data_json
        assert req.headers['authorization']=='Bearer private-example'
        requests.append(data)
        route.fulfill(status=200,json={'results':[{'glb':glb()},{'images':data['images']}]})
    page.route('https://api.example.invalid/test',intercept)
    page.click('[data-mode=api]')
    page.fill('#url','https://api.example.invalid/test');page.fill('#key','private-example')
    page.click('#generate')
    assert not requests
    page.click('#submit')
    page.wait_for_function("document.querySelector('.choice')?.title==='云端模型'")
    assert len(requests)==1 and requests[0]['count']==2 and len(requests[0]['images'])==1
    export(page,'html',out/'api.html')
    html=(out/'api.html').read_text('utf8')
    assert 'private-example' not in html and 'api.example.invalid' not in html
    check_file(page,out/'api.html')
    print('API OK',flush=True)
    for w,h in [(360,680),(390,844),(768,1024),(910,600),(1024,680),(1320,860)]:
        page.set_viewport_size({'width':w,'height':h})
        for name in ['results','photos','config']:
            if w<=880:page.click('#tabs [data-tab="'+name+'"]')
            clipped=page.evaluate("""()=>['photos','config','preview','toolbar','tabs'].filter(k=>{const el=document.getElementById(k);return el.scrollWidth>el.clientWidth+3})""")
            if clipped:print('Layout',w,h,name,clipped,flush=True)
    print('Page errors',errors,flush=True)
    assert not errors
with sync_playwright() as p:
    browser=p.chromium.launch(channel='chrome')
    try:run(browser)
    except Exception:
        for i,page in enumerate(browser.contexts[0].pages):
            page.screenshot(path=out/f'failure-{i}.png')
        print('Page errors',errors)
        raise
    finally:browser.close()
