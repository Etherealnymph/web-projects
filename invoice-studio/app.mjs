import {cents,money,total,sumIds,clean,fileNames,folderFields,folderName,manifest,validFolder,MAX_CSV_ROWS} from './core.mjs'
import {readInvoice} from './read.mjs'
import {browse,local,scanLocal,canPick,folderFiles,dropped,descend,savePreference,writeCSV,writeGroups} from './storage.mjs'

const $ = id=>document.getElementById(id)
const esc = value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
const show = (id,visible)=>$(id).hidden=!visible
const value = id=>$(id).value.trim()
const fmt = n=>'¥'+money(n).replace(/\B(?=(\d{3})+\.)/g,',')
const paths = {
  papers:'M9 3h9a2 2 0 0 1 2 2v12H8V4a1 1 0 0 1 1-1ZM4 7v13a1 1 0 0 0 1 1h11M11 8h6m-6 4h4',
  split:'M4 5h3a5 5 0 0 1 5 5v4a5 5 0 0 0 5 5h4m-3-3 3 3-3 3M4 19h3q3 0 4-3M13 8q1-3 4-3h4m-3-3 3 3-3 3',
  compass:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0ZM16.5 7.5l-3 6-6 3 3-6Z',
  shield:'M12 2 4 5v6q0 7 8 11 8-4 8-11V5ZM8.5 11.5l2.5 2.4 4.8-5',
  help:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0ZM9 9a3 3 0 1 1 4.5 2.6Q12 12.2 12 14m0 3v.1',
  play:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0ZM10 8l6 4-6 4Z',
  folder:'M3 18V6a2 2 0 0 1 2-2h5l2 3h7a2 2 0 0 1 2 2v2M3 18l2-7h17l-2 8q0 1-2 1H5q-2 0-2-2Z',
  search:'M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 0 1 15 0ZM16 16l5 5',
  trash:'M3 6h18M9 6V3h6v3M6 6l1 15h10l1-15m-8 4v7m4-7v7',
  download:'M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5',
  sliders:'M4 7h4m5 0h7M8 7a2.5 2.5 0 1 0 5 0 2.5 2.5 0 1 0-5 0ZM4 17h8m5 0h3m-8 0a2.5 2.5 0 1 0 5 0 2.5 2.5 0 1 0-5 0Z',
  calc:'M6 2h12q2 0 2 2v16q0 2-2 2H6q-2 0-2-2V4q0-2 2-2ZM8 7h8m-8 5h.1m4 0h.1m4 0h.1m-8 5h.1m4 0h.1m4 0h.1',
  check:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0ZM7.5 12l3 3 6-6',
  bulb:'M9 17q0-2-2-4a7 7 0 1 1 10 0q-2 2-2 4Zm1 4h4',
  close:'M6 6l12 12M18 6 6 18',
  edit:'M4 15 16 3l5 5L9 20l-6 1ZM14 5l5 5'
}
const icon = name=>`<svg aria-hidden="true" viewBox="0 0 24 24"><path d="${paths[name]}"/></svg>`
document.querySelectorAll('[data-i]').forEach(el=>el.innerHTML=icon(el.dataset.i))

