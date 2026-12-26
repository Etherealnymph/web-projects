from pathlib import Path
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
 b=pw.chromium.launch(channel="chrome",headless=True)
 for legacy in (True,False):
  p=b.new_page(has_touch=True,viewport=dict(width=1280,height=800))
  errors=[]
  p.on("pageerror",lambda e:errors.append(str(e)))
  if legacy:p.add_init_script("delete Object.hasOwn")
  p.goto(Path("web/index.html").resolve().as_uri())
  for w,h in [(1280,800),(800,1280),(600,800)]:
   p.set_viewport_size(dict(width=w,height=h))
   p.locator(".util [data-action=settings]").tap(timeout=2000)
   p.wait_for_timeout(180)
   assert p.locator("#modal[data-kind=settings]").is_visible(),errors
   p.locator("#modal .ib[data-action=close]").tap(timeout=2000)
   assert not p.locator("#overlay").is_visible()
   audio=p.locator(".util [data-action=audio]")
   old=audio.inner_html()
   audio.tap(timeout=2000)
   assert old!=audio.inner_html(),errors
   assert not errors,errors
   print("PASS",legacy,w,h)
 b.close()

