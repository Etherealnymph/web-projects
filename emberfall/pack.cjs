// Produce a portable file:// build with no runtime dependencies or network access.
const fs=require('node:fs');
const path=require('node:path');
const read=name=>fs.readFileSync(path.resolve(__dirname,name),'utf8');
const inline=name=>'data:image/png;base64,'+fs.readFileSync(path.resolve(__dirname,name)).toString('base64');
const html=read('index.html')
  .replace('<a class="brand" href="../portal/games.html" title="返回游戏分区">','<div class="brand">')
  .replace('单兵作战模拟器</a>','单兵作战模拟器</div>')
  .replace('<link rel="stylesheet" href="style.css">',()=>'<style>'+read('style.css').replace('dusk.png',inline('dusk.png'))+'</style>')
  .replace(/<script src="([^"]+)"><\/script>/g,(_,file)=>{
    let source=read(file);
    if(file==='atlas.js')source=source.replace('../mini-world/assets/blue-marble-2048.png',inline('../mini-world/assets/blue-marble-2048.png'));
    return '<script>\n'+source.replace(/<\/script/gi,'<\\/script')+'\n</script>';
  });
const out=path.join(__dirname,'烽火山河.html');
fs.writeFileSync(out,html);
console.log(out,fs.statSync(out).size,'bytes');
