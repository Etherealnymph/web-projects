"""Fast integrity checks for the 1.2 itinerary, before and after a browser reload."""
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "outputs/20261222-journey"
with sync_playwright() as pw:
    browser=pw.chromium.launch(channel='chrome',args=['--disable-webgl'])
    page=browser.new_page()
    page.context.set_offline(True)
    errors=[]
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.goto((ROOT / 'index.html').as_uri())
    result=page.evaluate("""()=>{
      const expected='suit air stock growth wash expose develop etch wash expose develop deposit strip anneal wash expose develop deposit strip probe exit change pc done'
      if(journey.map(n=>n.key).join(' ')!==expected)throw Error('Missing step')
      const series=[]
      for(const n of journey){
        if(!routines[n.key])continue
        const c=routineCycle(n)
        const stages=new Set()
        for(let j=0;j<=1000;j++)stages.add(c.frame(c.length*j/1000).phase)
        if([...stages].join('|')!==routines[n.key].join('|'))throw Error(n.title)
        series.push(n.title+' · '+[...stages].join(' / '))
      }
      localStorage.removeItem('waferlab.v2')
      localStorage.setItem('waferlab.v1',JSON.stringify({...state,step:8,p:{...state.p,width:130}}))
      return series
    }""")
    print(*result,sep='\n')
    page.reload()
    assert page.evaluate('state.stage===0 && state.p.width===130 && state.previous.width===130')
    page.evaluate("""()=>{
      state.stage=22;state.step=7;state.scans=3
      save();hud()
    }""")
    page.reload()
    page.click('#action')
    page.click('.inspect-device summary')
    body=page.locator('#layout')
    assert body.is_visible()
    before=body.evaluate('el=>el.toDataURL()')
    page.locator('#bias').fill('-5')
    assert body.evaluate('el=>el.toDataURL()')!=before
    page.screenshot(path=OUT/'bands.jpg',quality=90)
    page.click('#right')
    assert page.evaluate("node().key==='done'&&state.history.length===1")
    page.reload()
    page.click('#action')
    page.click('[data-tab="1"]')
    page.screenshot(path=OUT/'analysis.jpg',quality=90)
    assert page.is_visible('#csv')
    assert not errors,errors
    print('PASS all 23 tasks, all wet substeps, air shower, legacy inputs, PC resume, band response and report')
    browser.close()
