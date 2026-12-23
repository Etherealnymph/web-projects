"""Offline language switching, including changing the UI inside an active run."""
from playwright.sync_api import sync_playwright
from check import energize
from observer_actions import CLOCK
from route import download_csv
from suite import open_lab, photo

# Inspect rendered dialogs and sampled phases. This uses fixtures for the
# individual steps. The end-to-end walking checks live in check.py.
REVIEW = r"""async ([lang,font])=>{
  const untranslated=new Set(),over=new Set()
  let dialogs=0
  const add=label=>{
    const s=label?.trim()
    if(!s||s==='简体中文'||s==='日本語')return
    if(lang==="en"&&/[\u3400-\u9fff]/.test(s))untranslated.add(s.slice(0,200))
  }
  const showAll=(name,root=document.body)=>{
    dialogs++
    const it=document.createTreeWalker(root,NodeFilter.SHOW_TEXT)
    while(it.nextNode())add(it.currentNode.data)
    for(const el of root.querySelectorAll('[title],[aria-label]'))for(const attr of ['title','aria-label'])add(el.getAttribute(attr))
    if(modal.open&&modal.scrollWidth>modal.clientWidth+1){
       const out=[...modal.querySelectorAll('*')].filter(el=>el.getBoundingClientRect().right>modal.getBoundingClientRect().right+2&&el.offsetWidth>1).map(el=>el.id||String(el.className)||el.tagName).slice(0,3)
       over.add(name+' · '+out.join(' '))}
  }
  const localized=v=>add(ui.text(v))
  await ui.change(lang);state.font=font;apply()
  state.language=ui.code;hud()
  const inspect=(fn,name)=>{fn();showAll(name||fn.name,modal)}
  for(const fn of [help,settings,priceInfo,chooseFamily,powerPanel]){dismiss();inspect(fn)}
  if(!state.power.main)setSupply('main',true,true)
  if(!state.power.lights)setSupply('lights',true,true)
  await ensureRF()
  for(const id of ['hemt','mos','fin','gaa']){
    dismiss();selectFamily(id);Object.assign(state,fresh())
    for(const fn of [preset,priceInfo,route,locker,sample])inspect(fn)
    for(let i=0;i<journey.length-1;i++){
      state.stage=i
      const n=node(),p=state.p
      state.scans=n.key==='pc'?3:0
      hud()
      if(n.key==='pc'){
        inspect(quiz);state.answer=diagnosis(model(p)).correct
        finishAnalysis(state.answer);showAll('report',modal)
        inspect(sample);inspect(report);inspect(shareScore);add($('#postText').value)
        continue
      }else if(n.key==='probe'){
        inspect(testing)
        state.scans=3;inspect(()=>testing(1),'testing')
      }else if(n.key==='suit'||n.key==='change'){
        for(let k=0;k<5;k++){state.kit=k;inspect(locker)}
        state.kit=0
      }else if(n.key!=='exit')inspect(()=>processStep(n),'process')
      showAll(n.key)
      if(!processPhases(n).length)continue
      for(let tab=0;tab<(n.key==='probe'?2:1);tab++){
        const c=machineCycle(n,p,tab)
        for(let j=0;j<=40;j++){
          const f=c.frame(c.length*j/40)
          localized(f.phase);localized(f.status)
          if(n.key!=='air')localized(microText(n,p,f))
        }
      }
    }
  }
  return {dialogs,untranslated:[...untranslated],overflow:[...over]}
}"""


def switch(p,language):
    p.select_option('#language',language)
    p.wait_for_function("v=>ui.code===v && state.language===v && !document.querySelector('#language').disabled",
                        arg=language)
    assert p.get_attribute('html','lang')==language


