// Text-front-end assertions deliberately check sounds as well as non-silent
// playback. A non-silent letter-by-letter voice must fail this test.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {spokenParts,chineseNumbers} from '../src/voice/spans.js';
import {bank,accelerate} from '../src/voice/bank.js';
import {englishPhones} from '../src/voice/dizione/engine.js';
import {TinyVoca} from '../src/voice/acoustic.js';
import {render,sampleRate,voices} from '../src/voice/render.js';

const read=name=>new Uint8Array(readFileSync(new URL('../src/voice/voice'+name,import.meta.url))).buffer;
const spans=text=>Array.from(spokenParts(text));
const split=text=>spans(text).map(p=>p.text);
const sentence="On a quiet morning, I opened the window and listened to the rain.";
assert.deepEqual(split(sentence),[sentence]);
assert.deepEqual(split('Hello.World! Dr.Smith is here.'),['Hello.','World!','Dr.Smith is here.']);
assert.deepEqual(split('This is the U.S. Navy.'),['This is the U.S. Navy.']);
assert.deepEqual(split('The morning was quiet and the whole neighborhood was still asleep when I opened the window and listened to the birds singing in the trees on the other side of the road.').length,1);
assert.deepEqual(split('清晨，雨停了。'+sentence+'你好。'),['清晨，雨停了。',sentence,'你好。']);
assert.deepEqual(split('她说：“Good morning, Dr. Green. How are you?”'),['她说：','"Good morning, Dr. Green.','How are you?"']);
assert.deepEqual(split('Please bring your Eng-\nlish book.\n\nI paid $3.50 for it.'),['Please bring your English book.','I paid $3.50 for it.']);
assert.deepEqual(split('H e l l o   w o r l d , t h i s   i s   a   t e s t .'),['Hello world, this is a test.']);
assert.deepEqual(split('第 3 章 Chapter 3: The English Book'),['第三章','Chapter 3: The English Book']);
assert.deepEqual(split('The battery is 3.3 V. 电流为5 mA，温度为23.5℃。'),['The battery is 3.3 V.','电流为五毫安，温度为二十三点五摄氏度。']);
assert.deepEqual(split('Today I read 3 English articles in 20 min, 然后去跑步。'),['Today I read 3 English articles in 20 min,','然后去跑步。']);
assert.deepEqual(split('……——！ 😊'),[]);
const big=Array(28).fill('She found the book beside the garden gate').join(', ')+'.';
const long=split(big);
assert.equal(long.join(' '),big);
assert.ok(long.every(x=>x.length<=200));
assert.equal(chineseNumbers('2026年12月28日，9:05，65.4%。'),'二零二六年十二月二十八日，九点零五分，百分之六十五点四。');
assert.equal(chineseNumbers('今天是2026-02-08，气温-3℃。'),'今天是二零二六年二月八日，气温负三摄氏度。');
const requested=[];
const voice=voices(async name=>{
  requested.push(name);
  return readFileSync(new URL('../../SuiteKit/lvdou/'+name,import.meta.url));
});
const zh=await voice('zh');
assert.equal(zh,await voice('zh'));
assert.deepEqual(requested.sort(),['g2p.wasm','g2p.zg2u','lvdou.lvd','lvdou.wasm']);
import {parseReadings} from '../src/voice/overrides.js';
const tones=zh.lvdou.reading;
assert.equal(tones('单县',parseReadings('单 dan1\n单县 shan4 xian4')),'shan4 xian4');
assert.equal(tones('乐乐',parseReadings('乐乐 le4 le5')),'le4 le5');
assert.throws(()=>parseReadings('重庆 chong2'));
assert.throws(()=>parseReadings('乐 le8'));
assert.equal(tones('重庆银行的行长'),'chong2 qing4 yin2 hang2 de5 hang2 zhang3');
assert.equal(tones('银行行长在行业里行走'),'yin2 hang2 hang2 zhang3 zai4 hang2 ye4 li3 xing2 zou3');
assert.equal(tones('薄荷，出差，参差，宝藏，朝阳区，重阳'),'bo4 he5 _ chu1 chai1 _ cen1 ci1 _ bao3 zang4 _ chao2 yang2 qu1 _ chong2 yang2');
assert.equal(tones('你好'),'ni2 hao3');
assert.equal(tones('一本书，不要'),'yi4 ben3 shu1 _ bu2 yao4');
assert.equal(tones('听音乐很快乐'),'ting1 yin1 yue4 hen3 kuai4 le4');
assert.match(tones('轻轻地点头，约定地点'),/qing1 qing1 de5 .*di4 dian3$/);
assert.match(tones('他得回家，读得很快，得到'),/dei3 .*du2 de5 .*de2 dao4$/);
assert.match(tones('他还在还钱'),/hai2 zai4 huan2 qian2/);
assert.equal(tones('繁體中文測試。'),'fan2 ti3 zhong1 wen2 ce4 shi4 _');
assert.equal(tones('繁體中文測試 123 ABC'),'fan2 ti3 zhong1 wen2 ce4 shi4 yi4 bai3 er4 shi2 san1 ei1 bi4 xi1');
assert.equal(tones('測試：電壓 3.3 V，電流 5 mA。'),'ce4 shi4 _ dian4 ya1 san1 dian3 san1 fu2 _ dian4 liu2 wu3 hao2 an1 _');
assert.match(tones('2027-01-01，重庆银行的行长到了。'),/^er4 ling2 er4 qi1 nian2 yi1 yue4 yi1 ri4 _ chong2 qing4 yin2 hang2/);
assert.match(tones('他得回家，得到2个苹果。'),/^ta1 dei3 hui2 jia1 _ de2 dao4 er4 ge5/);
assert.match(tones('英文 ABC，繁體測試！'),/ei1 bi4 xi1 _ fan2 ti3 ce4 shi4 !$/);
assert.equal(zh.lvdou.speak('…😊！'),null);
const preset=chineseVoice=>render(zh,{text:'窗外的雨停了。',lang:'zh',chineseVoice});
assert.notDeepEqual(preset('warm'),preset('bright'));
assert.equal(sampleRate,24000);
for(const text of ['早安，书房。','这一页，我读了一会儿。','月光照在绿色的树叶上。','繁體中文測試。','北京'.repeat(34)]){
  const audio=zh.lvdou.speak(text);
  assert.ok(audio.length>sampleRate*.5&&audio.every(Number.isFinite));
  assert.ok(audio.some(x=>x>.1)&&audio.some(x=>x<-.1));
}
const phones=await englishPhones(bank(read('-lex.bin')));
const ipa=text=>phones.phonemize(text).symbols.slice(1,-1).join('').replaceAll('<sp>',' ');
assert.equal(ipa('hello world.'),'həloʊ wɜːld.');
assert.equal(ipa('CHAPTER THREE'),'tʃæptɚ θɹiː');
assert.match(ipa('FolioNest is my favorite app.'),/foʊliːoʊnɛst/);
assert.match(ipa('I read a book every day.'),/ɹiːd/);
assert.match(ipa('Yesterday I read a book.'),/ɹɛd/);
assert.match(ipa('I have read a book.'),/ɹɛd/);
assert.match(ipa('PDF files and NASA missions.'),/^piːdiːɛf .*næsə/);
console.log('PASS bilingual segmentation, line breaks, word sounds, homographs, Mandarin tones, dates and units');

