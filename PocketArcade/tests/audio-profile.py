from pathlib import Path
from playwright.sync_api import sync_playwright
import statistics, os
root=Path(__file__).resolve().parents[1]
os.chdir(root)
tmp=root/'build'/'tmp'
tmp.mkdir(parents=True,exist_ok=True)
os.environ['TMP']=os.environ['TEMP']=str(tmp)
with sync_playwright() as p:
    browser=p.chromium.launch(channel='msedge',headless=True,args=['--disable-background-networking'])
    page=browser.new_page(viewport={'width':1280,'height':815})
    page.add_init_script("""window.audioCost=0;window.AudioContext=class extends AudioContext{
    constructor(){const start=performance.now();super();window.audioCost=performance.now()-start;}}""")
    page.goto(Path('web/index.html').resolve().as_uri())
    for audio in [True,False]:
        timings=[]
        for i in range(5):
            page.evaluate("flag=>localStorage.setItem('PocketArcade.v1',JSON.stringify({audio:flag}))",audio)
            page.reload()
            page.wait_for_timeout(450)
            results=page.evaluate("""async () => {
              const frame=()=>new Promise(r=>requestAnimationFrame(r));
              await frame();
              window.audioCost=0;const t=performance.now();
              document.querySelector('[data-game=mines]').click();
              const js=performance.now()-t;
              await frame();await frame();
              return [js,window.audioCost,performance.now()-t]
            }""")
            timings.append(results)
        print(audio,'5-run median (sync, audio, 2frames):',*[round(statistics.median(item),2) for item in zip(*timings)])
    browser.close()


