"""Exercise optional device speech failover and selection on real reader pages."""
from stage import *
from playwright.sync_api import expect

mock=r"""
window.calls=[];window.offline=[];
window.SpeechSynthesisUtterance=class{constructor(text){this.text=text}};
Object.defineProperty(window,'speechSynthesis',{value:{
  getVoices:()=>[{lang:'en-US',localService:false},{lang:'zh-CN',localService:true},
    ...(window.testCase==='missing'?[]:[{lang:'en-GB',localService:true}])],
  speak(u){
    if(!u.voice.localService)throw Error('network voice');
    calls.push([u.lang,u.text]);
    setTimeout(()=>{
      if(u.lang==='en-GB'&&testCase==='silent'){u.onend?.();return}
      if(u.lang==='en-GB'&&testCase==='failed'){u.onerror?.();return}
      u.onstart?.();
      setTimeout(()=>u.onend?.(),65);
    },10);
  },
  pause(){},resume(){},cancel(){}
}});
const NativeWorker=Worker;
window.Worker=class extends NativeWorker{
  constructor(url,...args){super(url,...args);this.voice=/voice\.js/.test(url)}
  postMessage(data,...rest){
    if(this.voice)offline.push([data.lang,data.text]);
    return super.postMessage(data,...rest);
  }
};
"""

with browser() as (b,url):
    for scenario in ('local','missing','failed','silent'):
        p=page(b,1000,800,'light')
        p.add_init_script(mock+"window.testCase='"+scenario+"';localStorage.folioLook=JSON.stringify({system:true});")
        p.goto(url+'FolioNest/')
        p.get_by_role('button',name='设置',exact=True).first.click()
        preview=p.locator('.voicePreview button')
        preview.click()
        expect(preview).to_have_text('试听语音',timeout=24000)
        calls,offline=p.evaluate('[calls,offline]')
        assert calls[0][0]=='zh-CN'
        if scenario=='local':
            assert [x[0] for x in calls]==['zh-CN','en-GB','zh-CN'] and not offline,(calls,offline)
        else:
            assert [x[0] for x in offline]==['en','zh'],(calls,offline)
            assert offline[0][1]=='The morning light fell softly across the room.'
        assert not p.errors,p.errors
        print('PASS device speech',scenario,'system and offline sentence counts',len(calls),len(offline))
        p.close()

    p=page(b,360,768,'light',True)
    p.add_init_script(mock)
    p.goto(url+'FolioNest/')
    p.click('.shelfTop .main')
    with p.expect_file_chooser() as c:p.click('dialog .actions button')
    excerpt='I opened the window and listened to the rain.'
    sample='窗外的雨停了。\n'+excerpt+'\n既不读这一句，也不翻到下一页。'
    c.value.set_files(dict(name='朗读选文测试.txt',mimeType='text/plain',buffer=sample.encode()))
    p.locator('.bookCard').filter(has_text='朗读选文测试').first.click()
    line=p.locator('.flowPage p').filter(has_text=excerpt).first
    line.evaluate("""el=>{
        const r=document.createRange(),s=getSelection();
        r.selectNodeContents(el);s.removeAllRanges();s.addRange(r);
    }""")
    tool=p.locator('.selectionTools')
    expect(tool).to_be_visible()
    box=tool.bounding_box()
    assert box['x']>=0 and box['width']+box['x']<=360,box
    p.screenshot(path=qa/'voice-selection.png')
    tool.get_by_role('button',name='朗读选文').click()
    expect(p.locator('.speechBar')).to_contain_text('正在朗读',timeout=16000)
    p.locator('.speechBar').get_by_role('button',name='暂停').click()
    p.wait_for_timeout(360)
    expect(p.locator('.speechBar')).to_contain_text('已暂停')
    p.locator('.speechBar').get_by_role('button',name='继续').click()
    expect(p.locator('.speechBar')).to_have_count(0,timeout=13000)
    assert p.evaluate('offline')==[['en',excerpt]],p.evaluate('offline')
    assert not p.errors and not p.evaluate('calls')
    print('PASS select and listen, no spill into neighboring paragraphs, no system voice by default')
    p.close()
