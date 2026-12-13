/* Timed comparison and estimation share a resumable round lifecycle. */
(() => {
  'use strict';
  const A=window.NSApp,N=window.NS,{$,esc,now}=A;
  const sessions={};
  const labels={compare:'比大小',estimate:'估数挑战'};
  const line=(name,text)=>'<div class="fb-line"><span>'+esc(name)+'</span><b class="v">'+esc(text)+'</b></div>';
  function enter(mode){
    if(!sessions[mode]){
      sessions[mode]={mode,round:0,total:mode==='compare'?10:8,score:0,right:0,streak:0,best:0};
      next(sessions[mode]);
    }else header(sessions[mode]);
  }
  function header(s){
    const cmp=s.mode==='compare',prefix=cmp?'#cmp':'#est';
    $(prefix+'Progress').textContent='第 '+s.round+' / '+s.total+' 题';
    $(prefix+'Score').textContent='本局 '+s.score+' 分';
    A.banner(labels[s.mode],s.end?'本局完成':cmp?'哪个更大？':s.q.display,
      s.end?'答对 '+s.right+' 题':cmp?'15 秒内选出较大的数，支持键盘左右键':'估计这个式子的值，相对误差越小得分越高',
      s.round,s.total,'0.0 秒',s.score,s.streak);
    timer(s);
  }
  function timer(s){
    const elapsed=s.elapsed??(now()-s.start)/1000;
    const left=Math.max(0,15-elapsed);
    const cmp=s.mode==='compare';
    $('#qTimer').textContent=(cmp?left:elapsed).toFixed(1)+' 秒';
    if(cmp)$('#cmpTimerBar').style.width=(left/15*100)+'%';
    if(!s.locked&&cmp){
      if(left<=0){answer(s,null);return}
      if(left<3 && Math.ceil(left)!==s.warning){s.warning=Math.ceil(left);A.sfx.tick()}
    }
  }
  function next(s){
    if(s.round>=s.total){summary(s);return}
    s.round++;s.start=now();s.elapsed=null;s.locked=false;s.warning=0;s.nextAt=null;
    const cmp=s.mode==='compare';
    s.q=cmp?N.makeComparePair():N.makeEstimateTarget();
    s.box=$(cmp?'#cmpFeedback':'#estFeedback');s.box.innerHTML='';
    if(cmp){
      for(const side of ['Left','Right']){
        const b=$('#cmp'+side);b.disabled=false;b.className='duel-side';
        b.querySelector('.duel-expr').textContent=s.q[side.toLowerCase()].display;
      }
    }else{
      $('#estExpr').textContent=s.q.display;
      $('#estInput').value='';$('#estInput').disabled=false;
      $('#estSubmit').disabled=false;
      if(!matchMedia('(pointer:coarse)').matches)$('#estInput').focus({preventScroll:true});
    }
    header(s);
  }
  function answer(s,side){
    if(!s||s.locked||!A.running||s.mode!==A.S.mode)return;
    const cmp=s.mode==='compare',q=s.q,seconds=(now()-s.start)/1000;
    let ok,gain,userExpr,shown,target,detail,title,question;
    if(cmp){
      if(seconds>=15)side=null;
      ok=side===q.bigger;
      gain=ok?60+Math.round(Math.max(0,15-seconds)/15*40):0;
      for(const k of ['Left','Right']){
        const b=$('#cmp'+k);b.disabled=true;
        if(q.bigger===k.toLowerCase())b.classList.add('correct');
        else if(side===k.toLowerCase())b.classList.add('wrong');
      }
      title=!side?'时间到':ok?'答对了':'再看一眼';
      shown=q.left.display+' vs '+q.right.display;target=q[q.bigger].display;
      userExpr=side?q[side].display:'超时';
      detail=line(q.left.display,N.formatPrecise(q.left.value,10))+line(q.right.display,N.formatPrecise(q.right.value,10))+
        line('倍数关系','较大者约为较小者的 '+(Math.max(q.left.value,q.right.value)/Math.min(q.left.value,q.right.value)).toFixed(3)+' 倍');
      question={kind:'choice',expr:'哪个更大？',options:[q.left.display,q.right.display],answer:target,
        note:[q.left,q.right].map(v=>v.display+' ≈ '+N.formatPrecise(v.value,7)).join('，')};
    }else{
      const raw=$('#estInput').value.trim();
      if(!/^-?(?:\d+\.?\d*|\.\d+)$/.test(raw)||!Number.isFinite(+raw)){A.toast('请输入一个有限数值，可以用小数','bad');return}
      const value=q.value,res=N.estimateScore(+raw,value);
      ok=res.score>=55;gain=res.score;title=res.grade;
      shown=q.display;target=N.formatPrecise(value,12);userExpr=raw;
      detail=line('你的估计',raw)+line('真实值',target)+line('相对误差',(res.rel*100).toFixed(3)+'%')+
        line('调整方向',+raw===value?'正好':+raw<value?'偏小，向上调':'偏大，向下调');
      question={kind:'estimate',expr:q.display,truth:value};
      $('#estInput').disabled=true;$('#estSubmit').disabled=true;
    }
    s.elapsed=seconds;s.locked=true;s.score+=gain;s.best=Math.max(s.best,gain);
    s.streak=ok?s.streak+1:0;if(ok)s.right++;
    (ok?A.sfx.good:A.sfx.bad)(s.streak);
    if(ok&&s.streak%3===0)A.burst();
    header(s);
    A.pushLog({mode:s.mode,tierName:labels[s.mode],shown,target,userExpr,ok,score:gain,seconds,question,streak:s.streak,wrongs:ok?0:1});
    s.box.innerHTML='<div class="fb '+(ok?'good':'bad')+'"><div class="fb-title">'+esc(title)+'　+'+gain+'</div>'+detail+
      '<div class="fb-actions"><button class="btn primary">'+(s.round===s.total?'查看成绩':'下一题')+' <kbd>Enter</kbd></button></div></div>';
    s.box.querySelector('button').onclick=()=>next(s);
    if(A.profile.advance)s.nextAt=now()+(cmp?2800:3800);
  }
  function summary(s){
    if(s.end)return;
    s.end=true;s.nextAt=null;header(s);
    if(s.right){A.sfx.win();A.burst()}else A.sfx.hint();
    s.box.innerHTML='<div class="fb good"><div class="fb-title">'+labels[s.mode]+' · 本局 '+s.score+' 分</div>'+
      line('答对',s.right+' / '+s.total)+line('单题最高',s.best+' 分')+
      '<div class="fb-actions"><button class="btn primary">再来一局</button><button class="btn">记入排行榜</button></div></div>';
    const [again,rank]=s.box.querySelectorAll('button');
    again.onclick=()=>{delete sessions[s.mode];enter(s.mode)};
    rank.onclick=()=>{rank.disabled=s.score>0;A.submitRank(s.score,labels[s.mode],s.right+'/'+s.total+' 正确')};
  }
  function tick(){
    const s=sessions[A.S.mode];if(!s||s.end)return;
    if(!s.locked)timer(s);
    if(!A.profile.advance)s.nextAt=null;
    if(s.nextAt&&now()>=s.nextAt)next(s);
  }
  $('#cmpLeft').onclick=()=>answer(sessions.compare,'left');
  $('#cmpRight').onclick=()=>answer(sessions.compare,'right');
  $('#estSubmit').onclick=()=>answer(sessions.estimate);
  document.addEventListener('keydown',e=>{
    const s=sessions[A.S.mode];
    if(!s||!A.running||s.end||e.repeat||e.isComposing||e.target.matches('input:not(#estInput),textarea,select'))return;
    if(!s.locked && s.mode==='compare' && ['ArrowLeft','ArrowRight'].includes(e.key)){
      e.preventDefault();answer(s,e.key==='ArrowLeft'?'left':'right');
    }else if(e.key==='Enter'){
      if(e.target.matches('button')&&!e.target.closest('.duel'))return;
      e.preventDefault();if(s.locked)next(s);else if(s.mode==='estimate')answer(s);
    }
  });
  window.MiniGames={enter,tick,reset(){delete sessions.compare;delete sessions.estimate}};
})();
