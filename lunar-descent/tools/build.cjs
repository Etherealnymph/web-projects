// Rebuild the single-file edition with Node.js, without a network or package manager.
'use strict';
const fs=require('node:fs');
const path=require('node:path');
const root=path.resolve(__dirname,'..');
const read=(file,enc='utf8')=>fs.readFileSync(path.join(root,file),enc);
const data=(file,mime)=>'data:'+mime+';base64,'+read(file,'base64');
const logo=data('assets/mark.svg','image/svg+xml');
const font=data('assets/space-grotesk.woff2','font/woff2');
const credit=['NASA / Apollo 17 crew, AS17-148-22727, NASA Johnson Space Center.',
  'https://science.nasa.gov/svs/the-blue-marble-from-apollo-17-101/',
  read('assets/THREE-LICENSE.txt'),read('assets/OFL.txt')].join('\n\n');
const css=read('src/style.css').replace('../assets/space-grotesk.woff2',font);
const scripts=[];
const standalone=read('index.html')
  .replaceAll('assets/mark.svg',logo)
  .replace('<link rel="stylesheet" href="src/style.css">',()=>'<style>\n'+css+'\n</style>')
  .replace(/<script defer src="([^"]+)"><\/script>/g,(_,name)=>{
    const body=read(name).replace(/<\/script/gi,'<\\/script');
    scripts.push('<script>\n'+body+'\n</script>');
    return '';
  })
  .replace('</body>',()=>'<script type="text/plain" id="credits">\n'+credit+'\n</script>\n'+scripts.join('\n')+'\n</body>');
if(/<(?:script|link|img)\b[^>]+(?:src|href)="(?!data:)/.test(standalone)) throw Error('Unbundled local asset');
if(scripts.length!==10)throw Error('Check all modules are included');
const out='近月点.html';
fs.writeFileSync(path.join(root,out),standalone);
console.log(out+'   '+Buffer.byteLength(standalone)+' bytes');
