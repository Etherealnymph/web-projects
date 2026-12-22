"""Browser acceptance checks. Run from the HumanBench project directory."""
import json
import platform
from pathlib import Path
from importlib.metadata import version
from playwright.sync_api import sync_playwright
from PIL import Image

root=Path(__file__).resolve().parents[1]
out=root/'outputs'/'20261222-humanbench'
evidence=out/'evidence'
evidence.mkdir(parents=True, exist_ok=True)
log={'python':platform.python_version(),'playwright':version('playwright'),'pillow':version('pillow'),'checks':[]}
def ok(text):
    log['checks'].append(text)
    print(text,flush=True)

def screenshot(name):
    page.screenshot(path=evidence/(name+'.png'),animations='disabled',full_page=True)
def click(action):
    page.locator('[data-action="'+action+'"]').first.click()
def viewport(w,h):
    page.set_viewport_size({'width':w,'height':h})
    page.wait_for_timeout(100)
    assert page.evaluate('document.documentElement.scrollWidth<=innerWidth'), (w,h)
def mode(expected):
    page.wait_for_function('expected=>document.documentElement.dataset.mode===expected',arg=expected,timeout=2000)
def choose(idx):
    page.locator('.option').first.wait_for()
    pos=page.evaluate("""wrong=>{
      let a=state.active,q=a.paper[a.answers.length];
      return (q.choices.indexOf(q.answer)+(wrong?1:0))%4
    }""",idx in [3,7,9,11,16,19,20,24])
    if idx==0:page.keyboard.press('abcd'[pos])
    else:click('choose'+str(pos))
    page.wait_for_function("()=>!locked",timeout=2000)