const modes = {
  sort:['发票整理','识别 PDF 发票内容，按商品名称和金额批量重命名。','导出整理结果'],
  split:['凑票模式','在限额内挑选发票，分别整理入选的 A 组和剩余的 B 组。','导出 A、B 两组'],
  hunt:['寻宝模式','选择上交的发票文件夹，输入实际已报销金额，查找未报销组合。','导出所选组合']
}
let mode='sort', rows=[], result=null, chosen=null, worker=null, demo=false
let srcRoot=null, outRoot=null, labeledAmount='', previewURL=''
let custom={}, amounts={split:'',hunt:''}
const active = ()=>rows.filter(r=>r.use)
const now = new Date()
$('date').value = (now.getMonth()+1)+'.'+now.getDate()
function notice(msg='',ok=false) {
  $('notice').textContent=msg
  $('notice').className=ok?'success':''
  show('notice',!!msg)
}
function fail(error) {
  if (error.name==='AbortError') return
  const message = {NotAllowedError:'文件夹访问未获授权，请重新选择或改用 ZIP。',NotFoundError:'未找到路径或文件，请重新选择。',SecurityError:'浏览器限制了文件夹访问，请改用选择 PDF 或本地版。'}[error.name]
  notice(message || error.message || '操作失败，请重新选择文件夹。')
  $('notice').scrollIntoView({block:'nearest'})
}
async function run(task) {
  try {await task()} catch(e){fail(e)} finally {show('busy',false)}
}
function busy(text, cancel) {
  $('busyText').textContent=text
  show('busy',true)
  show('stop',!!cancel)
  $('stop').onclick=cancel
}
function modal(title,body) {
  $('modalTitle').textContent=title
  $('body').innerHTML=body
  $('modal').showModal()
}
$('close').onclick=()=>$('modal').close()
$('modal').onclose=()=>{if(previewURL) URL.revokeObjectURL(previewURL);previewURL=''}
$('help').onclick=()=>modal('使用帮助',`
  <p><b>1　选择上交的文件夹</b></p><p>只读取所选目录第一层的 PDF，忽略截图和清单。也可直接拖入文件夹或选择多张 PDF。文件内容不上传。重新导入会替换当前清单。</p>
  <p><b>2　核对票面</b></p><p>点击品名可查看原件并改正名称和价税合计。扫描件、缺少文字的 PDF 需手动补录。相同票号或相同文件默认只选一张，未勾选的票不参与合计和输出。</p>
  <p><b>3　选择模式</b></p><p>整理时将副本统一命名。凑票时，大额或小额按顺序装入 A 组，超出限额的留给 B 组。接近度会在不超额的前提下寻找最高总额，多选可比较不同规则。</p>
  <p>寻宝用已选总额减去实际报销额，假设每张发票整张报销。每个结果都能解释差额，实际情况需与报销记录核对。可用示例试算已报销 100 元。</p>
  <p><b>4　保存结果</b></p><p>文件夹名可直接编辑，点击“自动”恢复命名。${local?'本地版支持粘贴输入和输出绝对路径，未填输出时下载 ZIP。':'Chrome 或 Edge 可直接写入已授权目录，在路径框可填其下的子目录。其他浏览器可下载 ZIP。粘贴 Windows 绝对路径请在项目目录运行 start.cmd。'}</p>
  <p>姓名或代号可以留空，不会从文件夹名导入。原件以编号显示，路径已隐藏。打开或复制的 PDF 保留原始内容。${local?'点击“保存到本机”后，下次打开会自动填入所设代号。留空再保存即可清除。':'网页版不保存代号。'}</p>
  <p><a href="./README_cn.md" target="_blank" rel="noopener">查看使用说明</a></p>`)

function resetResult() {
  worker?.terminate()
  worker=null
  result=chosen=null
  $('results').replaceChildren()
  view(false)
  renderSettings()
}
function view(results) {
  show('list',!results)
  show('results',results)
  show('resultTab',!!result)
  show('listTools',!results)
  show('csv',results && mode==='hunt' && result?.count>0n && result.missing>0)
  $('resultTab').classList.toggle('active',results)
  $('listTab').classList.toggle('active',!results)
}
$('listTab').onclick=()=>view(false)
$('resultTab').onclick=()=>view(true)
function updateMode(next) {
  mode=next
  notice()
  document.querySelectorAll('[data-mode]').forEach(b=>{
    if(b.dataset.mode===mode) b.setAttribute('aria-current','page')
    else b.removeAttribute('aria-current')
  })
  const split = mode==='split'
  const [heading,description,button]=modes[mode]
  $('heading').textContent=heading
  $('description').textContent=description
  $('exportTitle').textContent=button
  show('calculation',mode!=='sort')
  show('tip',mode==='sort')
  $('calcHeading').textContent=split?'凑票设置':'报销核对'
  $('amountTitle').textContent=split?'凑票限额':'实际已报销金额'
  $('amount').value=amounts[mode]||''
  $('compute').textContent=split?'计算凑票方案':'查找未报销组合'
  show('rules',split)
  resetResult()
}
document.querySelectorAll('[data-mode]').forEach(b=>b.onclick=()=>{if(mode!==b.dataset.mode) updateMode(b.dataset.mode)})

