import './assets.mjs';
import {englishFiles} from '../../FolioNest/src/voice/assets.mjs';
import {names as speechAssets} from '../../SuiteKit/lvdou/assets.mjs';
import {build} from 'esbuild';
import {cpSync,copyFileSync,readFileSync,writeFileSync,mkdirSync} from 'node:fs';
const dest='../inkrun-online/';
const {version}=JSON.parse(readFileSync('release.json','utf8'));
mkdirSync(dest,{recursive:true});
const read=name=>readFileSync('.work/assets/'+name,'utf8');
const write=(name,body)=>writeFileSync(dest+name,body);
for(const name of ['clang','sql','py','notices.txt','voice.js',...speechAssets,...englishFiles,'worker.js','conversation-list.css','inkrun.svg'])
  cpSync('.work/assets/'+name,dest+name,{recursive:true});
for(const name of ['terminal-sw.js','preview.html','preview.js'])
  copyFileSync('app/web/'+name,dest+name);
await build({entryPoints:['app/web/browser.js'],bundle:true,minify:true,outfile:dest+'browser.js',
  platform:'browser',format:'iife',target:'chrome93',legalComments:'inline'});
write('index.html',read('index.html')
  .replace("connect-src 'self'","connect-src 'self' https:")
  .replace("child-src 'none'","frame-src 'self'")
  .replace('<script defer src="main.js">','<script defer src="browser.js?v='+version+'"></script>\n  <script defer src="main.js">')
  .replace('src="main.js"','src="main.js?v='+version+'"')
  .replace('href="style.css"','href="style.css?v='+version+'"')
  .replace('class="author"','class="author" target="_blank"')
  .replace('请检查 Android 系统 WebView 并更新后重试','请用新版浏览器从 HTTPS 网站打开')
  .replace('InkRun 支持离线','InkRun 支持在浏览器中'));
write('main.js',read('main.js').replaceAll('手机','设备')
  .replaceAll('Android 系统 WebView','浏览器')
  .replaceAll('Android 文件服务','本地文件服务')
  .replace('Android 使用限时的本机只读地址','新标签页采用独立的沙盒')
  .replace('离线运行</h3>','本地运行</h3><p>首次运行时加载相应环境。代码在当前浏览器执行，只运行可信的脚本。交互输入需要 HTTPS 和服务工作线程。草稿存到当前浏览器，正式文件请另存或下载。</p>'));
write('first-paint.js',`let t;try{t=localStorage.getItem('inkrun-web-theme')}catch{}
document.documentElement.dataset.theme=t==='dark'||(t!=='light'&&matchMedia('(prefers-color-scheme:dark)').matches)?'dark':'light';`);
write('style.css',read('style.css')+`
.web-output[open]{background:var(--paper);color:var(--ink);margin:auto;width:100%;max-width:100vw;height:100%;max-height:100%;padding:0;border:0;display:flex;flex-direction:column}
.web-output>button{align-self:flex-start;padding:10px 16px;color:var(--accent)}
.web-output iframe{flex:1;width:100%;min-height:0;border:0}
@media (min-width:880px){#workspace{border-inline:1px solid var(--line)}.top{gap:8px}.top .brand{padding-left:6px}.top button{width:44px}.top button:hover{background:var(--hover)}}
`);
console.log('InkRun site in',dest);
