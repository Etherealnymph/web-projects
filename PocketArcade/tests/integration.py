"""Exercise the built assets offline, using actual input and WebView-sized viewports."""
from pathlib import Path
from zipfile import ZipFile
from playwright.sync_api import sync_playwright
import json, os, statistics, math
root=Path(__file__).resolve().parents[1]
os.chdir(root)
tmp=root/'build'/'tmp'
tmp.mkdir(parents=True, exist_ok=True)
os.environ['TEMP']=os.environ['TMP']=str(tmp)
origin='https://appassets.androidplatform.net/'
with ZipFile('release/PocketArcade.apk') as apk, ZipFile('build/windows/games.zip') as win:
    data={name[len('assets/'):]:apk.read(name) for name in apk.namelist() if name.startswith('assets/')}
    assert apk.getinfo('resources.arsc').compress_type==0
    assert all(chr(92) not in z.orig_filename for z in apk.infolist())
    assert len(data)==len([p for p in Path('web').rglob('*') if p.is_file()])
    for k,v in data.items():
        assert v==(Path('web')/k).read_bytes()==win.read('web/'+k), k
    assert len([k for k in data if k.endswith('.svg') and Path(k).parent==Path('covers')])==107
    online_icons=[i for i in range(55) if i not in (43,44,45)]
    assert all('extra/'+k+'/keyart.webp' in data for k in ('mistport','cloudbanner','frostblade'))
    assert {k for k in data if k.startswith('covers/web/')}=={'covers/web/'+str(i)+'.svg' for i in online_icons}
    assert len({data['covers/web/'+str(i)+'.svg'] for i in online_icons})==len(online_icons)
    assert 'extra/simquest/assets/icon.svg' in data and 'extra/simquest/index.html' in data
    for folder in ('field-drift','starbloom'):
        assert 'extra/'+folder+'/art/icon.svg' in data and 'extra/'+folder+'/index.html' in data
    print('Both bundles match',len(data),'source assets',flush=True)
errors=[]
def intercept(route):
    key=route.request.url[len(origin):]
    if key in data:
        mime={'.mp3':'audio/mpeg','.js':'application/javascript','.css':'text/css','.html':'text/html','.webp':'image/webp','.png':'image/png','.svg':'image/svg+xml'}[Path(key).suffix]
        route.fulfill(status=200, body=data[key], content_type=mime)
    else:
        errors.append('Missing resource '+key)
        route.abort()
def test_controls(page):
    click=page.locator
    page.evaluate("window.androidIsDark=true;window.dispatchEvent(new Event('arcadeAppearance'))")
    assert click('html').get_attribute('data-theme')=='dark'
    click('[data-action=settings]').click()
    for choice in ['light','dark','auto']:
        click('[data-value='+choice+']').click()
        for dark in [False, True]:
            page.evaluate("v=>{window.androidIsDark=v;window.dispatchEvent(new Event('arcadeAppearance'))}",dark)
            assert click('html').get_attribute('data-theme')==(('dark' if dark else 'light') if choice=='auto' else choice)
    click('[data-value=large]').click()
    click('[data-action=close]').last.click()
    click('[data-save=spider]').click()
    click('[data-tab=favorites]').click()
    assert click('.card').count()==1
    page.reload()
    assert page.evaluate('document.documentElement.style.fontSize')=='18px'
    assert click('[data-save=spider]').get_attribute('aria-pressed')=='true'
    for i,n in enumerate([104,38,29,37,3]):
        click('[data-group="'+str(i)+'"]').click()
        assert click('.card').count()==n
    click('[data-group="0"]').click()
    click('[data-action=filters]').click()
    click('[data-tag="纸牌"]').click()
    click('[data-action=applyFilter]').click()
    assert click('.card').count()>=8
    click('[data-action=filters]').click()
    click('[data-action=clearFilter]').click()
    assert click('.card').count()==104
    click('[data-action=daily]').click()
    assert click('.quests button').count()==3
    click('.quests button').first.click()
    assert click('#room').is_visible()
    page.evaluate('window.arcadeBack()')
    click('[data-action=leave]').click()
    click('[data-tab=history]').click()
    assert click('.card').count()==1
    click('[data-tab=home]').click()
    click('[data-action=search]').click()
    click('#search').fill('扫雷')
    assert click('.card').count()==2
    click('[data-game=mines]').click()
    click('[data-index="40"]').tap()
    assert click('.cx-open').count()>=9
    opened=click('.cx-open').count()
    page.evaluate('window.arcadePause()')
    recent=click('#time').text_content()
    page.wait_for_timeout(1150)
    assert click('#time').text_content()==recent
    page.evaluate('window.arcadeBack()')
    page.evaluate('window.arcadeBack()')
    click('[data-action=leave]').click()
    page.evaluate('window.arcadeBack()')
    page.reload()
    click('[data-game=mines]').click()
    assert click('.cx-open').count()==opened
    click('[data-action=restart]').click()
    click('[data-action=again]').click()
    assert click('.cx-open').count()==0
    page.reload()
    click('[data-game=spider]').click()
    assert click('.tb-stack').count()==54
    click('[data-act=deal]').tap()
    dealt=click('.tb-spread').text_content()
    assert click('.tb-stack').count()==64
    page.reload()
    click('[data-game=spider]').click()
    assert click('.tb-spread').text_content()==dealt
    click('[data-act=undo]').tap()
    assert click('.tb-stack').count()==54
    click('[data-action=restart]').click()
    click('[data-action=again]').click()
    assert not page.evaluate("localStorage.getItem('PocketArcade.resume.v1.spider')")
    page.reload()
    print("Mines and Spider restore, undo and restart OK",flush=True)
    click('[data-game=lights]').click()
    for _ in range(20):
        if click('#overlay').is_visible(): break
        click('#board').get_by_text('提示',exact=True).click()
        click('.cx-help').click()
    assert click('#modal-title').text_content()=='挑战成功！'
    click('[data-action=leave]').click()
    assert click('[data-game=lights] .medal').count()==1
    page.reload()
    assert click('[data-game=lights] .medal').count()==1
    print('Search, filters, favorites, history, preferences, pause, win, medals and daily challenges OK',flush=True)
