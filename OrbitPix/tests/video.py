"""Exercise the packaged page offline. All speech HTTP requests use a local fixture.
Run tests/video_fixtures.py first. Requires Playwright, Chrome, PyAV, Pillow, NumPy.
"""
from pathlib import Path
import os,json,zipfile,sys,io,wave,re,traceback
from playwright.sync_api import sync_playwright
import av,numpy as np
os.chdir(Path(__file__).resolve().parent.parent)
test=Path('build/video-test')
out=test/'qa'
out.mkdir(parents=True,exist_ok=True)
def probe(path):
    with av.open(path if isinstance(path,Path) else io.BytesIO(path)) as f:
        return f.duration/1e6,tuple(s.codec_context.name for s in f.streams)
def frames(file,times):
    with av.open(file) as f:
        values=[]
        for frame in f.decode(video=0):
            if frame.time+.001>=times[len(values)]:
                values.append(frame.to_ndarray(format='rgb24'))
                if len(values)==len(times):break
        return values
def sound(file):
    with av.open(file) as f:
        return np.concatenate([x.to_ndarray()[0].astype(float) for x in f.decode(audio=0)])
def peak(data,start,dur=.3):
    y=data[int(start*48000):int((start+dur)*48000)]
    return round(48000*np.argmax(np.abs(np.fft.rfft(y)))/len(y))
