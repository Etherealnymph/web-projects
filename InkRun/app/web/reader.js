import {narrate,pauseVoice,speaking,stopVoice} from './voice/voice.js';
import MarkdownIt from 'markdown-it';
import {pairedMarkup} from './markup.js';
import superscript from 'markdown-it-sup';
import subscript from 'markdown-it-sub';
import purify from 'dompurify';
import {ext} from './files.js';

export const canRead=name=>['txt','md','markdown','doc','docx','log','rst',''].includes(ext(name));
const alpha=new Intl.Collator('en',{sensitivity:'base',numeric:true});
const han=new Intl.Collator('zh-CN-u-co-pinyin',{sensitivity:'base',numeric:true});
// Fixed groups and a stable tie-breaker keep A/Ａ and 2/02 deterministic in
// mixed Chinese/Latin lists, including after renaming and session restoration.
function key(value){
  const name=value.trim().normalize('NFKC');
  const stem=name.replace(/^[\s._\-()[\]【】]+/,'')||name;
  const rank=/^\d/.test(stem)?0:/^[a-z]/i.test(stem)?1:/^[\u3400-\u9fff]/.test(stem)?2:3;
  return {name,stem,rank};
}
export const byName=(a,b)=>{
  const x=key(a.name),y=key(b.name);
  const order=x.rank===2?han:alpha;
  return x.rank-y.rank||order.compare(x.stem,y.stem)||order.compare(x.name,y.name)||
    (a.name<b.name?-1:a.name>b.name?1:0);
};
const md=new MarkdownIt({html:false,linkify:true,typographer:false,breaks:true})
  .use(pairedMarkup).use(superscript).use(subscript);
md.renderer.rules.image=(tokens,i)=>md.utils.escapeHtml('〔'+(tokens[i].content||'插图')+'〕');
const syntax=[
  ['标题','## ','','小标题'],['粗体','**','**','重点'],['斜体','*','*','斜体'],
  ['高亮','==','==','重点'],['下划线','++','++','补充'],['删除线','~~','~~','删除'],
  ['上标','^','^','2'],['下标','~','~','2'],
  ['列表','- ','','条目'],['引用','> ','','引文'],['行内代码','\x60','\x60','代码'],
  ['链接','[','](https://)','链接文字'],['代码块','\n\x60\x60\x60\n','\n\x60\x60\x60\n','代码']
];
export function mdToolbar(toolbar,getView){
  syntax.forEach(([title,before,after,example])=>{
    const button=document.createElement('button');
    button.textContent=title;button.title='插入 Markdown '+title;
    button.onmousedown=e=>e.preventDefault();
    button.onclick=()=>{
      const v=getView(),{from,to}=v.state.selection.main;
      const src=v.state.sliceDoc(from,to)||example;
      const start=from+before.length;
      v.dispatch({changes:{from,to,insert:before+src+after},selection:{anchor:start,head:start+src.length},scrollIntoView:true,userEvent:'input'});
      v.focus();
    };
    toolbar.append(button);
  });
}