with sync_playwright() as p:
    browser=p.chromium.launch()
    log['chromium']=browser.version
    errors=[]
    page=browser.new_page(viewport={'width':1440,'height':900},locale='zh-CN',reduced_motion='reduce')
    page.set_default_timeout(8500)
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.goto((root/'index.html').as_uri())
    page.evaluate("document.querySelector('#nickname').value='星际海獭'")
    screenshot('home')
    viewport(390,844)
    screenshot('mobile')
    old=page.input_value('#nickname')
    click('dice')
    assert page.input_value('#nickname')!=old
    click('help');assert '27' in page.inner_text('#modal');click('close')
    click('rank');assert '没有成绩' in page.inner_text('#modal');click('close')
    ok('首页、随机昵称、说明、空榜和 390 px 视口')
    page.fill('#nickname','测试员')
    page.click('#begin')
    assert page.locator('.option').count()==4
    screenshot('question')
    choose(0)
    page.reload()
    click('continue')
    assert page.evaluate("state.active.answers.length")==1
    click('home');click('restart');click('close');click('continue')
    click('skip')
    page.wait_for_function('()=>!locked')
    click('submit');click('close');click('submit');click('finish')
    assert page.evaluate("state.records[0].right===1 && state.records[0].attempts===1")
    assert page.locator('details').count()==27
    screenshot('early')
    ok('键盘答题、刷新续答、取消重开、跳过、取消与确认提前交卷')
    click('home')
    page.click('#begin')
    click('home');click('restart');click('reset')
    assert page.evaluate("!state.active && state.records.length===1")
    page.fill('#nickname','银河信使')
    page.click('#begin')
    for i in range(27):
        assert page.evaluate('state.active.answers.length')==i
        if i==3:screenshot('tiles')
        assert page.locator('.option').count()==4
        assert page.evaluate("document.documentElement.scrollWidth<=innerWidth")
        if i==4:
            snapshot=page.inner_text('#task')
            page.reload();click('continue')
            assert page.inner_text('#task')==snapshot
            assert page.locator('.context>div').count()==3
            screenshot('dialogue')
        if i==8:screenshot('instruction')
        if i==15:screenshot('layers')
        if i==26:screenshot('structured')
        if i==21:screenshot('net')
        choose(i)
    assert page.evaluate('state.records[0].right===19 && state.records[0].attempts===27')
    assert page.locator('details').count()==27
    page.check('#missed')
    assert page.locator('details:visible').count()==8
    page.uncheck('#missed')
    page.locator('details').nth(3).locator('summary').click()
    assert page.locator('details').nth(3).locator('.matrix').count()==3
    page.evaluate("window.scrollTo(0,0)")
    screenshot('report-mobile')
    viewport(1440,900)
    page.locator('.report .panel').screenshot(path=evidence/'report.png')
    with page.expect_download() as save:
        click('export')
    save.value.save_as(evidence/'share.png')
    assert Image.open(evidence/'share.png').size==(1200,1600)
    log['result']=page.evaluate('''()=>{
        const {axes,right,attempts,total,params,mean}=state.records[0];
        return {axes,right,attempts,total,params,mean}
    }''')
    ok('27 题完整实测、上下文续答、19 题答对、展开解析、1200×1600 PNG')
    click('rank')
    assert page.locator('.rank').count()==2
    click('record1')
    assert '测试员' in page.inner_text('.report')
    click('home');click('last')
    assert '银河信使' in page.inner_text('.report')
    click('home')
    ok('本机榜单、历史报告和上次报告')
    click('settings')
    assert len(page.context.pages)==1
    url='https://etherealnymph.github.io/web-projects/index.html'
    page.context.route(url,lambda route:route.fulfill(body='test'))
    with page.expect_popup() as popup:
        page.locator('#modal a').click()
    popup.value.wait_for_load_state()
    assert popup.value.url==url
    popup.value.close()
    for value in ['dark','light','auto']:
        page.select_option('#theme',value)
        for system in ['dark','light']:
            page.emulate_media(color_scheme=system)
            mode(system if value=='auto' else value)
    page.select_option('#size','18')
    page.select_option('#width','1000')
    page.reload()
    mode('light')
    assert page.evaluate("getComputedStyle(document.documentElement).fontSize==='18px' && document.querySelector('main').clientWidth===1000")
    screenshot('day')
    for w in [320,360,390,768,861,1024,1366]:
        viewport(w,800)
        if w==320:screenshot('narrow')
    ok('作者链接目标（拦截外网）、三种主题、字号页宽持久化、320–1366 px 防溢出')
    assert page.evaluate('''()=>{
      for(let i=0;i<100;i++){
        let paper=makePaper();
        if(paper.length!==27||paper.some(q=>new Set(q.choices).size!==4||!q.choices.includes(q.answer)))return false;
        const score=ms=>evaluate({paper,answers:paper.map(q=>({choice:q.answer,ms}))});
        if(score(10000).params!==1000||score(20000).params!==729||score(30000).params!==512)return false;
        if(evaluate({paper,answers:[]}).params!==0)return false;
      }
      return true;
    }''')
    ok('100 套抽样检查、全对每题 10 / 20 / 30 秒和空卷边界')
    first=page.evaluate("state.records[0].paper.map(q=>q.variant)")
    page.click('#begin')
    second=page.evaluate("state.active.paper.map(q=>q.variant)")
    assert all(x!=y for x,y in zip(first,second))
    viewport(320,900)
    for i in range(27):
        page.evaluate("(i)=>{state.active.answers=Array(i).fill({choice:null,ms:10});quiz()}",i)
        assert page.evaluate("document.documentElement.scrollWidth<=innerWidth"),i
        assert page.locator('.option').count()==4
    ok('连续两套不重题，第二套 320 px 大字号全题无横向溢出')
    click('home')
    page.evaluate("localStorage.clear()")
    page.goto((out/'v1.0'/'Humanbench.html').as_uri())
    page.click('#begin')
    legacy=page.evaluate("state")
    page.goto((root/'index.html').as_uri())
    page.evaluate("s=>{state=s;home()}",legacy)
    click('continue');choose(0);click('submit');click('finish')
    assert '短时记忆' in page.locator('.chart').get_attribute('aria-label')
    assert '旧版' in page.inner_text('.report h2')
    ok('旧卷续答、交卷和旧版维度显示')
    page.goto((out/'Humanbench.html').as_uri())
    assert page.evaluate('document.querySelector(".brand img").naturalWidth>0 && document.querySelector(".brain").naturalWidth>0')
    if page.locator('#launch').is_hidden():click('restart');click('reset')
    page.fill('#nickname','<b>星河</b>');page.click('#begin')
    choose(0);click('submit');click('finish')
    assert page.locator('.report h2').text_content().startswith('<b>星河</b>')
    ok('离线单文件入口、内嵌图像、答题交卷、昵称转义')
    page.add_init_script("Object.defineProperty(window,'localStorage',{get(){throw new Error('unavailable')}})")
    page.reload()
    assert '存储不可用' in page.inner_text('#storage')
    page.click('#begin')
    assert page.locator('#warning').is_visible()
    click('submit');click('finish')
    assert page.evaluate('selectedReport.params===0')
    ok('存储禁用时提示并允许答题、空卷交卷')
    assert not errors,errors
    browser.close()
    log['errors']=errors

ico=Image.open(root/'favicon.ico')
sizes=sorted(ico.ico.sizes())
assert sizes==[(n,n) for n in [16,32,48,64,128,256]]
for size in sizes:
    img=ico.ico.getimage(size)
    assert img.mode=='RGBA'
    assert all(img.getpixel((x,y))[3]==0 for x in (0,img.width-1) for y in (0,img.height-1))
ok('ICO 六个 RGBA 尺寸、所有角点透明')
(evidence/'checks.json').write_text(json.dumps(log,ensure_ascii=False,indent=2),encoding='utf-8')
