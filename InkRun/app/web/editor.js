import {boundaries} from './markup.js';
import {batch} from './batch.js';
import {pairSupport} from './pairs.js';
import {documentSymbols} from './document-symbols.js';
import {quickSource} from './quick-source.js';
import {Prec,EditorState,StateEffect,StateField,Compartment,Transaction} from '@codemirror/state';
import {EditorView,tooltips,Decoration,ViewPlugin,MatchDecorator,WidgetType,keymap,lineNumbers,highlightActiveLine,highlightActiveLineGutter,highlightSpecialChars,drawSelection,dropCursor} from '@codemirror/view';
import {defaultKeymap,history,historyKeymap,indentWithTab,invertedEffects,undo,redo,undoDepth,redoDepth,indentMore,indentLess,toggleComment} from '@codemirror/commands';
import {StreamLanguage,HighlightStyle,syntaxHighlighting,bracketMatching,indentOnInput,indentUnit,foldKeymap,foldGutter} from '@codemirror/language';
import {autocompletion,acceptCompletion,nextSnippetField,hasNextSnippetField,completeAnyWord,startCompletion,closeCompletion} from '@codemirror/autocomplete';
import {search,searchKeymap,openSearchPanel,closeSearchPanel,highlightSelectionMatches} from '@codemirror/search';
import {Tag,tags as t} from '@lezer/highlight';
import {python} from '@codemirror/lang-python';
import {cpp} from '@codemirror/lang-cpp';
import {html} from '@codemirror/lang-html';
import {javascript} from '@codemirror/lang-javascript';
import {css} from '@codemirror/lang-css';
import {json} from '@codemirror/lang-json';
import {markdown,markdownLanguage} from '@codemirror/lang-markdown';
import {xml} from '@codemirror/lang-xml';
import {java} from '@codemirror/lang-java';
import {sql} from '@codemirror/lang-sql';
import {rust} from '@codemirror/lang-rust';
import {yaml} from '@codemirror/lang-yaml';
import {shell} from '@codemirror/legacy-modes/mode/shell';
import {kotlin,csharp} from '@codemirror/legacy-modes/mode/clike';
import {ext,lang,isWord} from './files.js';

// Use inline parser delimiters, so escapes, backticks and fenced blocks keep
// their literal source. The editor shows the markers, the reader hides them.
const marked=Tag.define(),underlined=Tag.define();
function pairedMarkup(name,marker,tag){
  const delimiter={resolve:name,mark:name+'Mark'};
  return {
    defineNodes:[{name,style:{[name+'/...']:tag}},{name:delimiter.mark,style:t.processingInstruction}],
    parseInline:[{name,after:'Emphasis',parse(cx,next,at){
      if(next!==marker||cx.char(at+1)!==marker||cx.char(at+2)===marker||cx.char(at-1)===marker)return -1;
      const {open,close}=boundaries(cx.slice(at-1,at),cx.slice(at+2,at+3));
      return cx.addDelimiter(delimiter,at,at+2,open,close);
    }}]
  };
}
const markdownExtras=[pairedMarkup('Highlight',61,marked),pairedMarkup('Underline',43,underlined)];
const languages={
  'Python':python,'C':cpp,'C++':cpp,'C / C++':cpp,'HTML':html,
  'JavaScript':javascript,'JSX':()=>javascript({jsx:true}),
  'TypeScript':()=>javascript({typescript:true}),'TSX':()=>javascript({jsx:true,typescript:true}),
  'Java':java,'JSON':json,'CSS':css,'XML':xml,'SVG':xml,'Markdown':()=>markdown({base:markdownLanguage,extensions:markdownExtras}),'Rust':rust,
  'SQL':sql,'YAML':yaml,'Shell':()=>StreamLanguage.define(shell),
  'Batch':()=>StreamLanguage.define(batch),'Kotlin':()=>StreamLanguage.define(kotlin),
  'C#':()=>StreamLanguage.define(csharp)
};
const palette=HighlightStyle.define([
  {tag:[t.keyword,t.modifier,t.controlKeyword,t.operatorKeyword],color:'var(--kw)',fontWeight:'600'},
  {tag:[t.string,t.regexp,t.special(t.string),t.attributeValue,t.inserted],color:'var(--str)'},
  {tag:[t.number,t.bool,t.null,t.atom,t.constant(t.name),t.escape,t.deleted],color:'var(--num)'},
  {tag:[t.function(t.variableName),t.function(t.propertyName),t.className,t.labelName,t.heading],color:'var(--fun)'},
  {tag:[t.typeName,t.tagName,t.attributeName,t.macroName,t.processingInstruction,t.link],color:'var(--kind)'},
  {tag:[t.comment,t.meta,t.quote],color:'var(--comment)',fontStyle:'italic'},
  {tag:[t.punctuation,t.operator,t.bracket,t.separator],color:'var(--sym)'},
  {tag:marked,class:'md-highlight'},{tag:underlined,textDecoration:'underline'},
  {tag:t.strikethrough,textDecoration:'line-through'},{tag:t.special(t.content),color:'var(--kind)'},
  {tag:t.strong,fontWeight:'bold'},{tag:t.emphasis,fontStyle:'italic'},
  {tag:t.invalid,color:'var(--danger)',textDecoration:'underline wavy'}
]);
const phrases=EditorState.phrases.of({
  'Find':'查找','Replace':'替换','next':'下一个','previous':'上一个','all':'全选',
  'match case':'区分大小写','regexp':'正则','by word':'全字','replace':'替换','replace all':'全部替换',
  'close':'关闭','current match':'当前匹配','on line':'行','Go to line':'跳至行','go':'跳转',
  'No matches':'无匹配','replaced $ matches':'已替换 $ 处','replaced match on line $':'已替换第 $ 行',
  'folded code':'已折叠代码','Fold line':'折叠行','Unfold line':'展开行','Completions':'补全',
  'Control character':'控制字符','No completions':'无补全项','to':'至','Selection deleted':'已删除所选内容'
});