def tests(page):
    errors=[];calls=[];fail=[False];api='https://orbit-service.invalid/v1'
    def log(e):
        print('error',str(e)[:380],flush=True)
        errors.append(str(e)[:300])
    page.on('pageerror',log)
    def route(req):
        url=req.request.url
        if not url.startswith(api+'/'):return req.abort()
        headers={'access-control-allow-origin':'*','access-control-allow-methods':'OPTIONS, POST','access-control-allow-headers':'Authorization, Content-Type'}
        if req.request.method=='OPTIONS':return req.fulfill(status=204,headers=headers)
        data=req.request.post_data_buffer
        assert req.request.headers.get('authorization')=='Bearer demo-only' and req.request.method=='POST'
        k=url.split('/')[-1];calls.append(k)
        if fail[0]:return req.fulfill(status=429,headers=headers)
        if k=='transcriptions':
            assert b'RIFF' in data and b'sound.wav' in data and b'whisper-1' in data
            return req.fulfill(headers=headers,json={'segments':[{'start':0,'end':1.3,'text':'早上好'},{'start':1.4,'end':2.85,'text':'去海边吧'}]})
        if k=='completions':
            assert 'messages' in json.loads(data)
            return req.fulfill(headers=headers,json={'choices':[{'message':{'content':'Good morning' if '早上' in data.decode() else 'Hello, sea'}}]})
        if k=='speech':
            assert json.loads(data).get('voice')=='nova'
            return req.fulfill(headers=headers,content_type='audio/wav',body=(test/'tone.wav').read_bytes())
        return req.abort()
    page.route('https://**/*',route)
    page.set_default_timeout(7500)
    page.goto(Path('app/index.html').resolve().as_uri())
    page.locator('#openVideo').click()
    root=page.locator('#videoRoot')
    def loc(id):return root.locator('#'+id)
    def click(id):loc(id).click()
    def txt(id):return loc(id).text_content()
    def tab(k): root.locator('nav [data-tab="'+k+'"]').click()
    def setval(id,v,only=False):
        loc(id).evaluate('(e,v)=>{e.value=v;e.dispatchEvent(new Event("input",{bubbles:true}));if(!'+str(only).lower()+')e.dispatchEvent(new Event("change",{bubbles:true}))}',str(v))
    def snap(name):
        page.wait_for_timeout(120);page.screenshot(path=out/(name+'.png'))
    def waitTask():
        loc('task').wait_for(state='hidden',timeout=60000)
    def file(id,*files):
        loc(id).set_input_files([test/f for f in files])
        waitTask()
    def waitfor(s,timeout=8000):
        page.wait_for_function('()=>{const $=id=>document.getElementById("videoRoot").shadowRoot.getElementById(id);return '+s+'}',timeout=timeout)
    def dl(id,name):
        try:
            with page.expect_download(timeout=45000) as r:click(id)
            r.value.save_as(out/name);waitTask()
        except Exception:
            print('download failure',id,txt('taskText'),txt('toast'),txt('estimate'));raise
        return out/name
    def confirm(id):
        click(id);click('yes');waitTask()
    def count():return root.locator('.segment').count()
    def reset():
        if count():
            click('filesMenu');click('resetProject');click('yes')
        assert not count()
    def soundCfg():
        tab('voice');click('voiceApi')
        loc('endpoint').fill(api);loc('secret').fill('demo-only')
        root.locator('#connection button.primary').click()
        loc('provider').select_option('api');loc('voiceName').select_option('nova')
    try:
        file('mediaPick','ocean.mp4','coral.webm')
        assert count()==2 and txt('total')=='/ 00:05.0'
        snap('two')
        click('play');waitfor('+$("scrub").value>.25')
        click('play')
        setval('scrub',1.5);click('split');assert count()==3
        setval('speed',2);assert txt('total')=='/ 00:04.3',txt('total')
        click('right')
        assert 'coral' in root.locator('.segment').nth(1).text_content()
        click('undo');click('redo')
        tab('title')
        loc('cardTitle').fill('片头');setval('cardDuration',.5)
        assert loc('cardPreview').is_visible() and count()==3
        snap('draft')
        click('endPreview');assert not loc('cardPreview').is_visible()
        click('previewCard');assert loc('cardPreview').is_visible()
        loc('where').select_option('first');click('insertCard')
        assert not loc('cardPreview').is_visible()
        setval('scrub',1.25);click('newCard')
        loc('cardTitle').fill('过渡');setval('cardDuration',.5);loc('where').select_option('here');click('insertCard')
        assert count()==6,count()
        click('newCard');file('photoPick','frame.png')
        loc('cardTitle').fill('片尾');setval('cardDuration',.5);loc('where').select_option('last');click('insertCard')
        assert count()==7 and txt('total')=='/ 00:05.8',(count(),txt('total'))
        snap('cards')
        tab('output')
        setval('width',320);setval('fps',24)
        assert loc('height').input_value()=='180'
        setval('compression','size');setval('targetMB',.84)
        snap('render')
        film=dl('save','mix.mp4')
        dur,codecs=probe(film);assert abs(dur-5.75)<.06 and codecs==('h264','aac'),(dur,codecs)
        first,second,third,fourth,tail=frames(film,[0,.8,2.9,4.9,5.6])
        assert second.shape==(180,320,3) and second[47,140,2]>135
        assert third[47,150,0]>150 and fourth[58,128,2]>140
        assert tail[37,220,2]>95
        tones=sound(film)
        print('cut & mix',dur,codecs,[(t,peak(tones,t)) for t in [.59,1.89,2.68,4.57]],flush=True)
        assert abs(peak(tones,.62)-440)<8 and abs(peak(tones,2.68)-660)<8 and abs(peak(tones,4.57)-880)<8
        setval('scope','clips');file1=dl('save','parts.zip')
        with zipfile.ZipFile(file1) as z:
            assert len(z.namelist())==7 and z.testzip() is None
            assert all(abs(probe(z.read(m))[0]-n)<.061 for m,n in zip(z.namelist(),[.5,.75,.5,.75,2,.75,.5]))
        setval('scope','interval');setval('interval',2);setval('fmt','webm')
        file2=dl('save','interval.zip')
        with zipfile.ZipFile(file2) as z:
            assert len(z.namelist())==3 and z.testzip() is None
            assert all(abs(probe(z.read(m))[0]-n)<.08 for m,n in zip(z.namelist(),[2,2,1.75]))
        print('split files and intervals OK',flush=True)
        click('filesMenu');proj=dl('saveProject','project.zip')
        with zipfile.ZipFile(proj) as z:assert len(z.namelist())==4 and z.testzip() is None
        reset();file('projectPick','qa/project.zip')
        assert count()==7 and txt('total')=='/ 00:05.8'
        click('back');assert not root.is_visible();page.locator('#openVideo').click()
        assert count()==7
        reset();file('mediaPick','ocean.mp4')
        tab('subs');file('subPick','test.srt')
        assert txt('cueCount')=='2 条'
        click('filesMenu');dl('saveProject','bilingual.orbitpix.zip')
        setval('scrub',.45);snap('subtitles')
        srt=dl('srt','sub.srt').read_text(encoding='utf8')
        assert '你好，世界\nHello world' in srt,srt
        click('split')
        vtt=dl('vtt','sub.vtt').read_text(encoding='utf8')
        assert vtt.startswith('WEBVTT') and '00:00:00.450' in vtt
        click('undo');assert count()==1
        click('newCue');setval('subIn',2.85);setval('subOut',3)
        loc('zh').fill('再见');loc('en').fill('Bye');click('applySub')
        assert txt('cueCount')=='3 条'
        setval('scrub',.1)
        tab('voice');file('soundPick','tone.wav');assert txt('soundCount')=='1 段'
        click('removeOriginal');assert loc('removeOriginal').is_checked()
        tab('output');setval('scope','all');setval('fmt','wav')
        d=dl('save','one.wav');assert abs(probe(d)[0]-3)<.01
        with wave.open(str(d),'rb') as f:
            audio=np.frombuffer(f.readframes(f.getnframes()),dtype='<i2').reshape(-1,2)[:,0]
            assert abs(peak(audio,.4)-880)<8 and not np.max(np.abs(audio[72000:]))
        print('SRT/VTT and imported audio OK',flush=True)
        reset();file('mediaPick','ocean.mp4');soundCfg()
        confirm('redub')
        assert loc('removeOriginal').is_checked() and txt('soundCount')=='2 段',txt('toast')
        assert calls==['transcriptions','completions','completions','speech','speech'],calls
        snap('voice')
        tab('subs')
        assert 'Good morning' in dl('srt','translate.srt').read_text(encoding='utf8')
        tab('output');setval('fmt','mp4');setval('compression','quality')
        d=dl('save','dub.mp4')
        tones=sound(d)
        assert abs(peak(tones,.32)-880)<9 and abs(peak(tones,1.6)-880)<9
        assert np.abs(tones[60000:64300]).mean()<.01
        click('filesMenu');proj=dl('saveProject','dub.zip')
        with zipfile.ZipFile(proj) as z:
            assert b'demo-only' not in z.read('orbitpix.json') and b'http' not in z.read('orbitpix.json')
        reset();file('projectPick','qa/dub.zip');tab('voice')
        assert loc('removeOriginal').is_checked() and txt('soundCount')=='2 段'
        reset();file('mediaPick','ocean.mp4');tab('subs')
        confirm('live')
        waitfor('$("liveStatus").textContent.includes("实时翻译完成")')
        assert txt('cueCount')=='2 条' and '早上好' in txt('cueList') and 'Good morning' in txt('cueList')
        setval('scrub',.25);snap('live')
        click('undo');assert txt('cueCount')=='0 条'
        fail[0]=True
        initial=loc('mode').input_value()
        confirm('live')
        waitfor('$("toast").textContent.includes("429")')
        assert txt('cueCount')=='0 条' and loc('mode').input_value()==initial
        tab('voice');confirm('redub')
        assert '429' in txt('toast') and not loc('removeOriginal').is_checked()
        fail[0]=False
        tab('subs');confirm('autoSub');assert txt('cueCount')=='2 条'
        confirm('translate');assert 'Hello, sea' in txt('cueList')
        tab('voice');confirm('dubSubs')
        loc('narration').fill('Hello');confirm('narrate')
        assert txt('soundCount')=='3 段'
        print('voice, translation, live and rollback OK',flush=True)
        # Built-in voices produce independent PCM with no remote calls or native shell.
        reset();click('demo');tab('voice');loc('provider').select_option('builtin')
        countBefore=len(calls)
        filenames=[]
        for voice in ('zh-clear','zh-deep','zh-light','en-slt','en-rms'):
            tab('voice')
            setval('targetLang',voice[:2])
            loc('voiceName').select_option(voice)
            loc('narration').fill('你好，欢迎使用视频剪辑。' if voice.startswith('zh') else 'Hello, welcome to the video studio.')
            click('narrate');waitTask()
            assert '1 段' in txt('soundCount'),(voice,txt('toast'))
            click('filesMenu');archive=dl('saveProject',voice+'.zip')
            with zipfile.ZipFile(archive) as z:
                name=next(n for n in z.namelist() if n.startswith('assets/'))
                filename=out/(voice+'.wav')
                filename.write_bytes(z.read(name))
            with wave.open(str(filename),'rb') as f:
                rate=f.getframerate()
                x=np.frombuffer(f.readframes(f.getnframes()),dtype='<i2')/32768
                print('speech',voice,round(len(x)/rate,2),round(np.mean(x*x)**.5,4),flush=True)
                assert 1.1<len(x)/rate<7 and np.mean(x*x)**.5>.012
                assert x[:3000].max()>.018 or x[3000:6000].max()>.018
            filenames.append(filename)
            root.locator('#soundList [aria-label="删除这一段配音"]').first.click()
            assert txt('soundCount')=='0 段'
        assert len({p.read_bytes() for p in filenames})==5 and len(calls)==countBefore
        tab('voice')
        setval('targetLang','zh');loc('voiceName').select_option('zh-clear')
        loc('narration').fill('一共 12 个片段，Hello world.')
        click('narrate');waitTask()
        assert txt('soundCount')=='1 段',txt('toast')
        tab('output');setval('fmt','mp4');setval('width',384);setval('fps',15);setval('scope','one')
        f=dl('save','speech.mp4')
        assert probe(f)[1]==('h264','aac') and np.std(sound(f))>.012
        assert len(calls)==countBefore
        reset();file('mediaPick','ocean.mp4');tab('subs')
        setval('subIn',.1);setval('subOut',1.1)
        loc('zh').fill('同一句话');loc('en').fill('One sentence.')
        click('applySub');setval('scrub',.55);click('split');assert count()==2
        soundCfg();setval('targetLang','en')
        n=len(calls);confirm('redub')
        assert calls[n:]==['speech']
        assert txt('soundCount')=='2 段'
        click('filesMenu');file4=dl('saveProject','cross.zip')
        with zipfile.ZipFile(file4) as z:
            meta=json.loads(z.read('orbitpix.json'))
            a,b=(c['events'][0] for c in meta['p']['clips'])
            assert a['voice']==b['voice'] and a['group']==b['group']
        tab('output');setval('scope','all');setval('fmt','wav');d=dl('save','cross.wav')
        with wave.open(str(d),'rb') as f:
            pcm=np.frombuffer(f.readframes(f.getnframes()),dtype='<i2').reshape(-1,2)[:,0]
            assert abs(peak(pcm,.24)-880)<7 and abs(peak(pcm,.68)-880)<7
            assert not np.max(np.abs(pcm[54000:]))
        click('filesMenu');click('resetProject');click('no')
        assert count()==2
        setval('fmt','mp4');setval('fps','60');setval('width','1280')
        click('save');click('cancel');waitTask();assert count()==2
        print('clip-spanning voice sync and cancellation OK',flush=True)
        reset();file('mediaPick','ocean.mp4')
        tab('output');setval('fps','24');setval('compression','rate');setval('rate',500)
        for fmt in ('mov','mkv','mp3'):
            setval('fmt',fmt)
            saved=dl('save','other.'+fmt)
            t,streams=probe(saved)
            assert abs(t-3)<.1 and abs(peak(sound(saved),.24)-440)<8,(fmt,t,streams)
            if fmt=='mp3':assert len(streams)==1 and streams[0].startswith('mp3')
            else:
                assert streams[-1]==('opus' if fmt=='mkv' else 'aac')
                assert frames(saved,[.7])[0][33,48,2]>130
            print(fmt,t,streams,flush=True)
        tab('subs');loc('zh').fill('片段一');setval('subIn',0);setval('subOut',.6);click('applySub')
        setval('liveSource','captions');n=len(calls)
        confirm('live');waitfor('$("liveStatus").textContent.includes("实时翻译完成")')
        assert calls[n:]==['completions'],calls[n:]
        setval('scrub',0);setval('liveSource','fill');n=len(calls)
        confirm('live');waitfor('$("liveStatus").textContent.includes("实时翻译完成")')
        assert calls[n:]==['transcriptions','completions','completions'] and txt('cueCount')=='3 条'
        setval('scrub',0);n=len(calls)
        click('live');waitfor('$("liveStatus").textContent.includes("实时翻译完成")')
        assert len(calls)==n and txt('cueCount')=='3 条'
        reset();file('mediaPick','silent.mp4');tab('output')
        setval('fmt','mp3');assert loc('save').is_disabled()
        setval('fmt','mp4');mov=dl('save','muted.mp4')
        assert probe(mov)[1]==('h264',) and frames(mov,[.5])[0][44,107,1]>125
        print('live cue preservation, alternative formats and video without audio OK',flush=True)
        assert not errors,errors
        print('ALL OK',calls,flush=True)
    except Exception:
        snap('fail')
        print('failure state',txt('toast'),txt('taskText'),txt('estimate'),calls,flush=True)
        raise
if __name__=='__main__':
    with sync_playwright() as w:
        b=w.chromium.launch(channel='chrome',headless=True,args=['--enable-unsafe-swiftshader'])
        page=b.new_page(viewport={'width':1340,'height':820},accept_downloads=True,color_scheme='dark')
        tests(page)
        b.close()
