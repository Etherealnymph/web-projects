import {chineseNumbers,withUnit} from '../../../SuiteKit/lvdou/numbers.mjs';
export {chineseNumbers};

// Narrators use the same boundaries, regardless of whether speech is produced
// by the device or the offline voice. Never infer a page's language from its
// first paragraph. All offsets are UTF-16 offsets into the original section.
const han=/\p{Script=Han}/u,latin=/\p{Script=Latin}/u;
const speakable=/[\p{Script=Han}\p{Script=Latin}0-9０-９]/u;
const abbreviation=/(?:\b(?:mr|mrs|ms|dr|prof|sr|jr|st|vs|no|fig|vol|pp|e\.g|i\.e|etc|inc|ltd|co)|\b[a-z](?:\.[a-z])+|\b[A-Z])\.$/i;
const ending=/[。！？.!?…][”’」』）)\]"'»]*$/;
const clause=/[,;:，、：；—][”’」』）)\]"'»]*$/;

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

function* sentences(text,paragraphs){
  // Inline line wrapping is common after PDF extraction. A blank line,
  // a heading or terminal punctuation is a stronger boundary.
  let start=0;
  const boundary=/[.!?。！？…]+[”’」』）)\]"'»]*|(?:\r?\n[ \t　]*)+/gu;
  for(const match of text.matchAll(boundary)){
    const {index:i}=match,mark=match[0],end=i+mark.length;
    if(mark==='.'&&internalPeriod(text,i))continue;
    const nl=mark.includes('\n');
    if(!paragraphs&&nl&&mark.indexOf('\n')===mark.lastIndexOf('\n')){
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

export function* spokenParts(source,paragraphs=false){
  const text=String(source||'');
  const opening=text.slice(0,120);
  let lastLang=han.test(opening)||!latin.test(opening)?'zh':'en';
  for(const sentence of sentences(text,paragraphs)){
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
