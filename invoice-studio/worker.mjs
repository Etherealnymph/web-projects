import {searchIndex, splitPlans, combinationCsv} from './core.mjs'

let ix
onmessage = ({data:q}) => {
  try {
    if (q.type === 'split') return postMessage({plans:splitPlans(q.values,q.amount,q.rules)})
    if (q.type === 'hunt') ix = searchIndex(q.values,q.amount)
    if (q.type === 'csv') {
      const csv = combinationCsv(ix,q,(done,size)=>postMessage({progress:'正在生成 CSV　'+done+' / '+size}))
      return postMessage({csv})
    }
    const start = q.start ?? 0n
    const plans = []
    for (let i=start;i<ix.count && i<start+10n;i++) {
      plans.push({label:'组合 '+(i+1n),rank:i,amount:ix.missing,ids:ix.at(i)})
    }
    postMessage({plans,start,count:ix.count,missing:ix.missing})
  } catch(e) { postMessage({error:e.message}) }
}
