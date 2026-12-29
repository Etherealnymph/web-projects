// Narrators use the same boundaries, regardless of whether speech is produced
// by the device or the offline voice. Never infer a page's language from its
// first paragraph. All offsets are UTF-16 offsets into the original section.
const han=/\p{Script=Han}/u,latin=/\p{Script=Latin}/u;
const speakable=/[\p{Script=Han}\p{Script=Latin}0-9０-９]/u;
const abbreviation=/(?:\b(?:mr|mrs|ms|dr|prof|sr|jr|st|vs|no|fig|vol|pp|e\.g|i\.e|etc|inc|ltd|co)|\b[a-z](?:\.[a-z])+|\b[A-Z])\.$/i;
const ending=/[。！？.!?…][”’」』）)\]"'»]*$/;
const clause=/[,;:，、：；—][”’」』）)\]"'»]*$/;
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
const withUnit=new RegExp('(\\d)\\s*('+Object.keys(units).sort((a,b)=>b.length-a.length).join('|')+')(?![A-Za-z])','g');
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

function internalPeriod(text,at){
  const next=text[at+1]||'';
  // OCR sometimes drops the space between '...book.Next...'. Preserve
  // decimals, domains, abbreviations and initials such as U.S. or Dr.Smith.
  if(/[0-9a-z]/.test(next)&&/[0-9A-Za-z]/.test(text[at-1]||''))return true;
  const after=text.slice(at+1,at+30).trimStart();
  if(!after||!latin.test(after[0])&&!/\d/.test(after[0]))return false;
  const left=text.slice(Math.max(0,at-12),at+1);
  return abbreviation.test(left)&&!/(?:^|\s)[Ia]\.$/.test(left);
}

function* sentences(text){
  // Inline line wrapping is common after PDF extraction. A blank line,
  // a heading or terminal punctuation is a stronger boundary.
  let start=0;
  const boundary=/[.!?。！？…]+[”’」』）)\]"'»]*|(?:\r?\n[ \t　]*)+/gu;
  for(const match of text.matchAll(boundary)){
    const {index:i}=match,mark=match[0],end=i+mark.length;
    if(mark==='.'&&internalPeriod(text,i))continue;
    const nl=mark.includes('\n');
    if(nl&&mark.indexOf('\n')===mark.lastIndexOf('\n')){
      const left=text.slice(Math.max(start,i-68),i).trimEnd(),right=text.slice(end,end+3);
      if(/(?:[a-z]-?|[,，、；;])$/i.test(left)&&/^[a-z]/.test(right))continue;
      if(left.length>16&&han.test(left.slice(-1))&&han.test(right[0]||''))continue;
    }
    if(end>start){
      const para=nl||/^[ \t　]*\r?\n/.test(text.slice(end,end+10));
      yield {raw:text.slice(start,end),start,pause:para?350:mark.includes('…')?320:230};
    }
    start=end;
  }
  if(start<text.length)yield {raw:text.slice(start),start,pause:330};
}

