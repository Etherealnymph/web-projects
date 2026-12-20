"""Run the released OrbitPix HTML offline and make an editable example and a 720p movie."""
import os,io,zipfile,json
from pathlib import Path
import av,numpy as np
from PIL import Image
from playwright.sync_api import sync_playwright
os.chdir(Path(__file__).resolve().parents[1])
work=Path('build/video-test/sample')
work.mkdir(parents=True,exist_ok=True)
dest=Path('release')
rootname='OrbitPix-Letter'
sub='''1
00:00:00,350 --> 00:00:03,600
山那边，藏着一片海。
Beyond the hills lies the sea.

2
00:00:04,300 --> 00:00:07,700
我把晚霞装进信封。
I tucked the sunset into a letter.

3
00:00:08,270 --> 00:00:10,800
寄给明天的你。
For you to open tomorrow.
'''
(work/'letter.srt').write_text(sub,encoding='utf8')
errors=[]
with sync_playwright() as pw:
    browser=pw.chromium.launch(channel='chrome',headless=True,args=['--enable-unsafe-swiftshader'])
    page=browser.new_page(viewport={'width':1440,'height':910},color_scheme='dark',accept_downloads=True)
    page.set_default_timeout(12000)
    page.on('pageerror',lambda e:errors.append(str(e)))
    def reject(req):
        errors.append(req.request.url[:120])
        req.abort()
    page.route('https://**/*',reject)
    page.route('http://**/*',reject)
    page.goto((dest/'OrbitPix.html').resolve().as_uri()+'#video',timeout=60000)
    root=page.locator('#videoRoot')
    def el(k):return root.locator('#'+k)
    def tab(k):root.locator('nav [data-tab="'+k+'"]').click()
    def wait():el('task').wait_for(state='hidden',timeout=60000)
    def dl(k,path):
        with page.expect_download(timeout=150000) as item:el(k).click()
        item.value.save_as(path)
        wait()
    def change(k,val):el(k).evaluate('(e,v)=>{e.value=v;e.dispatchEvent(new Event("input"));e.dispatchEvent(new Event("change"));}',str(val))
    el('demo').click()
    tab('subs')
    el('subPick').set_input_files(work/'letter.srt')
    wait()
    assert el('cueCount').inner_text()=='3 条'
    change('subSize',4.25)
    change('subStyle','outline')
    change('subY',86)
    tab('voice')
    assert el('provider').input_value()=='builtin'
    el('voiceName').select_option('en-slt')
    el('dubSubs').click()
    wait()
    assert el('soundCount').inner_text()=='3 段',el('toast').text_content()
    change('scrub',1.5)
    tab('subs')
    page.wait_for_timeout(200)
    page.screenshot(path=work/'editor.png')
    el('filesMenu').click()
    dl('saveProject',work/(rootname+'.orbitpix.zip'))
    with zipfile.ZipFile(work/(rootname+'.orbitpix.zip')) as z:
        assert z.testzip() is None and len(z.namelist())==4
        meta=json.loads(z.read('orbitpix.json'))
        assert meta['p']['mode']=='both' and len(meta['catalog'])==3 and b'http' not in z.read('orbitpix.json')
    el('filesMenu').click()
    el('resetProject').click()
    el('yes').click()
    el('projectPick').set_input_files(work/(rootname+'.orbitpix.zip'))
    wait()
    assert root.locator('.segment').count()==3
    assert root.locator('#dubs .event').count()==3
    tab('output')
    change('fps',30)
    change('fmt','mp4')
    change('compression','rate')
    change('rate',4200)
    print('Exporting',el('estimate').inner_text(),el('estimateDetail').inner_text(),flush=True)
    movie=work/(rootname+'.mp4')
    dl('save',movie)
    assert not errors,errors
    browser.close()
with av.open(movie) as f:
    assert [s.codec_context.name for s in f.streams]==['h264','aac']
    assert abs(f.duration/1e6-11)<.045
    n=0
    contact=[]
    for pic in f.decode(video=0):
        if n in (43,167,280):
            shot=pic.to_image()
            assert shot.size==(1280,720)
            contact.append(shot.resize((600,338),Image.Resampling.LANCZOS))
        n+=1
    assert n==330
    Image.fromarray(np.vstack([np.array(x) for x in contact])).save(work/'frames.png')
with av.open(movie) as f:
    snd=np.concatenate([t.to_ndarray()[0] for t in f.decode(audio=0)])
    for a,b in [(.45,2),(4.4,6),(8.4,9.9)]:
        assert np.std(snd[round(a*48000):round(b*48000)])>.03
for suffix in ['.mp4','.orbitpix.zip']:
    data=(work/(rootname+suffix)).read_bytes()
    (dest/(rootname+suffix)).write_bytes(data)
    print(rootname+suffix,len(data))
print('PASS offline round-trip, 330 frames and 3 voice cues')