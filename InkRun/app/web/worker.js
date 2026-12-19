// A new, short-lived worker for each run. Nothing in this file calls the Android bridge.
import {createCompiler} from '@live-codes/clang-wasm';
const send=self.postMessage.bind(self);
const maxOutput=128*1024;
let pending='', sent=0, lastSend=0;
const flush=()=>{
  if(pending){ send({kind:'out',text:pending}); pending=''; lastSend=performance.now(); }
};
const write=s=>{
  if(sent>=maxOutput) throw new Error('输出超过 128 KiB，已中止。');
  const part=String(s).slice(0,maxOutput-sent);
  sent+=part.length;
  pending+=part;
  if(performance.now()-lastSend>64 || pending.length>=8192) flush();
};
function phase(label){send({kind:'phase',label});}

async function python({code,name,stdin}) {
  phase('加载 Python 3.12');
  importScripts('/py/pyodide.js');
  const vm=await self.loadPyodide({indexURL:location.origin+'/py/',fullStdLib:false});
  const pipe=()=>{
    const decoder=new TextDecoder();
    return {write(buffer){write(decoder.decode(buffer,{stream:true}));return buffer.length;}};
  };
  vm.setStdout(pipe());vm.setStderr(pipe());
  vm.globals.set('_ink_source',code);
  vm.globals.set('_ink_filename',name);
  vm.globals.set('_ink_input',stdin);
  phase('正在运行');
  return vm.runPython([
    'import sys, io, traceback, linecache',
    'sys.stdin = io.StringIO(_ink_input)',
    'sys.argv = [_ink_filename]',
    'linecache.cache[_ink_filename] = (len(_ink_source), None, _ink_source.splitlines(True), _ink_filename)',
    '_ns = {"__name__":"__main__", "__file__":_ink_filename}',
    '_exit = 0',
    'try:',
    '    exec(compile(_ink_source, _ink_filename, "exec"), _ns)',
    'except SystemExit as exc:',
    '    if isinstance(exc.code, int): _exit = exc.code',
    '    elif exc.code is not None: print(exc.code, file=sys.stderr); _exit = 1',
    'except BaseException as exc:',
    '    traceback.print_exception(type(exc), exc, exc.__traceback__.tb_next, file=sys.stderr)',
    '    _exit = 1',
    'finally:',
    '    sys.stdout.flush()',
    '    sys.stderr.flush()',
    '_exit'
  ].join('\n'));
}
let compiler;
async function clang({code,type,stdin}) {
  if(!compiler){
    phase('加载 Clang');
    compiler=await createCompiler(type,{baseUrl:location.origin+'/clang/',std:type==='cpp'?'gnu++20':'gnu17'});
  }
  phase('正在编译并运行');
  // The toolchain can reuse parsed headers and compiled objects. Each program
  // still gets its own WASI instance with fresh input and output streams.
  const result=await compiler.run(code,stdin);
  if(result.errors?.length) write(result.errors.join('\n')+'\n');
  if(result.output && !result.errors?.length) write(result.output);
  return result.exitCode??1;
}
async function javascript({code,stdin}) {
  phase('正在运行');
  const lines=stdin.split(/\r?\n/);
  let pos=0;
  function format(value){
    if(typeof value==='string') return value;
    try{return JSON.stringify(value,null,2)??String(value);}catch{return String(value);}
  }
  const log=(...args)=>write(args.map(format).join(' ')+'\n');
  const console={log,info:log,warn:log,error:log,debug:log,table:log,dir:log};
  const AsyncFunction=Object.getPrototypeOf(async function(){}).constructor;
  const f=new AsyncFunction('stdin','readline','print','console','"use strict";\n'+code);
  const result=await f(stdin,()=>lines[pos++],log,console);
  if(result!==undefined) log(result);
  return 0;
}
self.onmessage=async({data})=>{
  pending='';sent=0;lastSend=0;
  if(data.type!=='c'&&data.type!=='cpp')self.onmessage=null;
  let exit=1;
  try{
    exit=await ({py:python,c:clang,cpp:clang,js:javascript})[data.type](data);
  }catch(e) {
    pending+='\n'+String(e?.message||e).slice(0,4096);
  }
  flush();
  send({kind:'end',exit:Number(exit)||0});
};

