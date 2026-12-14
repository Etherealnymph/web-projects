// Money stays in integer cents. A malformed amount must never silently become zero.
export function cents(text) {
  const s = String(text ?? '').normalize('NFKC').trim().replace(/^¥\s*/, '')
  if (!/^(?:\d{1,3}(?:,\d{3})+|\d+)(?:\.\d{1,2})?$/.test(s)) return null
  const [yuan, fraction = ''] = s.replaceAll(',', '').split('.')
  const n = Number(yuan) * 100 + Number(fraction.padEnd(2, '0'))
  return Number.isSafeInteger(n) && n <= 99999999999 ? n : null
}

export const money = n => Math.floor(n / 100) + '.' + String(n % 100).padStart(2, '0')
export const total = rows => rows.reduce((s, r) => s + r.amount, 0)
export const sumIds = (rows, ids) => ids.reduce((s, i) => s + rows[i].amount, 0)

export function clean(text) {
  return String(text).replaceAll('/', '／').replace(/[<>:"\\|?*\x00-\x1f]/g, '')
    .trim().replace(/[. ]+$/, '')
}

export function validFolder(name) {
  return !!name && name.length <= 110 && name === clean(name) &&
    !/^(?:con|prn|aux|nul|com[1-9]|lpt[1-9])(?:\.|$)/i.test(name)
}

export function folderFields(name) {
  // Import only a numeric batch and date. Never reuse a source folder's label.
  const m = name.match(/^(发票\d+)(?:[AB]|（未报销）)?(?:-.+)?-[\d,.]+-(\d{1,2}\.\d{1,2})(?: \(\d+\))?$/)
  return m ? {batch:m[1], date:m[2]} : null
}

export function folderName(fields, tag, amount) {
  return [fields.batch + tag, fields.code, money(amount), fields.date].filter(Boolean).join('-')
}

export function fileNames(rows) {
  const used = new Set()
  return rows.map(r => {
    const title = clean(r.title).slice(0, 90)
    const stem = title + '-' + money(r.amount)
    let name = stem + '.pdf', n = 1
    while (used.has(name.toLowerCase())) name = stem + '-' + (++n) + '.pdf'
    used.add(name.toLowerCase())
    return name
  })
}

export function csvLine(fields) {
  return fields.map(v => {
    let s = String(v ?? '')
    if (/^\s*[=+\-@]/.test(s)) s = "'" + s
    return '"' + s.replaceAll('"', '""') + '"'
  }).join(',') + '\r\n'
}

export function manifest(rows, names, ids) {
  let text = '\uFEFF' + csvLine(['序号','商品','价格','新文件名','开票日期','发票号码','销售方','原件标识','发票上的商品名称','备注'])
  ids.forEach((i, n) => {
    const r = rows[i]
    text += csvLine([n + 1, r.title, money(r.amount), names[i], r.date, r.number ? r.number + '\t' : '',
      r.seller, r.original, r.items, r.note])
  })
  return text + csvLine(['','合计',money(sumIds(rows,ids)),'','','','','','',''])
}

export const MAX_CSV_ROWS = 1000000n

// Build the file in blocks so a large export never needs a single huge string.
export function combinationCsv(ix,{start,end,rows,names},progress=()=>{}) {
  if (start<1n || end<start || end>ix.count || end-start>=MAX_CSV_ROWS)
    throw Error('请指定有效的组合编号，每份 CSV 最多 100 万组。')
  const parts = []
  let bytes = 0
  let block = '\uFEFF' + csvLine(['组合编号','未报销金额','张数','规范文件名','原件标识','发票号码'])
  for (let i=start-1n;i<end;i++) {
    const ids = ix.at(i)
    block += csvLine(['#'+(i+1n),money(ix.missing),ids.length,ids.map(j=>names[j]).join('；'),
      ids.map(j=>rows[j].original).join('；'),ids.map(j=>rows[j].number || '未识别').join('；')+'\t'])
    if (block.length >= 512000 || i+1n===end) {
      const part = new Blob([block])
      bytes += part.size
      if (bytes > 128*1024*1024) throw Error('本次 CSV 超出 128 MB，请缩小编号范围后分段导出。')
      parts.push(part)
      block = ''
      progress(i+2n-start,end+1n-start)
    }
  }
  return new Blob(parts,{type:'text/csv;charset=utf-8'})
}

const gcd = (a,b) => b ? gcd(b,a % b) : a
const divisor = values => values.reduce(gcd,0) || 1
const sorted = (values, sign) => values.map((value,id) => ({value,id})).sort((a,b) => sign*(a.value-b.value))

// A bit at position s means that a subset of the suffix can make s cents.
// Reconstruct in preference order, always preserving the optimum.
function nearest(items, limit) {
  const unit = divisor(items.map(r => r.value))
  const cap = Math.floor(limit / unit)
  if (items.reduce((s,r) => s+r.value,0) <= limit) return items.map(r => r.id)
  if (cap * (items.length + 1) > 650000000) {
    const sums = new Map([[0, null]])
    for (let i = items.length - 1; i >= 0; --i) {
      const {value,id} = items[i]
      const next = []
      for (const [s,node] of sums) if (s+value <= limit) next.push([s+value,{id,node}])
      for (const [s,node] of next) sums.set(s,node)
      if (sums.size > 400000) throw Error('金额跨度较大，请缩小范围或只选大小金额规则。')
    }
    const ids = []
    let best = 0
    for (const s of sums.keys()) if (s > best) best = s
    for (let n=sums.get(best); n; n=n.node) ids.push(n.id)
    return ids
  }
  const mask = (1n << BigInt(cap+1))-1n
  const bits = []
  bits[items.length] = 1n
  for (let i = items.length - 1; i >= 0; i--) {
    const b = bits[i + 1]
    bits[i] = b | ((b << BigInt(items[i].value / unit)) & mask)
  }
  let remain = bits[0].toString(2).length - 1
  const ids = []
  items.forEach(({value,id},i) => {
    const left = remain - value/unit
    if (left >= 0 && ((bits[i+1] >> BigInt(left)) & 1n)) {
      ids.push(id)
      remain = left
    }
  })
  return ids
}

export function splitPlans(values, limit, rules) {
  if (!(limit > 0)) throw Error('请输入大于 0 的凑票限额，最多两位小数。')
  const plans = []
  for (const [name,sign,label] of [['big',-1,'大金额优先'],['small',1,'小金额优先']]) {
    if (!rules.includes(name)) continue
    let left = limit
    const order = sorted(values, sign).filter(r => r.value <= limit)
    const ids = order.filter(r => {
      if (r.value > left) return false
      left -= r.value
      return true
    }).map(r => r.id)
    plans.push({label,ids})
    if (rules.includes('near')) plans.push({label:'接近度优先 · ' + (sign < 0 ? '大额优先' : '小额优先'),ids:nearest(order,limit)})
  }
  if (!plans.length && rules.includes('near')) {
    plans.push({label:'接近度优先',ids:nearest(sorted(values,-1).filter(r => r.value <= limit),limit)})
  }
  if (!plans.length) throw Error('请至少选择一项凑票规则。')
  return plans.map(p => ({...p,amount:p.ids.reduce((s,i)=>s+values[i],0)}))
}

// Index all solutions without materializing the (possibly enormous) result set.
// Each suffix counts the ways to pay each sum. A branch count lets us jump
// directly to any result number. Equal amounts remain separate invoice IDs.
export function searchIndex(values, paid) {
  const all = values.reduce((a,b) => a+b,0)
  if (!Number.isSafeInteger(paid) || paid < 0 || paid > all)
    throw Error('已报销金额应在 0 和上交总额之间，最多两位小数。')
  const missing = all-paid
  const complement = paid < missing
  const target = Math.min(missing,paid)
  const items = sorted(values,-1).filter(r => r.value <= target)
  const unit = divisor(items.map(r => r.value))
  if (target % unit) return {count:0n,missing}
  const cap = target / unit
  const costs = items.map(r=>r.value/unit)
  const tables = []
  const n = costs.length
  let size = 0, slots = 0
  for (let i=n-1;i>=0;i--) {
    size = Math.min(cap,size+costs[i])
    slots += size+1
  }
  const dense = slots <= 6000000
  tables[n] = dense ? [1n] : new Map([[0,1n]])
  let allocated = 0
  for (let i=n-1;i>=0;i--) {
    const prev = tables[i+1], v = costs[i]
    if (dense) {
      const len = Math.min(cap+1,prev.length+v)
      const row = prev.slice()
      while (row.length < len) row.push(0n)
      for (let j=v;j<len;j++) if (prev[j-v]) row[j] += prev[j-v]
      tables[i] = row
    } else {
      const row = new Map(prev)
      for (const [s,count] of prev) if (s+v <= cap) row.set(s+v,(row.get(s+v) || 0n)+count)
      allocated += row.size
      if (allocated > 1600000) throw Error('这批票的不同金额组合太多，超出当前计算内存。请分批核对。')
      tables[i] = row
    }
  }
  const ways = (i,s) => (dense ? tables[i][s] : tables[i].get(s)) || 0n
  const count = ways(0,cap)
  function at(rank) {
    if (rank < 0n || rank >= count) throw Error('组合编号超出范围。')
    const chosen = new Set()
    let s = cap
    for (let i=0;i<n && s>0;i++) {
      const take = ways(i+1,s-costs[i])
      if (rank < take) {
        chosen.add(items[i].id)
        s -= costs[i]
      } else rank -= take
    }
    return values.map((_,id)=>id).filter(id=>chosen.has(id) !== complement)
  }
  return {missing,count,at}
}
