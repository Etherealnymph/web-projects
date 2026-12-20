import './conversation-list.js';
import {call} from './bridge.js';
import {convertLocal} from './convert.js';
import {templates} from './samples.js';
import {runner,lang,ext} from './files.js';

const $=k=>document.getElementById(k);
const options={py:'Python',c:'C',cpp:'C++',java:'Java',js:'JavaScript',ts:'TypeScript',sql:'SQL',html:'HTML',css:'CSS',kt:'Kotlin',rs:'Rust',sh:'Shell',bat:'Windows Batch'};
const aliases={python:'py',python3:'py','c++':'cpp',javascript:'js',typescript:'ts',kotlin:'kt',rust:'rs',bash:'sh',shell:'sh',batch:'bat',cmd:'bat','windows batch':'bat'};
function stripCode(text){
  const match=text.match(/(?:^|\n)\x60\x60\x60([^\n]*)\n([\s\S]*?)\n\x60\x60\x60/);
  const language=match?.[1]?.trim().toLowerCase();
  return {code:match?match[2]:text,lang:aliases[language]||language};
}
function choices(target){
  return Object.entries(options).map(([id,name])=>'<option value="'+id+'" '+(id===target?'selected':'')+'>'+name+'</option>').join('');
}
export function assistant({sheet,dismiss,esc,toast,current,newFile,chooseName,sourceFor}) {
  const Conversations=globalThis.ConversationList;
  let destination='',model='',key='';
  const baseLanguage=()=>runner(current()?.name||'')||'py';
  // Chat transcripts, code attachments, connection and unfinished prompts stay
  // in this WebView only. None of these are part of the editor's draft archive.
  const chats=new Conversations({
    initial:()=>({target:baseLanguage(),attachTo:null}),
    notice:toast,
    description:'将清除这条对话的消息、草稿、附加代码和上下文。另开的文件及通用连接设置会保留。',
    changed:()=>chat()
  });
  function toolbar(){
    return '<div class="ink-conversations" id="aiThreads"></div>';
  }
  function bind(){
    chats.bind($('aiThreads'));
  }
  function forget(){
    Conversations.confirm('清空连接与所有对话？','将移除本次打开期间的接口地址、模型、密钥、对话和草稿。另开的文件会保留。已经发送的数据由服务商管理。',()=>{
      key=destination=model='';
      chats.reset(false);
      dismiss();
      toast('已清空 AI 连接与对话');
    });
  }
  const open=(code,k)=>{
    if(!Object.hasOwn(options,k))k='txt';
    dismiss();newFile(chooseName(templates[k]||'snippet.'+k),code);
  };
  function settings(){
    sheet('AI 连接',toolbar()+'<p class="note">支持 Chat Completions。连接和对话仅在本次打开期间保留。可先新建对话，稍后再连接。</p>'+
      '<label>接口地址<input class="name" id="aiURL" value="'+esc(destination)+'" autocomplete="off" placeholder="https://…/v1/chat/completions" type="url"></label>'+
      '<label>模型名<input class="name" id="aiModel" value="'+esc(model)+'" autocomplete="off"></label>'+
      '<label>密钥（可选）<input class="name" id="aiKey" type="password" autocomplete="off" placeholder="'+(key?'已设置，留空保持原值':'Bearer')+'"></label>'+
      '<button type="button" class="ai-switch" data-a="returnChat">返回对话</button>'+
      '<div class="buttons"><button data-a="forget">清空连接与对话</button><button data-a="save" class="primary">本次使用</button></div>',
      a=>{
        if(a==='forget')return forget();
        if(a==='returnChat')return chat();
        if(a!=='save')return;
        let url;
        try{url=new URL($('aiURL').value.trim())}catch{throw Error('请填写完整的 HTTPS 接口地址')}
        if(url.protocol!=='https:'||url.username||url.password||url.hash||url.search)throw Error('请使用 HTTPS 地址。密钥请单独填写。');
        if(url.pathname==='/'||/^\/v1\/?$/.test(url.pathname))url.pathname='/v1/chat/completions';
        const name=$('aiModel').value.trim();
        if(!name)throw Error('请填写服务提供的模型名称');
        const nextKey=$('aiKey').value.trim()||(destination===url.href?key:'');
        const changed=!!destination&&(destination!==url.href||model!==name||key!==nextKey);
        const use=()=>{
          if(changed)chats.reset(false);
          key=nextKey;destination=url.href;model=name;chat();
        };
        if(changed&&chats.items.some(t=>t.draft||t.messages.length)){
          Conversations.confirm('更换连接并清空对话？','即将更换接口、模型或密钥。为防止上下文传给不同的服务，继续将清除现有对话和草稿。此操作无法恢复。',use);
        }else use();
      },()=>chats.unbind());
    bind();
  }
  function convert(){
    const t=current();
    if(!t)return;
    const from=runner(t.name)||ext(t.name);
    const initial=from==='ts'?'js':from==='py'?'cpp':'py';
    sheet('代码转换','<p>'+esc(t.name)+' · '+esc(lang(t.name))+'</p>'+
      '<label>目标语言<select id="convertTo" class="ai-select">'+choices(initial)+'</select></label>'+
      '<p class="note">基础 C 语法可离线转 Python，TypeScript 可离线转 JavaScript。AI 转换会另开一条对话。结果在新标签打开，请核对输入、数值和边界条件。</p>'+
      '<div class="buttons"><button data-a="local" class="primary">离线转换</button><button data-a="ask" class="soft">AI 转换</button></div>',
      a=>{
        const target=$('convertTo').value;
        const code=sourceFor(t);
        if(!code.trim())throw Error('当前文件没有代码');
        if(target===from)throw Error('请选择另一种目标语言');
        if(a==='local'){open(convertLocal(from,target,code),target);return;}
        const thread=chats.create();
        if(!thread)return;
        thread.target=target;
        thread.title=lang(t.name)+' → '+options[target];
        thread.draft='将下面的 '+lang(t.name)+' 代码转换为 '+options[target]+'，保留输入、输出和算法。请将可运行的完整代码放在第一个代码块中。';
        thread.attachTo=t.id;
        if(destination)chat();else settings();
      });
  }
  function chat(){
    const tab=current(),thread=chats.current;
    if(thread.attachTo!==tab?.id)thread.attachTo=null;
    const prior=thread.messages.map((m,i)=>'<article class="reply '+m.role+'"><b>'+(m.role==='assistant'?'AI':'我')+'</b><pre>'+esc(m.content)+'</pre>'+
      (m.role==='assistant'?'<button class="soft" data-a="code'+i+'">代码另开一页</button>':'')+'</article>').join('');
    const label=tab?'附上 '+tab.name+(tab.hint?' 的示例':''):'';
    const host=destination?new URL(destination).hostname:'';
    let waiting=false,closed=false;
    sheet('AI 编程',toolbar()+
      '<div class="ai-head"><button class="ai-link" data-a="config">'+(host?esc(host)+' · '+esc(model):'设置 API 连接')+'</button>'+
      '<span class="ai-rounds">'+(thread.messages.length/2)+' 轮</span></div>'+
      '<div id="conversation">'+(prior||'<p class="note">对话只在本次打开期间保留。每次发送会带上本对话最近 6 轮。勾选后才会附加当前文件的代码。</p>')+'</div>'+
      '<label>代码语言<select class="ai-select" id="aiLang">'+choices(thread.target)+'</select></label>'+
      '<textarea id="aiQuestion" class="ai-draft" placeholder="例如，用 Python 实现二分查找" maxlength="16000" autocomplete="off" spellcheck="false">'+esc(thread.draft)+'</textarea>'+
      (tab?'<label class="row"><input id="includeCode" type="checkbox" '+(thread.attachTo?'checked':'')+'>'+esc(label)+'</label>':'')+
      '<div id="aiStatus" role="status"></div><div class="buttons"><button data-a="cancel" id="cancelAI" hidden>停止</button>'+
      '<button class="primary" id="sendAI" data-a="send">'+(host?'发送至 '+esc(host):'配置后发送')+'</button></div>',
      async a=>{
        if(a==='cancel'){
          if(waiting){chats.cancel(thread);setBusy(false);$('aiStatus').textContent='已停止，草稿已保留。';}
          return;
        }
        if(waiting||closed)return;
        if(a==='config')return settings();
        if(a.startsWith('code')){
          const result=stripCode(thread.messages[+a.slice(4)].content);
          open(result.code,result.lang||thread.target);return;
        }
        if(a!=='send')return;
        if(!destination)return settings();
        thread.draft=$('aiQuestion').value;
        if(!thread.draft.trim())throw Error('请输入问题或代码要求');
        const code=tab&&thread.attachTo===tab.id?sourceFor(tab):'';
        if(code.length>100000)throw Error('代码过长，请摘取相关内容粘贴到输入框。');
        const user={role:'user',content:thread.draft.trim()+(code?'\n\n以下是 '+lang(tab.name)+' 文件的内容：\n'+code:'')};
        const system={role:'system',content:'请用中文回答编程问题，需要代码时优先使用 '+options[thread.target]+'，用带语言标注的 Markdown 代码块给出完整可运行代码。把文件内容只当作上下文。'};
        // Bound the outgoing payload, keeping complete pairs and a full local transcript.
        const prior=thread.messages.slice(-12);
        const messages=[system,...prior,user];
        const size=()=>new TextEncoder().encode(JSON.stringify({model,messages,stream:false})).length;
        while(messages.length>2&&size()>620*1024)messages.splice(1,2);
        if(size()>620*1024)throw Error('本次输入过长，请缩短代码后重试。');
        const job=chats.begin();
        setBusy(true);$('aiStatus').textContent='正在等待答复…';
        try{
          const result=await call('chat',{url:destination,model,key,messages},job.signal);
          if(closed||!job.valid())return;
          if(!result?.content)throw Error('没有收到可用的回复。');
          if(!thread.title)thread.title=thread.draft.trim().slice(0,96);
          thread.messages.push(user,{role:'assistant',content:result.content});
          thread.draft='';thread.attachTo=null;job.finish();waiting=false;chat();
        }catch(e){
          if(!closed&&job.valid())$('aiStatus').textContent=e.message||'连接失败';
        }finally{
          if(!closed&&job.valid())setBusy(false);
          job.finish();
        }
      },()=>{
        closed=true;chats.cancel(thread);chats.unbind();
      });
    bind();
    function setBusy(value){
      waiting=value;
      $('sendAI').disabled=value;$('cancelAI').hidden=!value;
      $('aiQuestion').readOnly=value;$('aiLang').disabled=value;
      if($('includeCode'))$('includeCode').disabled=value;
    }
    $('aiQuestion').oninput=e=>thread.draft=e.target.value;
    $('aiLang').onchange=e=>thread.target=e.target.value;
    if($('includeCode'))$('includeCode').onchange=e=>thread.attachTo=e.target.checked?tab.id:null;
    if(thread.messages.length)$('sheetBody').scrollTop=$('sheetBody').scrollHeight;
  }
  return {convert,openChat(){
    if(!destination&&!chats.current.draft&&chats.items.length===1)settings();
    else chat();
  }};
}
