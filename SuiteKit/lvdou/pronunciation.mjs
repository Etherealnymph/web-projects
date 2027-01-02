import {chineseNumbers} from './numbers.mjs';

// Exceptions are contextual: 地 in 土地, 得 in 得到 and 儿 in 女儿 must
// retain their independent readings. The bundled G2P handles phrase disambiguation
// and the normal tone changes of 一 and 不 before the adjustments below.
const lightEnd=/(?:朋友|时候|东西|名字|孩子|儿子|日子|屋子|样子|桌子|椅子|帽子|本子|句子|眼睛|耳朵|脑袋|衣服|地方|消息|故事|喜欢|明白|认识|知道|觉得|什么|怎么|那么|这么|谢谢|咱们|他们|我们|人们|你们|她们|它们|先生|漂亮|容易|舒服|清楚|意思|功夫|力气|爸爸|妈妈|哥哥|弟弟|妹妹|姐姐|奶奶|爷爷|看看|想想|听听|等等)$/;
const softDi=/(?:([一-鿿])\1|慢慢|认真|悄悄|安静|平静|静静|轻声|轻柔|轻快|飞快|高兴|开心|快乐|不停|不断|温柔|迅速|小心|仔细|紧张|耐心|幸福|激动|渐渐|流畅|自然|顺利|突然|默默|清晰|顺畅|自由|大声|努力|不由自主|不约而同|情不自禁|小心翼翼|一点一点|不紧不慢|一个个|逐渐|放心|高声|紧紧|静悄悄|自然|径直|缓缓|无声|温和|一个字母|一句一句)地$/;
const exceptions={
  '银行家':'yin2 hang2 jia1','银行':'yin2 hang2','行业':'hang2 ye4','行家':'hang2 jia1',
  '行列':'hang2 lie4','行走':'xing2 zou3','行人':'xing2 ren2','一行人':'yi4 xing2 ren2',
  '一目十行':'yi2 mu4 shi2 hang2','同行业':'tong2 hang2 ye4','自行车':'zi4 xing2 che1',
  '长长了':'zhang3 chang2 le5','长高':'zhang3 gao1','校长':'xiao4 zhang3','生长':'sheng1 zhang3',
  '重阳':'chong2 yang2','重逢':'chong2 feng2','重来':'chong2 lai2','重叠':'chong2 die2',
  '重建':'chong2 jian4','重要':'zhong4 yao4','重视':'zhong4 shi4','沉重':'chen2 zhong4',
  '乐队':'yue4 dui4','乐器':'yue4 qi4','乐谱':'yue4 pu3','乐章':'yue4 zhang1','欢乐':'huan1 le4',
  '归还':'gui1 huan2','还有':'hai2 you3','还是':'hai2 shi4','还没':'hai2 mei2',
  '薄荷':'bo4 he5','单薄':'dan1 bo2','薄饼':'bao2 bing3','薄纸':'bao2 zhi3',
  '出差':'chu1 chai1','差别':'cha1 bie2','差不多':'cha4 bu4 duo1','参差':'cen1 ci1',
  '差距':'cha1 ju4','调查':'diao4 cha2','调研':'diao4 yan2','调试':'tiao2 shi4',
  '空调':'kong1 tiao2','附和':'fu4 he4','和面团':'huo2 mian4 tuan2','唱和':'chang4 he4',
  '朝阳区':'chao2 yang2 qu1','朝代':'chao2 dai4','朝向':'chao2 xiang4','朝霞':'zhao1 xia2',
  '着陆':'zhuo2 lu4','着手':'zhuo2 shou3','着火':'zhao2 huo3','着凉':'zhao2 liang2',
  '看着':'kan4 zhe5','听着':'ting1 zhe5','穿着':'chuan1 zhe5','数不清':'shu3 bu4 qing1',
  '宝藏':'bao3 zang4','藏书':'cang2 shu1','西藏':'xi1 zang4','收藏':'shou1 cang2',
  '单于':'chan2 yu2','单县':'shan4 xian4','姓单':'xing4 shan4','弹药':'dan4 yao4',
  '弹奏':'tan2 zou4','好学不倦':'hao4 xue2 bu2 juan4','好客':'hao4 ke4','便捷':'bian4 jie2',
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
const fixes=new RegExp(Object.keys(exceptions).sort((a,b)=>b.length-a.length).join('|'),'gu');
function adjust(text,sounds,overrides){
  const chars=Array.from(text);
  for(const match of text.matchAll(fixes)){
    const replacement=exceptions[match[0]].split(' ');
    sounds.splice(Array.from(text.slice(0,match.index)).length,replacement.length,...replacement);
  }
  for(let i=0;i<chars.length;i++){
    const c=chars[i],before=chars[i-1]||'',after=chars[i+1]||'';
    const left=chars.slice(Math.max(0,i-4),i+1).join('');
    if(c==='都'&&/[去是在能]/.test(after)&&!/[首京成]/.test(before))sounds[i]='dou1';
    if(c==='地'&&softDi.test(left))sounds[i]='de5';
    if(c==='得'&&/[读写说听看唱跑走来做飞变过吃睡笑学讲弹玩忙累急站长算打]/.test(before)&&!/[到分失奖意]/.test(after))sounds[i]='de5';
    if(c==='得'&&/[我你他她还都也只就可们總总又便才]/.test(before)&&/[去来把跟再先看做说走买找回想学用让好等听给快准赶多]/.test(after))sounds[i]='dei3';
    if(c==='个'&&/[这那几两一二三四五六七八九十每整多半有]/.test(before))sounds[i]='ge5';
    if(c==='了'&&!/[解结却望断然如得不]/.test(after)&&!/[不完]/.test(before))sounds[i]='le5';
    if((c==='一'||c==='不')&&before&&before===after&&/[\u3400-\u9fff]/.test(before))sounds[i]=c==='一'?'yi5':'bu5';
    if(c==='十'&&/[一二三四五六七八九]/.test(before))sounds[i]='shi2';
    if(c==='一'&&(before==='第'||after==='月'||after==='日'&&before==='月'||after==='点'&&/[零一二三四五六七八九]/.test(chars[i+2])||/[〇零一二三四五六七八九]/.test(before)&&/[〇零一二三四五六七八九年]/.test(after)))sounds[i]='yi1';
    if(lightEnd.test(left)&&!(left.endsWith('东西')&&/[南北方]/.test(after)))sounds[i]=sounds[i]?.replace(/[1-4]$/,'5');
  }
  for(let i=0;i+1<chars.length;i++){
    if(sounds[i]?.endsWith('3')&&sounds[i+1]?.endsWith('3'))sounds[i]=sounds[i].slice(0,-1)+'2';
  }
  // User pronunciations take precedence, including the requested tones.
  if(overrides?.length){
    for(let i=0;i<chars.length;i++){
      const match=overrides.find(([word])=>word.startsWith(chars[i])&&chars.slice(i,i+[...word].length).join('')===word);
      if(!match)continue;
      const [,phones]=match;
      sounds.splice(i,phones.length,...phones);
      i+=phones.length-1;
    }
  }
  return sounds;
}

// The compact G2P dictionary occasionally omits a character, notably in
// traditional Chinese. Recover that run before applying position-based rules.
// Normalize dates and quantities before splitting. A number or abbreviation
// next to a Han run must not disable the fallback for the rest of the line.
export function pronunciation(text,convert,pinyin,overrides){
  text=text.replace(/\0/g,' ');
  if(!/\p{Script=Han}/u.test(text))return convert(text.normalize('NFKC'));
  text=chineseNumbers(text.replace(/[０-９]/g,n=>n.normalize('NFKC'))).normalize('NFKC');
  const parts=text.split(/([^\p{Script=Han}]+)/u);
  return parts.map((part,i)=>{
    if(!part)return '';
    if(i%2){
      // G2P trims leading/trailing punctuation around a stand-alone acronym.
      // Keep these pauses, e.g. 先读 PDF，再读下一章.
      return part.split(/([a-z0-9]+)/i).map((token,j)=>{
        if(j%2)return convert(token);
        return token.includes('?')?'?':token.includes('!')?'!':/[\n,.;:，。；：、…—]/.test(token)?'_':'';
      }).filter(Boolean).join(' ');
    }
    let syllables=convert(part).match(/[a-zü:]+[1-5]/gi)||[];
    if(syllables.length!==Array.from(part).length)
      syllables=pinyin(part,{type:'array',toneType:'num',v:true}).map(s=>s.replace(/0$/,'5'));
    return adjust(part,syllables,overrides).filter(s=>/^[a-zü:]+[1-5]$/i.test(s)).join(' ');
  }).filter(Boolean).join(' ');
}
