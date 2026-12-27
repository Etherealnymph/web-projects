import {useRef,useState,useLayoutEffect} from 'preact/hooks';
import {paint,glyphs} from './draw.js';
import {Icon,I,Choice} from './view.jsx';

const palette=['auto','#2361bc','#16836b','#cc543c','#ac5691','#e3af36'];
const tools=[['hand','Hand','拖动页面'],['pen','PenTool','钢笔','steel'],['pen','PenLine','圆珠笔','ball'],['pen','Pencil','铅笔','pencil'],
  ['marker','Highlighter','荧光笔'],['line','Minus','直线'],['erase','Eraser','擦除'],['lasso','Lasso','套索移动'],['laser','Pointer','激光笔'],
  ['text','Type','文字'],['stamp','Stamp','贴纸'],['tape','RectangleHorizontal','记忆胶带'],['arrow','ArrowUpRight','箭头'],['rect','Square','矩形'],['circle','Circle','椭圆']];
export const firstPen={tool:'pen',size:3,color:'auto',stylus:false,stability:1,tip:5,sensitivity:67,layer:1,hold:true,opacity:100,pattern:'solid',nib:'steel',waveHeight:1.3,eraseRadius:11,stamp:0};
export function InkTools({pen,onChange,undo,redo,canUndo,canRedo,clear,clearLayer,close,board,onPaper,onImage,layers,setLayers,hideTape,toggleTape}){
  const [options,set]=useState(''),[collapsed,fold]=useState(false);
  const patch=p=>onChange({...pen,...p});
  const current=tools.find(([key,,,nib])=>key===pen.tool&&(!nib||pen.nib===nib));
  const switchPane=t=>set(options===t?'':t);
  function selectLayer(id){
    const target=layers.find(a=>a.id===id);
    if(target?.visible===false)setLayers(layers.map(a=>a.id===id?{...a,visible:true}:a));
    patch({layer:id});
  }
  const updateLayer=(id,change)=>setLayers(layers.map(a=>a.id===id?{...a,...change}:a));
  const check=(k,title)=><label>{title}<input type="checkbox" checked={!!pen[k]} onChange={e=>patch({[k]:e.target.checked})}/></label>;
  const slider=(k,title,min,max,step=1)=><label>{title}<span>{pen[k]}{max===100?'%':''}</span><input aria-label={title} type="range" min={min} max={max} step={step} value={pen[k]} onInput={e=>patch({[k]:+e.target.value})}/></label>;
  const changeTool=item=>{
    const [tool,,,nib]=item;
    const same=current===item;
    if(tool==='hand'||tool==='laser')set('');
    else if(same)switchPane('pen');
    else if(['stamp','erase','line','tape'].includes(tool))set('pen');
    else set('');
    patch(nib?{tool,nib}:{tool});
  };
  const generic=!['erase','lasso','laser'].includes(pen.tool);
  if(collapsed)return <div className="sketch tucked">
    <Icon i={current?.[1]||'PenTool'} label="展开书写工具栏" onClick={()=>fold(false)}/>
    <Icon i="Undo2" label="撤销笔迹" disabled={!canUndo} onClick={undo}/>
  </div>;
  return <div className="sketch">
    <Icon className="foldPens" label="最小化书写工具栏" i="ChevronDown" onClick={()=>{set('');fold(true)}}/>
    <div className="penLine">
      {tools.map(item=><Icon i={item[1]} label={item[2]} n={18} active={item===current} onClick={()=>changeTool(item)}/>)}
      <button aria-label="笔色和粗细" title="笔色和粗细" className="icon color" onClick={()=>switchPane('pen')}><span style={{background:pen.color==='auto'?'currentColor':pen.color}}/></button>
      <Icon i="Layers" label="管理图层" active={options==='layers'} onClick={()=>switchPane('layers')}/>
      {board&&<Icon i="ImagePlus" label="插入图片" onClick={()=>onImage('picture')}/>}
      <div className="cutline"/>
      <Icon i="Undo2" label="撤销笔迹" disabled={!canUndo} onClick={undo}/>
      <Icon i="Redo2" label="重做笔迹" disabled={!canRedo} onClick={redo}/>
      {board&&<Icon i="Notebook" label="切换当前纸张" onClick={onPaper}/>}
      <Icon i="Trash2" label="清空本页笔迹" onClick={clear}/>
      {!board&&<Icon i="Check" label="结束手写" onClick={close}/>}
    </div>
    {!!options&&<div className="penSettings" key={options+pen.tool}>
      <header>
        {options==='layers'?<b>本页图层</b>:<>
          <button onClick={()=>onChange({...firstPen,layer:pen.layer,stylus:pen.stylus})}>重置</button>
          <b>{pen.tool==='line'?'画线与下划线':(current?.[2]||'书写')+'设置'}</b></>}
        <Icon label="关闭书写设置" i="X" onClick={()=>set('')}/>
      </header>
      {options==='layers'?<>
        <small>点名称可重命名。导出图片时仅包含可见图层。</small>
        <div className="layerList">
          {[...layers].reverse().map(l=><div key={l.id} className={pen.layer===l.id?'on':''}>
            <Icon i={l.visible?'Eye':'EyeOff'} label={(l.visible?'隐藏':'显示')+l.name} onClick={()=>updateLayer(l.id,{visible:!l.visible})}/>
            <input value={l.name} aria-label={'图层 '+l.id+' 名称'} maxLength={36} onChange={e=>updateLayer(l.id,{name:e.target.value.trim()||'图层 '+l.id})}/>
            <Icon i={l.id===pen.layer?'Check':'PenLine'} label={'使用'+l.name} onClick={()=>selectLayer(l.id)}/>
          </div>)}
        </div>
        <button className="btn pale" disabled={Math.max(...layers.map(l=>l.id))>=12} onClick={()=>{
          const id=Math.max(...layers.map(l=>l.id))+1;
          setLayers([...layers,{id,name:'图层 '+id,visible:true}]);patch({layer:id});
        }}><I i="Plus" n={16}/>新建图层</button>
        {check('isolate','仅编辑当前层')}
        <button className="btn warn" onClick={clearLayer}>清空当前层</button>
      </>:<>
        {pen.tool==='erase'&&<>
          <Choice value={!!pen.precise} label="擦除方式" onChange={precise=>patch({precise})} options={[[false,'整笔擦除'],[true,'局部擦除']]}/>
          {slider('eraseRadius','橡皮大小',3,52)}
          {check('forceErase','压力控制大小')}{check('markerOnly','仅擦荧光笔')}
          {check('isolate','仅编辑当前层')}<small>局部擦除可切断笔迹与直线，图片、文字和图形按整项处理。</small>
          <button className="btn warn" onClick={clearLayer}>清空当前层</button>
        </>}
        {pen.tool==='lasso'&&<>
          <Choice value={!!pen.box} label="套索形状" onChange={box=>patch({box})} options={[[false,'自由套索'],[true,'矩形套索']]}/>
          <label>选择内容<select aria-label="套索内容" value={pen.include||'all'} onChange={e=>patch({include:e.target.value})}>
            {Object.entries({all:'全部内容',pen:'笔迹与图形',text:'文字',photo:'图片',stamp:'贴纸',tape:'记忆胶带'}).map(([id,n])=><option value={id}>{n}</option>)}
          </select></label>
          {check('isolate','仅编辑当前层')}<small>画圈选择后，从圈内拖动所选内容。</small>
        </>}
        {pen.tool==='stamp'&&<div className="stampGrid">{glyphs.map((g,stamp)=><button title={'贴纸 '+(stamp+1)} aria-pressed={pen.stamp===stamp} onClick={()=>patch({stamp})}>{g}</button>)}</div>}
        {pen.tool==='tape'&&<button className="btn pale" onClick={toggleTape}>{hideTape?'遮住答案':'揭开所有胶带'}</button>}
        {generic&&<>
          <Preview pen={pen}/>
          {pen.tool==='pen'&&<div className="presets">{[['速记',2,1,5,35],['流畅',3,5,20,60],['书法',6,3,80,95]].map(([name,size,stability,tip,sensitivity])=>
            <button onClick={()=>patch({size,stability,tip,sensitivity})}>{name}</button>)}</div>}
          <div className="swatches">{palette.map((color,i)=><button title={['跟随纸色','蓝色','绿色','红色','紫色','金色'][i]} style={{background:color==='auto'?'currentColor':color}} aria-pressed={color===pen.color} onClick={()=>patch({color})}/>)}</div>
          <label>自定义笔色<input type="color" value={pen.color==='auto'?'#24403b':pen.color} onInput={e=>patch({color:e.target.value})}/></label>
          {['line','arrow'].includes(pen.tool)&&<>
            <label>线条样式<select value={pen.pattern} onChange={e=>patch({pattern:e.target.value})}>
              {Object.entries({solid:'实线',dotted:'点线',dash:'虚线',wave:'波浪线',zigzag:'折线',double:'双线'}).map(([v,n])=><option value={v}>{n}</option>)}
            </select></label>
            {['wave','zigzag'].includes(pen.pattern)&&slider('waveHeight','波高',.5,8,.1)}
            {check('horizontal','强制水平')}
          </>}
          {slider('size','笔画粗细',1,12)}{slider('opacity','不透明度',5,100)}
          {['pen','marker'].includes(pen.tool)&&<>{slider('stability','稳定性',0,10)}{check('hold','停笔规整')}</>}
          {pen.tool==='pen'&&pen.nib!=='ball'&&<>{slider('tip','笔头尖度',0,100)}{slider('sensitivity','压力灵敏度',0,100)}</>}
          <label>当前图层<select value={pen.layer} onChange={e=>selectLayer(+e.target.value)}>{layers.map(l=><option value={l.id}>{l.name}</option>)}</select></label>
        </>}
        {check('stylus','只用笔写')}
      </>}
    </div>}
  </div>
}
function Preview({pen}){
  const ref=useRef();
  useLayoutEffect(()=>{
    const g=ref.current.getContext('2d');g.clearRect(0,0,760,180);
    const line=['line','arrow','tape'].includes(pen.tool);
    const points=line?[[.05,.5,.5],[.95,.5,.5]]:pen.tool==='stamp'?[[.5,.5,.5]]:
      Array.from({length:80},(_,i)=>[.06+i/90,.5-.29*Math.sin(i/12.55),.5+.45*Math.sin(i/21-.6)]);
    paint(g,{...pen,points,pressure:true,tool:line||['stamp','marker'].includes(pen.tool)?pen.tool:'pen',size:pen.size*2.5},760,180,document.documentElement.classList.contains('night')?'dark':'light');
  },[pen]);
  return <canvas ref={ref} width="760" height="180"/>;
}
