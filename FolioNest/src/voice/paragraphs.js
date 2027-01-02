// Store offsets in the rendered text, not in raw Markdown or a search
// result. Repeated paragraphs and inline emphasis keep distinct positions.
const blocks='p,h1,h2,h3,h4,h5,h6,li,pre,td,th,figcaption,blockquote,.shape>div,.slideNotes,.textLayer span';
export function paragraphs(root,selection){
  const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT|NodeFilter.SHOW_ELEMENT);
  const rows=[];
  let body='',node,row;
  while((node=walker.nextNode())){
    if(node.nodeName==='BR'&&row){
      if(row.pdf)row=null;
      else body+='\n';
      continue;
    }
    if(node.nodeType!==3||node.parentElement.closest('svg,button,[hidden],.pageLoading,.warn'))continue;
    const el=node.parentElement.closest(blocks);
    if(!el||!root.contains(el))continue;
    if(selection&&!selection.intersectsNode(node))continue;
    const from=selection?.startContainer===node?selection.startOffset:0;
    const to=selection?.endContainer===node?selection.endOffset:node.length;
    const chunk=node.data.slice(from,to);
    if(!chunk||(!chunk.trim()&&row?.el!==el))continue;
    // PDF.js may create a span per word. Keep each line together so the
    // speech engine never inserts paragraph pauses between adjacent words.
    const pdf=!!el.closest('.textLayer');
    if(row?.el!==el&&!(pdf&&row?.pdf)){
      if(rows.length)body+=pdf?'\n':'\n\n';
      rows.push(row={el,pdf,start:body.length,nodes:[]});
    }
    row.nodes.push({node,el,from,to,at:body.length});
    body+=chunk;
  }
  function glyph(item,at){
    const range=document.createRange();
    const i=Math.min(item.to-1,item.from+Math.max(0,at-item.at));
    range.setStart(item.node,i);
    range.setEnd(item.node,i+1);
    return range.getBoundingClientRect();
  }
  function locate(at){
    let lo=0,hi=rows.length;
    while(lo<hi){
      const mid=(lo+hi)>>1;
      if(rows[mid].start<=at)lo=mid+1;else hi=mid;
    }
    const r=rows[lo-1];
    if(!r)return;
    let j=0;
    while(j+1<r.nodes.length&&r.nodes[j+1].at<=at)j++;
    return {el:r.el,line:r.pdf?r.nodes.map(n=>n.el):[r.el],rect:glyph(r.nodes[j],at)};
  }
  // A single paragraph can span several screens or CSS columns. Find the
  // first visible glyph without measuring every character in a long chapter.
  function visible(viewport,chosen){
    const box=viewport.getBoundingClientRect();
    const inside=r=>r.bottom>box.top+2&&r.top<box.bottom&&r.right>box.left+1&&r.left<box.right-1;
    const before=r=>r.right<=box.left+1||r.bottom<=box.top+2;
    for(const r of rows){
      if(chosen&&r.el!==chosen&&!chosen.contains(r.el))continue;
      if(!r.pdf&&!Array.from(r.el.getClientRects()).some(inside))continue;
      for(const item of r.nodes){
        const range=document.createRange();
        range.selectNodeContents(item.node);
        if(!Array.from(range.getClientRects()).some(inside))continue;
        let lo=item.at,hi=lo+item.to-item.from;
        while(lo<hi){
          const mid=(lo+hi)>>1;
          if(before(glyph(item,mid)))lo=mid+1;else hi=mid;
        }
        if(/[\udc00-\udfff]/.test(body[lo]))lo--;
        // Avoid reading the tail of a word broken by automatic wrapping.
        while(lo>r.start&&/[a-z]/i.test(body[lo]||'')&&/[a-z]/i.test(body[lo-1]))lo--;
        return lo;
      }
    }
    return chosen?visible(viewport):null;
  }
  return {text:body,visible,locate,root};
}

export function selectedRange(root){
  const picked=getSelection();
  if(!picked?.rangeCount||picked.isCollapsed||!picked.toString().trim())return;
  const range=picked.getRangeAt(0);
  if(root?.contains(range.commonAncestorContainer))return range.cloneRange();
}
