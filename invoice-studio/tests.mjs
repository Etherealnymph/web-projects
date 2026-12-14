import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'
import {cents, money, searchIndex, splitPlans, fileNames, folderName, folderFields, manifest, combinationCsv, validFolder, total} from './core.mjs'
import {examples} from './demo.mjs'
import {readInvoice,extract} from './read.mjs'
import {zipSync,unzipSync} from './static/fflate.mjs'

test('主题默认跟随系统，手动切换可记忆并能恢复自动',()=>{
  const script=readFileSync(new URL('./theme.js',import.meta.url),'utf8')
  const saved=new Map()
  const storage={getItem:key=>saved.get(key),setItem:(key,val)=>saved.set(key,val),removeItem:key=>saved.delete(key)}
  function openPage(dark,localStorage=storage) {
    const root={dataset:{}}
    const media={matches:dark,addEventListener(event,fn){this[event]=fn}}
    const picker={addEventListener(event,fn){this[event]=fn}}
    const document={documentElement:root,getElementById:()=>picker,addEventListener:(type,fn)=>fn()}
    runInNewContext(script,{window:{matchMedia:()=>media},document,localStorage})
    return {root,media,picker}
  }
  const page=openPage(true)
  assert.equal(page.picker.value,'system')
  assert.equal(page.root.dataset.theme,'dark')
  page.media.matches=false
  page.media.change()
  assert.equal(page.root.dataset.theme,'light')
  page.picker.value='dark'
  page.picker.change()
  page.media.change()
  assert.equal(page.root.dataset.theme,'dark')
  const reload=openPage(false)
  assert.equal(reload.picker.value,'dark')
  reload.picker.value='light'
  reload.picker.change()
  assert.equal(openPage(true).root.dataset.theme,'light')
  reload.picker.value='system'
  reload.picker.change()
  assert.equal(saved.size,0)
  assert.equal(openPage(true,null).root.dataset.theme,'dark')
})

test('精确金额、目录字段和跨平台文件名', () => {
  assert.equal(cents('￥1,234.56'),123456)
  assert.equal(cents('0.1'),10)
  for (const s of ['-1.00','1.003','2,3.00','','3e1','3.']) assert.equal(cents(s),null)
  assert.equal(money(3),'0.03')
  const fields={batch:'发票1',date:'11.3'}
  for (const tag of ['','A','B','（未报销）']) {
    const name=folderName(fields,tag,123)
    assert.equal(name,'发票1'+tag+'-1.23-11.3')
    assert.deepEqual(folderFields(name),fields)
    const labeled=folderName({...fields,code:'A01'},tag,123)
    assert.equal(labeled,'发票1'+tag+'-A01-1.23-11.3')
    assert.deepEqual(folderFields(labeled),fields)
    assert.equal(folderName(folderFields(labeled),tag,123),name)
  }
  assert.equal(folderFields('个人发票'),null)
  for (const name of ['../a','..','NUL','A/B','A\\B','A.','D:']) assert.equal(validFolder(name),false)
  assert.deepEqual(fileNames([{title:'A/B',amount:19},{title:'a/b',amount:19}]),['A／B-0.19.pdf','a／b-0.19-2.pdf'])
})

test('票面优先采用价税合计，且不混用税前金额', () => {
  const items = ['发票号码：12345678','合计金额：100.00','价税合计（小写）￥113.00','*电子元件*4*4键盘模块']
    .map((str,i)=>({str,transform:[1,0,0,1,0,100-i*12]}))
  assert.equal(extract([{items,width:600}]).amount,11300)
})

