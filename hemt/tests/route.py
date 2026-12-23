"""Run all manual tasks offline. Fast forward only the time of individual machine cycles."""
from pathlib import Path
import csv
import io
import os
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
OUT = Path(os.environ.get('WAFERLAB_OUTPUT',ROOT/'outputs'/'20261223-motion'))
OUT.mkdir(parents=True, exist_ok=True)
URL = (ROOT / 'index.html').as_uri()


def fast_forward(page):
    before = page.evaluate('[state.stage,state.scans]')
    page.wait_for_function('!!activeRun')
    page.evaluate('activeRun.elapsed=activeRun.cycle.length')
    page.wait_for_function('!activeRun && modal.open')
    assert page.evaluate('[state.stage,state.scans]') != before


def download_csv(page, el):
    with page.expect_download() as job:
        page.locator(el).click()
    payload = job.value.path().read_bytes()
    return list(csv.reader(io.StringIO(payload.decode('utf-8-sig')))), payload


def run_manual(page, family):
    if family != page.evaluate('state.family'):
        page.click('#family')
        page.click(f'[data-family="{family}"]')
        page.wait_for_function('id=>state.family===id', arg=family)
    total = page.evaluate('journey.length-1')
    for index in range(total):
        assert page.evaluate('state.stage') == index, index
        page.wait_for_function("lab && lab.plan")
        if not page.evaluate("lab.walker.nearby(locationId())"):
            page.wait_for_function("!near && !lab.walker.moving")
            page.click('#director')
            page.evaluate("""()=>{
              let i=0
              while(lab.walker.moving&&++i<1700)lab.walker.step(.022)
              if(!lab.walker.nearby(locationId()))throw Error('No floor plan path')
              lab.refresh()
            }""")
        page.wait_for_function("near && !lab.walker.moving")
        assert '$' in page.text_content('#price')
        k = page.evaluate('node().key')
        page.keyboard.press('e')
        page.wait_for_selector('dialog[open]')
        if k in ['suit', 'change']:
            for j in range(5):
                if j == 2 and family == 'hemt':
                    page.reload()
                    page.click('#action')
                assert page.evaluate('state.kit') == j
                if family=='hemt' and k=='suit' and j==4:
                    page.screenshot(path=OUT/'plan-fitting.jpg',quality=91)
                page.click('#confirm')
        elif k == 'pc':
            assert page.evaluate('shift().startsWith("17:00")')
            page.click('[data-tab="1"]')
            page.click('.inspect-device summary')
            page.wait_for_selector('#layout')
            a = page.locator('#layout').evaluate('c=>c.toDataURL()')
            page.locator('#bias').fill('-5' if family == 'hemt' else '0')
            assert a != page.locator('#layout').evaluate('c=>c.toDataURL()')
            page.click('.inspect-device summary')
            page.click('#unit')
            answer = page.evaluate('diagnosis(model(state.p)).correct')
            # An incorrect analysis still records the device points.
            page.click(f'[data-answer="{(answer+1)%4 if family=="fin" else answer}"]')
            break
        elif k == 'stock':
            if family == 'mos':
                page.select_option('#polarity','1')
                page.select_option('#corner','2')
                page.select_option('#rfWidth','2')
                assert 'pmos_rf' in page.text_content('#advice')
            elif family == 'hemt':
                page.locator('#al').fill('49')
                assert '上限' in page.text_content('#advice')
                page.locator('#al').fill('25')
            initial=page.evaluate('[state.stage,paid()]')
            page.click('#confirm')
            page.wait_for_function("activeRun?.cycle.kind==='stock'")
            assert page.evaluate('[state.stage,paid()]')==initial
            page.click('#abort')
            assert page.evaluate('[state.stage,paid()]')==initial
            if family=='mos':
                assert page.input_value('#polarity')=='1' and page.input_value('#rfWidth')=='2'
            page.click('#confirm')
            fast_forward(page)
            assert page.evaluate('Math.abs(paid()-quote(journey[2]))<.005')
        elif k == 'exit':
            page.click('#confirm')
        elif k == 'probe':
            page.click('#confirm')
            fast_forward(page)
            assert page.evaluate('state.scans') == 1
            page.reload()
            page.click('#action')
            page.click('#confirm')
            fast_forward(page)
            assert page.evaluate('state.scans') == 3
            page.click('#confirm')
        else:
            if k == 'expose' and page.locator('#offset').count():
                page.locator('#offset').fill('0')
                page.click('#confirm')
                page.click('#abort')
                assert page.locator('#offset').input_value() == '0'
                assert page.evaluate('state.stage') == index
            page.click('#confirm')
            if (family=='hemt' and k=='deposit' and index<15) or k=='release':
                page.click('#pause')
                page.locator('#progress').fill('0.59')
                scope=page.locator('#microMount canvas')
                before=scope.evaluate('c=>c.toDataURL()')
                r=scope.bounding_box()
                page.mouse.move(r['x']+65,r['y']+64)
                page.mouse.down()
                page.mouse.move(r['x']+87,r['y']+70)
                page.mouse.up()
                assert scope.evaluate('c=>c.toDataURL()')!=before
                page.screenshot(path=OUT/f'plan-{k}.jpg',quality=92)
                page.click('#pause')
            fast_forward(page)
        page.wait_for_selector('#walk')
        page.click('#walk')
        if index == 12:
            page.reload()
            page.click('#sample')
            assert len(page.locator('ul.journal>li').all()) >= 13
            page.keyboard.press('Escape')
    assert page.evaluate("node().key==='done' && !state.history[0].observed")
    assert page.evaluate('score(model(state.p))-model(state.p).points') == (0 if family=='fin' else 20)
    page.click('[data-tab="1"]')
    page.click('#shareScore')
    assert 'WaferLab' in page.input_value('#postText')
    assert page.locator('#shareLine').get_attribute('href').startswith('https://line.me/')
    page.click('#backReport')
    raw, _ = download_csv(page,'#rawCSV')
    assert len(raw)==606 and raw[0]==['VGS_V','VDS_V','ID_A_per_mm','type']
    assert sum(r[-1]=='output' for r in raw)==484
    assert raw[601][-1]=='transfer'
    assert (float(raw[601][2])<0)==(family=='mos')
    rows, payload = download_csv(page,'#csv')
    location = next(i for i,row in enumerate(rows) if row and row[0]=='栅源电压(V)')
    assert len(rows)==location+245 and len(rows[-1])==5
    if family=='mos':
        assert any(row[:2]==['模型','rf018.scs'] for row in rows)
        assert any(row[0]=='模型文件 SHA-256' and len(row[1])==64 for row in rows if row)
        (OUT/'example-rf-pmos.csv').write_bytes(payload)
        assert page.evaluate('state.p.polarity===1 && state.p.corner===2 && state.p.rfWidth===2')
    page.reload()
    page.click('#action')
    assert page.locator('#again').is_visible()
    page.click('#again')
    page.click('#confirm')
    assert page.evaluate('state.stage===0 && state.previous!==null && state.scans===0')
    print(f'{family} OK · {total} steps · saved parameters, 2 scans, analysis, report and 605 signed CSV samples')


