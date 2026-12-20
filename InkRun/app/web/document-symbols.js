import {IterMode,NodeWeakMap} from '@lezer/common';
import {syntaxTree,ensureSyntaxTree} from '@codemirror/language';
import {pickedCompletion} from '@codemirror/autocomplete';

const cFamily=new Set(['C','C++','C / C++']);
const script=new Set(['JavaScript','TypeScript','JSX','TSX','HTML']);
const code=new Set([...cFamily,...script,'Python','Java','Rust','Kotlin','C#','Shell','Batch']);
const scopes=new Set([
  'Script','Program','SourceFile','Document','ClassBody','ClassDefinition','FieldDeclarationList',
  'FunctionDefinition','FunctionDeclaration','ArrowFunction','MethodDeclaration','FunctionExpression',
  'LambdaExpression','ConstructorDeclaration','FunctionItem','ClosureExpression','ForExpression',
  'CompoundStatement','Block','ForStatement','ForOfStatement','ForInStatement',
  'EnhancedForStatement','CatchClause','ConstructorBody','NamespaceDefinition'
]);
const functions=new Set(['FunctionDefinition','FunctionDeclaration','MethodDeclaration','FunctionItem']);
const names=new Set(['Identifier','FieldIdentifier','VariableName','VariableDefinition','PropertyDefinition',
  'Definition','BoundIdentifier','PropertyName','labelName','variableName','variableName.definition']);
const wrappedC=new Set(['PointerDeclarator','ReferenceDeclarator','ArrayDeclarator','ParenthesizedDeclarator',
  'FunctionDeclarator','InitDeclarator','ScopedIdentifier','StructuredBindingDeclarator']);
const identifier=/^[$_\p{ID_Start}][$_\p{ID_Continue}]*$/u;
const labelFor={fn:'函数',arg:'参数',label:'标签',variable:'变量',field:'成员',reference:''};
const strength={reference:0,variable:1,arg:2,label:2,field:2,fn:3};
const get=(node,...choices)=>{
  for(const kind of choices){
    const hit=node?.getChild(kind);
    if(hit)return hit;
  }
  return null;
};

function scopeNode(language,node){
  if(node.name==='ForStatement'&&language==='Python')return false;
  return scopes.has(node.name);
}
function readC(node,add,kind){
  if(!node)return;
  if(node.name==='Identifier'||node.name==='FieldIdentifier'){add(node,kind);return;}
  if(node.name==='StructuredBindingDeclarator'){
    for(const def of node.getChildren('Identifier'))add(def,kind);
    return;
  }
  if(node.name==='FunctionDeclarator'||node.name==='InitDeclarator'&&get(node,'LambdaExpression'))kind='fn';
  for(let n=node.firstChild;n;n=n.nextSibling){
    if(wrappedC.has(n.name)||n.name==='Identifier'||n.name==='FieldIdentifier'){
      readC(n,add,kind);
      // In an initializer the right-hand side is not another definition.
      if(wrappedC.has(node.name))break;
    }
  }
}

function pythonNode(n,add){
  const p=n.parent,owner=p?.name;
  if(n.name==='PropertyName'&&owner==='MemberExpression'&&p.parent?.name==='AssignStatement'&&
      p.nextSibling?.name==='AssignOp'){add(n,'field');return;}
  if(n.name!=='VariableName')return;
  if(owner==='ParamList'&&n.prevSibling?.name!=='AssignOp')add(n,'arg');
  else if(owner==='AssignStatement'||owner==='NamedExpression'){
    let next=n.nextSibling;
    while(next&&[',','VariableName','TypeDef'].includes(next.name))next=next.nextSibling;
    if(next?.name==='AssignOp'||n.nextSibling?.name==='TypeDef'){
      add(n,next?.nextSibling?.name==='LambdaExpression'?'fn':'variable');
    }
  }else if(owner==='ForStatement'&&n.to<=(p.getChild('in')?.from??-1)||
    n.prevSibling?.name==='as'||owner==='ImportStatement'&&n.prevSibling?.name==='import')add(n,'variable');
  else if((owner==='TupleExpression'||owner==='ArrayExpression')&&p.nextSibling?.name==='AssignOp')add(n,'variable');
}

// Instance attributes are visible across methods of one Python class.
// Never export a method's locals or a nested class's attributes.
function pythonFields(method,doc,offset,add){
  method.cursor().iterate(cur=>{
    if(cur.name==='ClassDefinition'||cur.name==='FunctionDefinition'&&cur.from!==method.from)return false;
    if(cur.name!=='MemberExpression')return;
    const member=cur.node,object=member.firstChild;
    if(object?.name!=='VariableName'||member.nextSibling?.name!=='AssignOp')return;
    if(/^(self|cls)$/.test(doc.sliceString(offset+object.from,offset+object.to)))
      add(member.getChild('PropertyName'),'field');
  });
}

