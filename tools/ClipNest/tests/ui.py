"""Exercise both responsive layouts against a deterministic, in-memory native bridge."""
from playwright.sync_api import sync_playwright,expect
from pathlib import Path
import json
from reading import check_reading

ROOT=Path(__file__).resolve().parents[1]
WEB=ROOT/'web'
BUILD=ROOT/'build'
BUILD.mkdir(exist_ok=True)
META=(WEB/'release.json').read_text(encoding='utf-8')
MOCK=r"""
const androidHost=IS_PHONE,meta=META;
const stamp=new Date();stamp.setHours(14,25,22,0);
const base={at:stamp.getTime(),note:'',favs:[],text:'',image:'',w:0,h:0};
const db0={schema:1,folders:[{name:'设计灵感',id:'b'.repeat(32)},{name:'项目资料',id:'c'.repeat(32)}],items:[
 {...base,id:'1'.repeat(32),text:'项目周会改到 2026 年 12 月 31 日，会议室 A302',favs:['c'.repeat(32)]},
 {...base,id:'2'.repeat(32),at:base.at-1460000,text:'https://example.org/design/system',note:'设计规范参考',favs:['b'.repeat(32)]},
 {...base,id:'3'.repeat(32),at:base.at-3700000,image:'3'.repeat(32)+'.png',w:512,h:512,note:'应用图标草稿'},
 {...base,id:'4'.repeat(32),at:base.at-8900000,text:'快递取件码 283091'},
 {...base,id:'5'.repeat(32),at:base.at-83600000,text:'整理会议记录，补齐上次讨论的细节。'}
]};
const mock=window.mock={log:[],next:'new',fail:false};
function post(raw){
 const msg=JSON.parse(raw);mock.log.push(msg);
 let value=true,error=null;
 switch(msg.op){
 case 'init':value={release:meta,data:localStorage.db||JSON.stringify(db0),path:'本机 / ClipNest',prefs:JSON.parse(localStorage.prefs||'{}')};break;
 case 'save':if(mock.fail)error='模拟存储失败';else localStorage.db=msg.data;break;
 case 'copy':if(mock.copyFail)error='复制失败';break;
 case 'prefs':localStorage.prefs=JSON.stringify(msg.prefs);break;
 case 'import':value=[{at:Date.now(),w:320,h:200,image:'f'.repeat(32)+'.png'}];break;
 case 'collect':value=[{at:Date.now(),text:'手动收录'}];break;
 case 'update':
   if(mock.next==='fail')error='模拟网络故障';
   else {
     const version=mock.next==='new'?'1.10.0':meta.version;
     value=JSON.stringify({schema:1,app:meta.app,published:meta.date,notes:meta.notes,url:'https://example.org/release',
       android:{package:'com.etherealnymph.clipnest',versionName:version,versionCode:meta.code+Number(mock.next==='new')},
       windows:{version}});
   }
   break;
 case 'path':value='测试目录 / ClipNest';break;
 }
 setTimeout(()=>window.receive({id:msg.id,value,error}),msg.op==='update'?100:5);
}
if(androidHost)window.ClipNestAndroid={post};
else {if(!window.chrome)window.chrome={};window.chrome.webview={postMessage:post,addEventListener:()=>{}};}
"""
def run(browser,phone):
    page=browser.new_page(viewport={'width':390,'height':820} if phone else {'width':1120,'height':760},color_scheme='light',locale='zh-CN')
    page.set_default_timeout(3500)
    errors=[]
    page.on('pageerror',lambda e:(print(e),errors.append(str(e))))
    page.on('console',lambda msg:print(msg.text) if msg.type=='error' else None)
    def serve(route):
        path=route.request.url.split('.local/')[-1]
        if path.startswith(('photo/','thumb/')):path='logo.png'
        f=WEB/path
        if f.is_file():route.fulfill(path=f)
        else:route.fulfill(status=404)
    page.route('https://clipnest.local/**',serve)
    page.add_init_script(MOCK.replace('IS_PHONE',json.dumps(phone)).replace('META',META))
    page.goto('https://clipnest.local/index.html')
    L=page.locator
    def act(a,root=''):L(root+' [data-act="'+a+'"]:visible').first.click()
    def ok():act('ok','#dialog');expect(L('#shade')).to_be_hidden()
    def nav():
        if phone and not L('#app.open').count():act('navOpen')
    def save(name):page.screenshot(path=BUILD/('mobile-' if phone else 'desktop-').__add__(name+'.png'))
    def check_width():
        assert page.evaluate("Array.from(document.querySelectorAll('main,.tools,.heading,#dialog,.body,#bulk,.pair')).filter(e=>e.clientWidth && e.scrollWidth>e.clientWidth+2).map(e=>e.className)") == []
    page.wait_for_timeout(200)
    if not L('article').count():print(page.locator('body').inner_text())
    expect(L('article')).to_have_count(5)
    expect(L('.short' if phone else '.wide')).to_be_visible()
    save('list');check_width()
    check_reading(page,phone,save)
    # Edit a captured, already filed item without replacing its identity.
    original=page.evaluate("db.items[0]")
    L('article .entry').first.click()
    L('#note').fill('会议改期')
    act('editText','#dialog')
    expect(L('#content')).to_have_value(original['text'])
    expect(L('#note')).to_have_value('会议改期')
    L('#content').fill('放弃的修改')
    act('close','#dialog')
    assert page.evaluate("db.items[0]")==original
    L('article .entry').first.click()
    act('editText','#dialog')
    L('#content').fill('   ');act('ok','#dialog')
    expect(L('#toast')).to_contain_text('内容')
    revised='# 更新会议安排\n\n请改到 **西厅**。\n</textarea><img src=x>'
    L('#content').fill(revised);L('#note').fill('新的备注')
    page.evaluate("mock.fail=true;mock.log=[]")
    act('saveCopy','#dialog');expect(L('#toast')).to_have_text('模拟存储失败')
    expect(L('#content')).to_have_value(revised)
    assert not page.evaluate("mock.log.some(m=>m.op==='copy')")
    assert page.evaluate("db.items[0]")==original
    page.evaluate("mock.fail=false;document.querySelector('#toast').hidden=true")
    check_width();save('edit')
    act('saveCopy','#dialog');expect(L('#shade')).to_be_hidden()
    assert page.evaluate("mock.log.filter(m=>m.op==='copy').pop().text")==revised
    assert page.evaluate("db.items[0]")=={**original,'text':revised,'note':'新的备注'}
    assert page.evaluate("rows[0].tags")==['md']
    page.reload();expect(L('article')).to_have_count(5)
    L('#search').fill('西厅');expect(L('article')).to_have_count(1)
    act('read');expect(L('.markdown h1')).to_have_text('更新会议安排')
    act('readDetail','.sheet');act('editText','#dialog')
    expect(L('#content')).to_have_value(revised)
    assert not L('#dialog img').count()
    L('#content').fill('# 西厅改期');ok()
    expect(L('.markdown h1')).to_have_text('西厅改期')
    act('endRead');L('article .entry').first.click()
    act('export','#dialog')
    assert '西厅改期' in page.evaluate("mock.log.filter(m=>m.op==='export').pop().plain")
    act('editText','#dialog')
    L('#content').fill('已保存的修改')
    page.evaluate("mock.copyFail=true")
    act('saveCopy','#dialog');expect(L('#toast')).to_contain_text('已保存')
    assert page.evaluate('db.items[0].text')=='已保存的修改'
    page.evaluate('localStorage.clear()');page.reload();expect(L('article')).to_have_count(5)
    # Windows clipboard line endings survive editing. Keep the save controls accessible on narrow screens.
    page.evaluate(r"()=>mutate(d=>{d.items[0].text='one\r\ntwo';})")
    page.set_viewport_size({'width':320,'height':560})
    page.evaluate("document.documentElement.style.fontSize='19px'")
    L('article .entry').first.click();act('editText','#dialog')
    L('#content').fill('one\nthree')
    assert L('#dialog footer').evaluate('f=>f.scrollWidth<=f.clientWidth')
    act('saveCopy','#dialog');expect(L('#shade')).to_be_hidden()
    assert page.evaluate("mock.log.filter(m=>m.op==='copy').pop().text")=='one\r\nthree'
    page.set_viewport_size({'width':390,'height':820} if phone else {'width':1120,'height':760})
    page.evaluate('localStorage.clear()');page.reload();expect(L('article')).to_have_count(5)
    L('#search').fill('会议室 A302')
    act('filter')
    L('#f-zone').select_option('date');act('preset')
    L('#f-start').fill('14:25');L('#f-end').fill('14:25')
    check_width();save('filter');ok()
    expect(L('article')).to_have_count(1)
    act('clearRange');L('#search').fill('')
    nav();act('zone');expect(L('article')).to_have_count(5)
    act('select');L('article').nth(0).click();L('article').nth(2).click()
    check_width();act('star','#bulk')
    L('#name').fill('临时档');ok()
    nav();L('#folders button').last.click()
    expect(L('article')).to_have_count(2)
    act('select');L('article').last.click();act('export','#bulk')
    request=page.evaluate("mock.log.filter(x=>x.op==='export').pop()")
    assert len(request['images'])==1 and len(json.loads(request['manifest'])['records'])==1
    act('unfile','#bulk');ok();expect(L('article')).to_have_count(1)
    nav();act('zone');expect(L('article')).to_have_count(5)
    L('article').nth(2).click();expect(L('[data-act=editText]')).to_have_count(0)
    L('#note').fill('青蓝色 图片');ok()
    L('#search').fill('图片 青蓝');expect(L('article')).to_have_count(1)
    act('select');act('toggleAll');act('delete','#bulk');ok()
    expect(L('article')).to_have_count(0);act('clear')
    expect(L('article')).to_have_count(4)
    act('add');act('write','#pop');L('#content').fill('<img src="a" onerror="alert(1)">')
    page.evaluate('mock.fail=true');act('ok');expect(L('#toast')).to_have_text('模拟存储失败')
    expect(L('article')).to_have_count(4);page.evaluate('mock.fail=false');ok()
    assert not L('.content img').count()
    act('collect');expect(L('article')).to_have_count(6)
    act('add');act('import','#pop');expect(L('article')).to_have_count(7)
    page.evaluate("window.receive({event:'capture',value:[{text:'外部收录',at:Date.now()}]})")
    expect(L('article')).to_have_count(8)
    nav();act('settings');check_width()
    page.evaluate("document.querySelector('#toast').hidden=true")
    save('settings')
    assert not page.evaluate("mock.log.some(x=>x.op==='author')")
    act('author');assert page.evaluate("mock.log.some(x=>x.op==='author')")
    act('update');expect(L('#updatestatus')).to_contain_text('1.10.0')
    act('upgrade');assert page.evaluate("mock.log.filter(x=>x.op==='open').at(-1).url")=='https://etherealnymph.github.io/web-projects/portal/downloads.html#clipnest'
    page.evaluate("mock.next='fail'");act('update');expect(L('#updatestatus')).to_contain_text('重试')
    page.evaluate("mock.next='same'");act('update','#updatestatus');expect(L('#updatestatus')).to_have_text('已是最新版本')
    act('feed')
    default=json.loads(META)['feeds']['android' if phone else 'windows']
    expect(L('#feedUrl')).to_have_value(default)
    L('#feedUrl').fill('http://example.org/bad');act('ok');expect(L('#toast')).to_contain_text('HTTPS')
    act('mirrorFeed');expect(L('#feedUrl')).to_have_value(json.loads(META)['feeds']['mirror'])
    act('ok');expect(L('.settings')).to_contain_text('GitHub 备用')
    act('feed');L('#feedUrl').fill('https://example.org/clip.json');act('ok')
    expect(L('.settings')).to_contain_text('更新源 · 自定义')
    page.reload()
    expect(L('article')).to_have_count(8)
    nav();act('settings');act('feed');expect(L('#feedUrl')).to_have_value('https://example.org/clip.json')
    check_width();save('feed')
    act('defaultFeed');expect(L('#feedUrl')).to_have_value(default);act('ok')
    expect(L('.settings')).to_contain_text('官网（默认）')
    assert not page.evaluate("JSON.parse(localStorage.prefs).feedUrl")
    act('feed');act('close');expect(L('.settings')).to_be_visible()
    act('path');act('ok');expect(L('.path')).to_have_text('测试目录 / ClipNest')
    page.emulate_media(color_scheme='dark');expect(L('html')).to_have_class('android dark' if phone else 'dark')
    L('[data-pref="theme"]').select_option('light');expect(L('html.dark')).to_have_count(0)
    assert not L('html.dark').count()
    L('[data-pref="theme"]').select_option('dark')
    page.emulate_media(color_scheme='light')
    L('[data-pref="size"]').select_option('wide')
    L('[data-pref="font"]').select_option('xl')
    expect(L('html')).to_have_css("font-size","19px")
    check_width()
    page.reload()
    expect(L('article')).to_have_count(8)
    assert page.evaluate("prefs.size==='wide' && prefs.font==='xl' && document.documentElement.classList.contains('dark')")
    for width in (320,360,390,600,820,1024):
        page.set_viewport_size({'width':width,'height':720})
        check_width()
    assert not errors,errors
    print('Android' if phone else 'Windows','UI OK')
    page.close()

if __name__=='__main__':
    with sync_playwright() as p:
        br=p.chromium.launch()
        run(br,False)
        run(br,True)
        br.close()
