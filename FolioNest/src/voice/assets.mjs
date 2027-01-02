import {createHash} from 'node:crypto';
import {readFileSync,writeFileSync} from 'node:fs';

const models=[
  ['voice-en.bin','6c21769a4c5f5c6b6bbc86ec36213402dda20b7679022030de7a30911270a4ef'],
  ['voice-lex.bin','01a8b1cbb8f4396dfd11f5ea1a8ce18b88ad34947071f24f919f7f8f7933dca0'],
  ['voice-basic.wasm','110228c70adb1b2924926944bd8693e50736567015126c533de507c7f46bccef'],
  ['voice.wasm','7ffb5b3318d8a66af43f9a8342056ab14f080fed3d11d1cbbd49c16db4ce0f93']
];
export const englishFiles=models.map(([name])=>name);
export function copyEnglish(dir){
  for(const [name,digest] of models){
    const payload=readFileSync(new URL(name,import.meta.url));
    if(createHash('sha256').update(payload).digest('hex')!==digest)throw Error('Speech resource mismatch '+name);
    writeFileSync(dir+name,payload);
  }
  return englishFiles.map(name=>dir+name);
}
