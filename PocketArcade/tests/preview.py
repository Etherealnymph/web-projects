from pathlib import Path
from playwright.sync_api import sync_playwright
import os
root=Path(__file__).resolve().parents[1]
os.chdir(root)
tmp=root/'build'/'tmp'
tmp.mkdir(parents=True,exist_ok=True)
os.environ['TMP']=os.environ['TEMP']=str(tmp)
with sync_playwright() as pw:
    browser = pw.chromium.launch(channel='msedge', headless=True, args=['--disable-background-networking'])
    page = browser.new_page(viewport={'width':1280,'height':840})
    page.on("pageerror",lambda exc:print('ERROR',exc))
    page.goto((root/'web/index.html').as_uri())
    print(page.title(),page.locator('.card').count())
    for w,h in [(1280,840),(390,844),(768,800),(320,640)]:
        page.set_viewport_size({'width':w,'height':h})
        page.wait_for_timeout(220)
        page.screenshot(path=f'build/lobby-{w}.png')
    for id,w,h in [('gomoku',1280,850),('gomoku-phone',390,800),('gems',390,800),('garden',390,800),('blocks',390,800),('link',390,800),('idioms',390,800),('mines',390,800),('spider',1280,800),('stars',390,844)]:
        page.set_viewport_size({'width':w,'height':h})
        name=id.split('-')[0]
        page.evaluate('name=>document.querySelector("[data-game="+name+"]").click()',name)
        page.wait_for_timeout(160)
        page.screenshot(path=f'build/show-{id}.png')
        page.reload()
    browser.close()
