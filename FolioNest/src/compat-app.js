// Runs in both the WebView and library worker, before the first DB access.
import 'core-js/actual/array/at.js';
import 'core-js/actual/string/at.js';
import 'core-js/actual/object/has-own.js';
import 'core-js/actual/array/find-last.js';
import 'core-js/actual/structured-clone.js';
import 'core-js/actual/dom-exception/index.js';
if(typeof AbortSignal!=='undefined'&&!AbortSignal.prototype.throwIfAborted){
  Object.defineProperty(AbortSignal.prototype,'throwIfAborted',{configurable:true,value(){
    if(this.aborted)throw this.reason||new DOMException('已取消','AbortError');
  }});
}
