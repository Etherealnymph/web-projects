// Shared, tab-local conversation controls. No automatic storage, network or HTML from model output.
(function(scope){
  'use strict';
  let question=null;
  const make=(tag,cls,caption)=>{
    const e=document.createElement(tag);
    if(cls)e.className=cls;
    if(caption!=null)e.textContent=caption;
    return e;
  };
  function button(cls,caption){
    const b=make('button',cls,caption);
    b.type='button';
    return b;
  }
  function confirmRemoval(title,body,commit){
    if(question)return;
    const d=make('dialog','conversation-confirm');
    d.setAttribute('aria-labelledby','conversation-prompt-title');
    d.setAttribute('aria-describedby','conversation-prompt-note');
    d.setAttribute('role','alertdialog');
    const heading=make('h3','',title);
    heading.id='conversation-prompt-title';
    const note=make('p','',body);
    note.id='conversation-prompt-note';
    const footer=make('div','conversation-buttons');
    const cancel=button('conversation-keep','取消');
    const remove=button('conversation-remove','彻底删除');
    cancel.autofocus=true;
    footer.append(cancel,remove);
    d.append(heading,note,footer);
    document.body.append(d);
    const answer=yes=>{
      if(question!==close)return;
      question=null;
      if(d.open)d.close();
      d.remove();
      if(yes)commit();
    };
    const close=()=>answer(false);
    question=close;
    d.addEventListener('cancel',e=>{e.preventDefault();close();});
    d.addEventListener('close',close);
    d.addEventListener('click',e=>e.stopPropagation());
    d.addEventListener('keydown',e=>{
      e.stopPropagation();
      if(e.key==='Escape'){e.preventDefault();close();}
    });
    cancel.onclick=close;
    remove.onclick=()=>answer(true);
    d.showModal();
    cancel.focus({preventScroll:true});
  }
  class ConversationList {
    static get confirming(){return !!question;}
    static cancelConfirmation(){if(!question)return false;question();return true;}
    static confirm(title,note,action){confirmRemoval(title,note,action);}
    constructor(options={}){
      this.options=options;
      this.items=[];
      this.index=0;
      this.current=this.blank();
      this.root=null;
    }
    blank(){
      const item={id:++this.index,messages:[],draft:'',title:'',job:null,...this.options.initial?.()};
      this.items.push(item);
      return item;
    }
    label(item){
      const text=Array.from(String(item.title||'').replace(/\s+/g,' ').trim());
      return '对话 '+item.id+(text.length?' · '+text.slice(0,20).join('')+(text.length>20?'…':''):'');
    }
    begin(){
      this.cancel();
      const item=this.current;
      const controller=new AbortController();
      item.job=controller;
      const valid=()=>this.current===item && item.job===controller && !controller.signal.aborted;
      return {
        signal:controller.signal, valid,
        finish(){if(item.job===controller)item.job=null;},
        abort(){if(item.job===controller)item.job=null;controller.abort();}
      };
    }
    cancel(item=this.current){
      const job=item.job;
      item.job=null;
      job?.abort();
    }
    leave(kind){
      this.cancel();
      this.options.leaving?.(this.current,kind);
    }
    changed(kind){
      this.refresh();
      this.options.changed?.(this.current,kind);
    }
    create(){
      if(this.items.length>=(this.options.limit||24)){
        this.options.notice?.('对话数已达上限，请先删除不需要的对话。');
        return null;
      }
      this.leave('create');
      this.current=this.blank();
      this.changed('create');
      return this.current;
    }
    select(id){
      const to=this.items.find(item=>item.id===Number(id));
      if(!to||to===this.current)return;
      this.leave('select');
      this.current=to;
      this.changed('select');
    }
    dispose(item){
      this.cancel(item);
      this.options.dispose?.(item);
      // Also clear records that an already queued callback could still reference.
      for(const m of item.messages){
        if(typeof m==='object'&&m)for(const k of Object.keys(m))m[k]=null;
      }
      item.messages.length=0;
      for(const k of Object.keys(item))if(k!=='messages')delete item[k];
    }
    erase(id){
      const at=this.items.findIndex(item=>item.id===Number(id));
      if(at<0)return;
      const victim=this.items[at],active=victim===this.current;
      if(active)this.leave('delete');
      this.items.splice(at,1);
      this.dispose(victim);
      if(active)this.current=this.items[at]||this.items[at-1]||this.blank();
      if(active)this.changed('delete');else this.refresh();
      this.options.notice?.('已删除该对话的本地记录');
    }
    reset(notify=true){
      this.leave('reset');
      for(const item of this.items)this.dispose(item);
      this.items.length=0;
      this.current=this.blank();
      if(notify)this.changed('reset');else this.refresh();
    }
    requestDelete(){
      const id=this.current.id;
      const details=this.options.description||'将移除本地消息、草稿和上下文。';
      confirmRemoval('删除对话 '+id+'？',details+' 如有正在进行的请求，将一并停止。服务商已接收的数据需在服务端管理。删除后无法恢复。',()=>{
        if(this.current.id===id)this.erase(id);
      });
    }
    bind(root){
      this.root=root;
      root.classList.add('conversation-bar');
      const list=make('select','conversation-picker');
      list.setAttribute('aria-label','切换对话');
      list.autocomplete='off';
      list.onchange=()=>this.select(list.value);
      const add=button('conversation-new','新建对话');
      const remove=button('conversation-delete','删除对话');
      add.onclick=()=>this.create();
      remove.onclick=()=>this.requestDelete();
      root.replaceChildren(list,add,remove);
      this.refresh();
    }
    unbind(){
      this.root?.replaceChildren();
      this.root=null;
    }
    refresh(){
      const select=this.root?.querySelector('.conversation-picker');
      if(!select)return;
      select.replaceChildren(...this.items.map(item=>new Option(this.label(item),String(item.id))));
      select.value=String(this.current.id);
    }
  }
  scope.ConversationList=ConversationList;
})(globalThis);