function scriptNode(n,add){
  const owner=n.parent?.name;
  if(n.name==='VariableDefinition'){
    if(owner==='FunctionDeclaration'||owner==='FunctionExpression'){add(n,'fn');return;}
    if(owner==='ParamList'||owner==='ArrowFunction'||owner==='CatchClause'){add(n,'arg');return;}
    let next=n.nextSibling;
    if(next?.name==='TypeAnnotation')next=next.nextSibling;
    if(next?.name==='Equals')next=next.nextSibling;
    add(n,['ArrowFunction','FunctionExpression'].includes(next?.name)?'fn':'variable');
  }else if(n.name==='PropertyDefinition'&&owner!=='MethodDeclaration'){
    let value=n.nextSibling;
    if(value?.name===':'||value?.name==='Equals')value=value.nextSibling;
    add(n,['ParamList','FunctionExpression','ArrowFunction'].includes(value?.name)?'fn':'field');
  }else if(n.name==='VariableName'&&owner==='AssignmentExpression'&&n.nextSibling?.name==='Equals'){
    add(n,['ArrowFunction','FunctionExpression'].includes(n.nextSibling.nextSibling?.name)?'fn':'variable');
  }
}


// Scan one lexical scope at a time. Store only labels and offsets relative
// to reusable parser nodes, so editing lines above them cannot stale the cache.
// TreeCursor.iterate skips anonymous balancing nodes. Walk them too so
// that an edit to one line can reuse the other chunks of a long file.
function visitChildren(root,visit){
  const cur=root.cursor(IterMode.IncludeAnonymous);
  if(!cur.firstChild())return;
  let depth=1;
  do{
    if(visit(cur)!==false&&cur.firstChild()){depth++;continue;}
    while(!cur.nextSibling()){
      if(--depth===0)return;
      cur.parent();
    }
  }while(depth);
}

