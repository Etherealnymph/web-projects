/* =========================================================================
 * 数感训练场 · 界面与游戏流程
 * 依赖 core.js 暴露的 window.NS
 * ========================================================================= */
(function () {
  'use strict';

  var NS = window.NS;
  if (!NS) { document.body.innerHTML = '<p style="padding:40px">核心脚本加载失败。</p>'; return; }

  /* ---------------- 小工具 ---------------- */
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function el(tag, cls, txt) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (txt !== undefined && txt !== null) n.textContent = txt;
    return n;
  }
  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  var SUP_DIGITS = ['⁰', '¹', '²', '³', '⁴', '⁵', '⁶', '⁷', '⁸', '⁹'];
  function sup(n) { return String(n).split('').map(function (c) { return SUP_DIGITS[+c] || c; }).join(''); }
  function tolText(d) { return '5×10⁻' + sup(d+1) + '（' + NS.formatPrecise(0.5 * Math.pow(10, -d)) + '）'; }
  function timeText(sec) {
    if (sec < 60) return sec.toFixed(1) + ' 秒';
    return Math.floor(sec / 60) + ' 分 ' + Math.round(sec % 60) + ' 秒';
  }
  function dateText(ts) {
    var d = new Date(ts);
    var p = function (x) { return x < 10 ? '0' + x : String(x); };
    return (d.getMonth() + 1) + '月' + d.getDate() + '日 ' + p(d.getHours()) + ':' + p(d.getMinutes());
  }

  /* ---------------- 存档 ---------------- */
  var KEY = { profile: 'ns.profile.v1', log: 'ns.log.v1', rank: 'ns.rank.v1' };
  function loadJSON(k, def) {
    try { var s = localStorage.getItem(k); return s ? JSON.parse(s) : def; } catch (e) { return def; }
  }
  function saveJSON(k, v) {
    try { localStorage.setItem(k, JSON.stringify(v)); return true; }
    catch (e) { toast('浏览器拒绝保存数据（可能是隐私模式）', 'bad'); return false; }
  }

  var profile = Object.assign({
    player: '无名数感师', totalScore: 0, rounds: 0, solved: 0,
    bestRound: 0, bestStreak: 0, totalTime: 0,
    theme: 'light', sound: true, peek: false, tier: 2, autoTier: true
  }, loadJSON(KEY.profile, {}));
  var logs = loadJSON(KEY.log, []);
  var rank = loadJSON(KEY.rank, []);
  if (!Array.isArray(logs)) logs = [];
  if (!Array.isArray(rank)) rank = [];

  function saveProfile() {
    profile.player = S.player;
    profile.totalScore = S.totalScore;
    profile.bestStreak = Math.max(profile.bestStreak, S.bestStreak);
    profile.theme = S.theme; profile.sound = S.sound;
    profile.peek = S.peek; profile.tier = S.tier; profile.autoTier = S.autoTier;
    saveJSON(KEY.profile, profile);
  }

  /* ---------------- 状态 ---------------- */
  var S = {
    mode: 'classic',
    tier: profile.tier, autoTier: profile.autoTier,
    peek: profile.peek, sound: profile.sound, theme: profile.theme,
    player: profile.player,
    totalScore: profile.totalScore,
    bestStreak: profile.bestStreak,
    roundsPerGame: 10,
    round: 0, gameScore: 0, streak: 0, gameSolved: 0, gameTime: 0,
    cur: null, finished: false
  };

  /* ---------------- 音效 ---------------- */
  const audio=window.CampSound;
  audio.configure(profile);
  const sfx={};
  for(const name of ['click','type','good','bad','tick','win','move','hint']) sfx[name]=combo=>audio.play(name,combo);

  // Each mode has its own clock. Sleeping tabs and open dialogs do not spend play time.
  const clocks=Object.create(null);
  let mark=performance.now(), running=!document.hidden, manualPause=false;
  function now(){return (clocks[S.mode]||0)+(running?performance.now()-mark:0)}
  function syncClock(nextMode=S.mode){
    clocks[S.mode]=now();mark=performance.now();
    S.mode=nextMode;
    running=!manualPause&&!document.hidden&&!$('dialog[open]');
    audio.pause(manualPause);
  }
  function pause(value){
    manualPause=value;syncClock();
    $('#paused').hidden=!value;
    for(const node of $$('.vista,.panel,.sidebar,.modes,.shortcuts')) node.inert=value;
    if(value)$('#resumeBtn').focus({preventScroll:true});
  }
  function banner(title,headline,note,index,length,seconds,score,streak){
    $('#qProgress').textContent=length?'第 '+index+' / '+length+' 题':title;
    $('#steps').innerHTML=Array.from({length},(_,i)=>'<i class="'+(i+1<index?'past':i+1===index?'current':'')+'"></i>').join('');
    $('#qTier').textContent=title;
    $('#qTarget').textContent=headline;
    $('#qTarget').className='target'+(String(headline).length>13?' long':String(headline).length>9?' medium':'');
    $('#qNote').textContent=note;
    $('#qTimer').classList.remove('urgent');
    $('#qTimer').textContent=seconds;
    S.visibleScore=score||0;S.visibleStreak=streak||0;
    refreshHud();
  }
  function dayKey(date=new Date()){
    return [date.getFullYear(),String(date.getMonth()+1).padStart(2,'0'),String(date.getDate()).padStart(2,'0')].join('-');
  }
  function updatePassport(){
    const level=1+Math.floor(S.totalScore/1000);
    const names=['新手徒步者','林间行者','山野向导','云海领航员','雪山探索家','数感大师'];
    $('#level').textContent='Lv. '+level+'　'+names[Math.min(names.length-1,Math.floor((level-1)/3))];
    $('#xpFill').style.width=(S.totalScore%1000/10)+'%';
    $('#xp').textContent=(S.totalScore%1000)+' / 1000 XP';
    $('#goal').textContent='今日答对 '+(profile.day===dayKey()?profile.today||0:0)+' 题';
    $('#mistakesCount').textContent=profile.mistakes.length;
    $('#dailyBtn').classList.toggle('checked',profile.daily===dayKey());
    $('#dailyBtn').title=profile.daily===dayKey()?'今日已完成，可再练习':'每天一组新题';
  }
  function validQuestion(q){
    if(!q || typeof q!=='object')return false;
    if(q.kind==='cards')return typeof q.answer==='string' && Array.isArray(q.values) &&
      q.values.length===4 && q.values.every(n=>Number.isInteger(n)&&n>0&&n<=13);
    if(typeof q.expr!=='string')return false;
    if(q.kind==='classic')return typeof q.answer==='string' && NS.tryEvaluate(q.answer).ok;
    if(q.kind==='estimate')return Number.isFinite(q.truth);
    if(q.kind==='line')return [q.min,q.max,q.truth].every(Number.isFinite) &&
      q.min<q.max && q.min<=q.truth && q.truth<=q.max;
    return q.kind==='choice' && Array.isArray(q.options) && q.options.length>=2 &&
      q.options.length<=4 && q.options.every(x=>typeof x==='string') && q.options.includes(q.answer);
  }
  function normalize(){
    profile.mistakes=Array.isArray(profile.mistakes)?profile.mistakes.filter(validQuestion).slice(0,60):[];
    profile.stars=Array.isArray(profile.stars)?Array.from(profile.stars.slice(0,12),n=>Number.isInteger(n)&&n>=0&&n<=3?n:0):[];
    if(!profile.modes||typeof profile.modes!=='object')profile.modes={};
    profile.fxVolume=Number.isFinite(profile.fxVolume)?profile.fxVolume:72;
    profile.musicVolume=Number.isFinite(profile.musicVolume)?profile.musicVolume:0;
    profile.advance=profile.advance!==false;
    profile.today=Number(profile.today)||0;
    document.body.classList.toggle('calm',!!profile.lowMotion);
    audio.configure(profile);
  }
  function burst(){
    if(!Element.prototype.animate||profile.lowMotion||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
    const board=$('.vista');
    for(let i=0;i<22;i++){
      const chip=el('i','confetti');board.append(chip);
      chip.style.background=['#ffe19c','#ff9263','#95edd0','#fff'][i%4];
      const dx=(Math.random()-.5)*Math.min(board.clientWidth,500);
      chip.animate([{transform:'translate(0,0)',opacity:1},{transform:'translate('+dx+'px,-'+(35+Math.random()*80)+'px) rotate(140deg)',offset:.4},{transform:'translate('+dx*1.4+'px,160px) rotate(420deg)',opacity:0}],{duration:800+Math.random()*480,easing:'ease-out'}).onfinish=()=>chip.remove();
    }
  }
  function remember(question){
    const key=JSON.stringify(question);
    profile.mistakes=[question,...profile.mistakes.filter(q=>JSON.stringify(q)!==key)].slice(0,60);
  }
  function hydrateMistakes(){
    if(profile.mistakes)return;
    profile.mistakes=[];
    for(const e of logs.slice().reverse())if(!e.ok && e.mode==='classic' && e.target && e.shown){
      remember({kind:'classic',expr:e.shown,answer:e.target});
    }
  }
  hydrateMistakes();normalize();
  /* ---------------- 浮层提示 ---------------- */
  var toastTimer = null;
  function toast(msg, kind) {
    var t = $('#toast');
    t.textContent = msg;
    t.className = 'toast show' + (kind ? ' ' + kind : '');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.className = 'toast' + (kind ? ' ' + kind : ''); }, 2600);
  }

  /* ---------------- 顶栏 ---------------- */
  function refreshHud() {
    $('#hudScore').textContent = S.mode==='classic'?S.gameScore:S.visibleScore;
    $('#hudStreak').textContent = S.mode==='classic'?S.streak:S.visibleStreak;
    $('#hudTotal').textContent = S.totalScore;
    $('#soundBtn').classList.toggle('off', !S.sound);
    $('#soundBtn').setAttribute('aria-pressed',String(S.sound));
    updatePassport();
  }

  /* ---------------- 按钮盘 ---------------- */
  var PAD_GROUPS = [
    {
      title: '数字', keys: [
        ['7', '7', 'k'], ['8', '8', 'k'], ['9', '9', 'k'],
        ['4', '4', 'k'], ['5', '5', 'k'], ['6', '6', 'k'],
        ['1', '1', 'k'], ['2', '2', 'k'], ['3', '3', 'k'],
        ['0', '0', 'k'], ['⌫ 退格', null, 'soft act-back'], ['清空', null, 'soft act-clear']
      ]
    },
    {
      title: '运算', keys: [
        ['+', '+', 'k'], ['−', '-', 'k'], ['×', '×', 'k'], ['÷', '÷', 'k'],
        ['^', '^', 'k'], ['√', '√', 'k'], ['(', '(', 'k'], [')', ')', 'k'],
        ['!', '!', 'k'], ['/', '/', 'k'], ['π', 'π', 'k'], ['e', 'e', 'k']
      ]
    },
    {
      title: '函数', keys: [
        ['ln', 'ln', 'soft'], ['log', 'log', 'soft'], ['sin', 'sin', 'soft'],
        ['cos', 'cos', 'soft'], ['tan', 'tan', 'soft'], ['exp', 'exp', 'soft']
      ]
    }
  ];

  function buildPad() {
    var pad = $('#pad');
    pad.innerHTML = '';
    PAD_GROUPS.forEach(function (g) {
      var box = el('div', 'pad-group');
      box.appendChild(el('h5', null, g.title));
      var keys = el('div', 'pad-keys');
      g.keys.forEach(function (k) {
        var label = k[0], ins = k[1], cls = k[2] || '';
        var b = el('button', 'pad-btn ' + (cls.indexOf('k') === 0 ? '' : cls), label);
        b.setAttribute('type', 'button');
        if (cls.indexOf('locked') >= 0) {
          b.disabled = true;
          b.title = '答案里不允许出现小数点';
          b.classList.add('locked');
        } else if (cls.indexOf('act-back') >= 0) {
          b.id='backspaceBtn';b.onclick=doBackspace;
        } else if (cls.indexOf('act-clear') >= 0) {
          b.id='clearBtn';b.onclick = function () { $('#answerInput').value = ''; updateValidity();sfx.click(); };
        } else {
          b.onclick = function () { insertAnswer(ins); sfx.type(); };
        }
        keys.appendChild(b);
      });
      box.appendChild(keys);
      pad.appendChild(box);
    });

    // 常数组
    var box = el('div', 'pad-group');
    box.appendChild(el('h5', null, '常数'));
    var keys = el('div', 'pad-keys');
    NS.CONSTANTS.filter(function (c) { return (c.quick && !['π','e'].includes(c.sym)) || ['√7','τ','√10'].includes(c.sym); }).forEach(function (c) {
      var b = el('button', 'pad-btn soft', c.sym);
      b.setAttribute('type', 'button');
      b.title = c.cn + '（' + c.cat + '）';
      b.onclick = function () { insertAnswer(c.sym); sfx.type(); };
      keys.appendChild(b);
    });
    box.appendChild(keys);
    pad.appendChild(box);
  }

  function insertAnswer(text) {
    if(S.cur.done)return;
    var inp = $('#answerInput');
    var start = inp.selectionStart === null ? inp.value.length : inp.selectionStart;
    var end = inp.selectionEnd === null ? start : inp.selectionEnd;
    inp.value = inp.value.slice(0, start) + text + inp.value.slice(end);
    var pos = start + text.length;
    if(!matchMedia('(pointer:coarse)').matches)inp.focus({preventScroll:true});
    try { inp.setSelectionRange(pos, pos); } catch (e) { }
    updateValidity();
  }

  function doBackspace() {
    var inp = $('#answerInput');
    var start = inp.selectionStart, end = inp.selectionEnd;
    if (start === null) { inp.value = inp.value.slice(0, -1); }
    else if (start === end && start > 0) {
      inp.value = inp.value.slice(0, start - 1) + inp.value.slice(end);
      start--;
    } else {
      inp.value = inp.value.slice(0, start) + inp.value.slice(end);
    }
    if(!matchMedia('(pointer:coarse)').matches)inp.focus({preventScroll:true});
    try { inp.setSelectionRange(start, start); } catch (e) { }
    updateValidity();
    sfx.click();
  }

  /* ---------------- 答案校验 ---------------- */
  function checkAnswer(raw) {
    if (!raw || !raw.trim()) return { ok: false, msg: '还没有写表达式呢' };
    if (raw.length > 140) return { ok: false, msg: '表达式太长了' };
    var tokens;
    try { tokens = NS.tokenize(raw); }
    catch (e) { return { ok: false, msg: '解析失败：' + e.message }; }
    if (tokens.some(function (t) { return t.t === 'num' && t.dec; })) {
      return { ok: false, msg: '答案里不许出现小数点 —— 想写 1.5 就写 3/2' };
    }
    var r = NS.tryEvaluate(raw);
    if (!r.ok) return { ok: false, msg: '解析失败：' + r.error };
    if (!isFinite(r.value)) return { ok: false, msg: '这个式子算不出有限数值' };
    return { ok: true, value: r.value, tokens: tokens };
  }

  function exprKey(src) {
    try {
      return NS.tokenize(src).map(function (t) {
        if (t.t === 'const') return t.v.sym;
        if (t.t === 'func') return t.v;
        return t.raw !== undefined ? t.raw : t.v;
      }).join(' ');
    } catch (e) { return src; }
  }

  function updateValidity() {
    var box = $('#validity');
    var raw = $('#answerInput').value;
    if (S.cur && S.cur.done) { box.className = 'validity'; box.textContent = '本题已结束'; return; }
    if (!raw.trim()) { box.className = 'validity'; box.textContent = '支持键盘输入，按 Enter 提交'; return; }
    var c = checkAnswer(raw);
    if (!c.ok) { box.className = 'validity bad'; box.textContent = '✗ ' + c.msg; return; }
    if (S.peek) {
      box.className = 'validity ok';
      box.textContent = '= ' + NS.formatPrecise(c.value, 12);
    } else {
      box.className = 'validity ok';
      box.textContent = '✓ 表达式合法';
    }
  }

  /* ---------------- 经典模式流程 ---------------- */
  function currentTier() {
    if (!S.autoTier) return S.tier;
    return Math.min(4, 1 + Math.floor(S.streak / 2));
  }

  function classicHeader(){
    const cur=S.cur,t=cur.target;
    banner('原式还原　/　'+t.tierName+' · '+t.label,t.shown,'四舍五入到 '+t.digits+' 位小数，试着还原它的原式',S.round,S.roundsPerGame,
      (cur.elapsed??((now()-cur.t0)/1000)).toFixed(1)+' 秒',S.gameScore,S.streak);
    $('#qCaption').textContent='用整数、运算符和常数拼出原式。小数请改写成分数。';
    $('#qNote').title='允许与原值相差半个末位单位，精确还原有额外奖励。';
    if(S.finished)banner('原式还原 · 结算',S.gameScore+' 分','解出 '+S.gameSolved+' / '+S.roundsPerGame+' 题',0,0,'已结束',S.gameScore,S.streak);
    $('#submitBtn').innerHTML=(S.finished?'再来一局':cur.done?'下一题':'提交答案')+' <svg class="ic" aria-hidden="true"><use href="#ic-arrow"/></svg>';
    $('#answerInput').disabled=cur.done;
    $('#quickHint').lastChild.textContent=!cur.hints.includes(1)?'提示 −20':!cur.hints.includes(2)?'提示 −45':'查看提示';
    $('#pad').inert=cur.done;
    $('#pad').hidden=cur.done;
    for(const b of $$('#quickHint,#revealBtn'))b.disabled=cur.done;
    if(cur.done)updateValidity();
  }

  function tick(){
    if(!running)return;
    if(S.mode==='classic' && S.cur){
      if(!S.cur.done)$('#qTimer').textContent=((now()-S.cur.t0)/1000).toFixed(1)+' 秒';
      else if(!S.finished && S.cur.advanceAt && profile.advance){
        const left=S.cur.advanceAt-now();
        const n=$('#nextCount');
        if(n)n.textContent=Math.max(0,Math.ceil(left/1000))+' 秒后自动继续';
        if(left<=0)nextRound();
      }
    }else if(S.mode==='compare'||S.mode==='estimate')window.MiniGames.tick();
    else window.Arcade.tick();
  }

  function startGame() {
    S.finished=false; S.round = 0; S.gameScore = 0; S.streak = 0; S.gameSolved = 0; S.gameTime = 0;
    S.cur = null;
    refreshHud();
    newRound();
  }

  function newRound() {
    if (S.round >= S.roundsPerGame) { showSummary(); return; }
    S.round++;
    var tier = currentTier();
    var t = !profile.rounds && !S.cur && tier===1
      ? {display:'π/2',value:Math.PI/2,shown:'1.5708',tier:1,tierName:'简单',label:'常数与分数',digits:4}
      : NS.makeTarget(tier, {avoid:S.cur?.target.shown});
    S.cur = {
      target: t, t0: now(), hints: [], wrongs: 0,
      revealed: false, done: false, calcUses: 0
    };
    $('#answerInput').value = '';
    $('#feedback').innerHTML = '';
    $('#hintList').innerHTML = '<span class="muted">还没有使用提示。</span>';
    $('#validity').className = 'validity';
    $('#qTimer').textContent = '0.0 秒';
    $('#tierSeg').querySelectorAll('button').forEach(function (b) {
      var v = +b.dataset.tier;
      b.classList.toggle('active', S.autoTier ? v === 0 : v === S.tier);
    });
    updateValidity();
    classicHeader();runCalc();
    if(!matchMedia('(pointer:coarse)').matches && document.activeElement===$('#submitBtn'))$('#answerInput').focus({preventScroll:true});
  }

  function renderScoreLines(score) {
    return score.lines.map(function (l) {
      return '<div class="fb-line"><span>' + esc(l.label) + '</span><span class="v" style="color:' +
        (l.delta >= 0 ? 'var(--ok)' : 'var(--bad)') + '">' + (l.delta >= 0 ? '+' : '') + l.delta + '</span></div>';
    }).join('');
  }

  function submitAnswer() {
    if (!S.cur||!running) return;
    if (S.finished) { startGame(); return; }
    if (S.cur.done) { nextRound(); return; }
    var raw = $('#answerInput').value;
    var c = checkAnswer(raw);
    if (!c.ok) { toast(c.msg, 'bad'); sfx.bad(); return; }
    var t = S.cur.target;
    var j = NS.judge(c.value, t.value, t.digits);
    var seconds = (now() - S.cur.t0) / 1000;

    if (!j.matchRound) {
      S.cur.wrongs++;
      S.streak=0;refreshHud();sfx.bad();
      var dd = NS.digitDiff(t.shown, c.value);
      var sameCount = 0;
      for (var i = 0; i < dd.length; i++) {
        if (!dd[i].ok) break;
        if (dd[i].ch !== '.') sameCount++;
      }
      var html = '<div class="fb bad">' +
        '<div class="fb-title">还差一点 · 第 ' + S.cur.wrongs + ' 次尝试</div>' +
        '<div class="fb-line"><span>你算出的值</span><span class="v">' + esc(NS.formatPrecise(c.value, 12)) + '</span></div>' +
        '<div class="fb-line"><span>目标显示值</span><span class="v">' + esc(t.shown) + '</span></div>' +
        '<div class="fb-line"><span>差值</span><span class="v">' + (c.value > t.value ? '+' : '') + esc(NS.formatPrecise(c.value - t.value, 6)) + '</span></div>' +
        '<div class="fb-sep"></div>' +
        '<div class="fb-line"><span>相同的前导数字</span><span class="v">' + sameCount + ' 位</span></div>' +
        '<div class="digit-compare">' + dd.map(function (x) {
          return '<span class="dc ' + (x.ok ? 'ok' : '') + (x.ch === '.' ? ' dot' : '') + '">' + (x.ch === '.' ? '.' : esc(x.ch)) + '</span>';
        }).join('') + '</div>' +
        '<div class="fb-actions">' +
        '<button class="btn tiny" data-act="toCalc">送去验算区</button>' +
        '<button class="btn tiny" data-act="hint1">给我点结构提示</button>' +
        '</div></div>';
      $('#feedback').innerHTML = html;
      bindFeedbackActions();
      return;
    }

    // —— 答对 ——
    S.cur.done = true;
    var perfect = j.exact;
    var canonical = exprKey(raw) === exprKey(t.display);
    var score = NS.scoreRound({
      tier: t.tier, seconds: seconds, hintsUsed: S.cur.hints,
      wrongs: S.cur.wrongs, perfect: perfect, canonical: canonical,
      streak: S.streak, revealed: S.cur.revealed
    });
    S.streak++;
    S.bestStreak = Math.max(S.bestStreak, S.streak);
    S.gameScore += score.total;
    S.totalScore += score.total;
    S.gameSolved++;
    S.gameTime += seconds;
    S.cur.elapsed=seconds;classicHeader();sfx.good(S.streak);burst();

    pushLog({
      mode: 'classic', tier: t.tier, tierName: t.tierName, target: t.display,
      shown: t.shown, userExpr: raw, userValue: c.value, ok: true,
      revealed: S.cur.revealed, score: score.total, seconds: seconds,
      hints: S.cur.hints.slice(), wrongs: S.cur.wrongs,
      canonical: canonical, perfect: perfect
    });

    var badges = [];
    if (perfect) badges.push('<span class="badge">数值完全精确</span>');
    if (canonical) badges.push('<span class="badge">正中靶心</span>');
    if (S.streak >= 3) badges.push('<span class="badge">连击 ' + S.streak + '</span>');

    var html2 = '<div class="fb good">' +
      '<div class="fb-title">答对了！ ' + badges.join(' ') + '</div>' +
      '<div class="fb-line"><span>你的式子</span><span class="v">' + esc(raw) + ' = ' + esc(NS.formatPrecise(c.value, 12)) + '</span></div>' +
      '<div class="fb-line"><span>出题人的原式</span><span class="v">' + esc(t.display) + '</span></div>' +
      '<div class="fb-line"><span>本题结构</span><span class="v">' + esc(t.label) + '</span></div>' +
      '<div class="fb-sep"></div>' +
      renderScoreLines(score) +
      '<div class="fb-sep"></div>' +
      '<div class="fb-line"><span>本题得分</span><span class="score-total">' + score.total + '</span></div>' +
      '<div class="fb-actions"><button class="btn primary" data-act="next">下一题 <kbd>Enter</kbd></button>' +
      '<span class="muted" style="align-self:center" id="nextCount">5 秒后自动继续</span></div></div>';
    $('#feedback').innerHTML = html2;
    bindFeedbackActions();

    if(profile.advance)S.cur.advanceAt=now()+5200;
    else $('#nextCount').remove();
  }

  function revealAnswer() {
    if (!S.cur || S.cur.done) return;
    S.cur.revealed = true;
    S.cur.done = true;
    var t = S.cur.target;
    var r = NS.tryEvaluate(t.display);
    var seconds = (now() - S.cur.t0) / 1000;
    S.cur.elapsed=seconds;S.streak = 0;classicHeader();sfx.hint();
    refreshHud();
    pushLog({
      mode: 'classic', tier: t.tier, tierName: t.tierName, target: t.display,
      shown: t.shown, userExpr: $('#answerInput').value || '（未作答）', userValue: null,
      ok: false, revealed: true, score: 0,
      seconds: seconds,
      hints: S.cur.hints.slice(), wrongs: S.cur.wrongs
    });
    pushHint(3, t.display);
    $('#feedback').innerHTML = '<div class="fb warn">' +
      '<div class="fb-title">答案已揭示，本题不计分（连击清零）</div>' +
      '<div class="fb-line"><span>原式</span><span class="v">' + esc(t.display) + '</span></div>' +
      '<div class="fb-line"><span>精确值</span><span class="v">' + esc(r.ok ? NS.formatPrecise(r.value) : '—') + '</span></div>' +
      '<div class="fb-line"><span>题目类型</span><span class="v">' + esc(t.label) + '</span></div>' +
      '<div class="fb-actions"><button class="btn primary" data-act="next">下一题 <kbd>Enter</kbd></button></div></div>';
    bindFeedbackActions();
  }

  function bindFeedbackActions() {
    $$('#feedback [data-act]').forEach(function (b) {
      b.onclick = function () {
        var a = b.dataset.act;
        if (a === 'next') { nextRound(); }
        else if (a === 'toCalc') { switchTab('calc'); $('#calcInput').value = $('#answerInput').value; runCalc(); }
        else if (a === 'hint1') { switchTab('hint'); useHint(1); }
      };
    });
  }

  function showSummary() {
    if(S.finished)return;S.finished=true;classicHeader();
    if(S.gameSolved){sfx.win();burst()}else sfx.hint();
    var acc = profile.rounds ? Math.round(profile.solved / profile.rounds * 100) : 0;
    var avg = S.gameSolved ? S.gameTime / S.gameSolved : 0;
    $('#feedback').innerHTML = '<div class="fb">' +
      '<div class="fb-title">本局结束 · 共 ' + S.roundsPerGame + ' 题</div>' +
      '<div class="fb-line"><span>本局总分</span><span class="score-total">' + S.gameScore + '</span></div>' +
      '<div class="fb-line"><span>解出题数</span><span class="v">' + S.gameSolved + ' / ' + S.roundsPerGame + '</span></div>' +
      '<div class="fb-line"><span>平均用时</span><span class="v">' + timeText(avg) + '</span></div>' +
      '<div class="fb-line"><span>历史正确率</span><span class="v">' + acc + '%</span></div>' +
      '<div class="fb-actions">' +
      '<button class="btn primary" data-act="submitRank">把成绩记入排行榜</button>' +
      '<button class="btn" data-act="again">再来一局</button>' +
      '</div></div>';
    $$('#feedback [data-act]').forEach(function (b) {
      b.onclick = function () {
        if (b.dataset.act === 'again') startGame();
        else if(!b.disabled){b.disabled=!!S.gameScore;submitRank(S.gameScore, '经典模式', '10 题 · 解出 ' + S.gameSolved + ' 题 · 平均 ' + timeText(avg));}
      };
    });
  }

  function nextRound() {
    if (S.round >= S.roundsPerGame) { showSummary(); return; }
    newRound();
  }

  /* ---------------- 提示 ---------------- */
  function pushHint(level, text) {
    var box = $('#hintList');
    if (box.querySelector('.muted')) box.innerHTML = '';
    var item = el('div', 'hint-item');
    item.innerHTML = '<h6>提示 ' + level + '</h6><div>' + esc(text) + '</div>';
    box.appendChild(item);
    box.scrollTop = box.scrollHeight; if(level<3){const info=el('div','inline-clue',text);$('#feedback').prepend(info);}
  }

  function useHint(level) {
    if (!S.cur) { toast('先开始一局吧', 'bad'); return; }
    if (S.cur.done) { toast('本题已经结束', 'bad'); return; }
    if (S.cur.hints.indexOf(level) >= 0) { toast('这个提示已经用过了'); return; }
    var t = S.cur.target;
    S.cur.hints.push(level);
    if (level === 1) pushHint(1, NS.structureHint(t.display));
    else if (level === 2) pushHint(2, NS.typeHint(t.display));
    else { revealAnswer();return; }
    classicHeader();
    sfx.hint();
  }

  /* ---------------- 侧栏：验算 ---------------- */
  function runCalc() {
    var src = $('#calcInput').value;
    var out = $('#calcOut'), dc = $('#calcDigits');
    if (!src.trim()) {
      out.innerHTML = '<span class="muted">输入一个表达式即可开始验算。</span>';
      dc.innerHTML = '';
      return;
    }
    var r = NS.tryEvaluate(src);
    if (!r.ok) {
      out.innerHTML = '<span class="verdict-bad">✗ ' + esc(r.error) + '</span>';
      dc.innerHTML = '';
      return;
    }
    if (!isFinite(r.value)) {
      out.innerHTML = '<span class="verdict-bad">这个式子算不出有限数值</span>';
      dc.innerHTML = '';
      return;
    }
    var html = '<div class="calc-value">' + esc(NS.formatPrecise(r.value)) + '</div>';
    if (S.mode==='classic' && S.cur && S.cur.target) {
      var t = S.cur.target;
      var j = NS.judge(r.value, t.value, t.digits);
      var verdict, cls;
      if (j.exact) { verdict = '完全精确，就是它！'; cls = 'verdict-ok'; }
      else if (j.matchRound) { verdict = '误差在允许范围内，判定通过'; cls = 'verdict-ok'; }
      else if (j.rel < 1e-3) { verdict = '非常接近，但还差一点点'; cls = 'verdict-near'; }
      else { verdict = '离目标还远'; cls = 'verdict-bad'; }
      html += '<div class="calc-line"><span>目标显示值</span><span class="v">' + esc(t.shown) + '</span></div>' +
        '<div class="calc-line"><span>差值</span><span class="v">' + (r.value > t.value ? '+' : '') + esc(NS.formatPrecise(r.value - t.value, 6)) + '</span></div>' +
        '<div class="calc-line"><span>允许误差</span><span class="v">' + tolText(t.digits) + '</span></div>' +
        '<div class="calc-line"><span>判定</span><span class="' + cls + '">' + verdict + '</span></div>';
      var dd = NS.digitDiff(t.shown, r.value);
      dc.innerHTML = '<div class="muted" style="font-size:11px;width:100%">逐位对比（绿=一致，红=不一致）</div>' +
        dd.map(function (x) {
          return '<span class="dc ' + (x.ok ? 'ok' : '') + (x.ch === '.' ? ' dot' : '') + '">' + (x.ch === '.' ? '.' : esc(x.ch)) + '</span>';
        }).join('');
      if (S.cur && !S.cur.done) S.cur.calcUses++;
    } else {
      html += '<div class="calc-line muted">开始一局后，这里会显示它与目标的差距。</div>';
      dc.innerHTML = '';
    }
    out.innerHTML = html;
  }

  function buildCalcChips() {
    var box = $('#calcChips');
    box.innerHTML = '';
    ['π', 'e', 'φ', 'γ', '√', '^', '(', ')', 'ζ(3)', 'G', 'ln', '/', '×', '+', '-'].forEach(function (s) {
      var b = el('button', 'chip', s);
      b.onclick = function () {
        var inp = $('#calcInput');
        inp.value += s;
        inp.focus();
        runCalc();
        sfx.type();
      };
      box.appendChild(b);
    });
    var clr = el('button', 'chip', '清空');
    clr.onclick = function () { $('#calcInput').value = ''; runCalc(); };
    box.appendChild(clr);
  }

  function buildConstTable() {
    var box = $('#constTable');
    box.innerHTML = '';
    NS.CONSTANTS.forEach(function (c) {
      var row = el('button', 'const-row');
      row.title = (c.note || '') + '  （点一下填入验算区）';
      row.innerHTML = '<span class="sym">' + esc(c.sym) + '</span>' +
        '<span class="cn">' + esc(c.cn) + ' <span class="cat">' + esc(c.cat) + '</span></span>' +
        '<span class="val">' + esc(NS.formatPrecise(c.value, 11)) + '</span>';
      row.onclick = function () {
        $('#calcInput').value += c.sym;
        runCalc();
        sfx.click();
      };
      box.appendChild(row);
    });
  }

  /* ---------------- 侧栏：记录 / 排行 ---------------- */
  function pushLog(entry) {
    if (entry.mode!=='classic') {
      S.totalScore+=entry.score||0;
      S.bestStreak=Math.max(S.bestStreak,entry.streak||0);
    }
    profile.rounds++;
    if(profile.day!==dayKey()){profile.day=dayKey();profile.today=0}
    if(entry.ok){
      profile.today++;profile.solved++;profile.totalTime+=entry.seconds||0;
      profile.modes[entry.mode]=true;
    }
    profile.bestRound=Math.max(profile.bestRound,entry.score||0);
    if(entry.mode==='classic' && (!entry.ok||entry.wrongs))remember({kind:'classic',expr:entry.shown,answer:entry.target});
    if(!entry.ok && entry.question)remember(entry.question);
    saveProfile();refreshHud();checkAwards();
    entry.ts = Date.now();
    entry.name = S.player;
    logs.unshift(entry);
    if (logs.length > 200) logs = logs.slice(0, 200);
    saveJSON(KEY.log, logs);
    renderLog();
  }

  function renderLog() {
    var grid = $('#statGrid');
    var rounds = profile.rounds || 0;
    var acc = rounds ? Math.round(profile.solved / rounds * 100) : 0;
    var avg = profile.solved ? profile.totalTime / profile.solved : 0;
    var stats = [
      ['累计总分', S.totalScore],
      ['已答题数', rounds],
      ['正确率', acc + '%'],
      ['最高单题', profile.bestRound],
      ['最佳连击', profile.bestStreak],
      ['平均用时', avg ? avg.toFixed(1) + 's' : '—']
    ];
    grid.innerHTML = stats.map(function (s) {
      return '<div class="stat"><span>' + s[0] + '</span><b>' + esc(String(s[1])) + '</b></div>';
    }).join('');

    $('#logCount').textContent = logs.length ? '（最近 ' + logs.length + ' 条）' : '';
    var list = $('#logList');
    if (!logs.length) { list.innerHTML = '<span class="muted">完成一次训练后，记录会出现在这里。</span>'; return; }
    list.innerHTML = logs.slice(0, 60).map(function (e) {
      var okCls = e.ok ? 'ok' : 'no';
      var title = e.ok ? '✓ 答对' : (e.revealed ? '✗ 看了答案' : '✗ 未解出');
      return '<div class="log-item ' + okCls + '">' +
        '<div class="top"><span class="expr">' + esc(e.shown || '') + '</span><span>' + title + (e.score ? ' +' + Number(e.score) : '') + '</span></div>' +
        '<div class="expr">' + esc(e.target || '') + '</div>' +
        '<div class="meta">' + esc(e.tierName || '') + ' · 你的答案 ' + esc(e.userExpr || '—') +
        ' · ' + (e.seconds ? Number(e.seconds).toFixed(1) + 's' : '—') +
        (e.wrongs ? ' · 错 ' + Number(e.wrongs) + ' 次' : '') +
        (e.hints && e.hints.length ? ' · 提示 ' + Number(e.hints.length) + ' 次' : '') +
        ' · ' + dateText(e.ts) + '</div></div>';
    }).join('');
  }

  function submitRank(score, mode, detail) {
    if (!score) { toast('0 分就先不记了吧', 'bad'); return; }
    rank.push({ name: S.player || '无名数感师', score: score, mode: mode, detail: detail, ts: Date.now() });
    rank.sort(function (a, b) { return b.score - a.score; });
    if (rank.length > 50) rank = rank.slice(0, 50);
    saveJSON(KEY.rank, rank);
    renderRank();
    switchTab('rank');
    toast('成绩已记入排行榜', 'ok');
    sfx.good();
  }

  function renderRank() {
    var box = $('#rankList');
    if (!rank.length) { box.innerHTML = '<span class="muted">排行榜还是空的。</span>'; return; }
    box.innerHTML = rank.slice(0, 20).map(function (r, i) {
      var medal = i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : ('#' + (i + 1));
      return '<div class="rank-item' + (r.name === S.player ? ' me' : '') + '">' +
        '<div class="top"><span class="' + (i === 0 ? 'no1' : '') + '">' + medal + ' ' + esc(r.name) + '</span>' +
        '<span class="score">' + Number(r.score) + '</span></div>' +
        '<div class="meta">' + esc(r.mode) + ' · ' + esc(r.detail || '') + ' · ' + dateText(r.ts) + '</div></div>';
    }).join('');
  }

  /* ---------------- 侧栏 Tab ---------------- */
  function switchTab(name) {
    $$('#sideTabs button').forEach(function (b) { b.classList.toggle('active', b.dataset.tab === name); });
    if(innerWidth<=940 && name!=='calc' && (name==='rank'||name==='log'))$('.sidebar').scrollIntoView({block:'nearest'});
    $$('.tabpane').forEach(function (p) { p.classList.toggle('active', p.id === 'tab-' + name); });
  }

  /* ---------------- 模式切换 ---------------- */
  function setMode(mode, action) {
    if(manualPause)pause(false);
    if(action==='daily'||action==='review')mode=action;
    syncClock(mode);
    $('#dailyBtn').setAttribute('aria-pressed',String(mode==='daily'));
    $('#mistakeBtn').setAttribute('aria-pressed',String(mode==='review'));
    document.body.dataset.mode=mode;
    $$('#modeNav .mode-btn').forEach(b=>{
      b.classList.toggle('active',b.dataset.mode===mode);
      b.setAttribute('aria-pressed',String(b.dataset.mode===mode));
    });
    const basic=['classic','compare','estimate'].includes(mode);
    $$('.panel').forEach(p=>p.classList.toggle('active',p.id==='panel-'+(basic?mode:'arcade')));
    $('#qNote').removeAttribute('title');
    if(mode==='classic'){
      if(!S.cur)startGame();
      else classicHeader();
    }else if(basic) window.MiniGames.enter(mode);
    else window.Arcade.enter(mode,action);
    if(mode!=='classic'&& $('#tab-hint').classList.contains('active'))switchTab('calc');
    $('#sideTabs [data-tab="hint"]').disabled=mode!=='classic';
    runCalc();
    if(action)showQuestion();
  }
  function applyTheme(){
    document.body.dataset.theme=S.theme;
    $('#themeBtn').setAttribute('aria-pressed',String(S.theme==='dark'));
  }
  function settings(){
    for(const k of ['fxVolume','musicVolume']){
      const input=$('#'+k);
      input.value=profile[k];input.nextElementSibling.value=input.value+'%';
    }
    $('#advance').checked=profile.advance;
    $('#lowMotion').checked=!!profile.lowMotion;
    $('#muteAll').textContent=S.sound?'全部静音':'开启声音';
  }
  function toggleSound(){
    S.sound=!S.sound;saveProfile();audio.configure(profile);refreshHud();settings();
    if(S.sound){audio.unlock();sfx.good()}
  }
  function awards(){
    return [
        ['第一步','答对第一题',profile.solved>0],['小步快跑','单局连续答对 5 题',profile.bestStreak>=5],
        ['多面手','在 5 种训练中得分',Object.keys(profile.modes).length>=5],['登山家','通过 6 道山径关卡',profile.stars.filter(Boolean).length>=6],
        ['再来一次','重练并解决一道错题',profile.recovered>0],['每日一练','完成一次每日挑战',!!profile.daily],
        ['满天星','山径闯关收集 36 颗星',profile.stars.reduce((a,b)=>a+b,0)>=36],['万分俱乐部','累计总分达到 10000',S.totalScore>=10000]
      ];
  }
  let previousAwards;
  function checkAwards(reset=false){
    const current=awards().filter(a=>a[2]).map(a=>a[0]);
    const unlocked=reset?[]:current.filter(name=>!previousAwards.has(name));
    previousAwards=new Set(current);
    $('#awardsBtn').title='成就手册 · '+current.length+' / 8';
    if(unlocked.length)toast('★　解锁成就　'+unlocked.join(' · '),'earned');
  }
  function showQuestion(){
    if(matchMedia('(max-width:1000px)').matches && $('.vista').getBoundingClientRect().top<0)
      $('.vista').scrollIntoView({block:'start'});
  }
  function bindCamp(){
    checkAwards(true);
    for(const d of $$('dialog.sheet')){
      d.querySelector('[data-close]').onclick=()=>d.close();
      d.addEventListener('close',()=>syncClock());
    }
    const open=d=>{d.showModal();syncClock()};
    $('#settingsBtn').onclick=()=>{settings();open($('#settings'))};
    $('#awardsBtn').onclick=()=>{
      const achievements=awards();
      $('#awardsBody').innerHTML=achievements.map(([title,note,ok])=>'<div class="award '+(ok?'earned':'')+'"><b>'+(ok?'★ ':'☆ ')+title+'</b><span>'+note+'</span></div>').join('');
      open($('#awards'));
    };
    $('#pauseBtn').onclick=()=>pause(true);$('#resumeBtn').onclick=()=>pause(false);
    $('#dailyBtn').onclick=()=>setMode('trail','daily');
    $('#journeyBtn').onclick=()=>setMode('trail','map');
    $('#mistakeBtn').onclick=()=>setMode('trail','review');
    $('#quickHint').onclick=()=>{
      switchTab('hint');
      const next=[1,2].find(i=>!S.cur.hints.includes(i));
      if(next)useHint(next);
      else $('.sidebar').scrollIntoView({block:'nearest'});
    };
    $('#muteAll').onclick=toggleSound;
    $('#testSound').onclick=()=>{if(!S.sound)toggleSound();else sfx.win()};
    for(const k of ['fxVolume','musicVolume']){
      $('#'+k).oninput=function(){
        profile[k]=+this.value;
        if(profile[k]>0)S.sound=true;
        saveProfile();audio.configure(profile);audio.unlock();settings();refreshHud();
      };
    }
    $('#advance').onchange=function(){
      profile.advance=this.checked;
      if(!this.checked && S.cur){S.cur.advanceAt=0;$('#nextCount')?.remove()}
      saveProfile();
    };
    $('#lowMotion').onchange=function(){profile.lowMotion=this.checked;normalize();saveProfile()};
    document.addEventListener('visibilitychange',()=>{syncClock();updatePassport()});
    document.addEventListener('keydown',e=>{
      if($('dialog[open]')||e.isComposing||e.altKey||e.ctrlKey||e.metaKey)return;
      if(e.key==='Escape' && manualPause){pause(false);return}
      if(e.target.matches('input,textarea,select'))return;
      if(e.key.toLowerCase()==='p'){e.preventDefault();pause(!manualPause)}
    });
    new MutationObserver(()=>syncClock()).observe(document.body,{attributes:true,subtree:true,attributeFilter:['open']});
    const glossary=$('.course-glossary-launch');
    if(glossary)$('#glossaryMount').append(glossary);
    setInterval(tick,80);
  }

  /* ---------------- 导入导出 ---------------- */
  function exportData() {
    var data = { v: 1, exportedAt: new Date().toISOString(), profile: profile, logs: logs, rank: rank };
    var blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    var a = el('a');
    a.href = URL.createObjectURL(blob);
    a.download = '数感训练场-存档-' + new Date().toISOString().slice(0, 10) + '.json';
    document.body.appendChild(a);
    a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500);
    toast('存档已导出', 'ok');
  }

  function importData(file) {
    var reader = new FileReader();
    reader.onload = function () {
      try {
        var d = JSON.parse(String(reader.result));
        if(!d.profile || typeof d.profile!=='object' || !Array.isArray(d.logs)||!Array.isArray(d.rank))throw Error('bad save');
        const imported=d.profile;
        for(const k of ['totalScore','rounds','solved','totalTime','bestRound','bestStreak']){
          if(!Number.isFinite(imported[k])||imported[k]<0)throw Error('bad number');
        }
        if(typeof imported.player!=='string'||!['light','dark'].includes(imported.theme)||!NS.TIER_CN[imported.tier])throw Error('profile');
        if(!d.logs.concat(d.rank).every(e=>e && typeof e==='object' && Number.isFinite(e.score)))throw Error('records');
        if(imported.mistakes && (!Array.isArray(imported.mistakes)||!imported.mistakes.every(validQuestion)))throw Error('questions');
        if(!confirm('导入将替换本机的进度、记录和排行榜。确定继续？'))return;
        profile={...imported};
        logs=d.logs.slice(0,200); rank=d.rank.slice(0,50);
        hydrateMistakes();normalize();
        Object.assign(S,{player:profile.player,theme:profile.theme,sound:!!profile.sound,peek:!!profile.peek,
          autoTier:!!profile.autoTier,tier:profile.tier,bestStreak:profile.bestStreak,totalScore:profile.totalScore});
        $('#playerName').value=S.player;$('#peekChk').checked=S.peek;
        applyTheme();saveProfile();saveJSON(KEY.log,logs);saveJSON(KEY.rank,rank);
        renderLog();renderRank();resetGames();
        toast('存档已导入', 'ok');
      } catch (e) { toast('导入失败：文件格式不对', 'bad'); }
    };
    reader.readAsText(file);
  }

  /* ---------------- 初始化 ---------------- */
  function resetGames(){
    checkAwards(true);S.cur=null;window.MiniGames.reset();window.Arcade.reset();setMode('classic');
  }
  function init() {
    bindCamp();
    applyTheme();
    $('#playerName').value = S.player;
    $('#peekChk').checked = S.peek;
    $('#soundBtn').classList.toggle('off', !S.sound);
    buildPad();
    buildCalcChips();
    buildConstTable();
    renderLog();
    renderRank();
    refreshHud();

    // 顶栏
    $('#playerName').oninput = function () { S.player = this.value.trim() || '无名数感师'; saveProfile(); renderRank(); };
    $('#themeBtn').onclick = function () { S.theme = S.theme === 'dark' ? 'light' : 'dark'; applyTheme(); saveProfile(); sfx.click(); };
    $('#soundBtn').onclick=toggleSound;
    $$('#modeNav .mode-btn').forEach(function (b) { b.onclick = function () { setMode(b.dataset.mode); sfx.click(); }; });

    // 难度
    $$('#tierSeg button').forEach(function (b) {
      b.onclick = function () {
        var v = +b.dataset.tier;
        if(b.classList.contains('active'))return;
        if (v === 0) { S.autoTier = true; toast('自适应：连击越多，难度越高'); }
        else { S.autoTier = false; S.tier = v; toast('难度固定为「' + NS.TIER_CN[v] + '」（' + NS.DIGITS[v] + ' 位小数）'); }
        saveProfile();
        $$('#tierSeg button').forEach(function (x) {
          var xv = +x.dataset.tier;
          x.classList.toggle('active', S.autoTier ? xv === 0 : xv === S.tier);
        });
        if (S.mode === 'classic') {
          if(S.finished)startGame();
          else {if(!S.cur.done)S.round--;newRound()}
        }
        sfx.click();
      };
    });

    // 答题
    $('#submitBtn').onclick = submitAnswer;
    $('#revealBtn').onclick = function () { if (S.cur && !S.cur.done) revealAnswer(); };
    $('#answerInput').addEventListener('input',()=>{updateValidity();sfx.type()});
    $('#answerInput').addEventListener('keydown', function (e) {
      if (e.key === 'Enter') { e.preventDefault(); submitAnswer(); }
      if (e.key === 'Escape') { this.value = ''; updateValidity(); }
    });
    $('#peekChk').onchange = function () { S.peek = this.checked; saveProfile(); updateValidity(); };

    // 侧栏
    $$('#sideTabs button').forEach(function (b) { b.onclick = function () { switchTab(b.dataset.tab); sfx.click(); }; });
    $('#calcInput').addEventListener('input', runCalc);
    $('#hint1Btn').onclick = function () { useHint(1); };
    $('#hint2Btn').onclick = function () { useHint(2); };
    $('#hint3Btn').onclick = function () { useHint(3); };
    $('#exportBtn').onclick = exportData;
    $('#importBtn').onclick = function () { $('#importFile').click(); };
    $('#importFile').onchange = function () { if (this.files[0]) importData(this.files[0]); this.value = ''; };
    $('#clearDataBtn').onclick = function () {
      if (!confirm('确定清空本机保存的所有成绩与记录？')) return;
      logs = []; rank = [];
      profile = { player: S.player, totalScore: 0, rounds: 0, solved: 0, bestRound: 0, bestStreak: 0, totalTime: 0, theme: S.theme, sound: S.sound, peek: S.peek, tier: S.tier, autoTier: S.autoTier };
      S.totalScore = 0; S.bestStreak = 0;normalize();resetGames();
      saveJSON(KEY.profile, profile); saveJSON(KEY.log, logs); saveJSON(KEY.rank, rank);
      renderLog(); renderRank(); refreshHud();
      toast('数据已清空', 'ok');
    };
    $('#clearRankBtn').onclick = function () {
      if (!confirm('确定清空排行榜？')) return;
      rank = []; saveJSON(KEY.rank, rank); renderRank(); toast('排行榜已清空', 'ok');
    };

    // 全局快捷键（输入框内的回车由各自的监听器处理，避免重复提交）
    document.addEventListener('keydown', function (e) {
      if (S.mode !== 'classic'||!running||e.isComposing||e.repeat) return;
      var tag = (e.target.tagName || '').toLowerCase();
      if (['input','textarea','select','button'].includes(tag)) return;
      if (e.key === 'Enter') { e.preventDefault(); submitAnswer(); }
      else if(!S.cur.done && !e.ctrlKey&&!e.metaKey&&/^[0-9a-zA-Zπ√+*()./^!-]$/.test(e.key)){e.preventDefault();insertAnswer(e.key);sfx.type()}
    });

    setMode('classic');
  }

  // 供小游戏模块复用
  window.NSApp = {
    S: S, sfx: sfx, toast: toast, $: $, $$: $$, el: el, esc: esc,
    saveJSON: saveJSON, loadJSON: loadJSON, KEY: KEY,
    pushLog: pushLog, submitRank: submitRank, get profile() { return profile; },
    setProfile: function (p) { profile = p; }, refreshHud: refreshHud,
    now,banner,saveProfile,setMode,checkAwards,showQuestion,remember,dayKey,burst,checkAnswer,get running(){return running},timeText: timeText, dateText: dateText, fmt: NS.formatPrecise
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
