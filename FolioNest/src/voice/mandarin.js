// Mandarin inventory and syllable decomposition adapted from tiny-voca-chinese
// (Apache-2.0). Word boundaries, pronunciation and prosody run locally.
import {pinyin,segment} from 'pinyin-pro';

const marks=[...'，。？！；：、“”…—（）'];
const initials='b p m f d t n l g k h j q x zh ch sh r z c s'.split(' ');
const bases='a o e ê ai ei ao ou an en ang eng ong er i ii iii ia ie iao iou ian in iang ing iong u ua uo uai uei uan uen uang ueng v ve van vn m n ng'.split(' ');
const finals=[...bases,...bases.filter(v=>!['er','ê','m','n','ng'].includes(v)).map(v=>v+'r')];
const symbols=['<pad>','<bos>','<eos>','<sp>','<unk>',...marks,...initials,...finals];
const index=new Map(symbols.map((s,i)=>[s,i]));
export const inventory={symbols,vowels:symbols.map(s=>finals.includes(s)),pauses:symbols.map((s,i)=>i<4||marks.includes(s))};
const punct={',':'，','.':'。','?':'？','!':'！',';':'；',':':'：','"':'“','「':'“','」':'”','『':'“','』':'”','‘':'“','’':'”','《':'“','》':'”','·':'、','-':'—','~':'—','(':'（',')':'）','【':'（','】':'）'};
const glide={yi:'i',yin:'in',ying:'ing',yu:'v',yue:'ve',yuan:'van',yun:'vn',you:'iou',yo:'iou',wu:'u',wong:'ueng'};

function parts(sound){
  const syl=sound.replace(/[0-5]$/,'').replace('ü','v');
  if(/^(?:m|n|ng)$/.test(syl))return ['',syl];
  const initial=syl.match(/^(?:[zcs]h|[bpmfdtnlgkhjqxrzcs])/)?.[0]||'';
  let rest=syl.slice(initial.length);
  if(!initial){
    rest=glide[syl]||syl.replace(/^y/,'i').replace(/^w/,'u');
  }else{
    if(/^[jqx]$/.test(initial))rest=rest.replace(/^u/,'v');
    if(rest==='i'&&/^[zcs]$/.test(initial))rest='ii';
    if(rest==='i'&&/^(?:[zcs]h|r)$/.test(initial))rest='iii';
    rest=({iu:'iou',ui:'uei',un:'uen',ue:'ve'})[rest]||rest;
  }
  return [initial,rest];
}

const breaker=typeof Intl.Segmenter==='function'?new Intl.Segmenter('zh',{granularity:'word'}):null;
function wordStarts(text){
  const starts=new Set();
  if(breaker){
    for(const token of breaker.segment(text))starts.add(token.index);
  }else{
    let at=0;
    for(const {origin} of segment(text)){starts.add(at);at+=origin.length}
  }
  return starts;
}

