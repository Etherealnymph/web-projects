from stage import *
from playwright.sync_api import expect
import json
w=qa
mocked=[]
def button(p,name):p.get_by_role('button',name=name,exact=True).first.click()
def send(p,q,ready=True):
    p.fill('.chatInput textarea',q)
    button(p,'发送问题')
    if ready:
        p.wait_for_selector('.chatScroll > .assistant:last-child .hitAction button')
        p.wait_for_selector('.chatScroll .typing',state='hidden')
def configure(p):
    button(p,'AI 设置')
    p.locator('dialog input[type=text]').first.fill('https://folio.test/v1/chat/completions')
    p.locator('dialog input[type=text]').nth(1).fill('demo')
    p.fill('[aria-label="API Key"]','FolioNest-test')
    p.click('dialog .actions .main')
def route(r):
    payload=r.request.post_data_json
    raw=json.dumps(payload,ensure_ascii=False)
    assert all(s not in raw for s in ('隐私目录','个人记录','FolioNest-test','航线备忘','本地打算','私下留言')),raw
    mocked.append(payload)
    a,b=payload['messages']
    prompt=json.loads(b['content'])
    if 'keywords' in a['content']:data={'keywords':['黄鹂','鸣叫']}
    elif 'points' in a['content']:
        refs={}
        for item in prompt['options']:
            refs.setdefault(item['title'],item['index'])
        print('Source indices',refs,flush=True)
        data={'points':[{'index':9000,'text':'虚构书目'}, {'index':refs['芦苇手记'],'text':'在水边的木船上听到鸟鸣。'},
                        {'index':refs['林间日志'],'text':'林地里的观察者听到了两次鸣叫。'},
                        {'index':refs['芦苇手记'],'text':'重复条目'}]}
    else:data={'order':[999,-3,0],'reason':'都提到了鸟。'}
    r.fulfill(json={'choices':[{'message':{'content':json.dumps(data,ensure_ascii=False)}}]},headers={'Access-Control-Allow-Origin':'*'})
