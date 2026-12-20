import {parser} from '@lezer/cpp';
import {transform} from 'sucrase';

// Translate an explicit subset. Unsupported declarations fail before creating
// any output tab. Printed strings and comments are not token-replaced.
export function cToPython(source){
  const tree=parser.parse(source),out=[],types=new Map();
  let hasMain=false,needsInput=false,needMath=false;
  const src=n=>source.slice(n.from,n.to);
  const children=n=>{
    const a=[];
    for(let k=n.firstChild;k;k=k.nextSibling)if(!/Comment/.test(k.name))a.push(k);
    return a;
  };
  const error=(n,msg)=>{throw Error('第 '+source.slice(0,n.from).split('\n').length+' 行 · '+msg+'。可以换用 AI 转换。')};
  tree.iterate({enter:n=>{if(n.type.isError)error(n,'有语法无法转换')}});
  function expr(n){
    const a=children(n),s=src(n);
    switch(n.name){
      case 'Identifier':return s==='NULL'?'None':s;
      case 'Number':return s.replace(/(?<=\d)(?:[fF]|[uU]?[lL]{1,2}|[uU])$/,'');
      case 'String':case 'CharLiteral':case 'Char':return s;
      case 'True':case 'False':case 'Bool':return s==='true'?'True':'False';
      case 'ConditionalExpression':return '('+expr(a[1])+' if '+expr(a[0])+' else '+expr(a[2])+')';
      case 'UpdateExpression':return expr(a.find(k=>k.name!=='UpdateOp'))+(s.includes('++')?' += 1':' -= 1');
      case 'ParenthesizedExpression':case 'ConditionClause':return '('+expr(a[1])+')';
      case 'BinaryExpression':case 'AssignmentExpression':{
        let op=src(a[1]);
        if(op==='&&')op='and';
        if(op==='||')op='or';
        const l=expr(a[0]),r=expr(a[2]);
        const isInt=v=>/^\d+$/.test(v)||/^(int|long|short)$/.test(types.get(v));
        if(op==='/'&&isInt(l)&&isInt(r))return 'int('+l+' / '+r+')';
        return l+' '+op+' '+r;
      }
      case 'UnaryExpression':return (s.startsWith('!')?'not ':s[0])+expr(a.at(-1));
      case 'SubscriptExpression':return expr(a[0])+'['+expr(a[2])+']';
      case 'InitializerList':return '['+a.slice(1,-1).filter(x=>x.name!==',').map(expr).join(', ')+']';
      case 'CallExpression':{
        const fn=src(a[0]);
        if(!/^[a-zA-Z_]\w*$/.test(fn))error(n,'不支持这个调用');
        const args=children(a[1]).slice(1,-1).filter(k=>k.name!==',');
        if(fn==='scanf'){
          needsInput=true;
          const spec=src(args[0]).match(/%[0-9]*l?[difusc]/g)||[];
          if(args.length!==spec.length+1||!spec.length)error(n,'请简化 scanf 格式');
          return args.slice(1).map((arg,i)=>{
            const id=src(arg).replace(/^&\s*/,'');
            if(!/^\w+$/.test(id))error(n,'请用普通变量接收输入');
            return id+' = '+(/[cs]$/.test(spec[i])?'str':/f$/.test(spec[i])?'float':'int')+'(_ink_token())';
          }).join('\n');
        }
        const v=args.map(expr);
        if(fn==='printf'){
          if(!v.length)error(n,'缺少格式字符串');
          const format=v[0].replace(/%([-+ 0#.\d]*)(?:ll|l|h)([duif])/g,'%$1$2');
          return 'print('+format+(v.length>1?' % ('+v.slice(1).join(', ')+',)':'')+', end="")';
        }
        if(fn==='puts')return 'print('+v[0]+')';
        if(fn==='putchar')return 'print('+(/^\d+$/.test(v[0])?'chr('+v[0]+')':v[0])+', end="")';
        if(fn==='fflush')return 'print(end="", flush=True)';
        if(/^(sqrt|sin|cos|tan|floor|ceil|exp|log|pow)$/.test(fn)){needMath=true;return 'math.'+fn+'('+v.join(', ')+')';}
        if(/^(malloc|free|fopen|calloc|realloc|fread|fwrite)$/.test(fn))error(n,'不支持指针或文件操作');
        return (fn==='strlen'?'len':fn)+'('+v.join(', ')+')';
      }
      default:error(n,'请简化表达式 '+s.slice(0,25));
    }
  }
  function block(n,depth){
    const pad='    '.repeat(depth),put=s=>out.push(...s.split('\n').map(v=>pad+v));
    const a=children(n),s=src(n);
    switch(n.name){
      case 'Program':for(const k of a)block(k,depth);break;
      case 'PreprocDirective':
        if(/^#\s*include\b/.test(s))break;
        if(/^#\s*define\s+\w+\s+-?\d+(\.\d+)?\s*$/.test(s)){put(s.replace(/^#\s*define\s+(\w+)\s+/,'$1 = '));break;}
        error(n,'无法翻译此宏');break;
      case 'FunctionDefinition':{
        const f=n.getChild('FunctionDeclarator');
        if(!f)error(n,'不支持此函数声明');
        const key=src(f.firstChild),params=[];
        types.clear();
        for(const p of f.getChild('ParameterList').getChildren('ParameterDeclaration')){
          if(src(p)==='void')continue;
          const id=p.getChild('Identifier');if(!id)error(p,'不支持此参数类型');
          params.push(src(id));types.set(src(id),src(p.firstChild));
        }
        if(key==='main'){hasMain=true;if(params.length)error(n,'请移除命令行参数');}
        put('def '+key+'('+params.join(', ')+'):');block(a.at(-1),depth+1);out.push('');
        break;
      }
      case 'CompoundStatement':{
        const body=a.slice(1,-1);
        if(!body.length)put('pass');else for(const k of body)block(k,depth);
        break;
      }
      case 'Declaration':{
        const kind=a.find(k=>['PrimitiveType','SizedTypeSpecifier'].includes(k.name));
        if(!kind)error(n,'需要数值或字符变量');
        for(const k of a.slice(a.indexOf(kind)+1)){
          if([',',';'].includes(k.name))continue;
          const key=k.name==='InitDeclarator'?k.firstChild:k;
          if(!['ArrayDeclarator','Identifier'].includes(key.name))error(k,'暂不支持复杂声明');
          const arr=key.name==='ArrayDeclarator',id=src(arr?key.firstChild:key);types.set(id,src(kind));
          const empty=arr?'[0] * '+expr(children(key)[2]):'0';
          put(id+' = '+(k.name==='InitDeclarator'?expr(k.lastChild):empty));
        }
        break;
      }
      case 'ExpressionStatement':if(a.length)put(expr(a[0]));else put('pass');break;
      case 'ReturnStatement':put(a.length>1?'return '+expr(a[1]):'return');break;
      case 'ContinueStatement':put('continue');break;
      case 'BreakStatement':put('break');break;
      case 'IfStatement':case 'WhileStatement':
        put(src(a[0])+' '+expr(a[1])+':');block(a[2],depth+1);
        if(a[3]){put('else:');block(a.at(-1),depth+1);}
        break;
      case 'ForStatement':{
        const initial=a[2],cond=a[3],change=a[4],binder=initial.getChild('InitDeclarator');
        if(!binder||cond.name!=='BinaryExpression'||change.name!=='UpdateExpression')error(n,'请使用单变量计数循环');
        const key=src(binder.firstChild),start=expr(binder.lastChild),limit=expr(cond.lastChild);
        const op=src(children(cond)[1]),dec=src(change).includes('--');
        if(src(cond.firstChild)!==key||!src(change).includes(key)||!(dec?/^>=?$/:/^<=?$/).test(op))error(n,'请使用单调递增或递减的循环');
        types.set(key,'int');
        put('for '+key+' in range('+start+', '+limit+(op.includes('=')?(dec?' - 1':' + 1'):'')+(dec?', -1':'')+'):');
        block(a.at(-1),depth+1);break;
      }
      default:error(n,'暂不支持语句 '+s.slice(0,26));
    }
  }
  block(tree.topNode,0);
  const pre=needMath?['import math','']:[];
  if(needsInput)pre.push('_ink_words = []','def _ink_token():','    while not _ink_words:','        _ink_words.extend(input().split())','    return _ink_words.pop(0)','');
  if(hasMain)out.push('if __name__ == "__main__":','    main()');
  if(!out.length)throw Error('没有可转换的代码');
  return [...pre,...out,''].join('\n');
}
export function convertLocal(language,target,code){
  if(['c','cpp'].includes(language)&&target==='py')return cToPython(code);
  if(language==='ts'&&target==='js')return transform(code,{transforms:['typescript']}).code;
  throw Error('离线转换目前支持基础 C → Python 和 TypeScript → JavaScript。其他语言组合请使用 AI。');
}
