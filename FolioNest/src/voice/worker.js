// Offline synthesis runs off the UI thread. Decode only the units in the
// current phrase. The compressed voice is CC BY-SA 4.0, see NOTICE.txt.
import {pinyin} from 'pinyin-pro';
const steps=[7,8,9,10,11,12,13,14,16,17,19,21,23,25,28,31,34,37,41,45,50,55,60,66,73,
  80,88,97,107,118,130,143,157,173,190,209,230,253,279,307,337,371,408,449,494,544,598,
  658,724,796,876,963,1060,1166,1282,1411,1552,1707,1878,2066,2272,2499,2749,3024,3327,
  3660,4026,4428,4871,5358,5894,6484,7132,7845,8630,9493,10442,11487,12635,13899,15289,
  16818,18500,20350,22385,24623,27086,29794,32767];
const adjust=[-1,-1,-1,-1,2,4,6,8];
const letters='诶 比 西 迪 伊 艾弗 吉 艾尺 艾 杰 开 艾勒 艾姆 恩 欧 批 克尤 阿尔 艾斯 提 优 维 达不溜 艾克斯 歪 贼德'.split(' ');
const digits='零一二三四五六七八九';
let table,raw;
async function load(){
  const response=await fetch('mandarin.bin');
  if(!response.ok)throw Error('语音库不可用');
  const bytes=await response.arrayBuffer(),len=new DataView(bytes).getUint32(0,true);
  table=JSON.parse(new TextDecoder().decode(new Uint8Array(bytes,4,len)));
  raw=new Uint8Array(bytes,4+len);
  if(!table.ni3||raw.length<2000000)throw Error('语音库不完整');
}
function decode([ptr,length]){
  const wave=new Float32Array(length*2);
  let val=0,idx=0;
  for(let i=0;i<wave.length;i++){
    const byte=raw[ptr+(i>>1)],code=i&1?byte&15:byte>>4,step=steps[idx];
    let change=(step>>3)+(code&4?step:0)+(code&2?step>>1:0)+(code&1?step>>2:0);
    val=Math.max(-32768,Math.min(32767,val+(code&8?-change:change)));
    idx=Math.max(0,Math.min(88,idx+adjust[code&7]));
    wave[i]=val/32768;
  }
  return wave;
}
function number(text){
  if(text.length>4||text.startsWith('0'))return text.replace(/\d/g,d=>digits[d]);
  return Array.from(text,(d,i)=>d==='0'?'零':digits[d]+' 十百千'[text.length-i-1].trim())
    .join('').replace(/零+/g,'零').replace(/零$/,'').replace(/^一十/,'十');
}
function normalize(s){
  return s.normalize('NFKC').replace(/(\d{4})年/g,(_,n)=>n.replace(/\d/g,d=>digits[d])+'年')
    .replace(/(\d+)(\.\d+)?(%?)/g,(_,n,f,p)=>(p?'百分之':'')+number(n)+(f?'点'+f.slice(1).replace(/\d/g,d=>digits[d]):''))
    .replace(/[a-z]/gi,c=>letters[c.toUpperCase().charCodeAt(0)-65]);
}
// Keep pitch independent of speed. Splice short windows near a correlation peak.
function stretch(x,factor){
  if(Math.abs(factor-1)<.025)return x;
  const size=Math.round(x.length*factor),out=new Float32Array(size),hop=120;
  out.set(x.subarray(0,hop*2));
  for(let i=hop;i<size;i+=hop){
    const at=Math.min(x.length-2*hop,Math.round(i/factor));
    let best=at,score=-Infinity;
    for(let j=Math.max(0,at-55);j<=Math.min(x.length-2*hop,at+55);j+=2){
      let xy=0,xx=.001;
      for(let k=0;k<hop&&k+i<size;k+=4){xy+=out[i+k]*x[j+k];xx+=x[j+k]*x[j+k]}
      const value=xy/Math.sqrt(xx);
      if(value>score){score=value;best=j}
    }
    for(let k=0;k<hop&&i+k<size;k++){
      out[i+k]+=(x[best+k]-out[i+k])*k/hop;
      if(i+k+hop<size)out[i+k+hop]=x[best+k+hop];
    }
  }
  for(let i=1;i<=72;i++)out[size-i]*=i/72;
  return out;
}
function synth(text,rate,pitch){
  const words=pinyin(normalize(text),{type:'array',toneType:'num',v:true,nonZh:'spaced'});
  const slices=[];
  let length=0,spoken=0;
  for(let i=0;i<words.length;i++){
    let code=words[i],base=code.slice(0,-1);
    if(!/^[a-z]+[0-5]$/.test(code)){
      if(/[。？！!?；;.\n…]/.test(code))length+=Math.round(3650*pitch/rate);
      else if(/[，、：,:]/.test(code))length+=Math.round(1710*pitch/rate);
      else if(/\s/.test(code)&&i!==0)length+=Math.round(370*pitch/rate);
      continue;
    }
    const light=code.endsWith('0')||code.endsWith('5');
    if(code.endsWith('3')&&words[i+1]?.endsWith('3'))code=base+'2';
    if(light)code=({de:'de2',le:'le4',ma:'ma1',ne:'ne2',zi:'zi3',zhe:'zhe4'})[base]||base+'1';
    const entry=table[code]||table[base+'1']||table[base+'2']||table[base+'4'];
    if(!entry)continue;
    const sound=stretch(decode(entry),pitch/rate*(light?.72:1));
    if(light)for(let j=0;j<sound.length;j++)sound[j]*=.76;
    slices.push([length,sound]);
    length+=sound.length-Math.min(84,Math.round(sound.length*.04));
    spoken++;
  }
  const pcm=new Float32Array(length+96);
  for(const [offset,sound] of slices)for(let j=0;j<sound.length;j++)pcm[offset+j]+=sound[j];
  return {pcm,spoken};
}
self.onmessage=async({data:{text,rate,pitch}})=>{
  try{
    if(!raw)await load();
    const {pcm,spoken}=synth(text,rate,pitch);
    self.postMessage({pcm,spoken},[pcm.buffer]);
  }catch(e){self.postMessage({error:e.message||'内置语音合成失败'})}
};
