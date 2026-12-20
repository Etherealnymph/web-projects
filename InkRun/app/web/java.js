// Small, single-file Java teaching runtime. Build from a Java syntax tree so
// declarations, string literals and comments are never edited by a regex pass.
// Used only inside the same isolated worker as JavaScript and Python.
import {parser} from '@lezer/java';

function runtime(next,write){
  class Scanner{
    constructor(source){
      this.local=typeof source==='string'?source.split(/\r?\n/):null;
      this.rest=null;
    }
    load(){
      if(this.rest==null)this.rest=this.local?this.local.shift()??null:next();
      return this.rest!=null;
    }
    hasNextLine(){return this.load();}
    hasNext(){
      while(this.load()&&!this.rest.trim())this.rest=null;
      return this.rest!=null;
    }
    hasNextInt(){return this.hasNext()&&/^[+-]?\d+(?:\s|$)/.test(this.rest.trimStart());}
    nextLine(){if(!this.load())throw Error('没有更多输入');const line=this.rest;this.rest=null;return line;}
    next(){
      if(!this.hasNext())throw Error('没有更多输入');
      const m=this.rest.match(/^\s*(\S+)/);this.rest=this.rest.slice(m[0].length);return m[1];
    }
    nextInt(){return integer(this.next());}
    nextLong(){return this.nextInt();}
    nextDouble(){const d=Number(this.next());if(!Number.isFinite(d))throw Error('需要输入数字');return d;}
    nextFloat(){return this.nextDouble();}
    nextBoolean(){return /^true$/i.test(this.next());}
    close(){this.local=[];this.rest=null;}
  }
  function integer(x,radix=10){
    const n=parseInt(x,radix);
    if(!Number.isFinite(n)||radix===10&&!/^[+-]?\d+$/.test(x))throw Error('需要输入整数');
    return n;
  }
  class ArrayList extends Array{
    constructor(initial){super();if(Array.isArray(initial))this.push(...initial);}
    add(a,b){if(arguments.length===2)this.splice(a,0,b);else this.push(a);return true;}
    set(i,x){const a=this[i];this[i]=x;return a;}
    get(i){return this[i];}
    size(){return this.length;}
    contains(x){return this.includes(x);}
    remove(x){return this.splice(x,1)[0];}
    isEmpty(){return this.length===0;}
    clear(){this.length=0;}
    toString(){return '['+this.join(', ')+']';}
  }
  class HashMap extends Map{
    put(k,v){const old=this.get(k)??null;this.set(k,v);return old;}
    containsKey(k){return this.has(k);}
    getOrDefault(k,v){return this.has(k)?this.get(k):v;}
    keySet(){return this.keys();}
    remove(k){const old=this.get(k);this.delete(k);return old;}
  }
  class StringBuilder{
    constructor(value=''){this.s=typeof value==='string'?value:'';}
    append(x){this.s+=x;return this;}
    length(){return this.s.length;}
    reverse(){this.s=Array.from(this.s).reverse().join('');return this;}
    toString(){return this.s;}
  }
  function fmt(format,...values){
    let i=0;
    return String(format).replace(/%([+ -]?)(0?)(\d*)(?:\.(\d+))?([sdxfcbe%n])/gi,(all,sign,z,w,p,kind)=>{
      if(kind==='n')return '\n';
      if(kind==='%')return '%';
      const x=values[i++];
      const s=kind==='f'?Number(x).toFixed(+(p??6)):kind==='x'?Number(x).toString(16):
        kind==='d'?String(Math.trunc(x)):kind==='e'?Number(x).toExponential(+(p??6)):String(x);
      return sign==='-'?s.padEnd(+w):s.padStart(+w,z?'0':' ');
    });
  }
  const out={print:x=>write(String(x)),println:(x='')=>write(String(x)+'\n'),printf:(...args)=>write(fmt(...args))};
  const Integer={parseInt:integer,valueOf:integer,toString:(n,b)=>n.toString(b),MAX_VALUE:2147483647,MIN_VALUE:-2147483648};
  const System={out,err:out,in:{},currentTimeMillis:Date.now,exit(code){const e=Error();e.exitStatus=code;throw e;}};
  const Arrays={toString:a=>'['+a.join(', ')+']',sort:a=>a.sort((x,y)=>x>y?1:x<y?-1:0),fill:(a,k)=>a.fill(k),
    asList:(...items)=>new ArrayList(items),copyOf:(a,n)=>a.slice(0,n),equals:(a,b)=>a.length===b.length&&a.every((x,i)=>x===b[i])};
  const JString=Object.assign(function(x=''){return String(x);},{valueOf:String,format:fmt,join:(sep,...a)=>a.flat().join(sep)});
  const array=(def,...dims)=>{
    let cells=1;
    for(const n of dims)if(!Number.isInteger(n)||n<0||(cells*=Math.max(n,1))>2e6)throw Error('数组维度无效或过大');
    const make=i=>i===dims.length?def:Array.from({length:dims[i]},()=>make(i+1));
    return make(0);
  };
  return {System,Scanner,Arrays,Collections:{sort:Arrays.sort,reverse:a=>a.reverse()},ArrayList,List:ArrayList,HashMap,StringBuilder,
    Integer,Long:{parseLong:integer},Double:{parseDouble:Number},Float:{parseFloat:Number},JString,array,
    idiv:(a,b)=>{if(!b)throw Error('整数除数不能为 0');return Math.trunc(a/b);},
    sizeOf:a=>a instanceof Map?a.size:typeof a.length==='function'?a.length():a.length};
}

