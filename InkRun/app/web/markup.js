// Same delimiter boundaries in CodeMirror and markdown-it. A Han character
// may touch punctuation inside a mark, as in 正文==**重点**==结束.
const word=/[a-z0-9_]/i;
const space=s=>!s||/\s/.test(s);
export function boundaries(left,right){
  if(word.test(left)&&word.test(right))return {open:false,close:false};
  return {open:!space(right),close:!space(left)};
}

// Use markdown-it's delimiter stack. It handles nesting, escaped characters,
// links and code spans before we turn matched tokens into semantic markup.
export function pairedMarkup(md){
  const tags={61:'mark',43:'ins'};
  md.inline.ruler.before('emphasis','ink-pairs',(state,silent)=>{
    const pos=state.pos,marker=state.src.charCodeAt(pos);
    if(silent||!tags[marker]||state.src.charCodeAt(pos+1)!==marker)return false;
    let end=pos+2;
    while(end<state.posMax&&state.src.charCodeAt(end)===marker)end++;
    const token=state.push('text','',0);
    token.content=state.src.slice(pos,end);
    if(end===pos+2){
      const sides=boundaries(state.src[pos-1],state.src[end]);
      state.delimiters.push({marker,token:state.tokens.length-1,end:-1,...sides});
    }
    state.pos=end;
    return true;
  });
  md.inline.ruler2.before('emphasis','ink-pairs',state=>{
    function resolve(pairs){
      for(const pair of pairs){
        const tag=tags[pair.marker];
        if(!tag||pair.end<0)continue;
        const first=state.tokens[pair.token],last=state.tokens[pairs[pair.end].token];
        Object.assign(first,{type:tag+'_open',tag,nesting:1,markup:first.content,content:''});
        Object.assign(last,{type:tag+'_close',tag,nesting:-1,markup:last.content,content:''});
      }
    }
    resolve(state.delimiters);
    for(const meta of state.tokens_meta)if(meta?.delimiters)resolve(meta.delimiters);
  });
}