// Exceptions are contextual: 地 in 土地, 得 in 得到 and 儿 in 女儿 must
// retain their independent readings. pinyin-pro handles phrase disambiguation
// and the normal tone changes of 一 and 不 before the adjustments below.
const lightEnd=/(?:朋友|时候|东西|名字|孩子|儿子|日子|屋子|样子|桌子|椅子|帽子|本子|句子|眼睛|耳朵|脑袋|衣服|地方|消息|故事|喜欢|明白|认识|知道|觉得|什么|怎么|那么|这么|谢谢|咱们|他们|我们|人们|你们|她们|它们|先生|漂亮|容易|舒服|清楚|意思|功夫|力气|爸爸|妈妈|哥哥|弟弟|妹妹|姐姐|奶奶|爷爷|看看|想想|听听|等等)$/;
const softDi=/(?:([一-鿿])\1|慢慢|认真|悄悄|安静|平静|静静|轻声|轻柔|轻快|飞快|高兴|开心|快乐|不停|不断|温柔|迅速|小心|仔细|紧张|耐心|幸福|激动|渐渐|流畅|自然|顺利|突然|默默|清晰|顺畅|自由|大声|努力|不由自主|不约而同|情不自禁|小心翼翼|一点一点|不紧不慢|一个个|逐渐|放心|高声|紧紧|静悄悄|自然|径直|缓缓|无声|温和|一个字母|一句一句)地$/;
const erhua=/(?:这|那|哪|一会|等会|待会|一块|一边|一点|有点|一阵|一圈|小孩|玩意|没事|里边|外边|门口|这会|那会|花朵|一溜|好好)儿$/;
const exceptions={
  '银行行长':'yin2 hang2 hang2 zhang3','重庆':'chong2 qing4','行长':'hang2 zhang3',
  '一行字':'yi4 hang2 zi4','还书':'huan2 shu1','还给':'huan2 gei3','还钱':'huan2 qian2','还款':'huan2 kuan3','还债':'huan2 zhai4','重新':'chong2 xin1',
  '重复':'chong2 fu4','重量':'zhong4 liang4','音乐':'yin1 yue4','快乐':'kuai4 le4',
  '长大':'zhang3 da4','长江':'chang2 jiang1','长安':'chang2 an1','角色':'jue2 se4',
  '着急':'zhao2 ji2','睡着':'shui4 zhao2','朝阳升起':'zhao1 yang2 sheng1 qi3',
  '读书':'du2 shu1','处理':'chu3 li3','调节':'tiao2 jie2','曲子':'qu3 zi5',
  '好奇':'hao4 qi2','爱好':'ai4 hao4','长发':'chang2 fa4','长长':'chang2 chang2',
  '便宜':'pian2 yi5','还原':'huan2 yuan2','还清':'huan2 qing1','乐曲':'yue4 qu3',
  '数一数':'shu3 yi5 shu3','薄薄':'bao2 bao2','转身':'zhuan3 shen1','弹琴':'tan2 qin2',
  '一行行':'yi4 hang2 hang2','好好地':'hao3 hao3 de5','卷起':'juan3 qi3'
};
const fixes=new RegExp(Object.keys(exceptions).join('|'),'gu');
export function readings(text){
  const chars=Array.from(text);
  const sounds=pinyin(text,{type:'array',toneType:'num',v:true}).map(s=>s.replace(/0$/,'5'));
  for(const match of text.matchAll(fixes)){
    const replacement=exceptions[match[0]].split(' ');
    sounds.splice(Array.from(text.slice(0,match.index)).length,replacement.length,...replacement);
  }
  for(let i=0;i<chars.length;i++){
    const c=chars[i],before=chars[i-1]||'',after=chars[i+1]||'';
    const left=chars.slice(Math.max(0,i-4),i+1).join('');
    if(c==='地'&&softDi.test(left))sounds[i]='de5';
    if(c==='得'&&/[读写说听看唱跑走来做飞变过吃睡笑学讲弹玩忙累急站长算打]/.test(before)&&!/[到分失奖意]/.test(after))sounds[i]='de5';
    if(c==='得'&&/[我你他她还都也只就可们總总又便才]/.test(before)&&/[去来把跟再先看做说走买找回想学用让好等听给快准赶多]/.test(after))sounds[i]='dei3';
    if(c==='个'&&/[这那几两一二三四五六七八九十每整多半有]/.test(before))sounds[i]='ge5';
    if(c==='了'&&!/[解结却望断然如得不]/.test(after)&&!/[不完]/.test(before))sounds[i]='le5';
    if((c==='一'||c==='不')&&before&&before===after&&/[\u3400-\u9fff]/.test(before))sounds[i]=c==='一'?'yi5':'bu5';
    if(c==='一'&&(before==='第'||after==='点'&&/[零一二三四五六七八九]/.test(chars[i+2])||/[〇零一二三四五六七八九]/.test(before)&&/[〇零一二三四五六七八九年]/.test(after)))sounds[i]='yi1';
    if(lightEnd.test(left)&&!(left.endsWith('东西')&&/[南北方]/.test(after)))sounds[i]=sounds[i]?.replace(/[1-4]$/,'5');
  }
  for(let i=0;i+1<chars.length;i++){
    if(sounds[i]?.endsWith('3')&&sounds[i+1]?.endsWith('3'))sounds[i]=sounds[i].slice(0,-1)+'2';
  }
  return sounds;
}
export function mandarinPhones(text){
  const sounds=readings(text),chars=Array.from(text),starts=wordStarts(text);
  const ids=[index.get('<bos>')],stress=[0];
  function add(s,tone=0){ids.push(index.get(s));stress.push(tone)}
  let count=0,afterWord=false,at=0;
  for(let i=0;i<chars.length;i++){
    const c=chars[i],syl=sounds[i]||'',mark=punct[c]||c;
    const start=starts.has(at);at+=c.length;
    if(marks.includes(mark)){
      if(ids[ids.length-1]!==index.get(mark))add(mark);
      afterWord=false;continue;
    }
    if(!/^[a-zvüê]+[1-5]$/.test(syl))continue;
    let [initial,final]=parts(syl);
    if(!index.has(final))continue;
    if(chars[i+1]==='儿'&&erhua.test(chars.slice(Math.max(0,i-3),i+2).join(''))&&index.has(final+'r')){
      final+='r';i++;at++;
    }
    if(afterWord&&start&&syllableBoundary(c,chars[i-1]))add('<sp>');
    if(initial)add(initial);
    add(final,+syl.slice(-1));
    afterWord=true;count++;
  }
  add('<eos>');
  return count?{ids,stress}:null;
}
const syllableBoundary=(c,previous)=>!/[的了着吗呢嘛吧啊呀]/.test(c)&&previous!=='第';
