import {localCompletionSource as jsNames} from '@codemirror/lang-javascript';
import {localCompletionSource as pyNames} from '@codemirror/lang-python';
import {documentSymbols,inLiteral} from './document-symbols.js';
import {syntaxTree} from '@codemirror/language';
import {vocabulary,blocksFor} from './completion-data.js';
import {snippet,pickedCompletion,completeAnyWord,completeFromList} from '@codemirror/autocomplete';

// The marker is a cursor position, never part of the inserted text.
const c=[
  ['printf','printf("▮");'],['scanf','scanf("▮");'],['puts','puts("▮");'],
  ['getchar','getchar()▮;'],['putchar','putchar(▮);'],['fgets','fgets(▮);'],
  ['include','#include <▮>']
];
const cpp=[...c,['cout','std::cout << "▮";'],['cin','std::cin >> ▮;'],
  ['vector','std::vector<▮>'],['string','std::string ▮;']];
const js=[['log','console.log(▮);'],['console','console.log(▮);'],['error','console.error(▮);'],
  ['warn','console.warn(▮);'],['fetch','fetch("▮")']];
const templates=new Map(Object.entries({
  C:c,'C++':cpp,'C / C++':cpp,
  Python:[['print','print("▮")'],['input','input("▮")'],['range','range(▮)'],['len','len(▮)'],
    ['open','open("▮")']],
  Java:[['println','System.out.println("▮");'],['printf','System.out.printf("▮");'],
    ['print','System.out.print("▮");']],
  JavaScript:js,JSX:js,TypeScript:js,TSX:js,
  Kotlin:[['println','println("▮")'],['print','print("▮")'],['readln','readln()▮']],
  'C#':[['WriteLine','Console.WriteLine("▮");'],['Write','Console.Write("▮");'],['ReadLine','Console.ReadLine()▮;']],
  Rust:[['println','println!("▮");'],['print','print!("▮");'],['format','format!("▮")']],
  Shell:[['printf','printf "▮"'],['echo','echo "▮"']],
  SQL:[['SELECT','SELECT ▮ FROM '],['INSERT','INSERT INTO ▮ VALUES ();'],
    ['UPDATE','UPDATE ▮ SET '],['DELETE','DELETE FROM ▮ WHERE '],['COUNT','COUNT(▮)']]
}));

