const assert=require('node:assert/strict');
const {test}=require('node:test');
const C=require('../web/core');
test('Markdown detection preserves existing sections and plain text',()=>{
  for (const text of ['# 标题','> 引用','- 清单','~~删除~~','*斜体*','```js\nlet n=1\n```','| --- | --- |','[资料](https://example.org)']) {
    assert.ok(C.tags({text}).includes('md'),text);
  }
  assert.deepEqual(C.tags({text:'## 2026-12-31 https://example.org'}),['md','link','date','number']);
  assert.deepEqual(C.tags({text:'正常文本，价格为 35 元'}),['number']);
  assert.deepEqual(C.tags({text:'['.repeat(100000)}),['text']);
});
const stamp=(d,t)=>new Date('2026-12-'+d+'T'+t+':38').getTime();
const db={schema:1,folders:[],items:[]};
C.add(db,[
 {text:'订单 １２３ https://example.com/2026-12-31',note:'供应商',at:stamp(30,'23:56')},
 {text:'乙 456',at:stamp(31,'00:10')},
 {text:'供应商',at:stamp(31,'13:30')},
 {image:'a'.repeat(32)+'.png',w:1,h:2,at:stamp(31,'13:31'),note:'供应商照片'}
]);
const rows=db.items.map(r=>({...r,tags:C.tags(r)}));
test('date validity, width normalization, category overlap',()=>{
  assert.deepEqual(rows[3].tags,['link','date','number']);
  for(const text of ['2024/2/29','2024年2月29日','12月1号','20240229','2026.12.31','２０２６-１-１'])assert.ok(C.tags({text}).includes('date'));
  for(const text of ['2026-02-29','2026年02月30日','20240230','391823'])assert.ok(!C.tags({text}).includes('date'));
  assert.deepEqual(C.tags({text:'example.org/x'}),['link']);
  assert.deepEqual(C.tags({text:'姓名'}),['text']);
  assert.deepEqual(rows[0].tags,['photo']);
});
test('combine search, inclusive dates and minutes, overnight, sort, folders',()=>{
  const f={q:'123 供应商',zone:'link',from:'2026-12-30',to:'2026-12-30',start:'23:56',end:'23:56'};
  assert.deepEqual(C.select(rows,f),[rows[3]]);
  assert.deepEqual(C.select(rows,{...f,from:'2026-12-31'}),[]);
  assert.deepEqual(C.select(rows,{start:'22:00',end:'02:00',asc:true}),[rows[3],rows[2]]);
  rows[0].favs.push('folder');
  assert.deepEqual(C.select(rows,{folder:'folder',zone:'photo',q:'供应商'}),[rows[0]]);
  assert.equal(C.select(rows,{zone:'number'}).length,2);
  assert.equal(C.select(rows,{zone:'all'}).length,4);
});
test('export includes only requested entries and corresponding photos',()=>{
  const exp=C.exportData([rows[0],rows[1]],'收藏');
  assert.equal(JSON.parse(exp.manifest).records.length,2);
  assert.deepEqual(exp.images,[rows[0].image]);
  assert.ok(!exp.plain.includes('456') && !exp.manifest.includes('https://'));
});
test('schema validation and duplicate events',()=>{
  C.validate(db);
  const d=JSON.parse(JSON.stringify(db));
  d.items[0].image='../x';assert.throws(()=>C.validate(d));
  const x={items:[]};
  assert.equal(C.add(x,[{text:'a',at:1},{text:'a',at:2},{text:'a',at:3000}]),2);
});
const local=require('../web/release.json');
test('built-in and custom feeds use HTTPS without credentials or fragments',()=>{
  for(const key of ['android','windows','mirror'])assert.ok(C.feedUrl(local.feeds[key]).endsWith('/portal/updates/ClipNest.json'));
  assert.equal(C.feedUrl(' https://test.example/clip.json '),'https://test.example/clip.json');
  for(const url of ['','file:///bad','http://example.org/','https://x@y.org/','https://site/#abc','https://foo bar/','https:///bad'])
    assert.throws(()=>C.feedUrl(url));
});
test('portal releases use Android version codes and numeric Windows versions',()=>{
  const doc={schema:1,app:'ClipNest',published:'2027-01-02',notes:'更新',url:'https://example.org/untrusted',
    android:{versionName:'1.10.0',versionCode:12,package:'com.etherealnymph.clipnest'},windows:{version:'1.10.0'}};
  const current={...local,version:'1.9.0',code:11};
  for(const platform of ['android','windows']){
    assert.equal(C.checkRelease(current,platform,doc).version,'1.10.0');
    assert.equal(C.checkRelease({...current,version:'1.10.0',code:12},platform,doc),null);
    assert.equal(C.checkRelease({...current,version:'2.0.0',code:15},platform,doc),null);
    for(const patch of [{schema:2},{app:'Foo'},{published:'2027-02-29'},{[platform]:{}},{notes:3}])
      assert.throws(()=>C.checkRelease(current,platform,{...doc,...patch}));
  }
  for(const patch of [{package:'incorrect'},{versionName:'2'},{versionCode:'12'},{versionCode:0}])
    assert.throws(()=>C.checkRelease(current,'android',{...doc,android:{...doc.android,...patch}}));
  assert.equal(C.checkRelease({...current,code:12},'android',doc),null);
});
