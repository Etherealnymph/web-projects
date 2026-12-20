"""Two independent in-memory API sessions, simulated image/model servers, no real uploads."""
from pathlib import Path
from playwright.sync_api import sync_playwright,expect
import os
os.chdir(Path(__file__).resolve().parents[1])
out=Path('build/test');out.mkdir(parents=True,exist_ok=True)
with sync_playwright() as pw,pw.chromium.launch(channel='chrome',args=['--enable-unsafe-swiftshader']) as browser:
    p=browser.new_page(viewport=dict(width=1280,height=800),color_scheme='dark')
    errors=[]
    p.on('pageerror',lambda e:errors.append(str(e)))
    p.set_default_timeout(22000)
    def shot(name):
        p.screenshot(path=out/(name+'.png'))
    def erase(host):
        p.click('#'+host+' .conversation-delete')
        expect(p.locator('.conversation-confirm')).to_be_visible()
        p.click('.conversation-remove')
        expect(p.locator('.conversation-confirm')).to_have_count(0)
    def send(text):
        p.fill('#labPrompt',text)
        p.click('#labAsk')
        p.click('#labSend')
        if not text.startswith('slow'):p.wait_for_function("!document.querySelector('#photoLab.working')")
    def generate(text):
        p.fill('#projectPrompt',text)
        p.click('#generate')
        p.click('#submit')
        if not text.startswith('slow'):p.wait_for_function("!document.querySelector('#modal[open]')")
    def canvas():
        return p.evaluate('labPicture.toDataURL()')
    try:
        p.goto(Path('app/index.html').resolve().as_uri())
        p.wait_for_selector('.photo')
        p.evaluate("""()=>{
          const real=fetch;
          window.logs=[];window.aborted=0;window.later=[]
          window.fetch=(url,opts)=>{
            if(!String(url).startsWith('https://sample.invalid/'))return real(url,opts)
            const {prompt,task,images}=JSON.parse(opts.body)
            const img=photos[1].src
            logs.push([prompt,task,opts.cache])
            const result=()=>new Response(JSON.stringify(task?{image:img}:{results:[{images:images.slice(0,2)}]}),{headers:{'content-type':'application/json'}})
            if(prompt?.includes('slow')){
              return new Promise(resolve=>{later.push(()=>resolve(result()));opts.signal.addEventListener('abort',()=>aborted++)})
            }
            return Promise.resolve(result())
          }
        }""")
        p.click('#openLab')
        p.wait_for_function("!document.querySelector('#photoLab.working')")
        p.click('[data-lab=ai]')
        p.select_option('#labProtocol','json')
        p.fill('#labUrl','https://sample.invalid/edit')
        p.fill('#labKey','ui-test-key')
        p.select_option('#labTask','custom')
        front=canvas()
        send('original-first-request')
        expect(p.locator('#labThreadsLog')).to_contain_text('original-first-request')
        back=canvas()
        assert front!=back
        p.fill('#labPrompt','private local note')
        p.click('#labThreads .conversation-new')
        assert canvas()==front
        assert p.locator('#labUndo').is_disabled()
        assert not p.input_value('#labPrompt')
        p.fill('#labPrompt','another draft')
        p.select_option('#labThreads select',index=0)
        assert canvas()==back
        assert p.input_value('#labPrompt')=='private local note'
        shot('session-edit')
        p.click('#labThreads .conversation-delete')
        shot('session-erase')
        p.click('.conversation-keep')
        assert p.input_value('#labPrompt')=='private local note'
        erase('labThreads')
        assert canvas()==front
        assert p.locator('#labUndo').is_disabled()
        assert p.input_value('#labPrompt')=='another draft'
        assert 'original-first-request' not in p.locator('#photoLab').inner_html()
        send('slow-edits')
        p.wait_for_function('later.length===1')
        p.click('#labDeleteJob')
        p.click('.conversation-remove')
        p.evaluate('later[0]()')
        p.wait_for_function("!document.querySelector('#photoLab.working')")
        assert canvas()==front and p.evaluate('aborted')==1
        assert not p.input_value('#labPrompt')
        p.fill('#labPrompt','unsent photo note')
        for w,h in [(320,560),(640,320),(1050,490),(1280,800)]:
            p.set_viewport_size(dict(width=w,height=h));p.wait_for_timeout(200)
            assert p.evaluate("['labThreads','labAdjust','photoLab'].every(id=>document.getElementById(id).scrollWidth<=document.getElementById(id).clientWidth+1)")
        p.click('#labClose')
        p.click('[data-mode=api]')
        p.fill('#url','https://sample.invalid/model')
        p.fill('#key','ui-test-key')
        generate('cloud-model-one')
        assert p.evaluate('results.length===1&&!!stage.model')
        assert p.evaluate('logs.at(-1)[0]')=='cloud-model-one'
        p.click('#modelThreads .conversation-new')
        assert p.evaluate('!results.length&&!stage.model')
        p.fill('#projectPrompt','draft-cloud-two')
        p.select_option('#modelThreads select',index=0)
        p.wait_for_function('!busy&&results.length===1&&!!stage.model')
        shot('session-model')
        generate('keep color')
        assert p.evaluate("logs.at(-1)[0].includes('cloud-model-one')")
        erase('modelThreads')
        assert p.input_value('#projectPrompt')=='draft-cloud-two'
        assert p.evaluate("!results.length&&!stage.model&&photos.length===6")
        assert p.evaluate("document.getElementById('list').querySelectorAll('img').length") == 0
        assert 'cloud-model-one' not in p.locator('#apiConfig').inner_html()
        generate('slow-model')
        p.wait_for_function('later.length===2')
        p.click('#deleteModelJob')
        p.click('.conversation-remove')
        p.evaluate('later[1]()')
        p.wait_for_function('!busy')
        assert p.evaluate('aborted===2&&!results.length&&!stage.model')
        assert p.evaluate("logs.every(item=>item[2]==='no-store')")
        assert p.input_value('#labPrompt')=='unsent photo note'
        assert not p.input_value('#projectPrompt')
        assert 'ui-test-key' not in p.evaluate('JSON.stringify(localStorage)')
        assert not errors,errors
        print('PASS two independent conversations, restored images, cleared previews, rollback, late replies, cancellation and context.')
    except Exception:
        print('errors',errors)
        shot('session-failed')
        raise
