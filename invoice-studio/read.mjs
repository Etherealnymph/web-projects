import { cents, clean } from './core.mjs'

let loader
async function loadPdf() {
  const pdf = await import('./static/pdf.min.mjs')
  pdf.GlobalWorkerOptions.workerSrc = new URL('./static/pdf.worker.min.mjs', import.meta.url).href
  return pdf
}

const shortForms = [
  [/(GH\d+\.\d+).*胶壳/i,'$1胶壳'], [/(互感器[A-Z]+\d+[A-Z])\d+\//i,'$1'],
  [/螺杆螺母套装/,'螺杆螺母套装'], [/^面包板XJ\d+/i,'面包板'],
  [/^(语音套版麦克风|语音模块|雷达套件)HLK-/i,'$1'], [/^喇叭.*喇叭$/,'喇叭'],
  [/^电容X[578][A-Z]/i,'电容'], [/^电源模块MK\d+$/i,'电源模块'],
  [/USB.*(?:以太网|网线)|网线.*USB/i, 'USB转网线接口'],
  [/(STM32[A-Z]\d{3}[A-Z]\d[A-Z]\d)/i, '$1'],
  [/不锈钢螺丝/, '不锈钢螺丝'], [/弹簧大小/, '弹簧'], [/3D打印耗材/i,'3D打印耗材'],
  [/电压表头/, '电压表头'], [/FLASH.*芯片/i,'FLASH芯片'], [/mp3模块/i,'MP3模块'],
  [/PS2.*摇杆/i,'PS2摇杆传感器'], [/USB公转杜邦线/i,'USB公转杜邦线'],
  [/CH341A.*烧录/i,'CH341A烧录器'], [/MAX31855.*MAX6675/i,'MAX31855／MAX6675热电偶模块'],
  [/PTC.*发热芯/i,'PTC发热芯'], [/XH2\.54.*排线/i,'XH2.54排线'],
  [/SH1\.0mm.*接插件/i,'SH1.0mm间距接插件'], [/面包板电源模块MB-102/i,'面包板电源模块MB-102'],
  [/TXS0108E.*电平转换/i,'TXS0108E电平转换模块'], [/锂电池保护板.*MK(\d+)/i,'锂电池保护板1S-MK$1'],
  [/雾化驱动板/,'雾化驱动板'], [/加湿雾化片/,'加湿雾化片'], [/自封袋/,'自封袋'],
  [/(TTP\d+触摸模块)/i,'$1'], [/(\d+A升压板).*#?MK(\d+)/i,'$1MK$2'],
  [/USB扩展器/i,'USB扩展器'],[/(LM\d+).*降压模块/i,'$1降压模块'],
  [/土壤.*湿度/,'土壤湿度检测模块'], [/(KSD\d+温控开关)/i,'$1'],
  [/(\d+V激光头)/i,'$1'],[/温度传感器.*?(\d+K胶头)/i,'温度传感器$1'],
  [/^电解电容/,'电解电容'], [/^电池盒/,'电池盒'], [/Mini-360.*电源/i,'Mini-360电源模块']
]

function shorten(item) {
  const text = item.replace(/【[^】]*】|原装正品|厂家直销|全新原装|新款/g,'')
    .replace(/(\d)[*×](?=\d)/g,'$1x')
  for (const [re,name] of shortForms) {
    const m = text.match(re)
    if (m) return name.replace(/\$(\d)/g,(_,i)=>m[i])
  }
  return text.split(/[，,；;【]/)[0].slice(0,24)
}

function lines(items) {
  const rows = []
  for (const {str,transform} of items) {
    const text = str.normalize('NFKC').replace(/\s|[\x00-\x1f]/g,'')
    if (!text) continue
    const x = transform[4], y = transform[5]
    let row = rows.find(r => Math.abs(r.y-y) <= 4)
    if (!row) rows.push(row = {y, parts:[]})
    row.parts.push({x,text})
  }
  return rows.sort((a,b)=>b.y-a.y).map(r => {
    r.parts.sort((a,b)=>a.x-b.x)
    r.text = r.parts.map(p=>p.text).join('')
    return r
  })
}

function readItems(rows, width) {
  const header = rows.find(r=>/项目名称|货物或应税劳务|商品名称/.test(r.text))
  const edge = header?.parts.find(p=>p.text.startsWith('规格'))?.x ?? width * 0.205
  const units = header?.parts.find(p=>p.x > edge && p.text.startsWith('单'))?.x ?? width * 0.32
  const parts = []
  for (const row of rows) {
    if (header && row.y >= header.y) continue
    if (/价税合计|^合计/.test(row.text)) break
    const column = (lo,hi) => row.parts.filter(p=>p.x>=lo && p.x<hi).map(p=>p.text).join('')
    const title = column(0,edge-2)
    const spec = column(edge-2,units-4)
    if (title.startsWith('*') && !title.startsWith('***')) parts.push({title,spec})
    else if (parts.length && !/^\*+$/.test(title)) {
      parts.at(-1).title += title
      parts.at(-1).spec += spec
    }
  }
  const entries = parts.map(({title,spec}) => {
    const [,category,product] = title.match(/^\*([^*]+)\*(.*)$/) || []
    let base = product || category || title
    // Keep a model number, discard order codes, and avoid repeating the item.
    if (spec && !base.endsWith(spec) && !/^\d{5,}(-\d+)?$/.test(spec)) base += spec
    return base
  })
  if (!entries.length) {
    for (const {text} of rows) {
      const match = text.match(/\*[^*]+\*([^*¥%]{1,50}?)(?=\d+%|$)/) ||
        text.match(/^(?:品名|商品名称|项目名称)[:：](.+)$/)
      if (match) entries.push(match[1])
    }
  }
  return [...new Set(entries)]
}

export function extract(pages) {
  let amount = null, date = '', seller = ''
  const numbers = new Set(), products = new Set(), amounts = new Set(), secondary = new Set()
  for (const {items,width} of pages) {
    const rows = lines(items)
    const text = rows.map(r=>r.text).join('\n')
    const number = text.match(/发票号码:?(\d{8,20})/)?.[1] ||
      items.map(i=>i.str.trim()).find(s=>/^\d{20}$/.test(s))
    if (number) numbers.add(number)
    date ||= text.match(/\d{4}年\d{1,2}月\d{1,2}日/)?.[0].replace(/[年月]/g,'/').replace('日','') || ''
    const vendor = items.find(p=>p.transform[4]>width*.50 && /^名称[:：]/.test(p.str.trim()))
    if (vendor) seller ||= items.filter(p=>p.transform[4]>=vendor.transform[4] &&
      Math.abs(p.transform[5]-vendor.transform[5])<5).sort((a,b)=>a.transform[4]-b.transform[4])
      .map(p=>p.str).join('').replace(/^名称[:：]/,'').trim()
    for (const row of rows) {
      const m = row.text.match(/(小写[)】]?|价税合计|实付金额|票价|合计金额):?¥?([+-]?[\d,]+(?:\.\d{1,2})?)(?![\d.])/)
      if (m) {
        const value = cents(m[2])
        const target = /小写|价税合计/.test(m[1]) ? amounts : secondary
        target.add(value)
      }
    }
    for (const s of readItems(rows,width)) products.add(s)
  }
  const gross = amounts.size ? amounts : secondary
  if (numbers.size > 1 || gross.size > 1) throw Error('一个文件中有多个票号或金额，请拆分核对')
  if (gross.size) amount = [...gross][0]
  const items = [...products]
  const main = items.filter(s=>s !== '价外费用' && !items.some(x=>s.length>2 && x!==s && x.startsWith(s)))
  const titles = [...new Set(main.map(shorten))].filter(Boolean)
  return {amount, date, number:[...numbers][0] || '', seller, items:items.join('；'),
    title:clean((titles.length ? titles : items).slice(0,4).join('、')).slice(0,58)}
}

export async function readInvoice(file) {
  const normalized = file.name.match(/^(.+)-(\d+\.\d\d)(?:-\d+)?\.pdf$/i)
  const bytes = await file.arrayBuffer()
  const hash = Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),v=>v.toString(16).padStart(2,'0')).join('')
  // A source filename may contain personal details. Only show a stable reference.
  const original = '原件 ' + hash.slice(0,10).toUpperCase()
  const result = {file,original,hash,amount:null,title:'',number:'',date:'',seller:'',items:'',note:''}
  const pdf = await (loader ||= loadPdf())
  const maps = new URL('./static/cmaps/',import.meta.url)
  const cMapUrl = typeof window === 'undefined' ? (await import('node:url')).fileURLToPath(maps) : maps.href
  const job = pdf.getDocument({data:new Uint8Array(bytes),isEvalSupported:false,verbosity:0,cMapUrl,cMapPacked:true})
  try {
    const doc = await job.promise
    const pages = []
    for (let i=1;i<=doc.numPages;i++) {
      const page = await doc.getPage(i)
      const {items} = await page.getTextContent()
      pages.push({items,width:page.view[2]-page.view[0]})
      page.cleanup()
    }
    Object.assign(result,extract(pages))
    if (normalized) {
      const label = clean(normalized[1])
      const size = label.match(/^(?:润滑油|润滑脂|硅脂|胶水|焊锡丝|耗材)(\d+(?:\.\d+)?(?:克|千克|毫升|kg|ml|g))$/i)
      if (result.title.startsWith(label) || (size && result.items.includes(size[1]))) result.title = label
      if (result.amount === null) {
        result.amount = cents(normalized[2])
        result.note = '金额取自文件名，请核对'
      } else if (result.amount !== cents(normalized[2])) result.note = '票面与文件名金额不符，已取票面'
    }
    if (!result.amount) result.note = '未读到正数价税合计，请核对'
    else if (!result.title) result.note = '请补充商品名'
  } catch (e) {
    result.note = e.name === 'PasswordException' ? 'PDF 已加密' : e.message.includes('拆分') ? e.message : '无法读取 PDF，请核对'
  } finally {
    await job.destroy()
  }
  return result
}
