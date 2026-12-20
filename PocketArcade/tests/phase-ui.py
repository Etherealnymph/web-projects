"""Phase Sweeper input, resume and end-state checks, using local assets only."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import os
root=Path(__file__).resolve().parents[1]
os.chdir(root)
tmp=root/'build'/'tmp'
tmp.mkdir(parents=True,exist_ok=True)
os.environ['TEMP']=os.environ['TMP']=str(tmp)
errors=[]
key='PocketArcade.resume.v1.phase'
url=(root/'web/index.html').as_uri()
with sync_playwright() as pw:
    browser=pw.chromium.launch(channel='msedge',headless=True)
    page=browser.new_page(viewport={'width':390,'height':844},device_scale_factor=2,has_touch=True,is_mobile=True)
    page.set_default_timeout(4500)
    page.on('pageerror',lambda error:errors.append(str(error)))
    page.add_init_script('let seq=104;Math.random=()=>((seq=Math.imul(1664525,seq)+1013904223)>>>0)/4294967296')
    page.goto(url)
    loc=page.locator
    def state():
        return page.evaluate('k=>JSON.parse(localStorage.getItem(k))?.state',key)
    def cell(i):
        return loc('[data-ph-cell="'+str(i)+'"]')
    def tap(css):
        loc(css).first.tap()
    def tool(i):
        tap('[data-ph-tool="'+str(i)+'"]')
    def load():
        page.reload()
        tap('[data-game=phase]')
    def again():
        tap('[data-action=again]')
    def restart():
        tap('[data-action=restart]')
        again()
    def layout():
        assert page.evaluate("""()=>{
          const el=document.querySelector('.ph-field');
          return el.clientWidth<=innerWidth && document.body.scrollWidth<=innerWidth &&
            [...document.querySelectorAll('.ph-cell,.ph-tools button,.ph-notes,.ph-dial,.ph-settings .opt')].every(b=>b.scrollWidth<=b.clientWidth+1)
        }""")
    tap('[data-action=search]')
    for term in ['complexweeper','复数扫雷','相位扫雷','双曲扫雷']:
        loc('#search').fill(term)
        assert loc('.card').count()==1 and loc('[data-game=phase]').is_visible()
    tap('[data-game=phase]')
    assert loc('.ph-cell').count()==49
    assert not state()
    cell(24).tap()
    initial=state()
    assert initial and sum(initial['open'])>=9 and initial['open'][24] and initial['board'][24]==0
    assert all(initial['open'][i] for i in [16,17,18,23,25,30,31,32])
    hidden=initial['open'].index(0)
    cell(hidden).click(button='right')
    assert state()['flags'][hidden]==1
    cell(hidden).press('f')
    assert state()['flags'][hidden]==-1
    tool(-1)
    cell(hidden).tap()
    assert state()['flags'][hidden]==0
    tool(0)
    # Generate an actual held touchscreen contact and let the WebView dispatch a click.
    session=page.context.new_cdp_session(page)
    box=cell(hidden).bounding_box()
    point={'x':box['x']+box['width']/2,'y':box['y']+box['height']/2}
    session.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':[point]})
    page.wait_for_timeout(620)
    session.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]})
    page.wait_for_timeout(120)
    assert state()['flags'][hidden]==1 and not state()['open'][hidden]
    tool(1)
    cell(hidden).tap()
    assert state()['flags'][hidden]==0
    nums=loc('.ph-cell.opened:not(.clear)').evaluate_all('els=>els.map(e=>+e.dataset.phCell)')
    assert len(nums)>=4
    for i in nums[:3]:
        tool(3)
        cell(i).tap()
        assert loc('.ph-note b').count()==4
    assert state()['scans']==nums[:3]
    tool(3)
    cell(nums[3]).tap()
    assert state()['scans']==nums[:3] and '已用完' in loc('#hint').text_content()
    cell(nums[1]).tap()
    assert len(state()['scans'])==3 and loc('.ph-note b').count()==4
    load()
    assert state()['open']==initial['open'] and loc('.ph-cell.scanned').count()==3
    tap('[data-ph-mode="1"]')
    tap('[data-ph-cancel]')
    assert not state()['hyper']
    tap('[data-ph-mode="1"]')
    tap('[data-ph-new]')
    assert not state() and '+j' in loc('.ph-tools').text_content()
    tap('[data-ph-level="2"]')
    assert loc('.ph-cell').count()==121
    cell(60).tap()
    assert state()['hyper'] and sum(1 for t in state()['board'] if t)==28
    page.set_viewport_size({'width':320,'height':670})
    page.evaluate('document.documentElement.style.fontSize="18px";document.documentElement.dataset.theme="dark"')
    layout()
    page.screenshot(path='build/phase-small.png')
    print('Search, safe opening, mouse/keyboard/touch flags, probes, resume and compact layout passed')
    hit=next(i for i,m in enumerate(state()['board']) if m)
    cell(hit).tap()
    assert loc('#modal-title').text_content()=='本局结束' and not state()
    assert loc('.ph-cell.hit').count()==1 and loc('.ph-cell.mine').count()==28
    again()
    tap('[data-ph-mode="0"]')
    tap('[data-ph-level="1"]')
    page.set_viewport_size({'width':390,'height':844})
    page.evaluate('document.documentElement.style.fontSize="16px";document.documentElement.dataset.theme="light"')
    cell(40).tap()
    layout()
    game=state()
    assert sum(1 for t in game['board'] if t)==16
    shown=loc('.ph-cell.opened:not(.clear)').evaluate_all('els=>els.map(e=>+e.dataset.phCell)')
    # Place one accurate flag of each color and inspect a numbered clue.
    for kind in (1,-1,2,-2):
        tool(kind)
        cell(game['board'].index(kind)).tap()
    tool(3)
    cell(max(shown,key=lambda i:len(cell(i).text_content()))).tap()
    tap('.ph-guide')
    page.wait_for_timeout(240)
    page.screenshot(path='build/phase-hd.png',full_page=True)
    tap('.ph-guide')
    # Finish the actual random layout in normal mode without reading hidden DOM.
    for i,t in enumerate(game['board']):
        if not state():break
        if t==0 and not state()['open'][i]:cell(i).tap()
    assert not state() and loc('#modal-title').text_content()=='挑战成功！'
    assert loc('.ph-cell.correct').count()==4 and '标对 4 枚' in loc('#summary').text_content()
    assert loc('#score').text_content()==str(65*10+15*4+2*30+100)
    again()
    restart()
    assert not state() and loc('.ph-cell').count()==81
    print('Loss, flag review, actual 9x9 clear, scores and restart passed')
    # Fixed positions isolate the difference between canceled clues and clear cells.
    def setup(hyper=False):
        board=[0]*49
        for i,v in [(8,1),(10,-1),(22,2),(24,-2),(12,1),(26,-1),(37,2),(40,-2)]:board[i]=v
        opened=[0]*49
        opened[16]=1
        fixture={'board':board,'level':0,'hyper':hyper,'flags':[0]*49,'open':opened,'scans':[]}
        page.evaluate('([k,value])=>localStorage.setItem(k,JSON.stringify({state:value,seconds:2}))',[key,fixture])
        load()
    setup()
    assert cell(16).text_content()=='0'
    cell(9).tap()
    assert cell(9).text_content()=='0' and sum(state()['open'])==2
    cell(9).tap()
    assert sum(state()['open'])==2
    tool(2)
    cell(8).tap()
    cell(10).tap()
    tool(0)
    cell(9).tap()
    assert sum(state()['open'])>2
    setup(True)
    cell(9).tap()
    tool(2)
    cell(8).tap()
    cell(10).tap()
    tool(0)
    cell(9).tap()
    assert sum(state()['open'])==2
    tool(1)
    cell(8).tap()
    cell(10).tap()
    tool(0)
    cell(9).tap()
    assert sum(state()['open'])>2
    setup()
    cell(9).tap()
    tool(1)
    cell(1).tap()
    cell(10).tap()
    tool(0)
    cell(9).tap()
    assert loc('#modal-title').text_content()=='本局结束'
    assert loc('.ph-cell.hit').count()==1 and loc('.ph-cell.false').count()==1
    assert not errors,errors
    print('Zero does not flood, axis exchange, hyperbolic strict checks and misplaced flags passed')
    browser.close()
