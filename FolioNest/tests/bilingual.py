"""Record real embedded 24 kHz audio and verify browser scheduling end to end."""
from stage import *
from playwright.sync_api import expect
from base64 import b64decode
from collections import Counter
from array import array
from math import sqrt
import wave

capture=r"""
window.rendered=[]; window.spans=[]; window.startedAt=0; window.audioCtx=null;
const NativeWorker=window.Worker;
window.Worker=class extends NativeWorker{
  constructor(url,...args){
    super(url,...args);
    this.voice=/\/voice\.js/.test(url);
  }
  postMessage(data,...rest){
    if(this.voice)window.spans.push({...data});
    return super.postMessage(data,...rest);
  }
};
const start=AudioBufferSourceNode.prototype.start;
AudioBufferSourceNode.prototype.start=function(at,...args){
  const samples=this.buffer.getChannelData(0);
  const data=Int16Array.from(samples,x=>Math.round(32767*x));
  const bytes=new Uint8Array(data.buffer);
  let text='';
  for(let k=0;k<bytes.length;k+=8192)text+=String.fromCharCode(...bytes.subarray(k,k+8192));
  window.audioCtx=this.context;
  window.rendered.push({at,now:this.context.currentTime,duration:this.buffer.duration,hz:this.buffer.sampleRate,
    recorded:performance.now(),data:btoa(text)});
  return start.call(this,at,...args);
};
Object.defineProperty(window,'speechSynthesis',{value:null});
"""
book='清晨，窗外的雨停了。\n我走到书架前，挑了一本喜欢的书。\nOn a quiet morning, I opened the window and listened to the rain.\n重庆银行的行长说，明天的会议改到上午十点。'
with browser() as (b,url):
    def setup(w,h):
        p=page(b,w,h,'light',w<700)
        p.add_init_script(capture)
        p.external=[]
        p.banks=Counter()
        def request(r):
            if r.url.startswith('http') and not r.url.startswith(url):p.external.append(r.url)
            if '/public/' in r.url and r.url.endswith(('voice-lex.bin','voice-en.bin','lvdou.lvd','g2p.zg2u','g2p.wasm','lvdou.wasm')):p.banks[r.url.rsplit('/',1)[1]]+=1
        p.on('request',request)
        p.goto(url+'FolioNest/')
        return p

    def button(name):
        return p.get_by_role('button',name=name,exact=True).first

    def import_book(text):
        p.click('.shelfTop .main')
        with p.expect_file_chooser() as c:p.click('dialog .actions button')
        c.value.set_files(dict(name='双语录音测试.txt',mimeType='text/plain',buffer=text.encode()))
        p.locator('.bookCard').filter(has_text='双语录音测试').first.click()
        p.wait_for_selector('.flowPage p')

    def inspect_audio(count,name):
        items=p.evaluate('rendered')
        assert len(items)==count,(len(items),p.evaluate('spans'))
        data=[]
        for i,item in enumerate(items):
            assert item['hz']==24000 and item['duration']>.4
            if i:
                gap=item['at']-items[i-1]['at']-items[i-1]['duration']
                assert abs(gap)<.003,(i,gap)
            samples=array('h',b64decode(item['data']))
            rms=sqrt(sum(x*x for x in samples)/len(samples))/32768
            assert .04<rms<.21 and max(map(abs,samples))<32767,(i,rms)
            data.append(samples.tobytes())
        with wave.open(str(qa/(name+'.wav')),'wb') as f:
            f.setparams((1,2,24000,0,'NONE','not compressed'))
            f.writeframes(b''.join(data))
        print('PASS',name,round(sum(x['duration'] for x in items),2),'seconds at 24 kHz, gapless queue',
              [round(x['duration'],2) for x in items])
        assert not p.errors and not p.external,(p.errors,p.external)

    p=setup(1180,820)
    import_book(book)
    assert not p.banks,p.banks
    button('从本页朗读').click()
    expect(p.locator('.speechBar')).to_contain_text('正在朗读',timeout=15000)
    expect(p.locator('.speechBar')).to_have_count(0,timeout=42000)
    parts=p.evaluate('spans')
    assert [x['lang'] for x in parts]==['zh','zh','en','zh'],parts
    assert parts[2]['text']==book.split('\n')[2] and len(parts[2]['text'])>42
    assert p.banks=={'lvdou.lvd':1,'g2p.zg2u':1,'lvdou.wasm':1,'g2p.wasm':1,'voice-en.bin':1,'voice-lex.bin':1},p.banks
    inspect_audio(4,'FolioNest-bilingual')
    p.close()

    # No Mandarin model for English-only playback. Confirm that a selected
    # male voice survives reloading and that stop cancels outstanding buffers.
    p=setup(375,812)
    button('设置').click()
    button('英文男声').click()
    p.reload()
    button('设置').click()
    expect(button('英文男声')).to_have_attribute('aria-pressed','true')
    p.get_by_label('试听内容').select_option('en')
    p.locator('.voiceOptions').evaluate("el=>el.scrollIntoView({block:'center'})")
    p.screenshot(path=qa/'bilingual-settings-phone.png')
    button('试听语音').click()
    expect(button('停止试听')).to_be_visible(timeout=16000)
    assert p.banks=={'voice-en.bin':1,'voice-lex.bin':1},p.banks
    assert p.evaluate("spans[0].englishVoice==='M2' && spans[0].lang==='en'")
    inspect_audio(1,'FolioNest-English-M2')
    button('停止试听').click()
    for _ in range(100):
        if p.evaluate("audioCtx.state==='closed'"):break
        p.wait_for_timeout(30)
    assert p.evaluate("audioCtx.state==='closed'")
    button('恢复默认语音').click()
    expect(button('英文女声')).to_have_attribute('aria-pressed','true')
    p.get_by_label('试听内容').select_option('mixed')
    button('试听语音').click()
    p.locator('.voicePreview button').click()
    p.wait_for_timeout(700)
    assert p.evaluate('rendered.length')==1
    assert not p.errors and not p.external
    print('PASS English-only lazy loading, male voice, persisted preferences, reset and cancel')
    p.close()