function indexFor(language){
  const cache=new NodeWeakMap();
  const isC=cFamily.has(language),isScript=script.has(language);
  const legacy=['Kotlin','C#','Shell'].includes(language);
  function collect(doc,root,base){
    const cached=cache.get(root);
    if(cached)return cached;
    const entries=new Map(),chunks=[];
    const offset=base-root.from;
    function record(label,kind,at){
      if(!label||label.length>256||!identifier.test(label))return;
      const old=entries.get(label);
      if(!old||strength[kind]>strength[old.kind])entries.set(label,{label,kind,at});
    }
    function add(def,kind){
      if(def&&def.to-def.from<=256)record(doc.sliceString(offset+def.from,offset+def.to),kind,def.from-root.from);
    }
    visitChildren(root,cur=>{
      const type=cur.name;
      if(!type){
        if(cur.tree&&cur.to-cur.from>2048){
          // Defer other chunks. Save only the immutable subtree and its
          // position within this node, never its document or parent.
          chunks.push({tree:cur.tree,at:cur.from-root.from});
          return false;
        }
        return;
      }
      if(/Comment|^(?:String|StringLiteral|CharLiteral|RegExp|comment|string)$/.test(type))return false;
      if(scopeNode(language,cur)){
        const n=cur.node;
        if(functions.has(type)){
          if(isC)readC(n,add,'variable');
          else add(get(n,'Definition','VariableDefinition','VariableName','BoundIdentifier','PropertyDefinition'),'fn');
        }
        if(language==='Python'&&type==='FunctionDefinition'&&root.name==='ClassDefinition')
          pythonFields(n,doc,offset,add);
        if(type==='ClassDefinition')add(get(n,'VariableName'),'variable');
        return false;
      }
      if(isC){
        if(type==='Declaration'||type==='FieldDeclaration'||type==='ParameterDeclaration'||type==='OptionalParameterDeclaration'){
          readC(cur.node,add,type.includes('Parameter')?'arg':type==='FieldDeclaration'?'field':'variable');
          if(type==='Declaration'&&get(cur.node,'FunctionDeclarator'))return false;
        }else if(type==='PreprocDirective'){
          const n=cur.node;
          if(n.firstChild?.name==='#define')add(n.getChild('Identifier'),n.getChild('PreprocParams')?'fn':'variable');
        }
      }
      if(!names.has(type))return;
      const n=cur.node,owner=n.parent?.name;
      if(language==='Python')pythonNode(n,add);
      else if(isScript)scriptNode(n,add);
      else if(language==='Java'&&type==='Definition'){
        if(/Parameter$/.test(owner))add(n,'arg');
        else if(owner==='ForSpec'||owner==='VariableDeclarator'||owner==='InferredParameters')
          add(n,n.parent.parent?.name==='FieldDeclaration'?'field':'variable');
      }else if(language==='Rust'){
        if(type==='BoundIdentifier')add(n,owner==='Parameter'?'arg':owner==='FunctionItem'?'fn':'variable');
        if(type==='FieldIdentifier'&&owner==='FieldDeclaration')add(n,'field');
      }else if(language==='Batch'){
        if(type==='labelName')add(n,'label');
        if(type==='variableName.definition')add(n,'variable');
        return;
      }else if(legacy){
        const left=doc.sliceString(Math.max(0,offset+n.from-96),offset+n.from);
        const right=doc.sliceString(offset+n.to,Math.min(doc.length,offset+n.to+32));
        if(/\b(?:fun|function)\s+$/.test(left)||type==='variableName.definition'&&/^\s*\(/.test(right))
          add(n,'fn');
        else if(language==='Kotlin'&&/^\s*:/.test(right)&&/[(,]\s*$/.test(left))add(n,'arg');
        else if(language==='C#'&&/[(,]\s*(?:(?:ref|in|out|params)\s+)?[\w.<>]+(?:\[\])?\s+$/.test(left))
          add(n,'arg');
        else if(language==='C#'&&/\b(?:int|long|float|double|bool|char|string|var|byte|object)\s+$/.test(left))
          add(n,'variable');
        else if(type==='variableName.definition')add(n,'variable');
      }
      // Reuse actual code identifiers as a fallback, without scraping comments
      // or string contents from other parts of the file.
      add(n,'reference');
    });
    const result={entries:[...entries.values()],chunks};
    cache.set(root,result);
    return result;
  }
  // Check chunks closest to the insertion point first. A common prefix
  // in a huge file need not materialize thousands of matching candidates.
  return function search(doc,root,pos,prefix,accept,full,base=root.from){
    const {entries,chunks}=collect(doc,root,base);
    for(const item of entries)accept(item,base);
    if(!chunks.length||full())return;
    const distance=({at,tree})=>Math.max(0,base+at-pos,pos-base-at-tree.length);
    for(const part of [...chunks].sort((a,b)=>distance(a)-distance(b))){
      const start=base+part.at;
      if(prefix.length>=2&&!doc.sliceString(start,start+part.tree.length).toLowerCase().includes(prefix))continue;
      search(doc,part.tree.topNode,pos,prefix,accept,full,start);
      if(full())break;
    }
  };
}

// The shell tokenizer does not emit function names. The C grammar can
// recover non-ASCII names as errors. Scan a bounded region for those cases.
function fallbackDeclarations(state,tree,language,prefix,position,add){
  const doc=state.doc,from=Math.max(0,position-32000),end=Math.min(doc.length,position+8000);
  const source=doc.sliceString(from,end);
  if(language==='Shell'){
    const declarations=/(?:^|[;\n])\s*(?:function\s+([a-zA-Z_]\w*)|([a-zA-Z_]\w*)\s*\(\s*\)\s*\{)/g;
    for(const m of source.matchAll(declarations)){
      const label=m[1]||m[2],at=from+m.index+m[0].lastIndexOf(label);
      if(!inLiteral(tree,at+1))add({label,kind:'fn',at},0,0);
    }
    return;
  }
  if(!/[^\x00-\x7f]/.test(source))return;
  const decl=/(?:^|[;{}()\n,])\s*(?:(?:const|static|unsigned|signed|extern|inline)\s+)*(?:void|int|char|float|double|bool|short|long|auto|size_t|(?:std::)?string)\s+[*&\s]*([_\p{ID_Start}][_\p{ID_Continue}]*)\s*(\()?/gu;
  for(const m of source.matchAll(decl)){
    const label=m[1];
    if(!/[^\x00-\x7f]/.test(label)||!label.toLowerCase().startsWith(prefix))continue;
    const at=from+m.index+m[0].lastIndexOf(label);
    if(inLiteral(tree,at+1))continue;
    const kind=m[2]?'fn':'variable';
    let hidden=false;
    for(let n=tree.resolveInner(at+1,-1);n;n=n.parent){
      if((n.name==='CompoundStatement'||n.name==='ForStatement'||n.name==='FieldDeclarationList')&&
          (position<n.from||position>n.to)){hidden=true;break;}
    }
    if(!hidden)add({label,kind,at},0,3);
  }
}

export function inLiteral(tree,pos){
  for(let node=tree.resolveInner(pos,-1);node;node=node.parent){
    if(node.name==='Interpolation'||node.name==='FormatReplacement')return false;
    if(/comment|string|charliteral|regexp/i.test(node.name))return true;
  }
  return false;
}

function insertCall(view,option,from,to){
  const {state}=view;
  const rest=state.sliceDoc(to,Math.min(state.doc.length,to+128)).split('\n',1)[0];
  const open=rest.match(/^[\t ]*\(/);
  const insert=option.label+(open?'':'()');
  const anchor=from+option.label.length+(open?open[0].length:1);
  view.dispatch({changes:{from,to,insert},selection:{anchor},scrollIntoView:true,
    userEvent:'input.complete',annotations:pickedCompletion.of(option)});
  view.focus();
}

function insertExpansion(view,option,from,to){
  const fence=view.state.sliceDoc(from-1,from),insert=option.label+fence;
  if(view.state.sliceDoc(to,to+1)===fence)to++;
  view.dispatch({changes:{from,to,insert},selection:{anchor:from+insert.length},scrollIntoView:true,
    userEvent:'input.complete',annotations:pickedCompletion.of(option)});
  view.focus();
}

export function documentSymbols(language){
  if(!code.has(language))return null;
  const collect=indexFor(language),shell=language==='Shell',batch=language==='Batch';
  return context=>{
    const {state,pos,explicit}=context;
    if(!state.selection.main.empty)return null;
    const word=context.matchBefore(/[$_\p{ID_Start}][$_\p{ID_Continue}]*/u);
    if(!word&&!explicit)return null;
    const start=word?.from??pos;
    const from=shell&&word?.text.startsWith('$')?start+1:start;
    const typed=state.sliceDoc(from,pos),prefix=typed.toLowerCase();
    const before=state.sliceDoc(Math.max(0,start-40),start);
    if(/[$_\p{ID_Continue}]$/u.test(before)||/^[$_\p{ID_Continue}]/u.test(state.sliceDoc(pos,pos+2)))return null;
    if(cFamily.has(language)&&/#\s*$/.test(before))return null;
    const tree=ensureSyntaxTree(state,Math.min(state.doc.length,pos+2048),6)||syntaxTree(state);
    if(inLiteral(tree,pos))return null;
    const expansion=batch&&/[%!]$/.test(before);
    const labelContext=batch&&/\b(?:call|goto)\s*:?\s*$/i.test(before);
    const member=/(?:\.|->|::)$/.test(before),best=new Map();
    let declared=0;
    const full=()=>declared>=100;
    function add({label,kind,at},base,depth){
      const offset=base+at,reference=kind==='reference';
      if(offset===from||reference&&offset>=from||label===typed&&kind!=='fn'&&!expansion)return;
      if(expansion&&kind!=='variable'||labelContext&&kind!=='label')return;
      if(member&&kind!=='fn'&&kind!=='field')return;
      if(!label.toLowerCase().startsWith(prefix))return;
      const boost=reference?-20:99-Math.min(depth,15)-(label.startsWith(typed)?0:12);
      const distance=Math.abs(from-offset),existing=best.get(label);
      if(!reference&&(!existing||existing.kind==='reference'))declared++;
      if(!existing||boost>existing.boost||boost===existing.boost&&distance<existing.distance)
        best.set(label,{label,kind,boost,distance});
    }
    let depth=0;
    for(let n=tree.resolveInner(pos,-1);n;n=n.parent){
      if(!scopeNode(language,n)&&n.parent)continue;
      if(language==='HTML'&&n.name==='Document')return null;
      collect(state.doc,n,from,prefix,(e,base)=>add(e,base,depth),full);
      depth++;
      if(full()||language==='HTML'&&n.name==='Script')break;
    }
    if(cFamily.has(language)||shell)fallbackDeclarations(state,tree,language,prefix,pos,add);
    if(!best.size)return null;
    const options=[...best.values()].sort((a,b)=>b.boost-a.boost||a.distance-b.distance)
      .slice(0,100).map(({label,kind,boost})=>{
        const entry={label,boost,localKind:kind,type:kind==='fn'?'function':'variable',detail:labelFor[kind]};
        if(expansion)entry.apply=insertExpansion;
        if(labelContext&&/\bcall\s+$/i.test(before))entry.apply=':'+label;
        if(kind==='fn'&&!shell){
          entry.displayLabel=label+'()';
          entry.apply=insertCall;
        }
        return entry;
      });
    return {from,options};
  };
}
