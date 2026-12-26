from stage import *
import json
w=qa
msgs=[]
def chat(route):
    body=route.request.post_data_json;msgs.append(body)
    assert 'FolioNest-test' not in json.dumps(body)
    if 'keywords' in body['messages'][0]['content']:result='{"keywords":["雾号","灯塔"]}'
    else:result='{"order":[12345,-2,0,2],"reason":"灯塔前的雾中有相似线索。"}'
    route.fulfill(json={'choices':[{'message':{'content':result}}]},headers={'access-control-allow-origin':'*'})
with browser() as (b,url):
    p=page(b,1260,852,'light');p.route('https://folio.test/**',chat)
    p.goto(url+'FolioNest/')
    p.click('.askBox')
    p.locator('.chatWelcome .tip').first.click()
    p.wait_for_selector('.message .hit')
    print(p.locator('.hit').first.inner_text())
    p.screenshot(path=w/'ai.png')
    p.click('[aria-label="AI 设置"]')
    p.locator('dialog input[type=text]').first.fill('https://folio.test/v1/chat/completions')
    p.locator('dialog input[type=text]').nth(1).fill('demo')
    p.fill('[aria-label="API Key"]','FolioNest-test')
    p.click('dialog .actions .main')
    p.click('.chatBar .btn')
    p.fill('.chatInput textarea','这本我记不清书名的读物')
    p.click('[aria-label="发送问题"]')
    p.wait_for_selector('.message .hit')
    print('Mock chat',len(msgs),p.locator('.hit').first.inner_text(),p.errors)
    assert len(msgs)==2
    assert '打开第 2 页' in p.locator('.hit').first.inner_text()
    assert 'FolioNest-test' not in p.evaluate('JSON.stringify(localStorage)')
    p.click('[aria-label="删除当前对话"]')
    p.click('dialog .actions .main')
    assert p.locator('.message').count()==2
    p.click('[aria-label="对话列表"]');p.get_by_text('清空所有对话',exact=True).click()
    p.click('dialog .actions .main')
    assert p.locator('.historyList div').count()==1
    assert '灯塔' not in p.locator('.rightPanel').inner_text()
    p.click('[aria-label="对话列表"]')
    p.evaluate("""()=>{
        const orig=window.fetch;
        window.fetch=(url,init)=> {
           if(!String(url).startsWith('https://folio.test/'))return orig(url,init);
           window.cancelSignal=init.signal;
           return new Promise(resolve=>{
              window.late=()=>resolve(new Response(JSON.stringify({choices:[{message:{content:'{"keywords":["迟到消息","灯塔"]}'}}]}),{status:200}));
           })
        }
    }""")
    p.fill('.chatInput textarea','deleted123456')
    p.click('[aria-label="发送问题"]')
    p.wait_for_function('window.cancelSignal!=null')
    p.click('[aria-label="删除当前对话"]')
    p.click('dialog .actions .main')
    assert p.evaluate('window.cancelSignal.aborted')
    p.evaluate('window.late()')
    p.wait_for_timeout(500)
    assert p.locator('.message').count()==0
    assert 'deleted123456' not in p.locator('.rightPanel').inner_text() and not p.errors
    print('PASS new, current and all deleted chats, abort, late response, shelf links and memory-only API key')
