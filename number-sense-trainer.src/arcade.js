/* Mountain trail, repeatable drills, daily route and review. */
(() => {
  'use strict';
  const A=window.NSApp,P=window.Puzzles,{$,now}=A;
  const board=$('#panel-arcade');
  const names={cards:'24 点',line:'数轴定位',rush:'心算冲刺',trail:'山径闯关',daily:'每日挑战',review:'错题重练'};
  const runs=new Map();
  let s=null;
  function button(text,fn,cls='btn'){
    const b=A.el('button',cls,text);
    b.type='button';
    b.onclick=()=>{if(A.running)fn(b)};
    return b;
  }
  const add=(...children)=>board.append(...children);
  function row(...children){
    const n=A.el('div','game-row');n.append(...children);return n;
  }
  const text=(v,c='caption')=>A.el('p',c,v);
  function cardPrompt(q){return q.values.join(' · ')}
  function prompt(q){return q.kind==='cards'?cardPrompt(q):q.expr}
  function sceneTitle(){
    if(s.type==='trail')return '第 '+(s.level+1)+' 关 · '+P.stages[s.level];
    return names[s.type];
  }
  function header(){
    const q=s.q;
    const hints={
      cards:'依次点一张牌、一个运算符、另一张牌，凑出 24',
      line:'把标记放在数值对应的位置，误差不超过全长的 8%',
      choice:'选出正确答案，也可以按数字键',
      classic:'还原这个小数的原式，不能使用小数点',
      estimate:'估计式子的数值，相对误差不超过 3%'
    };
    A.banner(sceneTitle(),q.kind==='cards'?'凑出 24':q.expr,hints[q.kind],
      s.index+1,s.type==='rush'?0:s.list.length,'0 秒',s.score,s.streak);
    if(s.type==='rush')$('#qProgress').textContent='已答 '+s.index+' 题';
    if(!s.done)showClock();
  }
  function showClock(){
    const seconds=s.type==='rush'?Math.max(0,(s.until-now())/1000):((s.finishedAt??now())-s.start)/1000;
    $('#qTimer').textContent=seconds.toFixed(1)+' 秒';
    if(s.type==='rush'){
      $('#qTimer').classList.toggle('urgent',seconds<=5);
      const n=Math.ceil(seconds);
      if(n<=5 && n>0 && n!==s.last){s.last=n;A.sfx.tick()}
      const bar=board.querySelector('.timer-bar i');
      if(bar)bar.style.width=100*seconds/s.duration+'%';
    }
  }
  function intro(type){
    if(type==='trail'){map();return}
    if(type==='rush'){
      A.banner('心算冲刺','准备好了吗？','四选一，连击越高，每题加分越多',0,0,'待开始');
      add(text('选择一局的时间。答对加分，答错会中断连击。','lead'));
      add(row(...[30,60,90].map(n=>button(n+' 秒',()=>start('rush',n),'btn '+(n===60?'primary':'')))));
      add(text('键盘按 1 – 4 选择，按 P 暂停。','caption center'));return;
    }
    start(type);
  }
  function map(){
    board.replaceChildren();s=null;
    const trail=runs.get('trail');
    if(trail&&!trail.done)trail.mapAt??=now();
    const stars=A.profile.stars,total=stars.reduce((v,n)=>v+n,0);
    A.banner('山径闯关','十二站登顶','每站 5 题，答对 3 题解锁下一站。可重复挑战。',0,0,total+' / 36 ★');
    const grid=A.el('div','route');
    P.stages.forEach((v,i)=>{
      const n=stars[i]||0;
      const resume=trail&&!trail.done&&trail.level===i;
      const b=button('',()=>resume?restore(trail):start('trail',i),'stop'+(n?' cleared':''));
      b.disabled=i>0&&!stars[i-1];
      b.append(A.el('small','',String(i+1).padStart(2,'0')),A.el('strong','',v),A.el('span','',b.disabled?'未解锁':'★'.repeat(n)+'☆'.repeat(3-n)));
      grid.append(b);
    });
    add(grid);
    if(trail&&!trail.done)add(row(button('继续第 '+(trail.level+1)+' 关',()=>restore(trail),'btn primary')));
  }
  function start(type,arg){
    let list,level=arg||0,seed;
    if(type==='daily'){
      seed=A.dayKey();list=P.expedition(6,'daily:'+seed);
    }else if(type==='trail'){
      seed='route:'+level;list=P.expedition(level,seed);
    }else if(type==='review'){
      list=A.profile.mistakes.slice(0,10);
      if(!list.length){
        s=null;board.replaceChildren();
        A.banner('错题重练','没有待复习的题','做错或看过答案的题会自动收录在这里',0,0,'练习');
        add(row(button('返回原式还原',()=>A.setMode('classic'),'btn primary'),button('去闯关',()=>A.setMode('trail','map'))));
        return;
      }
    }else if(type==='rush')list=[];
    else{
      list=[];
      while(list.length<6){
        const q=P[type](Math.random,1+Math.floor(list.length/2));
        if(!list.some(t=>prompt(q)===prompt(t)))list.push(q);
      }
    }
    s={type,level,seed,list,duration:arg,until:now()+1000*arg,index:0,score:0,right:0,streak:0,best:0,view:document.createDocumentFragment()};
    runs.set(type,s);next();
  }
  function restore(run){
    s=run;
    if(s.mapAt!=null){if(!s.locked)s.start+=now()-s.mapAt;s.mapAt=null}
    if(s.done){summary();return}
    board.replaceChildren(s.view);header();
  }
  function detach(){
    if(s && !s.done && board.childNodes.length)s.view.replaceChildren(...board.childNodes);
  }
  function enter(mode,action){
    const type=action==='map'?'trail':action||mode;
    if(s && s.type===type&&!action && !s.done){header();return}
    detach();s=null;board.replaceChildren();
    const old=runs.get(type);
    if(action==='map')map();
    else if(old&&!old.done&&(type!=='daily'||old.seed===A.dayKey()))restore(old);
    else if(type==='daily'||type==='review')start(type);
    else intro(type);
  }
  function next(){
    if(s.type!=='rush'&&s.index>=s.list.length){s.done=true;complete();return}
    s.locked=false;s.start=now();s.finishedAt=null;s.hints=0;s.advanceAt=0;
    if(s.type==='rush'){
      let q;
      do{q=P.choice(Math.random,'math',Math.min(4,1+Math.floor(s.index/5)))}while(q.expr===s.q?.expr);
      s.q=q;
    }else s.q=s.list[s.index];
    board.replaceChildren();
    if(s.type==='rush'){
      const bar=A.el('div','timer-bar');bar.append(A.el('i'));add(bar);
    }
    const funcs={cards:drawCards,line:drawLine,choice:drawChoice,classic:drawInput,estimate:drawInput};
    funcs[s.q.kind]();header();
    if(s.type!=='rush')A.showQuestion();
    if(s.type==='trail')add(row(button('返回闯关地图',()=>{detach();map()},'plain')));
  }
  function drawCards(){
    const q=s.q,deck=A.el('div','deck'),ops=A.el('div','ops'),clue=text('','clue');
    const history=[P.numbers(q.values)];
    let selected=-1,op='';
    function state(){return history[history.length-1]}
    function draw(){
      const hand=state();
      deck.replaceChildren();
      hand.forEach((v,i)=>{
        const b=button('',()=>{
          if(selected<0 || !op || selected===i){
            selected=i===selected?-1:i;op='';A.sfx.type();draw();return;
          }
          const result=P.combine(hand[selected],v,op);
          if(!result){A.toast('除数不能为 0','bad');return}
          const rest=hand.filter((_,j)=>j!==i&&j!==selected);
          history.push([...rest,result]);selected=-1;op='';clue.textContent='';
          draw();
          deck.lastElementChild.classList.add('combined');
          if(rest.length)A.sfx.move();
          if(!rest.length){
            if(result.n===24*result.d)settle(true,result.expr,'四张牌全部用上，结果是 24。',Math.max(60,150-30*s.hints));
            else{clue.textContent='结果是 '+result.label+'。可以撤销，换一种组合。';A.sfx.bad()}
          }
        },'number-card'+(i===selected?' selected':''));
        b.dataset.value=v.label;
        b.append(A.el('strong','',v.label),A.el('small','',v.expr===v.label?'数牌 '+(i+1):v.expr));
        b.setAttribute('aria-pressed',String(i===selected));deck.append(b);
      });
      ops.replaceChildren();
      for(const mark of ['+','−','×','÷']){
        const b=button(mark,()=>{op=op===mark?'':mark;A.sfx.click();draw()},'operator'+(mark===op?' selected':''));
        b.disabled=selected<0||hand.length<2;ops.append(b);
      }
      undo.disabled=history.length<=1;
    }
    function rollback(reset){
      if(history.length>1)history.splice(reset?1:history.length-1);
      selected=-1;op='';clue.textContent='';draw();A.sfx.click();
    }
    const undo=button('撤销',()=>rollback(false));
    const clueBtn=button('提示一步',()=>{
      const sol=P.solve(state());
      if(sol){s.hints++;clue.textContent=sol.moves[0].label+'　（提示扣 30 分，最低 60 分）'}
      else clue.textContent='这组数无法得到 24，请撤销或重置。';
      A.sfx.hint();
    });
    add(deck,ops,clue,row(undo,button('重置',()=>rollback(true)),clueBtn,button('看解法',()=>settle(false,'看解法',q.answer+' = 24',0))));
    draw();
  }
  function drawChoice(){
    const q=s.q;
    const box=A.el('div','choices');
    q.options.forEach((label,i)=>{
      const b=button('',()=>{
        const ok=label===q.answer;
        for(const [j,child] of Array.from(box.children).entries()){
          if(q.options[j]===q.answer)child.classList.add('correct');
          else if(j===i)child.classList.add('wrong');
        }
        settle(ok,label,'答案是 '+q.answer+'。'+q.note,ok?100+Math.min(5,s.streak)*10:0);
      },'choice');
      b.append(A.el('kbd','',String(i+1)),A.el('b','',label));box.append(b);
    });
    add(box);
    if(s.type==='rush')add(row(button('提前结算',()=>{s.done=true;complete()},'plain end-early')));
  }
  function drawLine(){
    const q=s.q;
    const line=A.el('div','axis');
    const label=A.el('div','axis-number');
    const range=A.el('input');range.type='range';range.min=0;range.max=1000;range.value=500;range.setAttribute('aria-label','数轴位置');
    const ticks=A.el('div','ticks');
    for(let i=0;i<=4;i++)ticks.append(A.el('span','',String(+(q.min+(q.max-q.min)*i/4).toFixed(3))));
    const update=()=>{label.textContent='我的落点　'+P.pinpoint(q,+range.value/1000).value.toFixed(3)};
    range.oninput=update;range.onchange=()=>A.sfx.type();update();line.append(label,range,ticks);
    const submit=button('确认位置',()=>{
      const r=P.pinpoint(q,+range.value/1000),pin=A.el('i','pin');
      pin.style.left=100*(q.truth-q.min)/(q.max-q.min)+'%';ticks.append(pin);
      settle(r.ok,String(+r.value.toFixed(4)),'黄色标记为正确位置 '+(+q.truth.toFixed(5))+'，偏差占全长 '+(r.error*100).toFixed(2)+'%。',r.score);
    },'btn primary');
    add(line,row(button('向左微调',()=>{range.stepDown();update()}),submit,button('向右微调',()=>{range.stepUp();update()})));
  }
  function drawInput(){
    const q=s.q,inp=A.el('input');
    inp.placeholder=q.kind==='classic'?'请输入原式，支持 pi 和 sqrt(2)':'请输入估计值';
    inp.setAttribute('aria-label',inp.placeholder);
    function submit(){
      const value=inp.value.trim();
      let ok,note;
      if(q.kind==='classic'){
        const ans=A.checkAnswer(value);
        if(!ans.ok){A.toast(ans.msg,'bad');return}
        const truth=window.NS.tryEvaluate(q.answer);
        ok=truth.ok&&window.NS.judge(ans.value,truth.value,(q.expr.split('.')[1]||'').length).matchRound;
        note='参考原式　'+q.answer;
      }else{
        if(!value||!Number.isFinite(+value)){A.toast('请输入数值','bad');return}
        ok=window.NS.estimateScore(+value,q.truth).score>=55;note='真实值　'+q.truth.toPrecision(8);
      }
      settle(ok,value,note,ok?100:0);
    }
    inp.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();submit()}};
    const box=row(inp,button('提交',submit,'btn primary'));box.className='answer-row';add(box);
  }
  function settle(ok,user,note,points){
    if(s.locked||!A.running||s.done)return;
    if(s.type==='rush'&&now()>=s.until){s.done=true;complete();return}
    s.locked=true;s.finishedAt=now();s.score+=points;
    if(ok)s.right++;
    s.streak=ok?s.streak+1:0;s.best=Math.max(s.streak,s.best);
    const q=s.q;
    if(s.type==='review'&&ok){
      const key=JSON.stringify(q);
      A.profile.mistakes=A.profile.mistakes.filter(m=>JSON.stringify(m)!==key);
      A.profile.recovered=(A.profile.recovered||0)+1;
    }
    header();
    A.pushLog({mode:s.type,tierName:sceneTitle(),shown:prompt(q),target:q.answer||String(+q.truth.toFixed(6)),
      userExpr:user,ok,score:points,seconds:(s.finishedAt-s.start)/1000,streak:s.streak,wrongs:ok?0:1,question:q});
    (ok?A.sfx.good:A.sfx.bad)(s.streak);
    if(ok&&(q.kind==='cards'||s.streak===3))A.burst();
    board.querySelectorAll('input,button').forEach(b=>b.disabled=true);
    const feedback=A.el('div','fb '+(ok?'good':'bad'));feedback.setAttribute('role','status');
    feedback.append(A.el('div','fb-title',(ok?'答对了':'再试试')+'　+'+points+' 分'),text(note));
    if(s.type==='rush')s.advanceAt=now()+(ok?480:1150);
    else feedback.append(button(s.index===s.list.length-1?'查看成绩':'下一题　→',advance,'btn primary'));
    add(feedback);
  }
  function advance(){
    if(!s.locked||s.done)return;
    s.index++;next();
  }
  function complete(){
    if(s.completed)return;
    s.completed=true;s.done=true;
    if(s.type==='trail'){
      const stars=Math.max(0,s.right-2);
      A.profile.stars[s.level]=Math.max(stars,A.profile.stars[s.level]||0);
      // Sparse arrays must remain numeric when exported to JSON.
      for(let i=0;i<=s.level;i++)A.profile.stars[i]??=0;
    }
    if(s.type==='daily'&&A.profile.daily!==s.seed){
      A.profile.daily=s.seed;
      if(s.right>=3){s.bonus=150;A.S.totalScore+=150}
    }
    A.saveProfile();A.refreshHud();A.checkAwards();summary();
    if(s.right>=(s.type==='trail'?3:1)){A.sfx.win();A.burst()}else A.sfx.hint();
  }
  function summary(){
    const run=s;
    $('#qTimer').classList.remove('urgent');
    const amount=s.type==='rush'?s.index+Number(!!s.locked):s.list.length;
    const stars=Math.max(0,s.right-2);
    const route=s.type==='trail',daily=s.type==='daily';
    const title=route?(stars?'通过第 '+(s.level+1)+' 关':'再接再厉'):sceneTitle()+' · 结算';
    A.banner(title,s.score+' 分','答对 '+s.right+' / '+amount+' 题　·　最高连击 '+s.best,0,0,'已结束',s.score,s.streak);
    board.replaceChildren();
    if(route)add(text('★'.repeat(stars)+'☆'.repeat(3-stars),'stars'));
    if(route&&!stars)add(text('本关答对 3 题即可过关，重试时题目不变。','caption center'));
    if(daily)add(text(s.bonus?'首轮达标，额外获得 150 XP。':'今日挑战已完成。明天再来领取新题！','caption center'));
    if(s.type==='review')add(text('本轮复习结束，错题本还剩 '+A.profile.mistakes.length+' 题。','caption center'));
    const again=button(s.type==='review'?'继续复习':'再来一局',()=>start(run.type,run.level),'btn primary');
    const rank=button('记入排行榜',b=>{b.disabled=!!s.score;A.submitRank(s.score,sceneTitle(),s.right+'/'+amount+' 正确')});
    const controls=row(again,rank);
    if(route){
      controls.append(button('闯关地图',map));
      if(stars&&s.level<11)controls.prepend(button('下一关',()=>start('trail',run.level+1),'btn primary'));
    }
    if(s.type==='rush')controls.append(button('换个时长',()=>{board.replaceChildren();s=null;intro('rush')}));
    add(controls);
  }
  function tick(){
    if(!s||s.done||s.type!=='rush'&&s.locked)return;
    showClock();
    if(s.type==='rush'){
      if(now()>=s.until){s.done=true;complete()}
      else if(s.advanceAt&&now()>=s.advanceAt)advance();
    }
  }
  document.addEventListener('keydown',e=>{
    if(!s||s.done||!A.running||e.repeat||!board.classList.contains('active')||e.target.matches('input,textarea,select'))return;
    if(s.locked && s.type!=='rush' && e.key==='Enter' && !e.target.matches('button')){e.preventDefault();advance();return}
    if(!s.locked && s.q.kind==='choice'&&/^[1-4]$/.test(e.key)){
      e.preventDefault();board.querySelectorAll('.choice')[+e.key-1]?.click();
    }
  });
  window.Arcade={enter,tick,reset(){s=null;runs.clear();board.replaceChildren()}};
})();
