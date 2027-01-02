import release from '../../../release.json' with {type:'json'};
import {narrate as play} from '../../../../FolioNest/src/voice/voice.js';
export {pauseVoice,stopVoice,speaking} from '../../../../FolioNest/src/voice/voice.js';

export function narrate(source,options){
  play(source,{workerURL:'voice.js?v='+release.version,paragraphs:true,...options});
}