function candidate(label,pattern,priority){
  const code=pattern.replace('▮','');
  return {label,displayLabel:code,type:'function',boost:priority,
    apply(view,choice,from,to){
      const {state}=view;
      const rest=state.sliceDoc(to,Math.min(state.doc.length,to+96)).split('\n',1)[0];
      let body=code,offset=pattern.indexOf('▮');
      const call=code.indexOf('(');
      // Complete the name in front of existing arguments without overwriting them.
      const open=rest.match(/^\s*\(/);
      if(call>0&&open){
        body=code.slice(0,call);
        offset=body.length+open[0].length;
        if(/^["']/.test(rest.slice(open[0].length)))offset++;
      }else if(body.endsWith(';')&&/^\s*[;),\]]/.test(rest))body=body.slice(0,-1);
      view.dispatch({changes:{from,to,insert:body},selection:{anchor:from+offset},
        scrollIntoView:true,userEvent:'input.complete',annotations:pickedCompletion.of(choice)});
      view.focus();
    }};
}

const members={
  Python:'append extend insert pop remove clear sort reverse copy index count split strip join format replace upper lower startswith endswith items keys values get update add read write close',
  Java:'println print printf equals length substring charAt toString add get set put remove size nextInt nextLine nextDouble hasNext',
  JavaScript:'log warn error map forEach filter reduce find includes push pop join slice split replace trim parse stringify addEventListener removeEventListener querySelector querySelectorAll getElementById createElement setAttribute appendChild',
  'C++':'push_back pop_back clear size empty begin end at front back insert erase find substr c_str'
};
members.TypeScript=members.JSX=members.TSX=members.JavaScript;
function wordMatches(lang,context){
  return context.matchBefore(lang==='CSS'?/[a-zA-Z_][\w-]*/: /[a-zA-Z_]\w*/);
}
function templateSource(language){
  const list=templates.get(language)||[],blocks=blocksFor(language),words=vocabulary(language);
  if(!words.length&&!list.length&&!blocks.length)return null;
  const membersFor=(members[language]||'').split(' ').filter(Boolean);
  return context=>{
    const {state,pos,explicit}=context;
    const word=wordMatches(language,context);
    if(!state.selection.main.empty)return null;
    if(!word)return explicit?{from:pos,options:words}:null;
    if(word.text.length<2&&!explicit)return null;
    const before=state.sliceDoc(Math.max(0,word.from-40),word.from);
    const after=state.sliceDoc(pos,Math.min(pos+8,state.doc.length));
    if(/[\w$]$/.test(before)||/^[\w$]/.test(after))return null;
    const scope=before.match(/(?:\b(?:System\.out\.|Console\.|console\.|std::)|#)$/)?.[0]||'';
    const prefix=word.text.toLowerCase(),options=[],seen=new Set();
    const matches=label=>label.toLowerCase().startsWith(prefix);
    if(!scope&&/(?:\.|->|::)$/.test(before)){
      const addMember=label=>candidate(label,label+'(▮)',48);
      const methods=membersFor.filter(matches).map(addMember);
      return methods.length?{from:word.from,options:methods}:null;
    }
    for(let i=0;i<list.length;i++){
      const [label,pattern]=list[i];
      if(!matches(label)||seen.has(pattern)||label==='console'&&prefix.length<5)continue;
      if(scope&&!pattern.startsWith(scope)&&!(scope==='std::'&&language==='C++'&&c.some(t=>t[0]===label)))continue;
      const text=pattern.startsWith(scope)?pattern.slice(scope.length):pattern;
      if(scope&&scope!=='#'&&!matches(text))continue;
      seen.add(pattern);
      options.push(candidate(label,text,99-i));
    }
    if(!/^\s*[({]/.test(after)){
      for(const [label,display,code] of blocks){
        if(!matches(label)||scope&&!code.startsWith(scope))continue;
        const offset=language==='Batch'&&before.endsWith('@')&&code.startsWith('@')?1:scope.length;
        // A distinct label keeps plain keywords available next to their templates.
        options.push({label,displayLabel:display.slice(offset),type:'snippet',boost:68,
          apply:snippet(code.slice(offset))});
      }
    }
    if(!scope||scope==='std::'){
      for(const entry of words){
        const {label,type}=entry;
        if(!matches(label)||scope&&type!=='function'||!explicit&&word.text===label)continue;
        if(type==='function'){
          if(list.some(([name])=>name===label))continue;
          options.push(candidate(label,label+'(▮)',25));
        }else options.push(entry);
      }
    }
    return options.length?{from:word.from,options}:null;
  };
}

// Keep the language package's snippets, local names and manual completions.
// When two sources suggest the same visible insertion, keep a single row.
export function quickSource(language){
  const templates=templateSource(language),local=documentSymbols(language);
  if(!templates)return null;
  const arrays=new WeakMap();
  const sourceFor=value=>{
    if(!Array.isArray(value))return value;
    if(!arrays.has(value))arrays.set(value,completeFromList(value));
    return arrays.get(value);
  };
  return context=>{
    const {state,pos}=context;
    const literal=inLiteral(syntaxTree(state),pos);
    if(literal&&local)return null;
    const names=local?.(context);
    const declared=new Set(names?.options.filter(e=>e.localKind!=='reference').map(e=>e.label));
    // In large buffers avoid rebuilding two unfiltered lists of the same
    // identifiers. Keep all grammar snippets and global completions.
    const sources=state.languageDataAt('autocomplete',pos)
      .filter(s=>!local||state.doc.length<32768||s!==jsNames&&s!==pyNames).map(sourceFor);
    const found=[names,literal?null:templates(context),...sources.map(s=>s(context)),local?null:completeAnyWord(context)];
    const merge=results=>{
      const first=results.find(Boolean);
      if(!first)return null;
      const options=[],seen=new Set();
      for(const result of results){
        if(!result||first.from!==result.from||(first.to??pos)!==(result.to??pos))continue;
        for(const entry of result.options){
          if(result!==names&&declared.has(entry.label))continue;
          const label=entry.displayLabel||entry.label;
          const key=(language==='SQL'?label.toUpperCase():label)+'\\n'+(entry.detail||'');
          if(seen.has(key))continue;
          seen.add(key);
          options.push(entry);
        }
      }
      // Recompute on the next character so that one-letter native completions
      // can be joined by full templates as the prefix grows.
      return {from:first.from,to:first.to,options};
    };
    return found.some(value=>value?.then)?Promise.all(found).then(merge):merge(found);
  };
}
