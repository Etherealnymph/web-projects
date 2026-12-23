// Translate at the view boundary. Device parameters, step keys, saves and the
// motion clock always use the same values, including during a language change.
const ui=(()=>{
  const originals=new WeakMap(),hasHan=/[\u3400-\u9fff]/
  let code='zh-CN',column=-1,loading,phrases
  function catalog(){
    if(typeof labPhrases!=='undefined')return Promise.resolve()
    if(!loading)loading=new Promise((resolve,reject)=>{
      const script=document.createElement('script')
      script.src='data/languages.js'
      const fail=()=>{loading=null;script.remove();reject(new Error('语言包加载失败，已保留当前语言'))}
      script.onerror=fail
      script.onload=()=>typeof labPhrases==='undefined'?fail():resolve()
      document.head.append(script)
    })
    return loading
  }
  function text(value){
    if(column<0||typeof value!=='string'||!hasHan.test(value))return value
    if(Object.hasOwn(labPhrases,value))return labPhrases[value][column]
    // Translate the longest complete phrases first in labels containing a live
    // measurement, material name or control key. Do not translate the result again.
    const label=value.replace(phrases,(key,offset,input)=>{
      let word=labPhrases[key][column]
      if(column===0&&word){
        if(offset&&/[\w\u3400-\u9fff]/.test(input[offset-1])&&/^[\w(]/.test(word))word=' '+word
        if(/[\w]$/.test(word)&&/^[\w]/.test(input[offset+key.length]||''))word+=' '
      }
      return word
    })
    if(column===1)return label
    return label.replace(/。/g,'. ').replace(/，/g,', ').replace(/、/g,', ')
      .replace(/「/g,'“').replace(/」/g,'”').replace(/（/g,' (').replace(/）/g,')')
      .replace(/[\u3000 ]+/g,' ').replace(/ +([.,)])/g,'$1').replace(/\. $/,'.')
  }
  function renderNode(n,source=originals.get(n)??n.nodeValue){
    if(!source||!hasHan.test(source))return
    originals.set(n,source)
    const label=text(source)
    if(n.nodeValue!==label)n.nodeValue=label
  }
  function renderTree(root){
    const it=document.createTreeWalker(root,NodeFilter.SHOW_TEXT)
    while(it.nextNode())renderNode(it.currentNode)
    for(const el of root.querySelectorAll('[title],[aria-label],[placeholder]')){
      for(const key of ['title','aria-label','placeholder']){
        const a=el.getAttributeNode(key)
        if(a)renderNode(a)
      }
    }
  }
  function write(el,value){
    const label=text(value)
    if(el.textContent!==label)el.textContent=label
    if(column>=0&&el.firstChild&&typeof value==='string'&&hasHan.test(value))originals.set(el.firstChild,value)
  }
  function attr(el,key,value){
    el.setAttribute(key,value)
    const a=el.getAttributeNode(key)
    originals.delete(a)
    if(column>=0)renderNode(a,value)
  }
  function html(el,value){
    el.innerHTML=value
    if(column>=0)renderTree(el)
  }
  async function change(next){
    if(code===next)return
    if(next!=='zh-CN'){
      await catalog()
      if(!phrases){
        const escape=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')
        phrases=new RegExp(Object.keys(labPhrases).sort((a,b)=>b.length-a.length).map(escape).join('|'),'g')
      }
    }
    column=next==='en'?0:next==='ja'?1:-1
    code=next
    document.documentElement.lang=code
    document.title=text('WaferLab · 晶圆工坊')
    renderTree(document.body)
  }
  const sourceTitle=el=>originals.get(el.getAttributeNode('title'))??el.title
  return {change,text,html,write,attr,sourceTitle,get code(){return code}}
})()
