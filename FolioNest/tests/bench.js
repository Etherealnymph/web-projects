import {norm} from '../src/core.js';
import {all,get,readPage,db,scope,librarySnapshot} from '../src/db.js';
import {ingest,makeFolder,makeBoard,relocate,removeFromShelf} from '../src/library.js';
import {lineup,compute} from '../src/tasks.js';
import {paintPdf} from '../src/pdf.js';
Object.assign(window,{all,get,ingest,readPage,makeFolder,makeBoard,relocate,removeFromShelf,lineup,compute,paintPdf});
window.files={};
window.loadFixture=async name=>{
  const file=window.files[name]||new File([await (await fetch('build/fixtures/'+name)).blob()],name);
  window.files[name]=file;
  const result=await ingest(file,'我的书房',true);
  const b=result.book;
  return {title:b.title,name:b.name,count:b.count,ms:result.ms,duplicate:!!result.duplicate,index:b.indexBytes,toc:b.outline?.length,author:b.author,kind:b.kind};
};
window.timeSearch=async(query,n=1)=>{
  const opts={list:lineup(await all('books')),query,limit:8};
  const timings=[];let hits=[];
  for(let i=0;i<n;i++){
    const start=performance.now();
    hits=await compute('search',opts);timings.push(performance.now()-start);
  }
  const book=(await all('books')).find(b=>b.id===hits[0]?.id);
  return {hits:hits.length,name:book?.name,p:hits[0]?.p,snippet:hits[0]?.snippet,median:timings.slice().sort((a,b)=>a-b)[n>>1],first:timings[0],max:Math.max(...timings)};
};

// Compare with a complete scan of the same library in IndexedDB.
// This measures indexing in this build. It is not a product comparison.
window.compareSearch=async(query,n=9)=>{
  const list=lineup(await all('books')),con=await db;
  const baseline=[],indexed=[];
  let seen=[];
  const clock=()=>performance.now();
  for(let i=0;i<n;i++){
    const t=clock();
    const items=await compute('search',{list,query,limit:8});
    indexed.push(clock()-t);
    const u=clock();
    seen=[];
    for(const b of list){
      const texts=await con.getAll('text',scope(b.id));
      texts.forEach((text,p)=>{if(norm(text).includes(query))seen.push([b.id,p])});
    }
    baseline.push(clock()-u);
    if(seen.length!==1||items[0]?.id!==seen[0][0]||items[0]?.p!==seen[0][1])throw Error('Mismatch in direct lookup');
  }
  const med=a=>a.slice().sort((a,b)=>a-b)[n>>1];
  return {indexedMedian:med(indexed),scanMedian:med(baseline),n,page:seen[0][1]+1};
};

window.timeShelf=async(count=2000)=>{
  const conn=await db;
  const tx=conn.transaction(['books','marks'],'readwrite');
  for(let i=0;i<count;i++){
    const id='demo-'+i;
    tx.objectStore('books').put({id,title:'第 '+i+' 本书',count:123,page:71,folder:'书库/文章'},id);
    tx.objectStore('marks').put({entries:[{p:7,body:'阅读笔记',quote:'风景'}],ink:{},flags:[3],styles:{}},id);
  }
  await tx.done;
  const a=performance.now(),first=await librarySnapshot(),b=performance.now();
  const rows=await all('books');
  const check={};
  for(const {id}of rows)check[id]=await get('marks',id);
  if(first.books.length!==rows.length||!first.notes['demo-0']?.entries.length)throw Error('Snapshot failed');
  return {books:rows.length,snapshotMs:b-a,serialMs:performance.now()-b};
};

window.shelfFiction=async(count=2000,pages=16)=>{
  const conn=await db,books=[];
  for(let k=0;k<count;k+=40){
    const tx=conn.transaction(['books','text'],'readwrite');
    const batch=[];
    for(let i=k;i<Math.min(count,k+40);i++){
      const id='record-'+i,book={id,kind:'txt',name:i+'.txt',title:'第 '+i+' 册调查记录',count:pages,page:0,folder:'卷宗/植物园/小径'+(i%17)};
      books.push(book);batch.push(book);
      tx.objectStore('books').put(book,id);
      for(let p=0;p<pages;p++){
        const t='第'+i+'份观察笔记 第'+(p+1)+'次记录。'+
          ['野外调查收集了浅滩植物。','清点草地上的鸟类羽毛。','小木屋里有一条小船。','海面上的雾逐渐散去。'][(i+p)%4]+
          '测绘日期 '+(2000+i%24)+'-'+(1+i%9)+'-'+(1+p%25)+'。 值班组 '+i+' 号。'+(i===1598&&p===12?'黄鹂的筑巢过程刚好被镜头捕捉到了。':'');
        tx.objectStore('text').put(t,[id,p]);
      }
    }
    await tx.done;
    await Promise.all(batch.map(b=>compute('build',{id:b.id,count:b.count})));
  }
  return books.length*pages;
};
