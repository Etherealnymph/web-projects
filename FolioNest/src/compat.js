import './compat-app.js';
// Needed by PDF.js in both the worker and the main thread on Android WebView 113.
import 'core-js/actual/promise/with-resolvers.js';
import 'core-js/actual/promise/try.js';
import 'core-js/actual/math/sum-precise.js';
import 'core-js/actual/url/parse.js';
import 'core-js/actual/url/can-parse.js';
import 'core-js/actual/typed-array/from-base64.js';
import 'core-js/actual/typed-array/to-base64.js';
import 'core-js/actual/typed-array/to-hex.js';
import 'core-js/actual/typed-array/from-hex.js';
import 'core-js/actual/array-buffer/transfer-to-fixed-length.js';
import 'core-js/actual/array-buffer/transfer.js';
import 'core-js/actual/set/difference.js';
import 'core-js/actual/set/intersection.js';
import 'core-js/actual/map/get-or-insert.js';
import 'core-js/actual/map/get-or-insert-computed.js';
import 'core-js/actual/weak-map/get-or-insert.js';
import 'core-js/actual/weak-map/get-or-insert-computed.js';
import 'core-js/actual/array/to-spliced.js';
import 'core-js/actual/iterator/take.js';

if(!AbortSignal.any){
  Object.defineProperty(AbortSignal,'any',{configurable:true,writable:true,value(signals){
    const controller=new AbortController();
    const list=Array.from(signals);
    const finish=({target})=>{
      for(const signal of list)signal.removeEventListener('abort',finish);
      controller.abort(target.reason);
    };
    for(const signal of list){
      if(signal.aborted){finish({target:signal});break}
      signal.addEventListener('abort',finish,{once:true});
    }
    return controller.signal;
  }});
}
