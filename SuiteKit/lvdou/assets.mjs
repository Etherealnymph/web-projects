// Ship the two offline engines and their unmodified weights from a single source.
import {createHash} from 'node:crypto';
import {readFileSync,writeFileSync} from 'node:fs';
const files={
  'lvdou.wasm':'3da94d0723a08aeb4fa9cb026f9c6d62a7b48ef4d90d1aca4026a8ae74461c09',
  'lvdou.lvd':'b7d9b5d5dad1d80b877dc22a794da64b4a0d1b809b554a6d5dfd866049e1a018',
  'g2p.wasm':'bc6378f6ffcf4235557e7277f86ec79e8eae0169c06f4d73864e826b57c2c62a',
  'g2p.zg2u':'59e8220039d0d700eecd64b282f7c0dd949efdb1ff514ee8667d17dfcc5a1cbb'
};
export const names=Object.keys(files);
export const notice=readFileSync(new URL('NOTICE.txt',import.meta.url),'utf8');
export function copySpeechAssets(directory){
  for(const name of names){
    const data=readFileSync(new URL(name,import.meta.url));
    if(createHash('sha256').update(data).digest('hex')!==files[name])throw Error('Speech resource mismatch: '+name);
    writeFileSync(directory+name,data);
  }
  return names.map(name=>directory+name);
}
