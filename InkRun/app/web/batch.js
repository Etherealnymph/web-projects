// A tokenizer for Windows batch files. Editing a script never runs it.
export const batchCommands='echo off on set setlocal endlocal enabledelayedexpansion disabledelayedexpansion if else not exist defined errorlevel equ neq lss leq gtr geq for in do call goto exit pause rem shift title color cls cd chdir dir type copy move mkdir md ren rename pushd popd find findstr choice timeout start path prompt date time ver where more sort';
const keywords=new Set(batchCommands.split(' '));
const name=/^[_\p{ID_Start}][_\p{ID_Continue}]*/u;

export const batch={
  name:'batch',
  startState:()=>({}),
  languageData:{commentTokens:{line:'rem'}},
  token(stream,state){
    if(stream.sol()){
      state.first=true;
      state.quoted=state.binding=state.label=false;
    }
    if(stream.eatSpace())return null;
    if(state.first&&stream.eat('@'))return 'meta';
    if(!state.quoted&&stream.match(/^(?:::|rem(?:\s|$))/i)){
      stream.skipToEnd();
      return 'comment';
    }
    if(state.first&&stream.eat(':')){
      state.first=false;
      state.label=true;
      return 'punctuation';
    }
    state.first=false;
    if(state.label){
      state.label=false;
      if(stream.match(name))return 'labelName';
    }
    if(stream.eat('^')){stream.next();return 'escape';}
    if(stream.eat('"')){state.quoted=!state.quoted;return 'string';}
    if(state.binding){
      if(stream.match(/^\/[pa]\b/i))return 'modifier';
      state.binding=false;
      if(stream.match(name))return 'variableName.definition';
    }
    if(stream.match(/^(?:%%\w|%~[a-z]*\d|%[\d*]|%[_\p{ID_Start}][_\p{ID_Continue}]*%?|![_\p{ID_Start}][_\p{ID_Continue}]*!?)/iu))return 'variableName';
    if(state.quoted){
      if(!stream.match(/^[^"%!^]+/))stream.next();
      return 'string';
    }
    const word=stream.match(name);
    if(word){
      const key=word[0].toLowerCase();
      if(key==='set')state.binding=true;
      return keywords.has(key)?'keyword':null;
    }
    if(stream.match(/^\d+/))return 'number';
    if(stream.eat(/[&|=><+*/-]/))return 'operator';
    if(stream.eat(/[()]/))return 'bracket';
    stream.next();
    return null;
  }
};
