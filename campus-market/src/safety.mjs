import { createCipheriv, createDecipheriv, randomBytes } from 'node:crypto';
export class Problem extends Error {
  constructor(message,status=400) { super(message); this.status=status; }
}
export function check(valid,message,status) { if (!valid) throw new Problem(message,status); }
export function field(value, label, max, min=1) {
  const s = typeof value === 'string' ? value.trim() : '';
  check(s.length >= min && s.length <= max && !s.includes('\0'),label+'需为 '+min+'～'+max+' 个字符');
  return s;
}
export function encrypt(key,value) {
  const iv = randomBytes(12);
  const cipher = createCipheriv('aes-256-gcm',key,iv);
  const bytes = Buffer.concat([cipher.update(JSON.stringify(value),'utf8'),cipher.final()]);
  return Buffer.concat([iv,cipher.getAuthTag(),bytes]).toString('base64');
}
export function decrypt(key,data) {
  const b = Buffer.from(data,'base64');
  const cipher = createDecipheriv('aes-256-gcm',key,b.subarray(0,12));
  cipher.setAuthTag(b.subarray(12,28));
  return JSON.parse(Buffer.concat([cipher.update(b.subarray(28)),cipher.final()]).toString('utf8'));
}

const skip = /[\s\p{P}\p{S}\p{Cf}\p{M}]/u;
export const compact = text => Array.from(text.normalize('NFKC').toLowerCase()).filter(c=>!skip.test(c)).join('');
const red = /试卷|考卷|试题答案|泄题|考题原题|考试原题|考试答案|涉密|机密|保密资料|保密文件|内部文件|绝密|身份证号|家庭住址|开盒|代写作业|裸照|代刷学分|提现|卖币|换人民币|(?:学号|宿舍号|银行卡号)\d{3,}/;
const privateData = /1[3-9]\d{9}|\d{17}[\dx]/;
const external = /(?:https?|ftp)\s*[:：]|www\s*\.|@|[\da-z-]+\s*\.\s*(?:[a-z]{2,24}|中国|公司|网络)(?![a-z])|(?:\d{1,3}\.){3}\d{1,3}/i;
const review = /导师|实验室|研究室|课题组|研究组|博导|硕导|组会|教授|带教|导学关系|老师|辅导员|班主任/;

export function filter(fields,rules) {
  const values = Object.values(fields).map(s=>s.replace(/\p{Cf}/gu,''));
  const joined = compact(values.join(''));
  const words = kind => rules.filter(r=>r.kind===kind).map(r=>compact(r.word)).filter(Boolean);
  if (red.test(joined) || privateData.test(joined) || values.some(s=>external.test(s.normalize('NFKC').replace(/\s/g,''))) ||
      words('black').some(w=>joined.includes(w))) return {verdict:'强拦截'};
  const white = words('white'), mask = words('mask');
  let changed=false;
  const cleaned = {};
  Object.keys(fields).forEach((k,i)=>{
    const chars=Array.from(values[i]), map=[];
    let simple='';
    chars.forEach((c,j)=>{
      const part=compact(c);
      simple+=part;
      for(let n=0;n<part.length;n++) map.push(j);
    });
    const safe=new Set(), remove=new Set();
    for (const [list,allow] of [[white,true],[mask,false]]) {
      for (const word of list) {
        let p=simple.indexOf(word);
        while(p!==-1) {
          const start=map[p], end=map[p+word.length-1];
          if(allow || !safe.has(start) || !safe.has(end)) {
            for(let j=start;j<=end;j++) (allow?safe:remove).add(j);
          }
          p=simple.indexOf(word,p+1);
        }
      }
    }
    if(remove.size) changed=true;
    cleaned[k]=chars.map((c,j)=>remove.has(j)?(remove.has(j-1)?'':'**'):c).join('');
  });
  return {cleaned,manual:review.test(joined),verdict:changed?'替换':'通过'};
}

export async function inspect(ctx,scope,fields) {
  const result=filter(fields,await ctx.all('select * from rules'));
  if(result.verdict!=='通过') {
    await ctx.all('insert into incidents(member,scope,verdict,encrypted,created) values($1,$2,$3,$4,$5)',
      ctx.uid,scope,result.verdict,encrypt(ctx.cfg.key,fields),ctx.now);
  }
  // Return the rejection so that the incident is committed without publishing content.
  if(!result.cleaned) return null;
  return result;
}