function children(n){
  const a=[];
  for(let c=n.firstChild;c;c=c.nextSibling)if(!/Comment$/.test(c.name))a.push(c);
  return a;
}
export function translate(code){
  const root=parser.parse(code).topNode,text=n=>code.slice(n.from,n.to);
  let main='',owner='',locals,fields,methods;
  function fail(n,msg){
    const line=code.slice(0,n.from).split('\n').length;
    throw Error('Java 第 '+line+' 行 · '+msg);
  }
  const local=id=>'local$'+id;
  const all=n=>children(n).map(gen).join(' ');
  const typeOf=n=>text(n).split('<')[0];
  const integer=n=>n.name==='IntegerLiteral'||
    n.name==='Identifier'&&/^(int|byte|short|long)$/.test(locals.get(text(n)))||
    n.name==='MethodInvocation'&&/\.next(Int|Long)\(|Integer\.parseInt\(/.test(text(n))||
    n.name==='BinaryExpression'&&children(n).filter((v,i)=>i!==1).every(integer);
  function gen(n){
    if(n.type.isError)fail(n,'请检查语法和括号');
    const c=children(n),s=text(n),last=c.at(-1);
    switch(n.name){
      case 'Program':return c.map(gen).join('\n');
      case 'PackageDeclaration':case 'ImportDeclaration':case 'Modifiers':case 'TypeArguments':return '';
      case 'ClassDeclaration':{
        const id=n.getChild('Definition'),body=n.getChild('ClassBody');
        if(!id||!body)fail(n,'缺少类名或类体');
        owner=text(id);fields=new Map();methods=new Map();locals=new Map();
        for(const m of children(body)){
          const cls=m.getChild('Modifiers')?.getChild('static')?owner:'this';
          if(m.name==='FieldDeclaration')for(const v of m.getChildren('VariableDeclarator'))fields.set(text(v.getChild('Definition')),cls);
          if(m.name==='MethodDeclaration')methods.set(text(m.getChild('Definition')),cls);
        }
        const parent=n.getChild('Superclass');
        return 'class '+owner+(parent?' '+text(parent):'')+' '+gen(body);
      }
      case 'MethodDeclaration':case 'ConstructorDeclaration':{
        const ctor=n.name==='ConstructorDeclaration',stat=n.getChild('Modifiers')?.getChild('static');
        const name=ctor?'constructor':text(n.getChild('Definition'));
        if(name==='main'&&stat)main=owner;
        locals=new Map();
        const params=children(n.getChild('FormalParameters')).filter(k=>k.name.endsWith('Parameter')).map(k=>{
          const id=k.getChild('Definition')||k.getChild('VariableDeclarator')?.getChild('Definition');
          if(!id)fail(k,'无法读取参数名');
          locals.set(text(id),typeOf(k.firstChild));return local(text(id));
        });
        return (stat?'static ':'')+name+'('+params.join(',')+')'+gen(last);
      }
      case 'FieldDeclaration':case 'LocalVariableDeclaration':{
        const field=n.name==='FieldDeclaration',kind=c.find(v=>!['Modifiers','Annotation'].includes(v.name));
        return (field?'':'let ')+n.getChildren('VariableDeclarator').map(v=>{
          const key=text(v.getChild('Definition')),tail=v.lastChild;
          const prefix=field?(fields.get(key)===owner?'static ':''):'';
          if(!field)locals.set(key,typeOf(kind));
          return prefix+(field?key:local(key))+'='+(v.getChild('AssignOp')?gen(tail):kind.name==='PrimitiveType'?text(kind)==='boolean'?'false':'0':'null');
        }).join(field?';':',')+';';
      }
      case 'EnhancedForStatement':{
        const parts=children(n.getChild('ForSpec')),key=parts.find(v=>v.name==='Definition');
        locals.set(text(key),typeOf(parts[1]));
        return 'for(const '+local(text(key))+' of '+gen(parts.at(-2))+') '+gen(last);
      }
      case 'ObjectCreationExpression':{
        const cl=c.find(v=>/Type/.test(v.name)),name=typeOf(cl).split('.').pop();
        return 'new '+name+gen(n.getChild('ArgumentList'));
      }
      case 'ArrayInitializer':return '['+c.slice(1,-1).map(gen).join(' ')+']';
      case 'ArrayCreationExpression':{
        if(last.name==='ArrayInitializer')return gen(last);
        const dims=c.filter(k=>k.name==='Dimension').map(k=>children(k).slice(1,-1).map(gen).join('')||'0');
        return 'array('+(text(c[1])==='boolean'?'false':c[1].name==='PrimitiveType'?'0':'null')+','+dims.join(',')+')';
      }
      case 'MethodInvocation':{
        const key=text(n.getChild('MethodName')),args=gen(n.getChild('ArgumentList'));
        const receiver=c[0].name==='MethodName'?'':gen(c[0]);
        if(!receiver)return (methods.has(key)?methods.get(key)+'.':'')+key+args;
        if(key==='length'||key==='size')return 'sizeOf('+receiver+')';
        if(key==='equals')return '('+receiver+'==='+args+')';
        if(key==='equalsIgnoreCase')return '('+receiver+'.toLowerCase()==='+args+'.toLowerCase())';
        if(key==='isEmpty')return '(sizeOf('+receiver+')===0)';
        return (receiver==='String'?'JString':receiver)+'.'+(key==='contains'?'includes':key)+args;
      }
      case 'FieldAccess':return gen(c[0])+'.'+text(last);
      case 'CastExpression':return ['int','long','byte','short'].includes(text(c[1]))?'Math.trunc('+gen(last)+')':'('+gen(last)+')';
      case 'Identifier':return locals.has(s)?local(s):fields.has(s)?fields.get(s)+'.'+s:s;
      case 'IntegerLiteral':case 'FloatingPointLiteral':return s.replace(/[lL]$/,'').replace(/^(\d+(?:\.\d+)?)[dDfF]$/,'$1');
      case 'StringLiteral':case 'CharacterLiteral':return s;
      case 'BinaryExpression':
        if(text(c[1])==='/'&&integer(c[0])&&integer(last))return 'idiv('+gen(c[0])+','+gen(last)+')';
        return all(n);
      case 'LineComment':case 'BlockComment':return '';
      default:return c.length?all(n):s;
    }
  }
  const program=gen(root);
  if(!main)throw Error('请定义包含 public static void main(String[] args) 的类');
  return program+'\n'+main+'.main([]);';
}
export function runJava(code,next,write){
  const env=runtime(next,write);
  try{
    const script=translate(code);
    Function(...Object.keys(env),'"use strict";\n'+script)(...Object.values(env));
  }catch(e){
    if(e.exitStatus!=null)return +e.exitStatus;
    if(e instanceof SyntaxError)throw Error('Java 语法错误或尚未支持的语法 · '+e.message);
    throw e;
  }
  return 0;
}
