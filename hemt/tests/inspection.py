"""Inspect the same clock and geometry as the running lab at reproducible points."""
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "outputs/20261222-journey"

with sync_playwright() as pw:
    browser = pw.chromium.launch(channel="chrome", args=[
        "--use-angle=swiftshader", "--enable-unsafe-swiftshader"])
    page = browser.new_page()
    page.context.set_offline(True)
    errors = []
    page.on("pageerror", lambda exc: errors.append(str(exc)))
    page.goto((ROOT / "index.html").as_uri())
    page.wait_for_selector("#target")

    # Test limits as well as nominal parameters. The process head must not engage
    # until the wafer stops, or remain engaged while the stage retracts.
    result = page.evaluate("""() => {
        const durations=[]
        for(let run=0;run<9;run++){
            const i=Math.min(7,run),tab=run===8?1:0
            const lengths=[]
            for(const index of [3,6,4]){
                const p=Object.fromEntries(fields.map(f=>[f[0],f[index]]))
                const cycle=machineCycle(i,p,tab)
                lengths.push(cycle.length.toFixed(1))
                const phases=new Set(),points=new Set()
                let previous=0
                for(let k=0;k<=2000;k++){
                    const f=cycle.frame(cycle.length*k/2000)
                    phases.add(f.phase)
                    if(f.work<previous || f.work>1 || f.work<0)throw Error('Progress')
                    if(f.head>0 && f.load<1)throw Error('Head engaged in transit')
                    if(f.load>0 && (f.lift<1 || f.door<1))throw Error('Tray not clear')
                    if(i===7 && f.u>=.15 && f.u<.83)points.add(f.sweep*101+f.point)
                    if(k===2000 && (f.load || f.lift || f.door || f.work!==1))throw Error('Return')
                    previous=f.work
                }
                if(phases.size<10)throw Error('Missing phase')
                if(i===7 && points.size!==(tab?404:101))throw Error('Missing sample')
            }
            durations.push([i+1,...lengths])
        }
        return durations
    }""")
    print("Station | low / default / high inputs (demonstration seconds)")
    for number,*times in result:
        print(number, *times)
    print("PASS 9 cycles x 3 recipes x 2001 timestamps, sequencing, complete probe samples")
    for width,height,shots in [
        (1280,768,[(0,.55,'growth'),(2,.50,'mask'),(7,.60,'probe')]),
        (390,844,[(4,.5,'heat'),(3,.53,'deposit'),(0,.09,'load')])
    ]:
        page.set_viewport_size({"width":width,"height":height})
        for station,ratio,name in shots:
            page.evaluate("""([i,ratio])=>{
                if(activeRun)document.querySelector('#abort').click()
                state.stage=journey.findIndex(n=>n.machine===i&&n.part!=='台面'||i===7&&n.key==='probe')
                state.step=i
                lab.go(locationId())
                operate(i,state.p,1,()=>{},()=>{})
                activeRun.elapsed=activeRun.cycle.length*ratio
                document.querySelector('#pause').click()
            }""",[station,ratio])
            # Keep a paused machine visible when the viewport changes mid-cycle.
            if name=='growth':
                page.set_viewport_size({"width":width-60,"height":height})
                page.wait_for_timeout(200)
                page.set_viewport_size({"width":width,"height":height})
            page.wait_for_timeout(300)
            page.screenshot(path=OUT / (name+".jpg"),quality=91)
            print("Preview",name,page.text_content('#motion'),page.text_content('#percent'))
    assert not errors, errors
    browser.close()