function sourceUI(path='') {
  $('source').readOnly=!local && !srcRoot
  $('source').value=path
  $('source').placeholder=local?'粘贴读取路径（自动隐藏）':srcRoot?'已选择目录，可输入子目录':rows.length?'已导入，路径已隐藏':'选择读取文件夹或拖入下方区域'
  $('readPath').textContent=local || srcRoot?'读取':rows.length?'更换':'浏览'
}
function outputUI() {
  $('output').value=''
  $('output').readOnly=!local && !outRoot
  $('output').placeholder=outRoot?'已选择目录，可输入子目录':local?'粘贴输出路径或留空下载 ZIP':'默认下载 ZIP 压缩包'
  $('outTip').textContent=outRoot?'将新建文件夹，已有同名目录会自动编号。':'未选择目录时，保留文件夹结构下载。'
  show('resetOut',!!outRoot || local && !!value('output'))
  show('pickOut',local||canPick)
}
async function importFolder(data,root=null,isDemo=false) {
  const files=data.files.filter(f=>/\.pdf$/i.test(f.name))
  if (!files.length) throw Error('该文件夹第一层没有 PDF，请选择包含发票的目录。')
  // Keep the unsuffixed original before -2, -3 when reimporting a batch.
  const key=f=>f.name.replace(/(\.\d\d)-\d+\.pdf$/i,'$1.pdf')
  files.sort((a,b)=>key(a).localeCompare(key(b),'zh-CN',{numeric:true}) || a.name.length-b.name.length || a.name.localeCompare(b.name,'zh-CN',{numeric:true}))
  let cancel=false
  const next=[], seen=new Set()
  busy('正在读取发票',()=>cancel=true)
  for (const f of files) {
    $('busyText').textContent=`正在识别 ${next.length+1} / ${files.length}`
    const r=await readInvoice(f.load?await f.load():f)
    if (cancel) return
    const id=r.number||r.hash
    if (seen.has(id)) r.note='疑似重复，默认排除'
    else seen.add(id)
    r.use=!r.note
    next.push(r)
    if (next.length%5===0) await new Promise(resolve=>setTimeout(resolve,0))
  }
  rows=next
  demo=isDemo
  srcRoot=root
  labeledAmount=data.name.match(/^发票.*-([\d,.]+)-\d{1,2}\.\d{1,2}$/)?.[1] || ''
  sourceUI(data.path||'')
  amounts={split:'',hunt:''}
  $('amount').value=''
  $('search').value=''
  custom={}
  const fields=folderFields(data.name)
  if (fields) for(const id in fields) $(id).value=fields[id]
  notice(isDemo?'示例共 7 张，合计 120.00 元。切换至寻宝模式，输入已报销 100 元可试算。':'',true)
  resetResult()
  renderList()
}
async function selectSource() {
  if (local) {
    const path=await browse()
    if(path) await importFolder(await scanLocal(path))
  } else if (canPick) {
    const root=await showDirectoryPicker({mode:'read',id:'invoice-input'})
    await importFolder(await folderFiles(root),root)
  } else $('directory').click()
}
$('import').onclick=()=>run(selectSource)
$('readPath').onclick=()=>run(async()=>{
  if (local && value('source')) return importFolder(await scanLocal(value('source')))
  if (!srcRoot) return selectSource()
  const folder=await descend(srcRoot,value('source'))
  await importFolder({...await folderFiles(folder),path:value('source')},srcRoot)
})
$('source').onkeydown=e=>{if(e.key==='Enter') $('readPath').click()}
$('source').onclick=()=>{if($('source').readOnly) $('import').click()}
$('directory').onchange=e=>{
  const files=[...e.target.files]
  e.target.value=''
  if (files.length) run(()=>importFolder({name:files[0].webkitRelativePath.split('/')[0],files:files.filter(f=>f.webkitRelativePath.split('/').length===2)}))
}
$('pdfs').onchange=e=>{
  const files=[...e.target.files]
  e.target.value=''
  if (files.length) run(()=>importFolder({name:'所选 PDF',files}))
}
$('drop').onclick=e=>{if(!e.target.closest('button')) $('import').click()}
$('selectPdfs').onclick=()=>$('pdfs').click()
document.ondragover=e=>{e.preventDefault();document.body.classList.add('dragging')}
document.ondragleave=e=>{if(!e.relatedTarget) document.body.classList.remove('dragging')}
document.ondrop=e=>{
  e.preventDefault()
  document.body.classList.remove('dragging')
  if (!$('busy').hidden || $('modal').open) return
  run(async()=>importFolder(await dropped(e.dataTransfer)))
}
$('demo').onclick=()=>run(async()=>importFolder({name:'演示发票',files:(await import('./demo.mjs')).examples()},null,true))
$('pickOut').onclick=()=>run(async()=>{
  if(local) {
    const path=await browse()
    if(path) {$('output').value=path;show('resetOut',true)}
  } else {
    outRoot=await showDirectoryPicker({mode:'readwrite',id:'invoice-output'})
    outputUI()
  }
})
$('output').onclick=()=>{if($('output').readOnly && canPick) $('pickOut').click()}
$('output').oninput=()=>show('resetOut',!!outRoot||!!value('output'))
$('resetOut').onclick=()=>{outRoot=null;outputUI()}
$('clear').onclick=()=>{
  modal('清空当前清单','<p>会清除本次识别结果和手动修改，原文件保持不变。</p><button class="primary wide" id="confirm">清空清单</button>')
  $('confirm').onclick=()=>{
    $('modal').close()
    rows=[]
    labeledAmount=''
    srcRoot=null
    demo=false
    custom={}
    $('search').value=''
    sourceUI()
    notice()
    resetResult()
    renderList()
  }
}