def test(p,url):
    p.route('https://folio.test/**',route)
    p.goto(url+'FolioNest/')
    button(p,'新建图书馆')
    p.fill('dialog input','隐私目录')
    p.click('.actions .main')
    p.click('.subAdd')
    p.fill('dialog input','个人记录')
    p.click('.actions .main')
    button(p,'导入书籍')
    with p.expect_file_chooser() as c:p.click('dialog .actions button')
    c.value.set_files([dict(name=n+'.txt',mimeType='text/plain',buffer=t.encode()) for n,t in [
        ('芦苇手记','第一章 秋水\n清晨霜落。\n第二章 河边\n黄鹂正在鸣叫，芦苇旁有一只木船。'),
        ('林间日志','第一章 山坡\n黄鹂在林地里鸣叫了两次。'),
        ('春夜','第一章 星辰\n傍晚的星空很美。')]])
    p.wait_for_selector('dialog[aria-label*="收录"]')
    button(p,'关闭窗口')
    p.click('.askBox')
    button(p,'限定查找范围')
    p.select_option('[aria-label="查找范围"]','dir:隐私目录')
    send(p,'找一下讲到黄鹂的书')
    assert p.locator('.hit').count()==2
    send(p,'我还记得芦苇旁有一只木船')
    target=p.locator('.assistant').last
    assert '芦苇手记' in target.locator('.hitName').first.inner_text()
    target.locator('.locate').first.click()
    assert '芦苇手记.txt' in p.inner_text('.focusResult')
    assert p.locator('.bookCard.located').count()==1
    p.wait_for_timeout(220)
    p.screenshot(path=w/'locate.png')
    p.click('.focusResult button.main')
    p.wait_for_selector('.words p')
    assert p.input_value('.jump input')=='2'
    p.locator('.words p').first.evaluate("""el=>{const r=document.createRange();r.selectNodeContents(el);const s=window.getSelection();s.removeAllRanges();s.addRange(r)}""")
    button(p,'摘录')
    p.fill('dialog textarea','航线备忘 私下留言')
    p.click('dialog .actions .main')
    button(p,'返回书架')
    p.click('.askBox')
    send(p,'本地打算 查一下黄鹂')
    configure(p)
    p.select_option('[aria-label="查找范围"]','notes')
    send(p,'航线备忘')
    assert '读书笔记' in p.locator('.assistant').last.inner_text()
    assert not mocked
    p.select_option('[aria-label="查找范围"]','dir:隐私目录')
    p.select_option('[aria-label="助手功能"]','compare')
    send(p,'哪些资料提到了这种黄色的小鸟？')
    m=p.locator('.assistant').last
    assert len(mocked)==2 and m.locator('.hit').count()==2
    assert '重复条目' not in m.inner_text() and '虚构书目' not in m.inner_text()
    assert '林间日志' in m.inner_text() and '芦苇手记' in m.inner_text()
    p.screenshot(path=w/'compare.png')
    p.set_viewport_size(dict(width=320,height=645))
    p.wait_for_timeout(290)
    p.screenshot(path=w/'cmpmobile.png')
    assert p.eval_on_selector('.rightPanel','e=>e.scrollWidth<=e.clientWidth+1')
    m.locator('.readPair').click()
    expect(p.locator('.readerPane .words')).to_have_count(2)
    p.wait_for_timeout(320)
    assert p.locator('.readerPane .jump input').first.input_value()=='2'
    assert p.locator('.readerPane .jump input').last.input_value()=='1'
    assert '木船' in p.locator('.readerPane .words').first.inner_text()
    assert '林地' in p.locator('.readerPane .words').last.inner_text()
    p.screenshot(path=w/'cmpduo.png')
    button(p,'返回书架')
    p.set_viewport_size(dict(width=1280,height=810))
    p.click('.askBox')
    button(p,'新对话')
    p.evaluate("""()=>{
      const orig=window.fetch;
      window.fetch=(url,init)=>String(url).startsWith('https://folio.test/')?new Promise(resolve=>{
        window.waiting=init.signal;
        window.late=()=>resolve(new Response(JSON.stringify({choices:[{message:{content:'{"keywords":["迟到消息"]}'}}]}),{status:200}));
      }):orig(url,init)
    }""")
    send(p,'木船',False)
    p.wait_for_selector('.typing')
    p.wait_for_function('!!window.waiting')
    assert p.locator('.hitAction button').count()>=1
    p.locator('.hitAction button').first.click()
    p.wait_for_selector('.words p')
    assert '木船' in p.inner_text('.words')
    button(p,'返回书架')
    p.click('.askBox')
    button(p,'删除当前对话')
    p.click('dialog .actions .main')
    assert p.evaluate('window.waiting.aborted')
    p.evaluate('window.late()')
    p.wait_for_timeout(300)
    assert '迟到消息' not in p.inner_text('.rightPanel')
    # A pending chat can be dismissed. Return a valid answer after it closes.
    button(p,'新对话')
    p.evaluate("""()=>{
      window.afterClose=0;
      window.fetch=(url,init)=>{
        window.afterClose++;
        const value=s=>new Response(JSON.stringify({choices:[{message:{content:JSON.stringify(s)}}]}),{status:200});
        if(window.afterClose===1)return new Promise(resolve=>{window.returnLater=()=>resolve(value({keywords:['木船']}))});
        return Promise.resolve(value({order:[0],reason:'河边有船'}));
      }
    }""")
    send(p,'木船',False)
    p.wait_for_function('!!window.returnLater')
    button(p,'关闭侧栏')
    p.evaluate('returnLater()')
    p.wait_for_selector('.foundNotice')
    assert '芦苇手记' in p.inner_text('.foundNotice')
    p.screenshot(path=w/'notice.png')
    p.click('.foundNotice .btn')
    p.wait_for_selector('.words p')
    assert '木船' in p.inner_text('.words') and p.input_value('.jump input')=='2'
    assert not p.errors,p.errors
    print('PASS local scope, private notes, cloud filtering, validated citations, actual page links, split comparison and pending requests')
with browser() as (b,url):
    p=page(b,1320,832,'light')
    try:test(p,url)
    except Exception:
        p.screenshot(path=w/'compare-failure.png')
        print(p.locator('.rightPanel').last.inner_text()[-440:] if p.locator('.rightPanel').count() else p.locator('body').inner_text()[-300:],p.errors)
        raise
