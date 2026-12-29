"""Check filtered entries against the signed clients' URL lists without leaving the machine."""
from pathlib import Path
import os
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
check = """async links => {
  const tiles = () => [...document.querySelectorAll('.net-tile')];
  const names = tiles().map(el => el.querySelector('strong').textContent);
  if (names.length !== links.length || new Set(names).size !== links.length) throw Error('catalog size');
  const counts = [];
  const assertCall = (action, id) => {
    const [verb, ticket, i] = window.calls.at(-1) || [];
    if (verb !== action || i !== id || (action === 'inside' && !(ticket > 0))) {
      throw Error(JSON.stringify({action,id,verb,i}));
    }
  };
  for (const index of [0,1,2,3,4,5,6]) {
    document.querySelector('[data-net="'+index+'"]').click();
    const entries = tiles();
    counts.push(entries.length);
    if (new Set(entries.map(e=>e.dataset.id)).size !== entries.length) throw Error('duplicates');
    if (index===0) {
      if (document.querySelectorAll('button[data-extra]').length !== 8) throw Error('local launches');
      await Promise.all(entries.map(async tile => {
        const pic=tile.querySelector('img');
        pic.loading='eager';
        await pic.decode();
        if (pic.naturalWidth<=0) throw Error('cover '+pic.src);
      }));
    }
    for (const el of entries) {
      const id = +el.dataset.id;
      const name = el.querySelector('strong').textContent;
      if (name !== names[id] || el.querySelector('a').href !== links[id]) throw Error('bad URL '+name);
      window.calls.length=0;
      el.querySelector('[data-via=outside]').click();
      assertCall('outside',id);
      el.querySelector('[data-via=inside]').click();
      assertCall('inside',id);
      if (document.querySelector('#netTitle').textContent!==name) throw Error('bad title '+name);
      document.querySelector('#netExit').click();
      assertCall('close',id);
    }
  }
  return counts;
}"""

with sync_playwright() as driver:
    browser=driver.chromium.launch(channel=os.getenv("ARCADE_BROWSER", "chrome"),headless=True)
    for folder, count in [(root/"web",55), (root/"tablet"/"web",54)]:
        if not folder.exists() and count==54:  # Standalone phone source archive
            continue
        links=(folder/"links.txt").read_text("utf-8-sig").splitlines()[1:]
        assert len(links)==len(set(links))==count
        page=browser.new_page(viewport={"width":840,"height":680})
        errors=[]
        page.on("pageerror",lambda error: errors.append(str(error)))
        page.add_init_script("""window.calls=[];window.ArcadeStyle={
          dark:()=>false,applyMode:()=>{},online:(...args)=>calls.push(args)};""")
        page.goto((folder/"index.html").as_uri())
        page.locator("button[data-tab=online]").click(timeout=6000)
        counts=page.evaluate(check,links)
        assert counts[0]==count and counts[1]==count-15 and counts[6]==12 and min(counts)>0,counts
        assert not errors,errors
        print(folder.parent.name,counts,"PASS all covers, sorted filters, titles and both launch indices")
        page.close()
    browser.close()
