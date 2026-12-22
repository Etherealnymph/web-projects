import {useState, useEffect, useRef} from 'react'
import {createRoot} from 'react-dom/client'
import scenes from './scenes'
import './style.css'

import preview0 from './previews/0.webp'
import preview1 from './previews/1.webp'
import preview2 from './previews/2.webp'
import preview3 from './previews/3.webp'
import preview4 from './previews/4.webp'
import preview5 from './previews/5.webp'
const previews = [preview0,preview1,preview2,preview3,preview4,preview5]
const glyphs = {
  info:<><circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 7.4v.2"/></>,
  expand:<path d="M9 4H4v5m11-5h5v5M9 20H4v-5m11 5h5v-5"/>,
  shrink:<path d="M4 9h5V4m11 5h-5V4M4 15h5v5m11-5h-5v5"/>,
  sun:<><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/></>,
  moon:<path d="M20.8 14.3A9.2 9.2 0 0 1 9.7 3.2a9.2 9.2 0 1 0 11.1 11.1Z"/>,
  system:<path d="M4 4h16q1 0 1 1v10q0 1-1 1H4q-1 0-1-1V5q0-1 1-1ZM12 16v4m-4 0h8"/>,
  tune:<><path d="M3 7h4m4 0h10M3 17h10m4 0h4"/><circle cx="9" cy="7" r="2.2"/><circle cx="15" cy="17" r="2.2"/></>,
  pause:<path strokeWidth="3.5" d="M8.5 5.5v13m7-13v13"/>,
  play:<path fill="currentColor" d="M7 4.5v15l12-7.5Z"/>,
  replay:<path d="M4 10a8 8 0 1 1 1.1 6M4 4v6h6"/>,
  left:<path d="M20 12H4m7-7-7 7 7 7"/>,
  right:<path d="M4 12h16m-7-7 7 7-7 7"/>,
  close:<path d="m6 6 12 12M18 6 6 18"/>,
  mouse:<><rect x="5.4" y="2" width="13.2" height="20" rx="6.6"/><path d="M12 6v4"/></>,
  check:<path d="m5 12 4 4L19 6"/>,
  arrow:<path d="M5 19 19 5M7 5h12v12"/>
}
function Icon({name}) {
  return <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{glyphs[name]}</svg>
}
function Tool({icon,label,...props}) {
  return <button type="button" title={label} aria-label={label} {...props}><Icon name={icon}/></button>
}
const themes = {dark:['moon','夜间'],light:['sun','日间'],system:['system','跟随系统']}
const number = n => String(n).padStart(2,'0')
const motion = matchMedia('(prefers-reduced-motion: reduce)')
const light = matchMedia('(prefers-color-scheme: light)')
function savedTheme(){
  try {
    const key=localStorage.getItem('flux.theme')
    if (Object.hasOwn(themes,key)) return key
  } catch {}
  return 'dark'
}

function Panel({mode,scene,values,change,close}) {
  const dialog = useRef(null)
  useEffect(()=>{
    const el=dialog.current
    el.showModal()
    return ()=>el.close()
  },[])
  const adjust = mode==='adjust'
  return <dialog ref={dialog} className={mode} aria-labelledby="panel-heading" onCancel={close}
    onClick={e=>{if (e.target===dialog.current) close()}}>
    <div className="panel">
      <div className="panel-top">
        <h2 id="panel-heading">{adjust?'调节参数':'组件信息'}</h2>
        <Tool icon="close" label="关闭" onClick={close}/>
      </div>
      <div className="panel-name">{scene.name} <small>#{scene.id}</small></div>
      {adjust ? <>
        {scene.controls.map(([key,title,min,max,step])=>
          <label key={key}>
            <span>{title}</span><output>{values[key]}{key==='angle'?'°':''}</output>
            <input type="range" min={min} max={max} step={step} value={values[key]} aria-label={title}
              style={{'--fill':100*(values[key]-min)/(max-min)+'%'}}
              onChange={e=>change({...values,[key]:Number(e.target.value)})}/>
          </label>
        )}
        <button className="reset" onClick={()=>change(scene.props)}><Icon name="replay"/>恢复默认</button>
      </> : <>
        <p>取自 React Bits 离线图册，使用 WebGL 2 实时渲染。{scene.id===227?'本页调整了光丝的曲线、叠色和指针响应。':scene.hint+'。'}</p>
        <div className="keys"><kbd>←</kbd><kbd>→</kbd>切换动效 <kbd>空格</kbd>播放或暂停</div>
        <div className="keys"><kbd>F</kbd>沉浸模式 <kbd>Esc</kbd>退出或关闭</div>
        <div className="credits">React Bits © 2026 David Haz<br/>MIT + Commons Clause v1.0</div>
        <a href="https://etherealnymph.github.io/web-projects/index.html" target="_blank" rel="noreferrer">作者 Etherealnymph <Icon name="arrow"/></a>
      </>}
    </div>
  </dialog>
}