def main():
    with sync_playwright() as pw:
        b=pw.chromium.launch(channel='chrome',args=['--disable-webgl'])
        p=b.new_page(reduced_motion='reduce', viewport={'width':1280,'height':820})
        p.context.set_offline(True)
        p.set_default_timeout(12000)
        errors=[]
        p.on('pageerror',lambda e:errors.append(str(e)))
        p.add_init_script("""if(!localStorage.getItem('fixture')){
          localStorage.setItem('fixture','v1')
          localStorage.setItem("waferlab.v1",JSON.stringify({step:8,p:{width:130}}))
        }else if(localStorage.getItem('fixture')==='v1'){
          localStorage.setItem('fixture','v2')
          localStorage.removeItem('waferlab.v3')
          localStorage.setItem('waferlab.v2',JSON.stringify({stage:9,p:{width:120},scans:0}))
        }""")
        p.goto(URL)
        assert p.is_visible('#fallback')
        p.wait_for_function('lab && lab.plan && near')
        p.screenshot(path=OUT/'no-webgl.jpg',quality=89)
        assert p.evaluate('state.p.width===130&&state.previous.width===130')
        p.reload()
        assert p.evaluate("state.stage===9&&state.p.width===120&&node().key==='expose'")
        p.click('#settings')
        p.click('#reset')
        p.click('#confirm')
        for id in ['hemt','mos','fin','gaa']:
            run_manual(p,id)
        assert p.evaluate('state.history.length===4')
        assert not errors,errors
        print('PASS offline WebGL fallback · v1/v2 migration · all four manual routes')
        b.close()


if __name__=='__main__':
    main()