function* languages(text,base,defaultLang){
  let from=0,last=0,lang='';
  // A Latin unit after a number is neutral. Keep it in the surrounding
  // language and expand it only inside a Mandarin span.
  const scripts=text.replace(withUnit,m=>'_'.repeat(m.length));
  for(const m of scripts.matchAll(/[\p{Script=Han}]+|[\p{Script=Latin}]+/gu)){
    const here=han.test(m[0])?'zh':'en';
    if(lang&&here!==lang){
      const between=text.slice(last,m.index);
      let split=m.index;
      const next=between.match(/[(“‘「『《\[]\s*$|(?:^|[，、,;；:：]\s*|\s+)([¥￥$]?\d[\d.:%％/年月日-]*\s*)$/);
      if(next&&(!next[1]||/[,，、;；:：]/.test(next[0])||here==='zh'&&/^[年月日时点个本页章节岁]/.test(m[0])))split-=next[1]?.length||next[0].length;
      else if(here==='zh'&&/\d$/.test(between)&&/^[年月日时点个本页章节岁]/.test(m[0]))split-=between.match(/\d+$/)[0].length;
      yield {lang,text:text.slice(from,split),start:base+from};
      from=split;
    }
    lang=here;last=m.index+m[0].length;
  }
  yield {lang:lang||defaultLang,text:text.slice(from),start:base+from};
}

// A short sentence remains whole. A long one is divided at a clause or
// between words, first for latency and again if the model runs out of frames.
export function splitPoint(text,lang,limit){
  const prefix=text.slice(0,limit+1);
  let pos=0;
  for(const m of prefix.matchAll(/[,;:，；：、—](?!\d)/g))if(m.index<limit)pos=m.index+1;
  if(pos>=limit*.42)return pos;
  if(lang==='en'){
    const i=prefix.lastIndexOf(' ');
    if(i>0)return i;
    const next=text.slice(0,Math.floor(limit*1.5)+1).indexOf(' ',limit);
    if(next>=0&&next<=limit*1.5)return next;
  }else if(typeof Intl.Segmenter==='function'){
    for(const word of new Intl.Segmenter('zh',{granularity:'word'}).segment(text.slice(0,limit+6))){
      if(word.index>limit)break;
      if(word.index>0)pos=word.index;
    }
    if(pos>=limit*.5)return pos;
  }
  return /[\uD800-\uDBff]$/.test(text.slice(0,limit))?limit-1:limit;
}

function repairSpacing(text){
  // Some scanned PDFs put a space between letters and two between words.
  // A normal sentence, including 'I' or 'a', must remain untouched.
  if(!/\b[A-Za-z](?:[ \u2009][a-zA-Z]\b){2,}/.test(text))return text;
  return text.replace(/\b[A-Za-z](?:[ \u2009][A-Za-z]\b)+/g,word=>word.replace(/[ \u2009]/g,''));
}
function normalized(text,lang){
  if(lang==='en')text=repairSpacing(text);
  const clean=text.replace(/([A-Za-z])[-\u00ad]\s*\r?\n\s*(?=[a-z])/g,'$1')
    .replace(/[\u200b\u200c\u200d\ufeff\u00ad]/g,'').replace(/\s+/g,' ').trim();
  if(lang==='zh')return chineseNumbers(clean.replace(/\.{2,}/g,'…')).replace(/\s+/g,'');
  return clean.replace(/[。！？；：，、]/g,ch=>'.!?;:,,'['。！？；：，、'.indexOf(ch)])
    .replace(/[“”「」《》]/g,'"').replace(/[‘’]/g,"'").replace(/\s+([,.;!?])/g,'$1');
}

export function* spokenParts(source){
  const text=String(source||'');
  const opening=text.slice(0,120);
  let lastLang=han.test(opening)||!latin.test(opening)?'zh':'en';
  for(const sentence of sentences(text)){
    const full=sentence.raw.replace(/[Ａ-Ｚａ-ｚ０-９]/g,c=>String.fromCharCode(c.charCodeAt(0)-65248));
    if(!speakable.test(full))continue;
    const raw=full,trimmedLength=raw.trimEnd().length;
    for(const part of languages(raw,sentence.start,lastLang)){
      const {lang}=part;
      const max=lang==='zh'?54:200;
      let at=0;
      while(at<part.text.length){
        const tail=part.text.slice(at);
        const n=tail.length>max?Math.max(1,splitPoint(tail,lang,max)):tail.length;
        const piece=tail.slice(0,n),spoken=normalized(piece,lang);
        const start=part.start+at+Math.max(0,piece.search(/\S/));
        at+=n;
        if(!speakable.test(spoken))continue;
        const end=part.start-sentence.start+at>=trimmedLength;
        const pause=end?sentence.pause:ending.test(spoken)?220:clause.test(spoken)?115:42;
        lastLang=lang;
        yield {text:spoken,lang,start,pause};
      }
    }
  }
}
