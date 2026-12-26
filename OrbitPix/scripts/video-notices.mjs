import fs from 'node:fs'
const text=file=>fs.readFileSync(file,'utf8')
const vendor='build/vendor/node_modules/'
const read=file=>text(vendor+file)
const version=lib=>JSON.parse(read(lib+'/package.json')).version
export function videoNotices(){
  const files=['mediabunny','@mediabunny/aac-encoder','@mediabunny/mp3-encoder','fflate','pinyin-pro','tesseract.js-core','@tesseract.js-data/chi_sim','@tesseract.js-data/eng']
  const labels=files.map(lib=>lib+' '+version(lib)+'\nhttps://www.npmjs.com/package/'+lib+'/v/'+version(lib))
  return [
    'OrbitPix · Video and speech components',
    ...labels,
    'Tesseract.js Core · LSTM runtime, English and Simplified Chinese language data (4.0.0_best_int). Bundled for local use.\nhttps://github.com/naptha/tesseract.js-core\nhttps://github.com/tesseract-ocr/tessdata_fast\n'+read('tesseract.js-core/LICENSE'),
    'Mediabunny and its encoder extensions · Vanilagy\nhttps://github.com/Vanilagy/mediabunny\n'+read('mediabunny/LICENSE'),
    'FFmpeg AAC and LAME MP3 are the unmodified WebAssembly builds supplied by the two encoder packages. Build details and source locations follow. To replace either encoder, rebuild its package, substitute it in build/vendor/node_modules, and run node scripts/bundle.mjs again.',
    read('@mediabunny/aac-encoder/README.md'),read('@mediabunny/aac-encoder/licenses/ffmpeg/LICENSE.md'),
    read('@mediabunny/aac-encoder/licenses/ffmpeg/COPYING.LGPLv2.1'),
    read('@mediabunny/mp3-encoder/README.md'),read('@mediabunny/mp3-encoder/licenses/lame/LICENSE'),
    read('@mediabunny/mp3-encoder/licenses/lame/COPYING'),
    'fflate\n'+read('fflate/LICENSE'),
    'pinyin-pro\n'+read('pinyin-pro/LICENSE'),
    'Mandarin recordings · @hanzikite/pinyin-mp3 1.0.0\nhttps://github.com/davinfifield/mp3-chinese-pinyin-sound\nIndividually trimmed, time-scaled and encoded with Opus for local playback.\n'+text('build/voice/mandarin-license.txt'),
    'CMU Flite · SLT and RMS English voices\nhttps://github.com/festvox/flite/tree/6c9f20dc915b17f5619340069889db0aa007fcdc\nCompiled for WebAssembly using unmodified Flite sources with an OrbitPix adapter in scripts/flite_glue.c.\n'+text('build/voice/flite-license.txt')
  ].join('\n\n')
}
