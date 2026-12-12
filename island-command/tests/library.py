from pathlib import Path
from playwright.sync_api import sync_playwright
base=Path(__file__).resolve().parent.parent
with sync_playwright() as p:
    b=p.chromium.launch(channel='chrome',headless=True)
    pg=b.new_page(viewport={'width':1270,'height':815})
    pg.set_default_timeout(5000)
    errors=[]
    pg.on('pageerror',lambda er:errors.append(str(er)))
    pg.on('console',lambda msg:errors.append(msg.text) if msg.type=='error' else None)
    pg.goto((base/'models'/'index.html').as_uri())
    pg.wait_for_timeout(450)
    assert pg.locator('#items button').count()==145,errors
    pg.screenshot(path=str(base/'tests'/'soldier.png'))
    pg.locator('#play').click()
    pg.locator('#wire').click()
    pg.locator('#wire').click()
    for group in ['units','formations','facilities','props','environment','maps']:
        pg.locator('#filter').select_option(group)
        pg.wait_for_timeout(150)
        assert pg.locator('#download').get_attribute('href').startswith(group+'/')
        if group in ['formations','maps']:pg.screenshot(path=str(base/'tests'/(group+'.png')))
    pg.locator('#items button').last.click()
    pg.locator('#filter').select_option('facilities')
    pg.locator('#search').fill('机库')
    assert pg.locator('#download').get_attribute('href')=='facilities/hangar.glb'
    with pg.expect_download() as task:pg.locator('#download').click()
    assert task.value.path().read_bytes()==(base/'models'/'facilities'/'hangar.glb').read_bytes()
    b.close()
    assert not errors,errors
    print("Gallery filters, scene switching, GLB download passed")