# Distinguish fitting the whole dialog from keeping the active controls usable.
LAYOUT = """async([lang,size])=>{
  const found=new Set()
  if(activeRun)document.getElementById('abort').click()
  if(modal.open)dismiss()
  if(watch.on)takeControl()
  state.font=size
  await ui.change(lang);state.language=lang
  apply()
  const box=id=>document.querySelector(id).getBoundingClientRect()
  const width=innerWidth
  function read(id){
    const e=document.querySelector(id),r=e.getBoundingClientRect()
    if(r.width===0||r.height===0)return
    if(r.x<-.55||r.right>width+.55||r.y<-.55||r.bottom>innerHeight+.55)found.add(id+'-bounds')
    if(e.clientWidth>0&&e.scrollWidth>e.clientWidth+3)found.add(id+'-overflow')
  }
  for(const fam of ['hemt','gaa']){
    selectFamily(fam);Object.assign(state,fresh())
    state.power={main:true,lights:true}
    lab.reset()
    for(let i=0;i<journey.length-1;i++){
      state.stage=i
      hud()
      for(const id of ['.mission','#watchBar','#sample','#action','header','.brand','nav','#task','#observe','#director'])read(id)
      if(box('#sample').left<box('#stick').right+2&&box('#sample').top<box('#stick').bottom&&box('#stick').width>1)found.add('sample-stick')
      if(box('.brand').right>box('nav').left+.3)found.add('brand-icons')
    }
    state.stage=0;watch.on=true;watch.startup={part:0}
    for(const ready of [0,1,2,3]){
      if(ready)watch.startup=null
      watch.paused=ready===2;state.power.main=ready!==3
      hud()
      for(const key of ['#watchBar','.mission','#watchPause','#takeover','#watchSpeed','#watchLabel'])read(key)
    }
    watch.on=false;watch.paused=false;state.power.main=true
    for(const mode of (fam==='hemt'?['air','stock','wash','probe','deposit']:['ald','innerFilm','release','sideFilm','cmp','fine'])){
      const n=journey.find(t=>t.mode===mode)
      if(!n)throw Error('Missing process '+mode)
      state.stage=n.index;state.step=n.step;state.pose=null
      lab.reset();hud()
      watch.on=true
      operate(n,{...state.p},0,()=>{},()=>{})
      activeRun.paused=true
      activeRun.elapsed=activeRun.cycle.length*.51
      activeRun.render();activeRun.measure()
      for(const id of ['#runSettings','#runPower','.run-name','.controls','#machineRate','#motion','#readout','#left','.commands','#microPanel','#microTabs','#pause','#abort'])read(id)
      const a=box('.controls'),b=box('#microPanel'),c=box('.run-name')
      if(b.height&&b.top<a.bottom-2&&b.bottom>a.top+2&&b.left<a.right-2&&b.right>a.left+2)found.add('micro-control')
      if(c.right>box('#runPower').left+.5)found.add('name-power')
      if(activeRun.layout.height<70)found.add('toolH-'+Math.round(activeRun.layout.height))
      document.querySelector('#abort').click()
      if(modal.open)dismiss()
      stepWatch(25)
    }
  }
  return [...found]
}"""


def controls(p):
    p.add_init_script(CLOCK)
    p.reload()
    sizes=[(320,568),(360,740),(390,844),(568,320),(844,390),
           (768,1024),(1024,600),(1120,720),(1366,768)]
    for width,height in sizes:
        p.set_viewport_size({'width':width,'height':height})
        for lang in ['zh-CN','en','ja']:
            issues=p.evaluate(LAYOUT,[lang,18])
            assert not issues,(lang,width,height,issues)
    print('PASS main controls, auto mode and device panels in 27 language/viewport combinations')
    p.close()


