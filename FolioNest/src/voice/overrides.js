// One entry per line. Keep custom pronunciation local to the app and
// accept only Han text and numbered syllables, never speech markup.
export function parseReadings(input=''){
  if(typeof input!=='string'||input.length>4000)throw Error('读音表最多 4000 个字符。');
  const entries=[];
  for(const [i,line] of input.split(/\r?\n/).entries()){
    if(!line.trim())continue;
    const [word,...sounds]=line.trim().toLowerCase().replace(/ü/g,'v').split(/\s+/);
    if(!/^\p{Script=Han}{1,16}$/u.test(word)||[...word].length!==sounds.length||
       sounds.some(sound=>!/^([a-z]{1,6})[1-5]$/.test(sound)))
      throw Error('第 '+(i+1)+' 行格式有误。每个汉字对应一个带声调数字的拼音，如「单县 shan4 xian4」。');
    entries.push([word,sounds]);
  }
  return entries.sort(([a],[b])=>b.length-a.length);
}
