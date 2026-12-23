"""Inspect live WebGL mechanisms at reproducible times. Runs offline in local Chrome."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import json
import sys
from check import OUT, set_up, shot


def inspect(p, family, mode, ratio, part='', tab=0, picture=None):
    # Only this inspection harness sets explicit stages. check.py walks to every station.
    data=p.evaluate("""async ([family,mode,ratio,part,tab])=>{
      if(activeRun)document.querySelector('#abort').click()
      if(family==='mos')await ensureRF()
      selectFamily(family)
      state.stage=journey.findIndex(n=>n.mode===mode&&(!part||n.part===part))
      state.step=node().step
      state.pose=null;lab.reset();hud()
      await new Promise(r=>requestAnimationFrame(r))
      operate(node(),state.p,tab,()=>{},()=>{})
      activeRun.elapsed=activeRun.cycle.length*ratio
      document.querySelector('#pause').click()
      const f=activeRun.cycle.frame(activeRun.elapsed)
      return {family,mode,title:node().title,ratio,phase:f.phase,load:f.load,door:f.door,
        mic:document.getElementById('microCaption').textContent,stats:lab.stats()}
    }""",[family,mode,ratio,part,tab])
    if .42<=ratio<=.61:
        assert data['load']==1 and data['door']==0, data
    assert data['mic'] and data['stats']['triangles']>100, data
    if picture:shot(p,picture)
    return data


def test_settings(p):
    p.click('#runSettings')
    assert p.evaluate("modal.open && activeRun.paused && !!document.getElementById('quality')")
    p.select_option('#quality','low')
    p.select_option('#font','18')
    p.select_option('#size','compact')
    shot(p,'settings-during-run')
    saved=p.evaluate('activeRun.elapsed')
    p.mouse.click(15,20)
    p.wait_for_selector('dialog[open]',state='hidden')
    p.wait_for_timeout(240)
    assert p.evaluate('activeRun.paused && activeRun.elapsed')==saved
    p.click('#runSettings')
    p.select_option('#quality','auto')
    p.select_option('#font','16')
    p.select_option('#size','fit')
    p.click('#close')
    p.click('#pause')
    p.wait_for_function('v=>activeRun.elapsed>v',arg=saved)
    p.click('#runSettings')
    stopped=p.evaluate('activeRun.elapsed')
    p.wait_for_timeout(530)
    assert p.evaluate('modal.open && !activeRun.paused && activeRun.elapsed')==stopped
    p.keyboard.press('Escape')
    p.wait_for_function('v=>activeRun.elapsed>v',arg=stopped)
    p.click('#pause')
    print('PASS settings stop the running clock, keep both pause states, allow quality and viewport changes')


def test_views(p):
    p.locator('#progress').fill('0.14')
    shot(p,'transfer')
    p.locator('#progress').fill('0.56')
    assert p.evaluate('activeRun.paused && activeRun.cycle.frame(activeRun.elapsed).door===0')
    p.click('#microZoom')
    p.wait_for_selector('#microPanel.expanded')
    images=[]
    for angle in ['top','side','iso']:
        p.click(f'#microTabs [data-angle="{angle}"]')
        assert p.evaluate('scope().view.angle')==angle
        images.append(p.locator('#microMount canvas').screenshot())
    assert len(set(images))==3
    b=p.locator('#microMount canvas').bounding_box()
    start=p.evaluate('scope().view.yaw')
    p.mouse.move(b['x']+b['width']/2,b['y']+b['height']/2)
    p.mouse.down()
    p.mouse.move(b['x']+b['width']/2+52,b['y']+b['height']/2-33)
    p.mouse.up()
    assert abs(p.evaluate('scope().view.yaw')-start)>.5
    shot(p,'zoom')
    p.click('#microZoom')
    print('PASS open transfer, closed processing, cross section, top view, rotation, enlarged die')


def test_layout(p):
    for w,h in [(1366,768),(1024,600),(820,768),(760,560),(390,844),(320,568),(844,390),(667,375),(568,320)]:
        p.set_viewport_size({'width':w,'height':h})
        for size in [16,18]:
            first_gap=p.evaluate("""size=>{
                state.font=size;apply()
                return document.querySelector('.controls').getBoundingClientRect().top-
                    document.querySelector('#microPanel').getBoundingClientRect().bottom
            }""",size)
            if h<=540 and w>h:assert first_gap>0,(w,h,size,first_gap)
            p.wait_for_timeout(220)
            issues=p.evaluate("""()=>{
                const bounds=sel=>document.querySelector(sel).getBoundingClientRect()
                const problems=[]
                for(const id of ['#microPanel','#microMount','#runSettings','#runPower','.run-name','.controls','#abort','#pause','#microTabs','#clip']){
                  const b=bounds(id)
                  if(b.left<-.5||b.right>innerWidth+.5||b.top<-.5||b.bottom>innerHeight+.5)problems.push('off-screen '+id)
                }
                const overlap=(a,b)=>a.x<b.right-1&&b.x<a.right-1&&a.y<b.bottom-1&&b.y<a.bottom-1
                for(const [a,b] of [['#microPanel','.controls'],['#runSettings','#microPanel'],['#runPower','#microPanel'],['#runPower','#runSettings'],['#runPower','.run-name'],['#microPanel','.run-name'],['.run-name','#runSettings']]){
                    if(overlap(bounds(a),bounds(b)))problems.push('intersection '+a+' '+b)
                }
                return problems
            }""")
            if issues:
                shot(p,f'layout-error-{w}-{size}')
                print('LAYOUT',w,h,size,issues)
                layout_errors.append((w,h,size,issues))
            if size==16 and w in [390,844]: shot(p,'mobile-process' if w==390 else 'landscape-process')
    p.set_viewport_size({'width':1366,'height':768})
    p.evaluate('()=>{state.font=16;apply()}')
    print('Inspected 9 process viewports × 2 font sizes')


def test_clip(p):
    before=p.evaluate('[state.stage,paid(),activeRun.elapsed,activeRun.paused]')
    p.click('#clip')
    p.wait_for_selector('#clip.recording')
    p.keyboard.press('l')
    assert all(p.is_disabled('#'+key) for key in ['pause','speed','progress','replay'])
    p.keyboard.press('l')
    p.click('#clip')
    assert before==p.evaluate('[state.stage,paid(),activeRun.elapsed,activeRun.paused]')
    with p.expect_download(timeout=180000) as job:
        p.click('#clip')
    assert job.value.suggested_filename.endswith('stack.webm')
    path=OUT/'gaa-stack.webm'
    job.value.save_as(path)
    assert path.stat().st_size>12000
    assert before==p.evaluate('[state.stage,paid(),activeRun.elapsed,activeRun.paused]')
    # Decode the downloaded file with the browser, seek across the process and sample device pixels.
    p.evaluate("""()=>{const input=document.createElement('input')
      input.type='file';input.id='checkFile';input.hidden=true;document.body.append(input)}""")
    p.locator('#checkFile').set_input_files(str(path))
    decoded=p.evaluate("""async()=>{
      const src=URL.createObjectURL(document.querySelector('#checkFile').files[0])
      const v=document.createElement('video')
      const wait=event=>new Promise((done,fail)=>{v.addEventListener(event,done,{once:true});v.onerror=()=>fail(Error('decode failed'))})
      v.src=src
      await wait('loadeddata')
      const c=document.createElement('canvas')
      c.width=72;c.height=42
      const g=c.getContext('2d',{willReadFrequently:true})
      const samples=[]
      for(const time of [.3,.46,.58,.72,.92]){
        const ready=wait('seeked')
        v.currentTime=v.duration*time
        await ready
        g.drawImage(v,220,100,520,369,0,0,72,42)
        samples.push(g.getImageData(0,0,72,42).data.reduce((a,x)=>a+x,0))
      }
      const result=[v.videoWidth,v.videoHeight,v.duration,new Set(samples).size]
      v.pause()
      v.removeAttribute('src')
      v.load()
      URL.revokeObjectURL(src)
      document.querySelector('#checkFile').remove()
      return result
    }""")
    assert decoded[:2]==[960,640] and 12.8<decoded[2]<13.1 and decoded[3]>=4,decoded
    print('PASS local video export, cancellation, restore, decode and seek',decoded)


def test_replay(p):
    p.click('#abort')
    p.evaluate("""()=>{
      state.stage=journey.length-1;state.step=node().step;state.pose=null;state.scans=3
      lab.reset();hud()
    }""")
    p.click('#sample')
    row=p.locator('.journal li').nth(4)
    row.locator('summary').click()
    before=p.evaluate('({stage:state.stage,paid:paid(),scans:state.scans,pose:lab.walker.actor,history:state.history.length})')
    row.locator('[data-review]').click()
    p.wait_for_function('activeRun && activeRun.review')
    p.locator('#progress').fill('0.56')
    assert p.evaluate("activeRun.cycle.n.mode==='stack' && lab.stats().triangles>1000")
    shot(p,'review')
    p.click('#abort')
    assert before==p.evaluate('({stage:state.stage,paid:paid(),scans:state.scans,pose:lab.walker.actor,history:state.history.length})')
    assert row.locator('details[open]').count()==1
    p.click('#close')
    print('PASS reviewing a previous process from the analysis desk preserves location, bill, history and scans')


def test_preset(p):
    p.click('#preset')
    p.click('[data-angle=nets]')
    assert p.locator('[data-finger]').count()==2
    p.locator('#gateWidth').fill('30')
    assert '未完整' in p.text_content('#previewCaption')
    p.click('[data-select="G"]')
    assert p.locator('[data-net="S"]').evaluate("g=>g.style.opacity")=='0.16'
    p.click('.previewTabs [data-angle=side]')
    assert p.locator('.terminalMap').count()==0
    assert p.is_visible('#preview canvas')
    p.click('#close')
    p.click('#family')
    p.click('[data-family=mos]')
    p.click('#preset')
    p.select_option('#polarity','1')
    p.select_option('#corner','4')
    p.select_option('#rfLength','1')
    p.select_option('#fingers','2')
    assert 'pmos_rf' in p.text_content('#advice') and 'FS' in p.text_content('#advice')
    shot(p,'preset')
    p.click('[data-angle=nets]')
    for value, nf in enumerate([1,8,64]):
        p.select_option('#fingers',index=value)
        assert p.input_value('#fingers')==str(value), (nf,p.input_value('#fingers'))
        assert p.locator('[data-finger]').count()==nf, (nf,p.text_content('#previewCaption'),p.evaluate('scope().view.angle'))
        assert p.locator('[data-contact]').count()==nf+1
        assert f'总宽 {4*nf} µm' in p.text_content('#previewCaption')
        if nf==8:
            p.locator('#modal').evaluate('dialog=>dialog.scrollTop=0')
            shot(p,'fingers')
    p.click('[data-select="S"]')
    assert p.locator('[data-net="D"]').evaluate("g=>g.style.opacity")=='0.16'
    p.click('[data-select=""]')
    assert p.locator('[data-net="G"]').evaluate("g=>g.style.opacity")=='1'
    p.locator('#modal').evaluate('dialog=>dialog.scrollTop=0')
    shot(p,'fingers-64')
    print('PASS selective terminal maps, partial gate and 1/8/64 finger routing')
    p.click('#confirm')
    p.wait_for_function('watch.on&&state.p.corner===4&&state.p.polarity===1&&state.p.fingers===2')
    p.click('#takeover')
    p.reload()
    p.wait_for_function('lab && state.p.rfLength===1 && state.p.polarity===1 && state.p.fingers===2')
    print('PASS preconfigure RF PMOS FS 250 nm, start observer, take control and reload')


layout_errors=[]
with sync_playwright() as pw:
    browser=pw.chromium.launch(channel='chrome',args=['--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    errors=[]
    page=set_up(browser,errors,viewport={'width':1366,'height':768})
    tasks=sys.argv[1:] or ['machines','layout','clip','review']
    if 'machines' in tasks or 'preset' in tasks:
        test_preset(page)
    if 'machines' in tasks:
        results=[]
        for f,mode,t,part,tab,pic in [
            ('hemt','growth',.56,'',0,'growth'),
            ('hemt','wash',.613,'台面',0,'spin'),
            ('hemt','expose',.575,'源漏',0,'exposure'),
            ('hemt','deposit',.57,'源漏',0,'evaporation'),
            ('hemt','anneal',.566,'',0,'anneal'),
            ('hemt','strip',.45,'栅极',0,None),
            ('mos','well',.56,'',0,'implant'),
            ('mos','fine',.572,'',0,'writing'),
            ('mos','cmp',.57,'',0,'polish'),
            ('mos','plug',.583,'',0,None),
            ('mos','silicideHeat',.59,'',0,None),
            ('mos','probe',.57,'',1,'rf-probe'),
            ('fin','gate',.625,'',0,'fin-gate'),
            ('gaa','innerFilm',.61,'',0,None),
            ('gaa','release',.594,'',0,'release'),
            ('gaa','gate',.625,'',0,'gaa-gate'),
            ('gaa','gateFill',.606,'',0,None),
            ('gaa','probe',.536,'',0,'gaa-probe')
        ]:
            item=inspect(page,f,mode,t,part,tab,pic)
            if mode=='gate':
                page.click('#microTabs [data-angle="side"]')
                page.click('#microZoom')
                assert '栅中心横截面' in page.text_content('#microKind')
                assert '栅金属' in page.text_content('#microPanel .materialKey')
                shot(page,f+'-section')
                page.click('#microZoom')
            print(f,mode,item['phase'],item['stats']['calls'],'draw calls')
            results.append(item)
        (OUT/'machines.json').write_text(json.dumps(results,indent=2,ensure_ascii=False),encoding='utf-8')
        test_settings(page)
        test_views(page)
    if 'layout' in tasks:
        inspect(page,'gaa','probe',.53)
        test_layout(page)
    if 'review' in tasks or 'clip' in tasks:
        inspect(page,'gaa','stack',.54)
        if 'clip' in tasks:test_clip(page)
        if 'review' in tasks:test_replay(page)
    assert not errors, errors
    assert not layout_errors, layout_errors
    print('PASS all selected inspection tests with no browser errors')
    browser.close()
