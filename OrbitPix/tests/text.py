"""Exercise offline text recognition and a mocked, opt-in transcription."""
from pathlib import Path
from playwright.sync_api import sync_playwright,expect
import json,re
root=Path(__file__).resolve().parents[1]
out=root/'build'/'text-test'
calls=[]
def route(m):
    req=m.request
    headers={'Access-Control-Allow-Origin':'*','Access-Control-Allow-Methods':'POST,OPTIONS','Access-Control-Allow-Headers':'authorization,content-type'}
    if req.method=='OPTIONS':return m.fulfill(status=204,headers=headers)
    assert req.url=='https://transcript.example/v1/audio/transcriptions',req.url
    assert req.headers.get('authorization')=='Bearer offline-fixture'
    body=req.post_data_buffer
    assert b'sound.wav' in body and b'RIFF' in body and b'WAVE' in body
    assert b'traineddata' not in body and b'.mp4' not in body
    calls.append(len(body))
    m.fulfill(json={'language':'zh','segments':[{'start':0,'end':1.74,'text':'燕子经过山谷'},{'start':1.9,'end':3.82,'text':'河岸旁的灯塔'}]},headers=headers)
def suite(p):
    find=lambda id:p.locator('#'+id)
    def click(id):find(id).click()
    def setv(id,v):find(id).select_option(str(v))
    def save(ext):
        setv('otFormat',ext)
        with p.expect_download() as d:click('otSave')
        assert d.value.suggested_filename.endswith('.'+ext)
        dst=out/('extracted.'+ext)
        d.value.save_as(dst)
        return dst.read_text('utf-8-sig')
    def wait():
        p.wait_for_function("document.querySelector('#otStop').hidden",timeout=60000)
        print(find('otMsg').inner_text(),find('otDraft').input_value()[:120],flush=True)
    def check_layout(w,h,tag):
        p.set_viewport_size({'width':w,'height':h})
        p.wait_for_timeout(290)
        assert p.eval_on_selector('#textDesk','d=>[d,...d.querySelectorAll(".ot-frame,.ot-left,.ot-body,.ot-result")].every(e=>e.scrollWidth<=e.clientWidth+2)')
        p.screenshot(path=out/(tag+'.png'))
    p.route('https://**/*',route)
    p.goto((root/'app/index.html').as_uri())
    p.wait_for_function('!!window.OrbitText')
    p.wait_for_timeout(1300)
    click('readPhotos')
    find('otPick').set_input_files([out/'library.png',out/'dark.png'])
    p.wait_for_selector('#otPicture:visible')
    click('otRead');wait()
    assert find('otList').locator('button').count()==2
    assert '图书馆开放时间' in find('otDraft').input_value()
    click('otRotate');click('otRotate');click('otRotate');click('otRotate')
    p.wait_for_timeout(200)
    find('otList').locator('button').last.click()
    assert '2048' in find('otDraft').input_value()
    find('otDraft').fill('Star Ocean 2048\n校对文字')
    txt=save('txt')
    assert '校对文字' in txt and '12345' in txt and '图书馆' in txt
    md=save('md')
    assert '## dark.png' in md and '校对文字' in md
    check_layout(1270,843,'photos')
    click('otClear');click('otYes')
    rect=find('otCanvas').bounding_box()
    p.mouse.move(rect['x']+8,rect['y']+8);p.mouse.down()
    p.mouse.move(rect['x']+rect['width']-3,rect['y']+.36*rect['height'],steps=6)
    p.mouse.up()
    assert find('otArea').input_value()=='crop'
    setv('otLanguage','eng');click('otOnce');wait()
    assert '2048' in find('otDraft').input_value() and 'Gate' not in find('otDraft').input_value()
    click('otClose')
    expect(find('otConfirm')).to_be_visible()
    click('otNo')
    click('otClose');click('otYes');p.wait_for_timeout(220)
    print('PASS photo OCR, batch, crop, edit, TXT and MD, close prompt',flush=True)
    with p.expect_file_chooser() as d:click('readVideo')
    d.value.set_files(out/'signs.mp4')
    expect(find('textDesk')).to_be_visible(timeout=20000)
    setv('otArea','bottom');setv('otLanguage','eng')
    click('otRead');wait()
    expect(find('otCount')).to_contain_text('2 段')
    check_layout(1240,910,'film')
    p.emulate_media(color_scheme='dark')
    check_layout(370,805,'phone')
    srt=save('srt')
    vtt=save('vtt')
    assert '00:00:00,000 --> 00:00:02,000' in srt and srt.count('2048')==1 and srt.count('2049')==1,srt
    assert 'WEBVTT' in vtt and '00:00:02.000 --> 00:00:04.000' in vtt
    find('otTimed').check()
    assert '[00:00:02.000]' in save('txt')
    p.set_viewport_size({'width':1250,'height':900})
    click('otSub')
    expect(find('cueCount')).to_contain_text('2 条')
    click('subText');click('otRead');wait()
    assert 'River Station 2048' in save('txt')
    assert not calls
    print('PASS timed video OCR, repeated caption merge, digit change, SRT / VTT, subtitle timeline, text of existing track',flush=True)
    p.click('[data-method="voice"]')
    click('otConnect')
    find('endpoint').fill('https://transcript.example/v1')
    find('secret').fill('offline-fixture')
    p.locator('#connection .primary').click()
    click('otRead');click('no');assert not calls
    click('otRead');click('yes');click('otYes');wait()
    assert calls and '河岸旁的灯塔' in save('txt')
    assert 'offline-fixture' not in p.evaluate('JSON.stringify(localStorage)')
    click('otClose');p.wait_for_timeout(150)
    expect(find('cueCount')).to_contain_text('2 条')
    print('PASS explicit ASR consent and cancellation, WAV-only multipart, timed transcript, existing captions preserved',flush=True)
    click('extractText')
    click('otRead');click('otStop')
    wait();assert not find('otDraft').input_value()
    click('otClose')
    print('PASS worker stop and close')
with sync_playwright() as pw:
    b=pw.chromium.launch(channel='chrome',args=['--enable-unsafe-swiftshader','--disable-background-networking'])
    p=b.new_page(viewport={'width':1270,'height':820},color_scheme='light')
    p.set_default_timeout(12500)
    errors=[]
    p.on('pageerror',lambda e:errors.append(str(e)[:220]))
    try:suite(p);assert not errors,errors
    except Exception:
        print(errors,p.locator('#otMsg').inner_text(timeout=600)[:150],flush=True)
        p.screenshot(path=out/'failure.png')
        raise
    finally:b.close()