export function reader({copy,speed,tabs,current,select,sourceFor,schedule,open,icon,editAs,notice}){
  const area=document.createElement('section');
  area.id='reading';area.hidden=true;area.setAttribute('aria-label','读书');
  document.body.append(area);
  area.innerHTML='<div class="read-head"><button id="toCode">'+icon('left')+'编辑</button><b id="bookTitle"></b><button id="toMd">写入 MD</button><button id="shelf">书架</button></div>'+
    '<aside id="books" hidden><strong>已打开 · A–Z</strong><div></div><button id="addBooks" class="soft">打开更多文件</button></aside>'+
    '<div class="read-head read-tools"><select aria-label="章节目录" id="outline"></select><button id="smaller" aria-label="减小读书字号">A−</button><button id="larger" aria-label="增大读书字号">A＋</button><button id="tone" aria-label="切换纸张颜色">纸色</button><button id="lookup" aria-label="搜索正文">'+icon('search')+'</button></div>'+
    '<div class="read-head readerActions"><button id="readCopy">'+icon('copy')+'复制全文</button><button id="partCopy">'+icon('paragraph')+'复制本段</button><button id="listen">'+icon('speaker')+'朗读</button><button id="readPause" hidden>暂停</button></div>'+
    '<div id="readerFind" class="read-head" hidden><input type="search" aria-label="书内搜索" placeholder="搜索正文"><small></small><button id="prevHit">上一个</button><button id="nextHit">下一个</button></div>'+
    '<div id="bookPage" tabindex="0"><article></article></div><div class="read-head progress"><button id="backPage">上一页</button><input aria-label="阅读进度" type="range" min="0" max="1000"><output>0%</output><button id="nextPage">下一页</button></div>';
  const $=s=>area.querySelector(s),pane=$('#bookPage'),article=$('article'),toc=$('#outline'),shelf=$('#books');
  const range=$('[type=range]'),find=$('[type=search]');
  const storage='ink.reader.v1';
  let font=19,tone='default',heads=[],book=null,marks=[],at=-1,restoring=false;
  try{
    const pref=JSON.parse(localStorage.getItem(storage)||'{}');
    if(Number.isFinite(pref.font))font=Math.max(14,Math.min(34,pref.font));
    if(['default','warm','cool'].includes(pref.tone))tone=pref.tone;
  }catch{}
  function apply(){
    area.dataset.tone=tone;
    article.style.fontSize=font+'px';
    try{localStorage.setItem(storage,JSON.stringify({font,tone}));}catch{}
  }
  function progress(){
    if(!book||area.hidden||restoring)return;
    const total=pane.scrollHeight-pane.clientHeight;
    const percent=total?Math.max(0,Math.min(1,pane.scrollTop/total)):0;
    range.value=percent*1000;
    $('output').textContent=Math.round(percent*100)+'%';
    let index=heads.length;
    while(index&&heads[index-1].offsetTop>pane.scrollTop+68)index--;
    toc.selectedIndex=index;
    if(book.read!==percent){book.read=percent;schedule(book);}
  }
  function showShelf(){
    shelf.hidden=false;
    const list=$('#books div');list.replaceChildren();
    for(const t of tabs.filter(t=>canRead(t.name)).sort(byName)){
      const b=document.createElement('button');b.textContent=t.name;
      b.setAttribute('aria-current',String(book===t));b.onclick=()=>show(t);
      list.append(b);
    }
    if(!list.childElementCount)list.textContent='打开 TXT、Markdown 或 Word，即可在这里阅读。';
  }
  function pageBy(n){pane.scrollBy({top:n*Math.max(60,pane.clientHeight-54)});}
  let activePart=null;
  const blocks='p,h1,h2,h3,h4,h5,h6,li,pre,td,th,blockquote';
  function choosePart(el){
    activePart?.classList.remove('activePart');activePart=el;
    activePart?.classList.add('activePart');
  }
  function currentPart(){
    const box=pane.getBoundingClientRect();
    if(activePart?.isConnected){
      const r=activePart.getBoundingClientRect();
      if(r.bottom>box.top&&r.top<box.bottom)return activePart;
    }
    const selection=getSelection();
    if(!selection?.isCollapsed&&article.contains(selection?.anchorNode)){
      const part=selection.anchorNode.parentElement?.closest(blocks);
      if(part)return part;
    }
    const items=article.querySelectorAll('p,h1,h2,h3,h4,h5,h6,li,pre,td,th');
    let lo=0,hi=items.length;
    while(lo<hi){
      const mid=(lo+hi)>>1;
      if(items[mid].getBoundingClientRect().bottom<=box.top+4)lo=mid+1;else hi=mid;
    }
    return items[lo]||items[items.length-1];
  }
  $('#readCopy').onclick=()=>book&&copy(sourceFor(book));
  $('#partCopy').onclick=()=>{
    if(!book||!sourceFor(book).trim())return notice('当前文件为空。');
    const part=currentPart();
    choosePart(part);
    copy(part?.innerText||'',true);
  };
  $('#readPause').onclick=pauseVoice;
  $('#listen').onclick=()=>{
    if(speaking()){stopVoice();return}
    if(!book||!sourceFor(book).trim())return notice('当前文件为空。');
    const selection=getSelection(),chosen=article.contains(selection?.anchorNode)&&selection?.toString().trim();
    const part=currentPart();
    const segments=[];
    let body=chosen||'';
    if(!chosen){
      for(const el of article.querySelectorAll('p,h1,h2,h3,h4,h5,h6,li,pre,td,th')){
        if(el.matches('li')&&el.querySelector('p'))continue;
        if(part&&el!==part&&!(part.compareDocumentPosition(el)&Node.DOCUMENT_POSITION_FOLLOWING))continue;
        segments.push({at:body.length,el});
        body+=el.innerText+'\n';
      }
    }
    let i=0;
    narrate(body,{notice,rate:speed(),change(state){
      const idle=state==='idle';
      $('#listen').setAttribute('aria-pressed',String(!idle));
      $('#listen').innerHTML=icon(idle?'speaker':'stop')+(idle?'朗读':'停止');
      $('#readPause').hidden=idle||state==='loading';
      $('#readPause').textContent=state==='paused'?'继续':'暂停';
    },onPhrase(at){
      if(!segments.length)return;
      while(i+1<segments.length&&segments[i+1].at<=at)i++;
      const el=segments[i].el;
      choosePart(el);
      const rect=el.getBoundingClientRect(),box=pane.getBoundingClientRect();
      if(rect.top<box.top||rect.bottom>box.bottom)pane.scrollTop+=rect.top-box.top-12;
    }});
  };
  function show(t=current()){
    stopVoice();choosePart(null);
    const previous=book;
    if(previous)progress();
    if(!t||!canRead(t.name))t=tabs.filter(a=>canRead(a.name)).sort(byName)[0];
    area.hidden=false;document.querySelector('#workspace').inert=true;
    shelf.hidden=true;$('#readerFind').hidden=true;find.value='';marks=[];at=-1;
    article.replaceChildren();book=t;heads=[];toc.replaceChildren(new Option('回到开头'));
    apply();$('#bookTitle').textContent=t?.name||'读书';
    $('#toMd').hidden=!t||['md','markdown'].includes(ext(t.name));
    $('.readerActions').hidden=!t;
    if(!t){showShelf();$('#addBooks').focus();return;}
    if(t!==current())select(t.id);
    const text=sourceFor(t);
    if(['md','markdown'].includes(ext(t.name))){
      // Raw HTML stays literal and reading never fetches external images.
      article.innerHTML=purify.sanitize(md.render(text),{USE_PROFILES:{html:true},FORBID_TAGS:['img','style','form','input','iframe']});
      for(const a of article.querySelectorAll('a')){
        const url=a.getAttribute('href')||'';
        if(/^https?:\/\//i.test(url)){a.target=window.Ink?.web?'_blank':'_self';a.rel='noopener noreferrer';}
        else if(!url.startsWith('#'))a.removeAttribute('href');
      }
    }else{
      const re=/^(?:第[零〇一二三四五六七八九十百千万\d]+[卷章回部节篇]|chapter\s+\d+|附录)/i;
      const group=document.createDocumentFragment();
      let blanks=0;
      for(const line of text.split('\n')){
        if(!line.trim()){blanks++;continue}
        const heading=line.length<90&&re.test(line.trim());
        const node=document.createElement(heading?'h2':'p');
        if(blanks)node.style.marginTop=Math.min(3,1+.4*blanks)+'em';
        blanks=0;node.textContent=line;group.append(node);
      }
      article.append(group);
    }
    if(!text.trim())article.textContent='文档还是空的。点「编辑」即可写入。';
    heads=[...article.querySelectorAll('h1,h2,h3,h4')].slice(0,3000);
    for(const h of heads)toc.add(new Option(h.textContent.trim().slice(0,90)));
    toc.options[0].textContent=heads.length?'目录 · 开头':'回到开头';
    restoring=true;
    requestAnimationFrame(()=>{
      if(book!==t)return;
      pane.scrollTop=(t.read||0)*Math.max(0,pane.scrollHeight-pane.clientHeight);
      restoring=false;progress();pane.focus({preventScroll:true});
    });
  }
  function close(){
    if(area.hidden)return;
    stopVoice();choosePart(null);
    progress();area.hidden=true;document.querySelector('#workspace').inert=false;
    if(book)schedule(book,true);
    book=null;restoring=false;article.replaceChildren();heads=[];marks=[];$('#books div').replaceChildren();
    document.querySelector('[data-do=read]').focus({preventScroll:true});
  }
  function jump(step){
    if(!marks.length){$('#readerFind small').textContent=find.value?'无匹配':'';return;}
    marks[at]?.classList.remove('hit');
    at=(at+step+marks.length)%marks.length;
    marks[at].classList.add('hit');
    marks[at].scrollIntoView({block:'center'});
    $('#readerFind small').textContent=(at+1)+' / '+marks.length+(marks.length>=1000?'+':'');
  }
  function search(){
    for(const m of marks)m.replaceWith(document.createTextNode(m.textContent));
    article.normalize();marks=[];at=-1;
    const q=find.value.trim().toLowerCase();
    if(!q)return jump(0);
    const walker=document.createTreeWalker(article,NodeFilter.SHOW_TEXT);
    const nodes=[];while(walker.nextNode())nodes.push(walker.currentNode);
    for(const node of nodes){
      const s=node.data,fold=s.toLowerCase();let start=0,k;
      const f=document.createDocumentFragment();
      while(marks.length<1000&&(k=fold.indexOf(q,start))>=0){
        const m=document.createElement('mark');m.className='searchMatch';m.textContent=s.slice(k,k+q.length);marks.push(m);
        f.append(s.slice(start,k),m);start=k+q.length;
      }
      if(start){f.append(s.slice(start));node.replaceWith(f);}
      if(marks.length>=1000)break;
    }
    jump(1);
  }
  function back(){
    if(!$('#readerFind').hidden){$('#readerFind').hidden=true;find.value='';search();}
    else if(!shelf.hidden&&book)shelf.hidden=true;
    else close();
  }
  $('#toCode').onclick=close;
  $('#shelf').onclick=()=>{if(shelf.hidden)showShelf();else shelf.hidden=true;};
  $('#toMd').onclick=()=>{close();editAs();};
  $('#addBooks').onclick=async()=>{
    close();
    try{const added=await open();if(added&&canRead(current()?.name||''))show();}catch(e){notice(e.message);}
  };
  $('#backPage').onclick=()=>pageBy(-1);$('#nextPage').onclick=()=>pageBy(1);
  pane.onscroll=progress;
  range.oninput=()=>pane.scrollTop=(pane.scrollHeight-pane.clientHeight)*Number(range.value)/1000;
  toc.onchange=()=>pane.scrollTop=Math.max(0,(heads[toc.selectedIndex-1]?.offsetTop||0)-18);
  function resize(delta){
    const value=Number(range.value);
    font=Math.min(34,Math.max(14,font+delta));apply();
    pane.scrollTop=(pane.scrollHeight-pane.clientHeight)*value/1000;
  }
  $('#smaller').onclick=()=>resize(-1);$('#larger').onclick=()=>resize(1);
  $('#tone').onclick=()=>{tone=({default:'warm',warm:'cool',cool:'default'})[tone];apply();};
  $('#lookup').onclick=()=>{if(!$('#readerFind').hidden)return back();$('#readerFind').hidden=false;find.focus();};
  $('#nextHit').onclick=()=>jump(1);$('#prevHit').onclick=()=>jump(-1);
  find.oninput=search;find.onkeydown=e=>{if(e.key==='Enter')jump(e.shiftKey?-1:1)};
  article.onclick=e=>{
    const a=e.target.closest('a');
    if(!a){
      const part=e.target.closest(blocks);
      if(part&&article.contains(part)){
        if(speaking())stopVoice();
        choosePart(part);
      }
      return;
    }
    const href=a.getAttribute('href')||'';
    if(!href.startsWith('#'))return;
    e.preventDefault();
    try{const key=decodeURIComponent(href.slice(1)).toLowerCase();const h=heads.find(h=>h.textContent.trim().toLowerCase().replace(/\s+/g,'-')===key);if(h)pane.scrollTop=h.offsetTop-16;}catch{}
  };
  area.onkeydown=e=>{
    if(e.key==='Escape'){e.stopPropagation();e.preventDefault();return back();}
    if(e.target===pane&&['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();pageBy(e.key==='ArrowLeft'?-1:1);}
  };
  return {show,back,get open(){return !area.hidden;}};
}
