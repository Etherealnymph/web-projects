// Preserve calendar years, clock times, decimal places and unit names before
// aligning one syllable to each Han character in mixed-language passages.
const digits='零一二三四五六七八九';
function spelled(s){return s.replace(/\d/g,n=>digits[n])}
function integer(s){
  if(s==='0')return digits[0];
  if(/^0/.test(s)||s.length>12||/^1[3-9]\d{9}$/.test(s))return spelled(s);
  let out='',zero=false;
  const groups=['','万','亿'];
  for(let g=Math.floor((s.length-1)/4);g>=0;g--){
    const part=s.slice(Math.max(0,s.length-4*g-4),s.length-4*g);
    if(!+part){zero=true;continue}
    let local='';
    for(let i=0;i<part.length;i++){
      if(part[i]==='0'){zero=true;continue}
      if(zero&&(out||local))local+='零';
      local+=digits[part[i]]+'十百千'.charAt(part.length-i-2);
      zero=false;
    }
    out+=local+groups[g];
  }
  return out.replace(/^一十/,'十');
}
function numeric(n){
  const [whole,frac]=n.split('.');
  return integer(whole)+(frac?'点'+spelled(frac):'');
}
const units={'km/h':'千米每小时','m/s':'米每秒','m²':'平方米','m³':'立方米','℃':'摄氏度','°C':'摄氏度','mm':'毫米','cm':'厘米','km':'公里','m':'米','μg/m³':'微克每立方米','μg':'微克','kg':'千克','mg':'毫克','g':'克','ml':'毫升','mL':'毫升','km²':'平方公里','L':'升','ms':'毫秒','ns':'纳秒','μs':'微秒','s':'秒','min':'分钟','h':'小时','Hz':'赫兹','kHz':'千赫兹','MHz':'兆赫兹','GHz':'吉赫兹','V':'伏','mV':'毫伏','A':'安','mA':'毫安','μA':'微安','W':'瓦','kW':'千瓦','GB':'吉字节','MB':'兆字节','dB':'分贝','Ω':'欧姆','kΩ':'千欧姆','°':'度'};
export const withUnit=new RegExp('(\\d)\\s*('+Object.keys(units).sort((a,b)=>b.length-a.length).join('|')+')(?![A-Za-z])','g');
export function chineseNumbers(text){
  return text.replace(withUnit,(_,d,u)=>d+units[u]).replace(/(\d),(?=\d{3}(?:[^\d]|$))/g,'$1')
    .replace(/(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})(?!\d)/g,(_,y,m,d)=>spelled(y)+'年'+integer(String(+m))+'月'+integer(String(+d))+'日')
    .replace(/(\d{2,4})(?=年)/g,(_,y)=>spelled(y))
    .replace(/(\d{1,2})[:：](\d{2})(?:[:：](\d{2}))?/g,(_,h,m,s)=>integer(String(+h))+'点'+(+m||s?(+m<10?'零':'')+(+m?integer(String(+m)):'')+'分':'整')+(s?integer(String(+s))+'秒':''))
    .replace(/([零一二三四五六七八九十百千万亿\d])\s*[-~～—至]\s*(?=\d)/g,'$1到')
    .replace(/([+−-])(?=\d)/g,(_,sig)=>sig==='+'?'正':'负')
    .replace(/(\d+(?:\.\d+)?)\s*([%％‰])/g,(_,n,p)=>(p==='‰'?'千分之':'百分之')+numeric(n))
    .replace(/[¥￥$]\s*(\d+(?:\.\d+)?)/g,(s,n)=>numeric(n)+(s[0]==='$'?'美元':'元'))
    .replace(/\d+(?:\.\d+)?/g,numeric);
}