def live(p):
    assert p.evaluate("typeof labPhrases==='undefined'&&ui.code==='zh-CN'")
    p.click('#settings')
    switch(p,'en')
    assert p.text_content('#title')=='Lab settings'
    p.click('#close')
    assert p.text_content('#task')=='Switch on main power'
    photo(p,'english-start')
    energize(p)
    p.reload()
    p.wait_for_function("lab && near && state.language==='en'")
    assert p.get_attribute('#view','aria-label').startswith('3D lab')
    p.evaluate("""()=>{
      selectFamily('gaa')
      state.stage=journey.findIndex(n=>n.mode==='ald')
      state.step=node().step
      state.pose=null
      lab.reset();hud()
    }""")
    p.click('#observe')
    p.wait_for_function("activeRun?.cycle.n.mode==='ald'&&activeRun.elapsed>3.54",timeout=28000)
    p.click('#runSettings')

    def frozen():
        return p.evaluate('[activeRun.elapsed,state.stage,state.p,paid(),state.scans,lab.walker.actor,watch.paused]')

    before=frozen()
    assert not before[-1]
    for lang in ['ja','zh-CN','en']:
        switch(p,lang)
        assert frozen()==before
    p.click('#close')
    p.wait_for_function("t=>activeRun.elapsed>t+.1",arg=before[0])
    p.click('#pause')
    assert p.evaluate("watch.paused&&activeRun.paused")
    p.locator('#progress').fill('0.493')
    before=frozen()
    photo(p,'english-process')
    p.click('#runSettings')
    switch(p,'ja')
    p.click('#close')
    assert '高 κ 絶縁膜の成膜' in p.text_content('#machine') and 'ALD' in p.text_content('#machineRate')
    assert p.text_content('#pause')=='再開'
    assert p.text_content('#watchPause')=='再開'
    p.set_viewport_size({'width':390,'height':844})
    photo(p,'japanese-process')
    p.click('#runSettings')
    switch(p,'zh-CN')
    p.click('#close')
    assert frozen()==before
    assert p.text_content('#pause')=='继续'
    assert p.get_attribute('#view','aria-label').startswith('三维实验室')
    assert p.get_attribute('#audio','aria-label')=='开启音效'
    print('PASS lazy language load, saved preference and in-process language changes while playing and paused')
    p.close()


def reports(p):
    # Reuse one signed PMOS fixture without overwriting any saved browser profile.
    p.evaluate("""async()=>{
      await ensureRF()
      selectFamily('mos')
      state.power={main:true,lights:true}
      state.stage=journey.length-2;state.scans=3
      state.p.polarity=1;state.p.corner=2;state.p.fingers=2
      state.answer=diagnosis(model(state.p)).correct
      finishAnalysis(state.answer)
    }""")
    reference=None
    for lang,device,cost,caption in [('zh-CN','器件','费用 USD','实验，获得'),
                                      ('en','Device','Cost USD','run and scored'),
                                      ('ja','素子','費用 USD','実験を終え')]:
        p.evaluate("""async v=>{
          if(modal.open)dismiss()
          await ui.change(v);state.language=v;report()
        }""",lang)
        rows,_=download_csv(p,'#csv')
        raw,data=download_csv(p,'#rawCSV')
        assert len(rows)==306 and rows[0]==[device,'TSMC 180 RF']
        assert rows[3]==[cost,'2290.15'] and rows[7][1]=='rf018.scs'
        assert len(raw)==606 and raw[0][2]=='ID_A_per_mm'
        assert float(rows[-1][0])<0 and float(rows[-1][1])<0
        assert all('-1.8V' in rows[i][1] for i in [-245,-122])
        values=(data,rows[-244:-123],rows[-121:])
        assert reference is None or reference==values,'Curve mismatch '+lang
        reference=values
        p.click('#shareScore')
        assert caption in p.input_value('#postText')
    print('PASS 3 localized RF018 PMOS reports with identical signed sweeps, 605 I–V rows each')
    p.close()


def dialogs(p):
    for lang in ['en','ja','zh-CN']:
        result=p.evaluate(REVIEW,[lang,18])
        assert not result['untranslated'],result['untranslated']
        assert not result['overflow'],result['overflow']
        assert result['dialogs']>=380
        print('PASS',lang,result['dialogs'],'view checks at 320 × 568, largest text size')
    p.close()


if __name__=='__main__':
    errors=[]
    with sync_playwright() as pw:
        b=pw.chromium.launch(channel='chrome')
        live(open_lab(b,errors))
        b.close()
        b=pw.chromium.launch(channel='chrome',args=['--disable-webgl'])
        dialogs(open_lab(b,errors,True,320,568))
        controls(open_lab(b,errors,True,320,568))
        reports(open_lab(b,errors,True))
        b.close()
    assert not errors,errors
    print('PASS no unexpected browser errors')