function App(){
  const [index,select] = useState(0)
  const [configs,configure] = useState(()=>scenes.map(s=>s.props))
  const [paused,pause] = useState(motion.matches)
  const [revision,replay] = useState(0)
  const [panel,open] = useState(null)
  const [theme,choose] = useState(savedTheme)
  const [systemLight,setLight] = useState(light.matches)
  const [immersive,immerse] = useState(false)
  const [failed,fail] = useState(false)
  const track = useRef(null)
  const stage = useRef(null)
  const menu = useRef(null)
  const scene=scenes[index]
  const bright=theme==='light'||(theme==='system'&&systemLight)
  const go=delta=>select(i=>(i+delta+scenes.length)%scenes.length)
  const full=async()=>{
    if (immersive) {
      immerse(false)
      if(document.fullscreenElement) await document.exitFullscreen()
    } else {
      immerse(true)
      try {await document.documentElement.requestFullscreen?.()} catch {}
    }
  }
  useEffect(()=>{
    const sync=()=>immerse(!!document.fullscreenElement)
    const reduce=e=>{if(e.matches) pause(true)}
    const scheme=e=>setLight(e.matches)
    const outside=e=>{if (!menu.current.contains(e.target)) menu.current.open=false}
    document.addEventListener('fullscreenchange',sync)
    motion.addEventListener('change',reduce)
    light.addEventListener('change',scheme)
    document.addEventListener('pointerdown',outside)
    document.addEventListener('focusin',outside)
    return ()=>{
      document.removeEventListener('fullscreenchange',sync)
      motion.removeEventListener('change',reduce)
      light.removeEventListener('change',scheme)
      document.removeEventListener('pointerdown',outside)
      document.removeEventListener('focusin',outside)
    }
  },[])
  useEffect(()=>{
    const key=e=>{
      if(panel || e.altKey || e.ctrlKey || e.metaKey) return
      if(e.key==='Escape') {
        if(immersive) full()
        menu.current.open=false
      }
      if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
        e.preventDefault()
        go(e.key==='ArrowRight'?1:-1)
      }
      if(e.code==='Space'&&!e.target.closest('button,summary')&&!failed){
        e.preventDefault()
        if(!e.repeat) pause(p=>!p)
      }
      if(e.code==='KeyF'&&!e.repeat) full()
    }
    window.addEventListener('keydown',key)
    return ()=>window.removeEventListener('keydown',key)
  },[panel,immersive,failed])
  useEffect(()=>{
    const card=track.current.children[index]
    if(track.current.contains(document.activeElement)) card.focus({preventScroll:true})
    const strip = track.current
    const cardBox = card.getBoundingClientRect()
    const visible = strip.getBoundingClientRect()
    const dx = Math.min(0,cardBox.left-visible.left-5) + Math.max(0,cardBox.right-visible.right+5)
    if (dx) strip.scrollBy({left:dx,behavior:motion.matches?'instant':'smooth'})
  },[index,immersive])
  useEffect(()=>{
    const canvas=stage.current.querySelector('canvas')
    if(!canvas) return
    const lost=()=>fail(true)
    canvas.addEventListener('webglcontextlost',lost)
    const gl=canvas.getContext('webgl2')
    if(!gl || gl.isContextLost()) lost()
    return ()=>canvas.removeEventListener('webglcontextlost',lost)
  },[index,revision,failed])

  return <main data-skin={bright?'light':'dark'} className={immersive?'immersive':''}>
    <div className={'scene s'+scene.name.split(' ')[0]} ref={stage} key={index+'-'+revision} aria-hidden="true">
      {failed ? <img src={previews[index]} alt=""/> :
        <scene.Component {...configs[index]} {...(index===0?{}:{intro:false})} paused={paused}/>}
    </div>
    <div className="scrim"/>
    <header>
      <div className="brand">
        <svg aria-hidden="true" viewBox="0 0 40 40" fill="currentColor" width="39" height="39"><path d="M2 19C14 19 12 4 24 4H38C26 4 28 19 16 19ZM2 27C14 27 12 12 24 12H38C26 12 28 27 16 27ZM2 35C14 35 12 20 24 20H38C26 20 28 35 16 35Z"/></svg>
        Flux <span>动效画廊</span>
      </div>
      <div className="tools">
        <button className="info-button" onClick={()=>open('info')} aria-label="组件信息"><Icon name="info"/><span>组件信息</span></button>
        <i/>
        <details ref={menu}>
          <summary aria-label="选择主题" title="选择主题"><Icon name={bright?'moon':'sun'}/></summary>
          <div className="themes">
            {Object.entries(themes).map(([key,[icon,text]])=>
              <button key={key} aria-pressed={theme===key} onClick={()=>{
                choose(key)
                try{localStorage.setItem('flux.theme',key)}catch{}
                menu.current.open=false
                menu.current.querySelector('summary').focus()
              }}><Icon name={icon}/>{text}{theme===key&&<Icon name="check"/>}</button>)}
          </div>
        </details>
        <Tool label="沉浸模式 (F)" icon="expand" onClick={full}/>
      </div>
    </header>
    <div className="hero">
      <div key={index} className="caption" aria-live="polite" aria-atomic="true">
        <div className="meta"><b/>React Bits <span>/</span> #{scene.id}</div>
        <h1 className={scene.name.length>10?'long':''}>{scene.name}</h1>
        <p><Icon name="mouse"/>{failed?'WebGL 2 不可用，当前为静态预览':scene.hint}</p>
      </div>
      <div className="actions">
        {!failed&&<>
          <button className="primary" onClick={()=>open('adjust')}><Icon name="tune"/>调节参数</button>
          <Tool className="round" icon={paused?'play':'pause'} label={paused?'播放':'暂停'} onClick={()=>pause(!paused)}/>
        </>}
        <Tool className="round" icon="replay" label={failed?'重试':'重新播放'} onClick={()=>{fail(false);pause(motion.matches);replay(v=>v+1)}}/>
      </div>
    </div>
    <nav aria-label="切换动效">
      <div className="paging">
        <div className="count">{number(index+1)} <span><b style={{width:(index+1)*100/scenes.length+'%'}}/></span> <em>{number(scenes.length)}</em></div>
        <Tool icon="left" className="round" label="上一个动效" onClick={()=>go(-1)}/>
        <Tool icon="right" className="round" label="下一个动效" onClick={()=>go(1)}/>
      </div>
      <div className="strip" ref={track}>
        {scenes.map((s,i)=>
          <button key={s.id} aria-current={index===i?'true':undefined} onClick={()=>select(i)}>
            <img src={previews[i]} alt=""/>
            <span>{s.name}</span>
            {index===i&&<div className={'meter'+(paused||failed?' stop':'')}><b/><b/><b/><b/></div>}
          </button>
        )}
      </div>
    </nav>
    {immersive&&<Tool className="exit round" icon="shrink" label="退出沉浸模式" onClick={full}/>}
    {panel&&<Panel mode={panel} scene={scene} values={configs[index]} change={value=>configure(all=>all.map((v,i)=>i===index?value:v))} close={()=>open(null)}/>}
  </main>
}
createRoot(document.getElementById('root')).render(<App/>)

