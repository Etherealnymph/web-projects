'use strict';
// Produce one offline document. All images, code, style and font bytes are local.
const fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..');
const read=name=>fs.readFileSync(path.join(root,name),'utf8').replace(/^\uFEFF/,'').replace(/\r\n/g,'\n');
const data=(name,type)=>'data:'+type+';base64,'+fs.readFileSync(path.join(root,name)).toString('base64');
let html=read('index.html');
const css=read('src/style.css').replace('../assets/space-grotesk.woff2',()=>data('assets/space-grotesk.woff2','font/woff2'));
const licenses=['THREE-LICENSE.txt','OFL.txt'].map(f=>read('assets/'+f)).join('\n\n');
html=html.replace('<link rel="stylesheet" href="src/style.css">',()=>'<style>\n'+css+'\n</style>')
  .replace('assets/riftwing.ico',()=>data('assets/riftwing.ico','image/x-icon'))
  .replace('assets/riftwing.svg',()=>data('assets/riftwing.svg','image/svg+xml'))
  .replace(/<script src="([^"]+)"><\/script>/g,(_,name)=>{
    const code=read(name).replace(/<\/script/gi,'<\\/script');
    return '<script>\n'+code+'\n</script>';
  }).replace('</body>',()=>'<template id="licenses">'+licenses.replaceAll('&','&amp;').replaceAll('<','&lt;')+'</template>\n</body>');
if(/<(script|link|img)\b[^>]+(?:src|href)="(?!data:)/i.test(html))throw new Error('Unbundled file reference.');
fs.writeFileSync(path.join(root,'Riftwing.html'),html,'utf8');
console.log('Riftwing.html '+Buffer.byteLength(html)+' bytes');
