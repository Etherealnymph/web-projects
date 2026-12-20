import {EditorState,EditorSelection,Prec} from '@codemirror/state';
import {EditorView,keymap} from '@codemirror/view';
import {closeBrackets,closeBracketsKeymap,insertBracket} from '@codemirror/autocomplete';

const pairs=new Map([
  ['(',')'],['[',']'],['{','}'],["'","'"],['"','"'],['\x60','\x60'],
  ['（','）'],['［','］'],['｛','｝'],['【','】'],['「','」'],['『','』'],
  ['《','》'],['〈','〉'],['“','”'],['‘','’'],['«','»']
]);
const closing=new Set(pairs.values());
const quotes=new Set(["'",'"','\x60']);
const isHeader=(state,pos)=>{
  const line=state.doc.lineAt(pos);
  return /^\s*#\s*include\s*$/.test(state.sliceDoc(line.from,pos));
};
function escaped(state,pos){
  let i=pos;
  while(i>0&&state.sliceDoc(i-1,i)==='\\')i--;
  return (pos-i)%2!==0;
}

function wrap(state,open,close){
  const spec=state.changeByRange(r=>r.empty
    ? {changes:{from:r.from,insert:open+close},range:EditorSelection.cursor(r.from+open.length)}
    : {changes:[{from:r.from,insert:open},{from:r.to,insert:close}],
       range:EditorSelection.range(r.anchor+open.length,r.head+open.length)});
  return state.update({...spec,userEvent:'input.type',scrollIntoView:true});
}

// Both the Android symbol bar and real keyboard go through this code. Pasting,
// autocomplete templates, file loading and composing an IME word never do.
function paired(state,token,shortcut){
  if(state.readOnly)return null;
  const {from,to,empty}=state.selection.main;
  const open=token[0],close=pairs.get(open);
  if(shortcut&&token.length===2&&(close===token[1]||token==='<>'))return wrap(state,open,token[1]);
  if(token.length!==1)return null;
  const angle=token==='<'&&isHeader(state,from);
  if(!close&&!closing.has(token)&&token!=='>'&&!angle)return null;
  const next=state.sliceDoc(to,to+1);
  if(empty&&quotes.has(token)&&escaped(state,from)){
    return state.update({...state.replaceSelection(token),userEvent:'input.type',scrollIntoView:true});
  }
  if(empty&&next===token&&closing.has(token)){
    // Native pairs (including Python triple quotes) keep the editor's own
    // tracking. Skip a closing character supplied by a snippet or a saved file too.
    const native=insertBracket(state,token);
    if(native)return native;
    return state.update({selection:{anchor:from+1},scrollIntoView:true,userEvent:'select'});
  }
  if(angle)return wrap(state,'<','>');
  if(token==='>'&&next==='>'&&empty&&/^\s*#\s*include\s*<[^>]*$/.test(state.sliceDoc(state.doc.lineAt(from).from,from)))
    return state.update({selection:{anchor:from+1},scrollIntoView:true,userEvent:'select'});
  if(!close)return null;
  const tr=insertBracket(state,token);
  if(tr)return tr;
  // If a selection abuts an identifier, the keyboard may have rejected the
  // opener on context grounds. A deliberate tap still requests a pair.
  if(shortcut&&(!quotes.has(token)||!empty))return wrap(state,token,close);
  return null;
}

export function pairSupport(language){
  const brackets=[...pairs.keys()];
  if(language==='Python')brackets.push("'''",'"""');
  const config={brackets,before:')]}:;>,，。；：！？）］｝】」』》〉”’»',
    stringPrefixes:language==='Python'?['f','r','u','b','fr','rf','br','rb','F','R','B','U','FR','RF']:[]};
  return [
    Prec.highest(EditorState.languageData.of(()=>[{closeBrackets:config}])),
    Prec.highest(EditorView.inputHandler.of((view,from,to,text)=>{
      const {state}=view,sel=state.selection.main;
      if(view.composing||from!==sel.from||to!==sel.to)return false;
      const tr=paired(state,text,false);
      if(!tr)return false;
      view.dispatch(tr);
      return true;
    })),
    closeBrackets(),
    Prec.high(keymap.of([...closeBracketsKeymap,{key:'Backspace',run:view=>{
      const {state}=view,{from,empty}=state.selection.main;
      if(state.readOnly||!empty||from<1||state.sliceDoc(from-1,from+1)!=='<>'||!isHeader(state,from-1))return false;
      view.dispatch({changes:{from:from-1,to:from+1},userEvent:'delete.backward',scrollIntoView:true});
      return true;
    }}]))
  ];
}

export function typeShortcut(view,text,autoPair){
  const state=view.state;
  if(state.readOnly)return;
  const tr=autoPair?paired(state,text,true):null;
  view.dispatch(tr||{...state.replaceSelection(text),scrollIntoView:true,userEvent:'input.type'});
  view.focus();
}