// Compare the portable and accelerated paths so a stale kernel cannot cause
// noise, missing words or a silence regression in a release.
const en={model:new TinyVoca(bank(read('-en.bin'))),phones};
const lines=[[en,spans('Hello world.')[0]],[zh,spans('清晨，窗外的雨停了。')[0]]];
const slow=lines.map(([m,p])=>render(m,p));
await accelerate(read('-basic.wasm'));
for(const [i,[model,part]] of lines.entries()){
  const basic=render(model,part);
  assert.equal(basic.length,slow[i].length);
  assert.ok(basic.every(Number.isFinite)&&basic.some(x=>x>.05));
}
await accelerate(read('.wasm'));
for(const [i,[model,part]] of lines.entries()){
  const fast=render(model,part);
  assert.ok(fast.length>sampleRate*.5&&fast.length<sampleRate*5);
  assert.equal(fast.length,slow[i].length);
  let energy=0,delta=0;
  for(let j=0;j<fast.length;j++){
    assert.ok(Math.abs(fast[j])<1);
    energy+=fast[j]**2;delta+=(fast[j]-slow[i][j])**2;
  }
  assert.ok(energy/fast.length>.002);
  const ratio=10*Math.log10(energy/delta);
  assert.ok(ratio>25,'unexpected speech divergence '+ratio);
  const shorter=render(model,{...part,rate:1.35});
  const pitched=render(model,{...part,pitch:1.15});
  assert.ok(shorter.length<fast.length*.9);
  assert.ok(Math.abs(pitched.length-fast.length)<=sampleRate*.02);
  assert.notDeepEqual(pitched,fast);
  console.log('PASS',part.lang,part.lang==='zh'?'Lvdou 24 kHz, speed and pitch':'portable and SIMD render, SNR '+ratio.toFixed(1)+' dB');
}