function renderList() {
  const filtered = rows.map((r,i)=>({...r,i})).filter(r=>
    [r.title,r.original,r.number,r.seller,r.items].join(' ').toLowerCase().includes(value('search').toLowerCase()))
  const list=active()
  $('count').textContent=rows.length
  $('chosen').textContent=`已选 ${list.length} 张`
  $('total').textContent=fmt(total(list))
  show('saveList',list.length)
  show('drop',!rows.length)
  show('table',rows.length)
  show('clear',rows.length)
  $('search').disabled=!rows.length
  const alerts=[]
  if (rows.length!==list.length) alerts.push(`${rows.length-list.length} 张未选中，不计入合计和输出。`)
  if (rows.some(r=>r.note && !r.reviewed)) alerts.push('请点开标记的发票核对。')
  if (labeledAmount && cents(labeledAmount)!==total(rows))
    alerts.push(`目录标注 ${labeledAmount} 元，读取合计 ${money(total(rows))} 元。计算仅使用已选票面金额。`)
  show('warnings',alerts.length)
  $('warnings').textContent=alerts.join(' ')
  if (!rows.length) return
  if (!filtered.length) {
    $('table').innerHTML='<p class="empty">未找到匹配的发票</p>'
    return
  }
  $('table').innerHTML=`<table><thead><tr>
    <th><input type="checkbox" id="all" aria-label="全选当前筛选中已核对的票"></th>
    <th>商品名称 / 原件标识</th><th class="dateCol">开票日期</th><th class="price">金额 (元)</th><th class="statusCol">状态</th><th></th>
    </tr></thead><tbody>${filtered.map(r=>`
    <tr><td><input type="checkbox" data-use="${r.i}" aria-label="选择${esc(r.original)}" ${r.use?'checked':''}></td>
    <td><button class="title" data-edit="${r.i}">${esc(r.title)||'补充商品名'}</button><small>${esc(r.original)}</small>
    ${r.note && !r.reviewed?`<small class="review-note">${esc(r.note)}</small>`:''}</td>
    <td class="dateCol">${esc(r.date)||'—'}</td><td class="price">${r.amount?money(r.amount):'—'}</td>
    <td class="statusCol"><span class="tag ${r.note&&!r.reviewed?'warn':r.use?'':'off'}">${r.note&&!r.reviewed?'待核对':!r.use?'未选中':r.reviewed?'已核对':'已识别'}</span></td>
    <td><button class="square" data-edit="${r.i}" title="核对发票" aria-label="核对第 ${r.i+1} 张">${icon('edit')}</button></td></tr>`).join('')}</tbody></table>`
  const eligible=filtered.filter(r=>!r.note||r.reviewed)
  $('all').checked=eligible.length && eligible.every(r=>r.use)
  $('all').indeterminate=eligible.some(r=>r.use) && !$('all').checked
  $('all').onchange=e=>{
    eligible.forEach(r=>rows[r.i].use=e.target.checked)
    changed()
  }
}
function changed() {
  notice()
  resetResult()
  renderList()
}
$('search').oninput=renderList
$('table').onclick=e=>{
  const b=e.target.closest('[data-edit]')
  if (b) review(rows[b.dataset.edit])
}
$('table').onchange=e=>{
  const id=e.target.dataset.use
  if (id===undefined) return
  const r=rows[id]
  if(r.note && !r.reviewed) {
    e.target.checked=false
    review(r)
  } else {
    r.use=e.target.checked
    changed()
  }
}
function review(r) {
  previewURL=URL.createObjectURL(new Blob([r.file],{type:'application/pdf'}))
  modal('核对发票',`<p>${esc(r.original)}　<a href="${previewURL}" target="_blank" rel="noopener">查看原件 ↗</a></p>
    <div class="meta">发票号码　${esc(r.number)||'—'}<br>开票日期　${esc(r.date)||'—'}<br>销售方　${esc(r.seller)||'—'}<br>票面商品　${esc(r.items)||'未识别'}${r.note?`<br><b>${esc(r.note)}</b>`:''}</div>
    <label class="field">规范商品名<input id="editName" maxlength="90" value="${esc(r.title)}"></label>
    <label class="field">价税合计（元）<input id="editAmount" inputmode="decimal" value="${r.amount?money(r.amount):''}"></label>
    <p id="editError" role="alert"></p>
    <button class="primary wide" id="apply">确认并选中此票</button>`)
  $('apply').onclick=()=>{
    const title=clean(value('editName')), amount=cents(value('editAmount'))
    if (!title || !amount) {
      $('editError').textContent='请填写有效的商品名称及正数金额，金额最多两位小数。'
      return
    }
    Object.assign(r,{title,amount,note:'手动核对',reviewed:true,use:true})
    $('modal').close()
    changed()
  }
}

