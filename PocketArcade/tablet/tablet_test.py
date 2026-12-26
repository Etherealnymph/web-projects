from playwright.sync_api import sync_playwright
from pathlib import Path
with sync_playwright() as pw:
 b=pw.chromium.launch(channel='chrome',headless=True)
 p=b.new_page(has_touch=True,viewport=dict(width=1280,height=800))
 errors=[]
 p.on('pageerror',lambda e:errors.append(str(e)))
 p.goto(Path('web/index.html').resolve().as_uri())
 p.wait_for_timeout(350)
 print(p.locator('.card').count(),errors)
 assert p.locator('.card').count()==100
 for w,h in [(1280,800),(800,1280),(600,800),(480,800)]:
  p.set_viewport_size(dict(width=w,height=h));p.wait_for_timeout(120)
  print(w,p.evaluate('document.documentElement.scrollWidth'))
  assert p.evaluate('document.documentElement.scrollWidth')<=w
 p.locator('.card-open[data-game=gomoku]').tap(timeout=3000)
 for w,h in [(800,1280),(1280,800),(600,800)]:
  p.set_viewport_size(dict(width=w,height=h));p.wait_for_timeout(300)
  print(w,p.inner_text('#game-title'),p.locator('#board').bounding_box(),errors)
  assert p.locator('#room').is_visible() and p.evaluate('document.documentElement.scrollWidth')<=w
 assert not errors
 b.close()