class Swatch extends WidgetType {
  constructor(color){super();this.color=color;}
  eq(other){return this.color===other.color;}
  toDOM(){
    const el=document.createElement('span');
    el.className='swatch';el.style.backgroundColor=this.color;
    el.setAttribute('aria-label',this.color);
    return el;
  }
}
const colors=new MatchDecorator({
  regexp:/#(?:[\da-fA-F]{8}|[\da-fA-F]{6}|[\da-fA-F]{4}|[\da-fA-F]{3})\b/g,
  decorate:(add,from,to,match)=>add(from,from,Decoration.widget({widget:new Swatch(match[0]),side:-1}))
});
const colorPreview=ViewPlugin.fromClass(class {
  constructor(view){this.decorations=colors.createDeco(view);}
  update(u){this.decorations=colors.updateDeco(u,this.decorations);}
},{decorations:v=>v.decorations});

// Playback follows the viewport without replacing the user's selection,
// moving the caret, or adding anything to the undo history.
const narration=StateEffect.define();
const readingLine=StateField.define({
  create:()=>Decoration.none,
  update(value,tr){
    if(tr.docChanged)return Decoration.none;
    for(const e of tr.effects)if(e.is(narration)){
      if(e.value==null)return Decoration.none;
      const line=tr.state.doc.lineAt(e.value);
      return Decoration.set([Decoration.line({class:'cm-narrating'}).range(line.from)]);
    }
    return value;
  },
  provide:f=>EditorView.decorations.from(f)
});
export function markSpeech(view,pos){
  if(pos==null&&!view.state.field(readingLine).size)return;
  const effects=[narration.of(pos)];
  if(pos!=null)effects.push(EditorView.scrollIntoView(pos,{y:'nearest',yMargin:4}));
  view.dispatch({effects});
}
export function readingStart(view){
  const box=view.scrollDOM.getBoundingClientRect();
  const top=box.top+Math.min(6,view.defaultLineHeight/3);
  // A wrapped paragraph can be taller than the whole viewport.
  const pos=view.posAtCoords({x:view.contentDOM.getBoundingClientRect().left+1,y:top},false);
  const line=view.state.doc.lineAt(pos);
  if(view.coordsAtPos(line.from)?.bottom>=top)return line.from;
  return pos;
}
const setMarks=StateEffect.define();
function decorated(items){
  return {items,decorations:Decoration.set(items.map(m=>{
    let style=m.b?'font-weight:700;':'';
    if(m.i)style+='font-style:italic;';
    if(m.u)style+='text-decoration:underline;';
    if(m.color&&/^#[\da-f]{6}$/i.test(m.color))style+='color:'+m.color;
    return Decoration.mark({attributes:{style}}).range(m.from,m.to);
  }),true)};
}
const styles=StateField.define({
  create:()=>decorated([]),
  update(value,tr){
    for(const effect of tr.effects) if(effect.is(setMarks))return decorated(effect.value);
    if(!tr.docChanged||!value.items.length)return value;
    // Give insertions at shared boundaries to the run on the left.
    return decorated(value.items.map(m=>({...m,from:tr.changes.mapPos(m.from,1),
      to:tr.changes.mapPos(m.to,1)})).filter(m=>m.to>m.from));
  },
  provide:f=>EditorView.decorations.from(f,value=>value.decorations)
});
export const getMarks=state=>state.field(styles,false)?.items||[];
const invert=invertedEffects.of(tr=>{
  if(tr.effects.some(e=>e.is(setMarks))||tr.docChanged&&getMarks(tr.startState).length) return [setMarks.of(getMarks(tr.startState))];
  return [];
});
export function format(view,key,color){
  const {from,to,empty}=view.state.selection.main;
  if(empty||!view.state.field(styles,false))return false;
  const old=getMarks(view.state);
  const points=new Set([from,to]);
  for(const m of old){points.add(m.from);points.add(m.to);}
  const bounds=[...points].sort((a,b)=>a-b);
  let k=0;
  const res=[];
  const toggleOff=old.some(m=>m.from<=from&&m.to>from&&m[key]);
  for(let j=0;j<bounds.length-1;j++){
    const a=bounds[j],b=bounds[j+1];
    while(k<old.length&&old[k].to<=a)k++;
    const style=old[k]?.from<=a?{...old[k]}:{};
    if(a>=from&&b<=to){
      if(key==='clear'){continue;}
      if(key==='color')style.color=color;
      else if(toggleOff)delete style[key];
      else style[key]=true;
    }
    if(!style.color&&!style.b&&!style.u&&!style.i)continue;
    const last=res[res.length-1];
    if(last?.to===a&&['b','i','u','color'].every(key=>style[key]===last[key]))last.to=b;
    else res.push({...style,from:a,to:b});
  }
  view.dispatch({effects:setMarks.of(res),annotations:Transaction.userEvent.of('input.format')});
  return true;
}

// Avoid floating over the status line and touch controls when the IME
// shrinks the view. In a short landscape split, borrow space above the code.
const editorTooltips=tooltips({tooltipSpace(view){
  const box=view.scrollDOM.getBoundingClientRect();
  return {left:box.left+4,right:box.right-4,top:Math.max(0,Math.min(box.top,box.bottom-114)),bottom:box.bottom};
}});
const prefs=new Compartment();
function appearance(name,p){
  const code=!!languages[lang(name)]&&!isWord(name);
  const quick=quickSource(lang(name));
  const embedded=lang(name)==='HTML'?documentSymbols('HTML'):null;
  return [
    code&&p.numbers?[lineNumbers(),highlightActiveLineGutter(),foldGutter()]:[],
    p.wrap||!code?EditorView.lineWrapping:[],
    EditorState.tabSize.of(p.tab),indentUnit.of(' '.repeat(p.tab)),
    p.suggest && code ? [
      autocompletion({maxRenderedOptions:10,activateOnTyping:true,activateOnTypingDelay:65,icons:false,
        interactionDelay:55,filterStrict:!!quick,override:quick?[quick]:null,
        compareCompletions:(a,b)=>a.label.length-b.label.length||a.label.localeCompare(b.label),
        optionClass:c=>c.localKind&&c.localKind!=='reference'?'cm-own-symbol cm-symbol-'+c.localKind:
          c.displayLabel&&c.type==='function'?'cm-completion-quick':c.displayLabel&&c.type==='snippet'?'cm-completion-block':''}),
      Prec.high(keymap.of([{key:'Tab',run:acceptCompletion}])),
      quick?[]:EditorState.languageData.of(()=>[{autocomplete:embedded?(context=>embedded(context)||completeAnyWord(context)):completeAnyWord}])
    ]:[],
    p.autoPair?pairSupport(lang(name)):[],
    code?[bracketMatching(),indentOnInput(),highlightActiveLine(),colorPreview,highlightSelectionMatches()]:[]
  ];
}
export const updatePrefs=(state,name,p)=>state.update({effects:prefs.reconfigure(appearance(name,p))}).state;
export function editorState(tab,p,listener,action){
  const support=languages[lang(tab.name)];
  const text=tab.text||'',anchor=Math.min(tab.anchor||0,text.length),head=Math.min(tab.head??anchor,text.length);
  const bind=(key,op)=>({key,run:()=>{action(op);return true;}});
  return EditorState.create({doc:text,selection:{anchor,head},extensions:[
    EditorView.contentAttributes.of({spellcheck:'false',autocapitalize:'off',autocomplete:'off',autocorrect:'off','aria-label':'文件正文'}),
    phrases,readingLine,editorTooltips,history(),drawSelection({cursorBlinkRate:900}),dropCursor(),highlightSpecialChars(),
    support?support():[],syntaxHighlighting(palette),search({top:true}),
    ext(tab.name)==='docx'?[styles.init(()=>decorated(tab.marks||[])),invert]:[],
    prefs.of(appearance(tab.name,p)),EditorView.updateListener.of(listener),
    keymap.of([bind('Mod-s','save'),bind('Mod-Shift-s','saveAs'),bind('Mod-o','open'),bind('Mod-n','new'),
      bind('Mod-Enter','run'),bind('Mod-w','close'),...defaultKeymap,
      ...searchKeymap,...historyKeymap,...foldKeymap,indentWithTab])
  ]});
}
export function createView(parent,state){return new EditorView({parent,state});}
export {nextSnippetField,hasNextSnippetField,closeCompletion};
export const commands={undo,redo,indentMore,indentLess,toggleComment,startCompletion,find:openSearchPanel};
export const hasUndo=s=>undoDepth(s)>0;
export const hasRedo=s=>redoDepth(s)>0;
export const closeAux=view=>closeCompletion(view)||closeSearchPanel(view);
export const changed=u=>u.docChanged||u.transactions.some(tr=>tr.effects.some(e=>e.is(setMarks)));