function groupsFor(list) {
  const all=list.map((_,i)=>i)
  if(mode==='sort') return [{label:'输出文件夹名',tag:'',ids:all}]
  const ids=chosen?.ids || []
  if(mode==='hunt') return [{label:'未报销文件夹名',tag:'（未报销）',ids}]
  const taken=new Set(ids)
  return [{label:'A 组 · 限额内',tag:'A',ids},{label:'B 组 · 剩余',tag:'B',ids:chosen?all.filter(i=>!taken.has(i)):[]}]
}
function groupName(g,list) {
  const fields={batch:value('batch'),code:value('code'),date:value('date')}
  return custom[g.tag]??folderName(fields,g.tag,sumIds(list,g.ids))
}
function renderSettings() {
  const list=active(), amount=cents(value('amount'))
  const diff=total(list)-(amount??0)
  $('delta').textContent=mode==='split'?'多选可对比方案，A 组不会超出限额。':
    amount===null?'已选总额 − 实际已报销金额 = 未报销差额':diff<0?'实际已报销金额超过已选总额。':`未报销差额　${fmt(diff)}`
  $('names').innerHTML=groupsFor(list).map((g,i)=>`
    <div class="field"><div class="rowLine"><label for="name${i}">${g.label}</label>
    <button class="link" data-auto="${g.tag}" ${custom[g.tag]===undefined?'hidden':''}>恢复自动</button>
    </div><input id="name${i}" data-tag="${g.tag}" autocomplete="off" maxlength="110" value="${esc(groupName(g,list))}" placeholder="自定义文件夹名"></div>`).join('')
  $('export').disabled=!list.length || (mode!=='sort' && !chosen)
}
$('names').oninput=e=>{
  custom[e.target.dataset.tag]=e.target.value
  e.target.parentElement.querySelector('button').hidden=false
}
$('names').onclick=e=>{
  if (e.target.dataset.auto!==undefined) {
    delete custom[e.target.dataset.auto]
    renderSettings()
  }
}
for (const id of ['batch','date']) $(id).oninput=renderSettings
show('preference',local)
$('code').oninput=()=>{
  $('preferenceHint').textContent=value('code')?'将用于输出文件夹命名':'留空可清除本机默认值'
  renderSettings()
}
$('saveCode').onclick=()=>run(async()=>{
  if (!local) return
  const code=value('code')
  if (code && !validFolder(code)) throw Error('请使用有效的文件夹字符。')
  await savePreference(code)
  $('preferenceHint').textContent=code?'已保存本机默认值':'已清除本机默认值'
})
$('amount').oninput=()=>{amounts[mode]=$('amount').value;notice();resetResult()}
$('amount').onkeydown=e=>{if(e.key==='Enter') $('compute').click()}
$('rules').onchange=resetResult
function calculate(payload) {
  return new Promise((resolve,reject)=>{
    if(!worker) worker=new Worker(new URL('./worker.mjs',import.meta.url),{type:'module'})
    worker.onmessage=({data})=>{
      if(data.progress) $('busyText').textContent=data.progress
      else if(data.error) reject(Error(data.error))
      else resolve(data)
    }
    worker.onerror=()=>reject(Error('计算模块未加载，请通过本地服务或 GitHub Pages 打开。'))
    busy('正在计算…',()=>{
      resetResult()
      reject(new DOMException('取消','AbortError'))
    })
    worker.postMessage(payload)
  })
}
$('compute').onclick=()=>run(async()=>{
  const list=active()
  if (!list.length) throw Error('请先导入发票，并核对选中的票。')
  const amount=cents(value('amount'))
  if (amount===null) throw Error('请填写有效金额，最多两位小数。')
  const rules=[...$('rules').querySelectorAll('input:checked')].map(b=>b.value)
  resetResult()
  notice()
  result=await calculate({type:mode,values:list.map(r=>r.amount),amount,rules})
  if (mode==='split') chosen=result.plans.reduce((best,p)=>!best||p.amount>best.amount?p:best,null)
  else if(result.missing && result.count) chosen=result.plans[0]
  renderResults()
})
function renderResults() {
  view(true)
  renderSettings()
  const split=mode==='split'
  const list=active(), names=fileNames(list)
  const {plans,count,start,missing}=result
  const fileDetails=ids=>ids.map(i=>esc(names[i])).join('　·　')
  let html=''
  if (!split && !missing) html='<p class="empty">已报销金额等于已选总额，没有未报销发票。</p>'
  else if (!plans.length) html='<p class="empty">没有恰好匹配差额的整票组合，请核对上交清单与已报销金额。</p>'
  else {
    html=split?`<p class="muted">限额 ${fmt(cents(value('amount')))}　·　选择一个方案导出两组</p>`:
      `<p class="muted">未报销 ${fmt(missing)}　·　共 <b>${count.toLocaleString()}</b> 种可能，需与报销记录核对。</p>`
    for (const [i,p] of plans.entries()) {
      const selected=chosen===p
      const gap=cents(value('amount'))-p.amount
      const other=list.map((_,j)=>j).filter(j=>!p.ids.includes(j))
      html+=`<article data-plan="${i}" class="result ${selected?'selected':''}">
        <div class="rowLine"><label><input aria-label="${p.label}" type="radio" name="plan" ${selected?'checked':''}>${p.label}</label>
        <b>${split?'A · ':''}${p.ids.length} 张　${fmt(p.amount)}</b></div>
        ${split?`<small>${gap?'距限额 '+fmt(gap):'恰好达到限额'}　·　B 组剩余 ${other.length} 张　${fmt(total(list)-p.amount)}</small>`:''}
        <p>${fileDetails(p.ids.slice(0,5))||'没有单张发票在限额内'}${p.ids.length>5?' …':''}</p>
        <details><summary>核对明细</summary>
        ${p.ids.map(j=>`<div>${esc(names[j])} · ${esc(list[j].original)} ${esc(list[j].number)}</div>`).join('')}
        ${split?`<b>B 组</b><div>${fileDetails(other)||'空'}</div>`:''}</details></article>`
    }
    if (!split && count>10n) html+=`<div class="pager">
      <button class="link" id="prev" ${!start?'disabled':''}>上一页</button>
      <div class="pageJump">组合编号<input id="jump" aria-label="跳转到组合编号" value="${start+1n}" inputmode="numeric"><button id="go" class="link">跳转</button></div>
      <button class="link" id="next" ${start+10n>=count?'disabled':''}>下一页</button></div>`
  }
  $('results').innerHTML=html
  $('results').scrollTop=0
  if($('prev')) {
    $('prev').onclick=()=>changePage(start>10n?start-10n:0n)
    $('next').onclick=()=>changePage(start+10n)
    $('go').onclick=()=>changePage(/^\d+$/.test(value('jump'))?BigInt(value('jump'))-1n:-1n)
    $('jump').onkeydown=e=>{if(e.key==='Enter') $('go').click()}
  }
  if(window.innerWidth<=850) $('resultTab').scrollIntoView({block:'start'})
}
function changePage(start) {
  run(async()=>{
    if (start<0n || start>=result.count) throw Error('组合编号超出范围。')
    notice()
    result=await calculate({type:'page',start})
    chosen=result.plans[0]
    renderResults()
  })
}
$('results').onclick=e=>{
  const card=e.target.closest('[data-plan]')
  if(!card || e.target.closest('details')) return
  chosen=result.plans[card.dataset.plan]
  for(const el of $('results').querySelectorAll('[data-plan]')) {
    el.classList.toggle('selected',el===card)
    el.querySelector('input').checked=el===card
  }
  renderSettings()
}
async function saveCsv(text,name) {
  busy('正在保存清单…')
  notice(await writeCSV(text,name,value('output'),outRoot),true)
  $('notice').scrollIntoView({block:'nearest'})
}
$('saveList').onclick=()=>run(async()=>{
  const list=active()
  await saveCsv(manifest(list,fileNames(list),list.map((_,i)=>i)),'发票清单')
})
$('csv').onclick=()=>{
  const {count,start}=result
  const first=count>MAX_CSV_ROWS?start+1n:1n
  const last=count>MAX_CSV_ROWS && first+99999n<count?first+99999n:count
  modal('导出未报销组合',`<p>共 ${count.toLocaleString()} 种可能。每行一组，包含文件名、票号和金额。单次最多 100 万组、128 MB，可指定任意编号范围。</p>
    <label class="field">起始编号<input id="first" value="${first}" inputmode="numeric"></label>
    <label class="field">结束编号<input id="last" value="${last}" inputmode="numeric"></label>
    <button id="csvGo" class="primary wide">导出 CSV</button>`)
  $('csvGo').onclick=()=>run(async()=>{
    const a=value('first'), b=value('last')
    $('modal').close()
    if(!/^\d+$/.test(a)||!/^\d+$/.test(b)) throw Error('请填写整数编号。')
    const list=active()
    const {csv}=await calculate({type:'csv',start:BigInt(a),end:BigInt(b),names:fileNames(list),rows:list.map(({original,number})=>({original,number}))})
    await saveCsv(csv,'未报销组合-'+a+'-'+b)
  })
}
$('export').onclick=()=>run(async()=>{
  const list=active()
  const groups=groupsFor(list)
  const used=new Set()
  const names=fileNames(list)
  let size=0
  const outputs=groups.map(g=>{
    const name=groupName(g,list)
    if(custom[g.tag]===undefined && (!value('batch')||!value('date')))
      throw Error('请填写批次和日期，或自定义完整文件夹名。')
    if(!validFolder(name)) throw Error('请检查文件夹名，避免空白、末尾的点和特殊路径字符。')
    if(used.has(name.toLowerCase())) throw Error('A、B 两个文件夹名称不能相同。')
    used.add(name.toLowerCase())
    const files=g.ids.map(i=>[names[i],list[i].file])
    files.push(['发票清单.csv',new Blob([manifest(list,names,g.ids)])])
    size+=files.length
    return {name,files}
  })
  let n=0
  notice()
  busy('正在导出…')
  const message=await writeGroups(outputs,value('output'),outRoot,()=>$('busyText').textContent=`正在导出 ${++n} / ${size}`)
  notice((demo?'演示数据 · ':'')+message,true)
  $('notice').scrollIntoView({block:'nearest'})
})
sourceUI()
outputUI()
updateMode('sort')
renderList()