def launch_all(page):
    result=page.evaluate("""async () => {
      const q=s=>document.querySelector(s);
      const frame=()=>new Promise(r=>requestAnimationFrame(r));
      const ids=Array.from(document.querySelectorAll('.card-open'),el=>el.dataset.game);
      const output=[];
      for (const id of ids) {
        await frame();
        const t=performance.now();
        q('[data-game="'+id+'"]').click();
        const opened=q('#board').childElementCount;
        const ms=performance.now()-t;
        await frame();
        await frame();
        const shown=performance.now()-t;
        if(!opened||document.body.scrollWidth>innerWidth||q('#board').scrollWidth>q('#board').clientWidth+4)
          throw new Error('layout: '+id+' '+q('#board').scrollWidth+' '+q('#board').clientWidth);
        q('[data-action=help]').click();
        if(!q('#rules')?.textContent)throw new Error('missing rules '+id);
        arcadeBack();
        q('[data-action=pause]').click();
        if(q('#overlay').hidden)throw new Error('pause '+id);
        arcadeBack(); arcadeBack();
        q('[data-action=leave]').click();
        if (q('#lobby').hidden)throw new Error('back '+id);
        output.push([id,+ms.toFixed(2),+shown.toFixed(2)]);
      }
      return output;
    }""")
    assert len(result)==104
    return result
def bench(page):
    page.locator('[data-game=stars]').click()
    page.locator('canvas').click()
    return page.evaluate("""async () => {
      const tick=()=>new Promise(r=>requestAnimationFrame(r));
      const start=await tick(); let now=start,n=0;
      while(now-start<3500){now=await tick();n++;}
      return {frames:n,ms:Math.round(now-start),hz:+(1000*n/(now-start)).toFixed(1)};
    }""")
with sync_playwright() as p:
    browser=p.chromium.launch(channel="msedge",headless=True,args=['--disable-background-networking'])
    output={}
    for w,h in [(390,844),(1280,815)]:
        mobile=w<600
        page=browser.new_page(viewport={"width":w,"height":h},has_touch=mobile,is_mobile=mobile)
        page.set_default_timeout(7000)
        page.on("pageerror",lambda exc:errors.append(str(exc)))
        page.on("console",lambda event:errors.append(event.text) if event.type=='error' else None)
        page.route('**/*',intercept)
        page.goto(origin+'index.html')
        assert page.evaluate('games.size')==104
        assert page.evaluate('catalog.every(([id])=>games.has(id))')
        # Only cards near the viewport are requested at launch. Exercise the
        # observer by scrolling through the whole shelf before opening games.
        page.wait_for_function("""() => [...document.images].every(i => {
            const r = i.getBoundingClientRect()
            return !r.width || r.top >= innerHeight || r.bottom < 0 || i.hasAttribute('src')
        })""")
        page.evaluate("""async()=>Promise.all([...document.querySelectorAll('img[src]')]
                       .map(async i=>{await i.decode()}))""")
        page.screenshot(path='build/phone.png' if mobile else 'build/desktop.png')
        cards=page.locator('#catalog .card-open img')
        assert cards.count()==104
        for i in range(0,cards.count(),4):
            cards.nth(i).scroll_into_view_if_needed()
            page.wait_for_function("n=>!!document.querySelectorAll('#catalog .card-open img')[n]?.src",arg=i)
        cards.last.scroll_into_view_if_needed()
        page.wait_for_function("()=>!document.querySelector('#catalog img[data-src]')")
        assert cards.evaluate_all("async images=>{await Promise.all(images.map(i=>i.decode()));return images.every(i=>i.naturalWidth>0)}")
        page.evaluate("window.scrollTo({top:0,behavior:'instant'})")
        if mobile:
            test_controls(page)
            page.set_viewport_size({'width':320,'height':670})
            page.evaluate('window.scrollTo(0,0)')
            page.screenshot(path='build/large-320.png')
            page.locator('[data-action=daily]').click()
            page.screenshot(path='build/daily.png')
            page.evaluate('arcadeBack()')
        runs=launch_all(page)
        output[str(page.viewport_size["width"])]=runs
        metrics=sorted(row[2] for row in runs)
        print('104 games',page.viewport_size,'median ms',statistics.median(metrics),'P95',metrics[math.ceil(.95*len(runs))-1],flush=True)
        if not mobile:
            output['shooter']=bench(page)
            print(output['shooter'])
        page.close()
    assert not errors,errors
    Path('build/metrics.json').write_text(json.dumps(output,indent=2))
    browser.close()