test('与逐个子集穷举对照，覆盖相同金额、不可达差额、补集和已全额报销',()=>{
  for (const values of [[1,1,2,3,5,8],[2,4,4,8],[7,6,4],[6,5,5,5,2,1],[19,13,3,12,7,31,32]]) {
    const sums=Array.from({length:1<<values.length},(_,mask)=>values.reduce((sum,v,i)=>sum+((1<<i)&mask?v:0),0))
    const full=sums.at(-1)
    for(let paid=0;paid<=full;paid++) {
      const target=full-paid
      const ix=searchIndex(values,paid)
      const matches=sums.map((sum,i)=>sum===target?i:-1).filter(i=>i>=0)
      assert.equal(ix.count,BigInt(matches.length))
      const actual=matches.map((_,n)=>ix.at(BigInt(n)).reduce((mask,id)=>mask|(1<<id),0)).sort((a,b)=>a-b)
      assert.deepEqual(actual,matches)
      if(!paid) continue
      const plans=splitPlans(values,paid,['small','big','near'])
      assert.equal(plans.length,4)
      for(const p of plans) {
        assert.ok(p.amount<=paid)
        assert.equal(new Set(p.ids).size,p.ids.length)
        if(p.label.startsWith('接近度')) assert.equal(p.amount,Math.max(...sums.filter(s=>s<=paid)))
      }
    }
  }
  assert.throws(()=>searchIndex([100],101))
  assert.throws(()=>splitPlans([100],0,['near']))
})

test('大组合数可跳转至最后一组，金额跨度大可切换稀疏计算',()=>{
  const many=searchIndex(Array(100).fill(123),6150)
  assert.equal(many.count,100891344545564193334812497256n)
  assert.equal(many.at(many.count-1n).length,50)
  const values=[200000001,200000000,1,4]
  const index=searchIndex(values,200000005)
  assert.equal(index.count,2n)
  assert.equal(splitPlans(values,200000002,['near'])[0].amount,200000002)
})

test('组合 CSV 可跨块生成、按范围导出且不漏掉末行',async()=>{
  const rows=Array.from({length:18},(_,i)=>({original:'原件'+i+'.pdf',number:String(i),amount:100,title:'电容'}))
  const ix=searchIndex(rows.map(r=>r.amount),900)
  const options={rows,names:fileNames(rows),start:1n,end:12000n}
  let chunks=0
  const csv=combinationCsv(ix,options,()=>chunks++)
  assert.ok(chunks>1)
  const lines=(await csv.text()).trimEnd().split('\r\n')
  assert.equal(lines.length,12001)
  assert.match(lines.at(-1),/^"#12000","9.00","9"/)
  assert.equal((await combinationCsv(ix,{...options,start:12000n}).text()).trimEnd().split('\r\n')[1],lines.at(-1))
  assert.throws(()=>combinationCsv(ix,{...options,end:ix.count+1n}))
})

test('原件文件名不进入清单、组合或自动命名',async()=>{
  const row=await readInvoice(new File([examples()[0]],'私人标签-12.50.pdf'))
  assert.equal(row.title,'电源模块')
  assert.match(row.original,/^原件 [A-F0-9]+$/)
  const rows=[row], names=fileNames(rows)
  assert.ok(!manifest(rows,names,[0]).includes('私人标签'))
  const csv=combinationCsv(searchIndex([1250],0),{start:1n,end:1n,rows,names})
  assert.ok(!(await csv.text()).includes('私人标签'))
})

test('真实 PDF 字节解析、重名、寻宝和 ZIP 清单往返', async()=>{
  const rows=[]
  for (const file of examples()) rows.push(await readInvoice(file))
  assert.equal(total(rows),12000)
  assert.equal(rows.filter(r=>r.note).length,0)
  const names=fileNames(rows)
  assert.equal(names[5],'电容-5.00-2.pdf')
  const ix=searchIndex(rows.map(r=>r.amount),10000)
  assert.equal(ix.count,2n)
  assert.deepEqual(ix.at(0n),[2])
  assert.deepEqual(ix.at(1n),[0,3])
  const csv=manifest(rows,names,ix.at(1n))
  assert.match(csv,/"合计","20.00"/)
  const bytes=new Uint8Array(await rows[0].file.arrayBuffer())
  const unpacked=unzipSync(zipSync({[names[0]]:bytes,'发票清单.csv':new TextEncoder().encode(csv)},{level:0}))
  assert.deepEqual(unpacked[names[0]],bytes)
  assert.equal(new TextDecoder().decode(unpacked['发票清单.csv']),csv.slice(1))
})
