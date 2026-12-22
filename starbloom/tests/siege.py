"""Exercise the offline Emberfall scene from the Starbloom Earth map."""
from journey import open_scene, errors, sync_playwright, os
from pathlib import Path
import sys

def visit(p, city, win):
    name, before=p.evaluate("""id=>{
      check.port(id);
      return [check.ground.area.name, check.snapshot().ground];
    }""",city)
    print('Entering',city,name,flush=True)
    if win:
        p.keyboard.press('k')
    else:
        p.locator('[data-act=siege]').tap()
    p.wait_for_selector('#battlefield iframe')
    p.wait_for_selector('#battleLoading',state='hidden')
    battle=p.frame_locator('#battlefield iframe')
    assert name in battle.locator('#location').inner_text()
    assert '等待指令' in battle.locator('#phase').inner_text()
    def shot(kind):
        if len(sys.argv)>1:
            out=Path(sys.argv[1])
            out.mkdir(exist_ok=True,parents=True)
            p.screenshot(path=str(out/(city+'-'+kind+'.jpg')),quality=88)
    shot('start')
    if win:
        p.keyboard.down('Shift')
        p.keyboard.down('a')
        battle.locator('#status',has_text='1.45 m/s').wait_for()
        p.keyboard.up('a')
        p.keyboard.up('Shift')
        p.keyboard.press('q')
        battle.locator('#phase',has_text='解放行动').wait_for()
        p.wait_for_timeout(1900)
        p.keyboard.press('q')
        battle.locator('#quit').wait_for(timeout=42000)
        assert '已解放' in battle.locator('#heading').inner_text()
        battle.locator('#quit').click()
    else:
        battle.locator('#backToEarth').tap()
    p.wait_for_selector('#battlefield',state='hidden')
    after=p.evaluate('check.snapshot()')
    assert before==after['ground']
    assert (city in after['liberated'])==win
    assert city not in after['cleared']
    shot('return')
    if win:
        p.evaluate("""()=>{
          const old=check.snapshot(),saved=JSON.stringify(old);
          delete old.liberated;
          check.loadSnapshot(JSON.stringify(old));
          if(check.snapshot().liberated.length)throw Error('old save');
          check.loadSnapshot(saved);
        }""")
        p.keyboard.press('t')
        p.locator('#routeGroup').select_option('已攻克')
        assert p.locator('#ports button').count()==1
        assert name in p.locator('#ports').inner_text()
    p.close()

if __name__=='__main__':
    with sync_playwright() as api:
        b=api.chromium.launch(channel=os.environ.get('STARBLOOM_BROWSER','chrome'),
                              args=['--enable-unsafe-swiftshader','--disable-background-networking'])
        for width,height,city,win in [(1280,760,'city0',True),(390,844,'city492',False)]:
            page=open_scene(b,width,height)
            page.evaluate("check.jump('ocean');check.land()")
            assert page.locator('[data-act=siege]').is_hidden()
            visit(page,city,win)
        b.close()
    assert not errors,errors
    print('PASS Earth city selection, battle, return, touch and saved victories')
