(function (C) {
  'use strict';
  const { WIDTH: W, HEIGHT: H, patterns, rules, palettes, Engine, Timeline, BoardView, LIFE,
    parseRule, capture, place, bounds, rotate, decodeRLE, encodeRLE, preview, icon, clamp } = C;
  const $ = id => document.getElementById(id);
  const all = (sel, parent = document) => Array.from(parent.querySelectorAll(sel));
  const on = (id, fn) => { $(id).onclick = fn; };
  const pressed = (el, active) => el.setAttribute('aria-pressed',String(!!active));
  const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const number = n => n.toLocaleString('zh-CN');
  const storageKey = 'cellarium.v1.';
  let unavailable = false, toastHandle;
  function toast(msg, duration = 2300) {
    clearTimeout(toastHandle);
    $('toast').textContent = msg; $('toast').hidden = false;
    toastHandle = setTimeout(() => { $('toast').hidden = true; }, duration);
  }
  function read(key, fallback) {
    try {
      const raw = localStorage.getItem(storageKey+key);
      return raw ? JSON.parse(raw) : fallback;
    } catch { unavailable = true; return fallback; }
  }
  function store(key, value) {
    try {
      localStorage.setItem(storageKey+key,JSON.stringify(value));
      return true;
    } catch { return false; }
  }
  const defaults = { theme: 'dark', font: 15, size: 'auto', palette: 0, speed: 8,
    grid: true, glow: true, trails: false, follow: true, wrap: true, density: 28 };
  const prefs = { ...defaults, ...read('settings',{}) };
  if (!palettes[prefs.palette]) prefs.palette = 0;
  const memoryWarning = '浏览器无法写入本地存储，当前修改只在本次打开时有效。';
  function savePrefs() {
    if (!store('settings',prefs)) toast(memoryWarning,4200);
  }
  const loadList = key => {
    const data = read(key,[]);
    return Array.isArray(data) ? data.filter(x => x && typeof x.name === 'string') : [];
  };
  let customRules = loadList('rules').filter(x => {
    try { return parseRule(x.code).code === x.code; } catch { return false; }
  });
  let scenes = loadList('scenes');
  const systemDark = matchMedia('(prefers-color-scheme: dark)');
  const smallScreen = matchMedia('(max-width: 960px)');
  const app = $('app'), modal = $('dialog'), content = $('content'), world = $('world');
  const engine = new Engine(), view = new BoardView(world);
  let time, label, demoId, ruleName, tool = 'pencil', stamp = null, edit = null;
  let playing = false, lastTime = 0, credit = 0, raf = 0, persistHandle = 0;
  let disposePanel = null, recolorPanel = null;
  let modalResume = false, previousFocus = null, dirty = true;
  const undoStack = [], redoStack = [];

  function applySettings() {
    const light = prefs.theme === 'light' || (prefs.theme === 'auto' && !systemDark.matches);
    document.documentElement.dataset.theme = light ? 'light' : 'dark';
    document.documentElement.style.fontSize = prefs.font + 'px';
    document.querySelector('meta[name="theme-color"]').content = light ? '#ffffff' : '#11141d';
    view.setPalette(prefs.palette,light);
    view.showGrid = prefs.grid; view.trails = prefs.trails; view.glow = prefs.glow;
    pressed($('grid'),prefs.grid);
    renderColors(); refreshPreviews(); requestDraw();
    if ($('curve')) chart();
    recolorPanel?.();
  }
  function windowSize() {
    const size = /^(\d{3,4})x(\d{3,4})$/.exec(prefs.size);
    if (!size) return null;
    return [Number(size[1]),Number(size[2])];
  }
  const startSize = windowSize();
  if (startSize) {
    app.dataset.windowWidth = String(startSize[0]);
    app.style.maxWidth = startSize[0]+'px';
    app.style.maxHeight = startSize[1]+'px';
  }
  systemDark.addEventListener('change', () => { if (prefs.theme === 'auto') applySettings(); });

  // Only a packed current frame and its origin are needed for reload.
  function snapshot() {
    return {
      time, label, demoId, ruleName, palette: prefs.palette,
      viewport: [view.cx,view.cy,view.zoom]
    };
  }
  function serialize(name = label, includeOrigin = false) {
    const f = time.frame;
    const data = {
      name, demoId, ruleName, wrap: time.wrap, palette: prefs.palette,
      rle: encodeRLE(f.cells,time.rule.code,W,false), generation: f.generation
    };
    if (includeOrigin && f !== time.origin) {
      data.origin = encodeRLE(time.origin.cells,time.rule.code,W,false);
      data.first = time.origin.generation;
    }
    return data;
  }
  function persist() {
    clearTimeout(persistHandle);
    if (!time) return;
    const data = serialize(label,true);
    data.viewport = [view.cx,view.cy,view.zoom];
    if (!store('current',data) && !unavailable) {
      unavailable = true; toast(memoryWarning,4200);
    }
  }
  function scheduleSave() {
    clearTimeout(persistHandle); persistHandle = setTimeout(persist,400);
  }
  function sceneState(data) {
    const pat = decodeRLE(data.rle);
    const frame = new Timeline(engine,place(pat),pat.rule,data.wrap !== false,
      Number.isSafeInteger(data.generation) && data.generation>=0 ? data.generation : 0);
    if (data.origin) frame.origin = capture(place(decodeRLE(data.origin)),data.first || 0);
    return { time:frame, label:String(data.name || '未命名场景'),
      demoId:data.demoId, ruleName:data.ruleName,
      palette:palettes[data.palette] ? data.palette : prefs.palette, viewport:data.viewport };
  }
  function restore(s) {
    time = s.time; label = s.label; demoId = s.demoId; ruleName = s.ruleName;
    if (prefs.palette !== s.palette) {
      prefs.palette = s.palette; applySettings();
    }
    prefs.wrap = time.wrap;
    if (Array.isArray(s.viewport) && s.viewport.length === 3 && s.viewport.every(Number.isFinite)) {
      [view.cx,view.cy,view.zoom] = s.viewport; view.align();
    } else view.fit(time.frame.cells,true);
    sync();
  }
  function remember(stack, item) {
    stack.push(item);
    let count = 0;
    for (let i = stack.length-1; i>=0; --i) {
      count += stack[i].time.frames.length;
      if (count>1050 || stack.length-i > 60) { stack.splice(0,i+1); break; }
    }
  }
  function beforeChange() {
    pause(); modalResume = false;
    if (time) remember(undoStack,snapshot());
    redoStack.length = 0;
  }
  function history(back) {
    const source = back ? undoStack : redoStack;
    if (!source.length) return;
    pause();
    remember(back ? redoStack : undoStack,snapshot());
    restore(source.pop()); savePrefs();
  }
  function newSeed(cells, title, id = null, code = time.rule.code, preferred = ruleName) {
    beforeChange();
    time = new Timeline(engine,cells,code,prefs.wrap);
    label = title; demoId = id; ruleName = preferred;
    sync();
  }
  function loadPattern(pattern, keepRule = false) {
    const code = keepRule ? time.rule.code : pattern.rule;
    const changed = time && code !== time.rule.code;
    newSeed(place(pattern),pattern.title,pattern.id,code,keepRule ? ruleName : '');
    if (pattern.id === 'wings') view.reset();
    else view.fit(time.frame.cells,true);
    setTool('pencil'); closeSide();
    if (changed) toast('已切换到' + currentRule().name + ' · ' + time.rule.code);
    else if (pattern.id !== 'wings') toast(pattern.description,3500);
  }
  function currentRule() {
    const list = rules.concat(customRules);
    const code = time.rule.code;
    return list.find(r => r.code === code && r.name === ruleName) ||
      list.find(r => r.code === code) || {name:'未保存规则',code,unsaved:true};
  }
  function changeRule(code,name = '') {
    if (code === time.rule.code) { ruleName = name; sync(); return; }
    newSeed(time.frame.cells,label,demoId,code,name);
  }
  function sync() {
    $('undo').disabled = undoStack.length === 0;
    $('redo').disabled = redoStack.length === 0;
    const rule = currentRule();
    adjustPlaybackRate();
    $('rule-name').textContent = rule.name;
    $('rule-code').textContent = rule.code;
    $('rules').title = rule.name + ' · ' + rule.code + (rule.description ? '\n' + rule.description : '');
    $('custom').innerHTML = rule.unsaved ? icon('save')+'保存规则' : icon('plus')+'自定义';
    setNumbers($('quick-numbers'),time.rule);
    all('#favorites button').forEach(b => pressed(b,b.dataset.id === demoId));
    updateStats(); requestDraw(); scheduleSave();
  }
  function followDemo() {
    if (!prefs.follow || !['ship','glider'].includes(demoId) || time.rule.code!==LIFE || stroke) return;
    const box = bounds(time.frame.cells);
    if (!box || box.w>8 || box.h>8) return;
    const x = box.x+box.w/2, y = box.y+box.h/2;
    const dx = x-view.cx, dy = y-view.cy;
    const rx = Math.max(1,view.w/view.step*.32-box.w/2);
    const ry = Math.max(1,view.h/view.step*.31-box.h/2);
    if (Math.abs(dx)>rx || Math.abs(dy)>ry) {
      view.cx += dx-clamp(dx,-rx,rx); view.cy += dy-clamp(dy,-ry,ry);
      view.align();
    }
  }
  function updateStats() {
    const frame = time.frame;
    $('gen').textContent = number(frame.generation);
    $('population').textContent = number(edit ? capture(edit).count : frame.count);
    $('prev').disabled = time.cursor === 0;
    $('restart').title = '重置到「' + label + '」的起始状态（R）';
  }
  function requestDraw() {
    dirty = true;
    if (!raf) raf = requestAnimationFrame(tick);
  }
  function tick(now) {
    raf = 0;
    if (playing) {
      credit += Math.max(0,Math.min(220,now-lastTime))*Number($('speed').value)/1000;
      lastTime = now;
      if (credit>=1) {
        while (credit>=1) { time.step(); --credit; }
        dirty = true; followDemo(); updateStats();
      }
      raf = requestAnimationFrame(tick);
    }
    if (dirty) {
      view.draw(time,edit,stamp);
      $('zoom').textContent = Math.round(view.zoom*100)+'%';
      $('zoom-in').disabled = view.zoom >= view.maxZoom-.0001;
      $('zoom-out').disabled = view.zoom <= view.minZoom+.0001;
      dirty = false;
    }
  }
  function playback(run) {
    if (playing === run) return;
    playing = run;
    app.classList.toggle('running',playing);
    $('play').innerHTML = icon(playing?'pause':'play')+'<span>'+(playing?'暂停':'开始')+'</span>';
    $('state').textContent = playing ? '演化中' : '已暂停';
    if (playing) {
      lastTime = performance.now(); credit = 0; requestDraw();
    } else scheduleSave();
  }
  function pause() { playback(false); }
  function step(forward) {
    pause();
    if (forward) time.step(); else time.seek(time.cursor-1);
    followDemo(); updateStats(); requestDraw(); scheduleSave();
  }
  function reset() {
    pause(); time.reset(); updateStats(); requestDraw(); scheduleSave();
    if (demoId === 'wings') view.reset();
    else if (time.frame.count) view.fit(time.frame.cells,true);
  }
  function rangeStyle(input) {
    input.style.setProperty('--fill',100*(input.value-input.min)/(input.max-input.min || 1)+'%');
  }
  // B0 without S8 flips the empty background on successive generations.
  // Limit screen updates for this case without changing the user's normal speed.
  const alternating = rule => rule.birth.includes('0') && !rule.survive.includes('8');
  function adjustPlaybackRate() {
    const slow = alternating(time.rule);
    const slider = $('speed');
    slider.max = slow ? 2 : 30;
    slider.value = Math.min(Number(slider.max),prefs.speed);
    slider.title = slow ? '当前规则会让大片背景明灭，播放速度上限为每秒 2 代。' : '每秒演化的代数';
    updateSpeed();
  }
  function updateSpeed() {
    $('speed-value').textContent = $('speed').value+' 代/秒';
    rangeStyle($('speed'));
  }
  $('speed').oninput = () => {
    prefs.speed = Number($('speed').value);
    updateSpeed(); savePrefs();
  };
  on('play',() => playback(!playing));
  on('prev',() => step(false));
  on('next',() => step(true));
  on('restart',reset);
  on('undo',() => history(true));
  on('redo',() => history(false));
  on('clear',() => {
    newSeed(new Uint8Array(W*H),'空白画布'); view.reset(); setTool('pencil');
  });
  on('random',() => {
    const cells = new Uint8Array(W*H);
    const w = Math.min(W,Math.floor(view.w/view.base*.74)), h = Math.min(H,Math.floor(view.h/view.base*.7));
    const left = Math.floor((W-w)/2), top = Math.floor((H-h)/2);
    for (let y=top; y<top+h; ++y) for (let x=left; x<left+w; ++x)
      cells[y*W+x] = +(Math.random()*100 < prefs.density);
    newSeed(cells,'随机细胞'); view.reset(); setTool('pencil');
  });
  on('grid',() => {
    prefs.grid = !prefs.grid; view.showGrid = prefs.grid; view.bgDirty = true;
    pressed($('grid'),prefs.grid); savePrefs(); requestDraw();
  });
  on('expand',() => {
    closeSide();
    const focus = app.classList.toggle('focus');
    pressed($('expand'),focus); $('expand').innerHTML = icon(focus?'shrink':'expand');
    $('expand').title = focus ? '退出专注模式（Esc）' : '专注模式（F）';
  });
  function changeView(fn) { fn(); view.hov = null; requestDraw(); scheduleSave(); }
  on('zoom-in',() => changeView(() => view.zoomAt(1.25)));
  on('zoom-out',() => changeView(() => view.zoomAt(.8)));
  on('zoom',() => changeView(() => view.reset()));
  on('fit',() => changeView(() => view.fit(time.frame.cells)));
  window.addEventListener('pagehide',persist);
  document.addEventListener('visibilitychange',() => {
    if (document.hidden) { pause(); persist(); }
  });

  // A single pointer stroke is one undoable edit. A second touch cancels the
  // uncommitted stroke and changes the gesture to a two-finger zoom.
  const pointers = new Map();
  let stroke = null, pinch = null, changed = false, keyboardCell = null;
  const inside = (x,y) => x>=0 && y>=0 && x<W && y<H;
  const local = e => {
    const r = world.getBoundingClientRect();
    return [e.clientX-r.left,e.clientY-r.top];
  };
  function setTool(name, pattern = null) {
    tool = name; stamp = pattern; view.hov = null; keyboardCell = null;
    world.dataset.cursor = name;
    all('[data-tool]').forEach(b => pressed(b,b.dataset.tool === name));
    pressed($('stamp'),!!stamp);
    $('stamp-info').hidden = !stamp;
    if (stamp) $('stamp-title').textContent = stamp.title;
    $('hint').textContent = {
      pencil:'左键绘制　右键擦除　滚轮缩放', eraser:'拖动擦除　滚轮缩放',
      hand:'拖动画布　滚轮缩放', stamp:'点击盖印　R 旋转　M 镜像'
    }[name];
    requestDraw();
  }
  all('[data-tool]').forEach(b => b.onclick = () => setTool(b.dataset.tool));
  on('stamp',() => library(true));
  on('stop-stamp',() => setTool('pencil'));
  on('rotate',() => {
    if (!stamp) return;
    for (let i=0; i<3; i++) stamp = rotate(stamp);
    requestDraw();
  });
  on('mirror',() => {
    if (!stamp) return;
    stamp = { ...stamp, points:stamp.points.map(([x,y]) => [stamp.w-x-1,y]) };
    requestDraw();
  });
  function drawPoint(x,y,v) {
    if (!inside(x,y) || edit[y*W+x] === v) return;
    edit[y*W+x] = v; changed = true;
  }
  function paintLine([x0,y0],[x,y],v) {
    const n = Math.max(1,Math.abs(x-x0),Math.abs(y-y0));
    for (let i=0; i<=n; ++i)
      drawPoint(Math.round(x0+(x-x0)*i/n),Math.round(y0+(y-y0)*i/n),v);
  }
  function startEdit(p, erasing) {
    pause();
    const [x,y] = p;
    edit = time.frame.cells.slice(); changed = false;
    if (stamp && !erasing) {
      for (const [dx,dy] of stamp.points)
        drawPoint(x-Math.floor(stamp.w/2)+dx,y-Math.floor(stamp.h/2)+dy,1);
    } else {
      const value = erasing ? 0 : +(edit[y*W+x] !== 1);
      stroke.value = value; drawPoint(x,y,value);
    }
    updateStats(); requestDraw();
  }
  function commit(cancel) {
    const data = edit;
    edit = null; stroke = null; pinch = null;
    if (!cancel && data && changed) newSeed(data,'手绘图案');
    else { updateStats(); requestDraw(); }
    world.dataset.cursor = tool;
    scheduleSave();
  }
  function gesture() {
    const [[x1,y1],[x2,y2]] = [...pointers.values()];
    return { x:(x1+x2)/2, y:(y1+y2)/2, gap:Math.max(1,Math.hypot(x1-x2,y1-y2)) };
  }
  world.oncontextmenu = e => e.preventDefault();
  world.onpointerdown = e => {
    if (e.button>2) return;
    e.preventDefault(); world.setPointerCapture(e.pointerId);
    keyboardCell = null;
    const pos = local(e);
    pointers.set(e.pointerId,pos);
    view.hov = null;
    if (pointers.size>1) {
      commit(true); pinch = gesture(); return;
    }
    const cell = view.position(...pos);
    const pan = e.button === 1 || e.shiftKey || (tool === 'hand' && e.button !== 2);
    stroke = { pos, cell, pan };
    if (pan) world.dataset.cursor = 'grab';
    else if (inside(...cell)) startEdit(cell,tool==='eraser' || e.button===2);
  };
  world.onpointermove = e => {
    const pos = local(e), cell = view.position(...pos);
    if (pointers.has(e.pointerId)) pointers.set(e.pointerId,pos);
    if (pinch && pointers.size>=2) {
      const now = gesture();
      view.zoomAt(now.gap/pinch.gap,pinch.x,pinch.y);
      view.pan(now.x-pinch.x,now.y-pinch.y);
      pinch = now;
    } else if (stroke && pointers.has(e.pointerId)) {
      if (stroke.pan) view.pan(pos[0]-stroke.pos[0],pos[1]-stroke.pos[1]);
      else if (edit && stroke.value!==undefined) {
        paintLine(stroke.cell,cell,stroke.value); updateStats();
      }
      stroke.cell = cell; stroke.pos = pos;
    } else if (e.pointerType !== 'touch' && tool!=='hand' && !pinch) {
      if (view.hov && view.hov[0]===cell[0] && view.hov[1]===cell[1]) return;
      view.hov = cell;
    } else return;
    requestDraw();
  };
  world.onpointerup = world.onpointercancel = world.onlostpointercapture = e => {
    if (!pointers.delete(e.pointerId)) return;
    if (!pointers.size) commit(e.type === 'pointercancel');
  };
  world.onpointerleave = () => { view.hov = null; requestDraw(); };
  world.addEventListener('wheel',e => {
    e.preventDefault();
    if (stroke) return;
    const dy = e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?240:1);
    changeView(() => view.zoomAt(Math.exp(-clamp(dy,-200,200)*.0017),...local(e)));
  },{passive:false});

  // Rule editor and live B/S buttons use the same parser and grid.
  function numberGrid(element, action, detailed = false) {
    element.innerHTML = ['birth','survive'].map((kind,row) =>
      '<div class="number-row '+kind+'"><span>'+(row?'存活':'诞生')+(detailed && innerWidth>680?(row?' S':' B'):'')+
      '</span>'+Array.from({length:9},(_,n) => '<button type="button" data-kind="'+kind+
      '" data-n="'+n+'" aria-label="'+(row?'存活':'诞生')+'条件 '+n+' 个邻居" title="'+n+
      ' 个活邻居时'+(row?'存活':'诞生')+'">'+n+'</button>').join('')+'</div>').join('');
    all('button',element).forEach(b => b.onclick = () => {
      pressed(b,b.getAttribute('aria-pressed')!=='true');
      const active = kind => all('.'+kind+' button[aria-pressed="true"]',element).map(el => el.dataset.n).join('');
      action('B'+active('birth')+'/S'+active('survive'));
    });
  }
  function setNumbers(element, rule) {
    all('button',element).forEach(b => pressed(b,rule[b.dataset.kind].includes(b.dataset.n)));
  }
  function show(title, html, wide = false) {
    stopPreview();
    if (!modal.open) {
      previousFocus = document.activeElement;
      modalResume = playing;
      pause(); closeSide();
    }
    $('dialog-title').textContent = title;
    modal.classList.toggle('wide',wide);
    all('canvas',content).forEach(c => thumbs.unobserve(c));
    content.innerHTML = html; content.scrollTop = 0;
    if (!modal.open) modal.showModal();
    else $('close').focus({preventScroll:true});
    all('[data-cancel]',content).forEach(b => b.onclick = () => dismiss());
  }
  function dismiss(resume = true) {
    if (!modal.open) return;
    stopPreview();
    if ($('curve')) {
      time.seek(entryCursor); followDemo(); updateStats(); requestDraw(); scheduleSave();
    }
    all('canvas',content).forEach(c => thumbs.unobserve(c));
    disposePanel?.(); disposePanel = null; recolorPanel = null;
    modal.close(); content.replaceChildren();
    if (previousFocus && previousFocus.isConnected) previousFocus.focus({preventScroll:true});
    if (resume && modalResume) playback(true);
    modalResume = false;
  }
  modal.oncancel = e => { e.preventDefault(); dismiss(); };
  modal.onclick = e => {
    if (e.target !== modal) return;
    const r = modal.getBoundingClientRect();
    if (e.clientX<r.left || e.clientX>r.right || e.clientY<r.top || e.clientY>r.bottom) dismiss();
  };
  on('close',() => dismiss());
  function askDelete(title, name, done, cancel) {
    show(title,'<div class="stack"><p>确认删除「'+esc(name)+'」？删除后无法恢复。</p>'+
      '<div class="actions"><button id="abort">取消</button><button id="confirm" class="danger bordered">删除</button></div></div>');
    on('abort',cancel); on('confirm',done);
  }
  function editor(existing = null) {
    const initial = existing || {name:'',code:time.rule.code};
    show(existing?'编辑规则':'自定义规则',
      '<form id="edit-rule" class="stack">'+
      '<label>规则名称<input id="input-name" maxlength="24" placeholder="为新规则取名" autocomplete="off" value="'+esc(initial.name)+'"></label>'+
      '<label>规则代码<input spellcheck="false" autocomplete="off" id="input-code" maxlength="64" value="'+esc(initial.code)+'"></label>'+
      '<div id="edit-numbers" class="numbers"></div>'+
      '<p>每个细胞有 8 个邻居。B 决定空格何时诞生，S 决定活细胞何时存活。点选数字或直接编辑代码。</p>'+
      '<div class="error" id="err" role="alert"></div>'+
      '<div class="actions"><button type="button" id="use-rule">仅应用</button><button class="primary" type="submit">保存并应用</button></div></form>');
    const input = $('input-code'), box = $('edit-numbers');
    numberGrid(box,code => { input.value = code; $('err').textContent = ''; },true);
    setNumbers(box,parseRule(initial.code));
    input.oninput = () => {
      try { setNumbers(box,parseRule(input.value)); $('err').textContent = ''; }
      catch (err) { $('err').textContent = err.message; }
    };
    function apply(save) {
      try {
        const code = parseRule(input.value).code;
        const name = $('input-name').value.trim();
        if (save) {
          if (!name) throw new Error('请填写规则名称。');
          if (rules.concat(customRules).some(r => r.name === name && r !== existing))
            throw new Error('这个名称已使用，请换一个名称。');
          const list = customRules.slice();
          if (existing) list[list.indexOf(existing)] = {name,code};
          else list.unshift({name,code});
          if (!store('rules',list)) throw new Error('规则未保存。请允许浏览器使用本地存储，或先仅应用规则。');
          customRules = list;
        }
        changeRule(code,save?name:'');
        dismiss(false); toast((save?'已保存并应用「'+name+'」':'已应用规则')+' · '+code);
      } catch (err) { $('err').textContent = err.message; }
    }
    $('edit-rule').onsubmit = e => { e.preventDefault(); apply(true); };
    on('use-rule',() => apply(false));
    $('input-name').focus();
  }
  function ruleList() {
    const active = currentRule();
    const section = (list,custom) => '<div class="rule-list">'+list.map((r,i) =>
      '<div class="rule-option"><button data-rule="'+i+'" data-source="'+(custom?'mine':'preset')+'" aria-pressed="'+(r===active)+'">'+
      '<span class="between"><b>'+esc(r.name)+'</b><code>'+esc(r.code)+'</code></span>'+
      (r.description?'<small>'+esc(r.description)+'</small>':'')+'</button>'+
      (custom?'<button class="square" aria-label="编辑规则" data-edit="'+i+'">'+icon('pencil')+'</button>'+
      '<button class="square danger" aria-label="删除规则" data-del="'+i+'">'+icon('trash')+'</button>':'')+'</div>').join('')+'</div>';
    show('选择演化规则','<div class="stack"><div><div class="section-title"><h3>我的规则</h3>'+
      '<button class="link" id="create-rule">'+icon('plus')+'自定义</button></div>'+
      (customRules.length?section(customRules,true):'<p>保存的自定义规则会显示在这里。</p>')+
      '</div><div><h3 class="section-title">内置规则</h3>'+section(rules,false)+'</div></div>');
    on('create-rule',() => editor());
    all('[data-rule]',content).forEach(b => b.onclick = () => {
      const rule = (b.dataset.source==='mine'?customRules:rules)[+b.dataset.rule];
      changeRule(rule.code,rule.name); dismiss(false);
    });
    all('[data-edit]',content).forEach(b => b.onclick = () => editor(customRules[+b.dataset.edit]));
    all('[data-del]',content).forEach(b => b.onclick = () => {
      const r = customRules[+b.dataset.del];
      askDelete('删除规则',r.name,() => {
        const list = customRules.filter(t => t!==r);
        if (!store('rules',list)) { show('删除失败','<p>请检查本地存储权限。</p>'); return; }
        customRules = list;
        if (r.name === ruleName) ruleName = '';
        sync(); ruleList();
      },ruleList);
    });
  }
  on('rules',ruleList); on('custom',() => editor());
  numberGrid($('quick-numbers'),code => changeRule(code));

  // The gallery renders actual coordinates, including the stamp previews.
  const observed = new WeakMap();
  function paintMini(el) {
    const item = observed.get(el);
    if (item) preview(el,item.pattern,item.hue,view.light);
  }
  const thumbs = new ResizeObserver(entries => entries.forEach(e => paintMini(e.target)));
  function bindMini(el,pattern,hue) {
    observed.set(el,{pattern,hue});
    thumbs.observe(el);
  }
  function refreshPreviews() { all('.card canvas, .scene-preview').forEach(paintMini); }
  // Hover previews are discarded when the pointer leaves. Never advance
  // the user's timeline just to animate a gallery card.
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let miniTimer = 0, miniCanvas = null;
  function stopPreview() {
    clearTimeout(miniTimer);
    if (miniCanvas?.isConnected) paintMini(miniCanvas);
    miniCanvas = null;
  }
  function animateMini(canvas, pattern) {
    stopPreview();
    if (reduceMotion.matches) return;
    miniCanvas = canvas;
    const demo = new Timeline(engine,place(pattern),pattern.rule,false,0,2);
    const limit = {blink:2,toad:2,beacon:2,pulsar:3,glider:4,ship:4,gun:30,replicator:12}[pattern.id] || 20;
    const moving = pattern.id==='glider' || pattern.id==='ship';
    const init = bounds(demo.frame.cells);
    function advanceMini() {
      if (!canvas.isConnected || document.hidden || reduceMotion.matches) { stopPreview(); return; }
      if (demo.frame.generation>=limit || !demo.frame.count) {
        demo.reset(); paintMini(canvas);
        miniTimer = setTimeout(advanceMini,750); return;
      }
      const frame = demo.step(), box = bounds(frame.cells);
      if (box) {
        // Stationary oscillators keep the same center. Recenter on a moving ship.
        const x = moving ? box.x : Math.min(init.x,box.x);
        const y = moving ? box.y : Math.min(init.y,box.y);
        const w = moving ? box.w : Math.max(init.x+init.w,box.x+box.w)-x;
        const h = moving ? box.h : Math.max(init.y+init.h,box.y+box.h)-y;
        const points = [];
        for (let j=y;j<y+h;j++) for (let i=x;i<x+w;i++) if (frame.cells[j*W+i]) points.push([i-x,j-y]);
        preview(canvas,{w,h,points},pattern.hue,view.light);
      }
      miniTimer = setTimeout(advanceMini,limit<=4?330:180);
    }
    miniTimer = setTimeout(advanceMini,580);
  }
  function renderCards(container, items, mode = 'favorite') {
    all('canvas',container).forEach(c => thumbs.unobserve(c));
    container.innerHTML = items.map(p =>
      '<button class="card" data-id="'+p.id+'" aria-pressed="'+(mode!=='stamp' && demoId===p.id)+'" aria-label="'+p.title+'" title="'+p.description+'">'+
      icon('check')+'<canvas aria-hidden="true"></canvas><b>'+p.title+'</b>'+
      (mode!=='favorite'?'<small>'+p.description+'</small>':'')+
      (mode==='library' && p.rule!==LIFE ? '<span>'+rules.find(r => r.code===p.rule).name+'</span>':'')+'</button>').join('');
    all('button',container).forEach((b,i) => {
      const pattern = items[i];
      const canvas = b.querySelector('canvas');
      bindMini(canvas,pattern,pattern.hue);
      b.onpointerenter = e => { if (e.pointerType==='mouse') animateMini(canvas,pattern); };
      b.onpointerleave = stopPreview;
      b.onclick = () => {
        stopPreview();
        const keep = !!$('keep-rule')?.checked;
        dismiss(false);
        if (mode === 'stamp') { setTool('stamp',pattern); toast('点击画布放置「'+pattern.title+'」'); }
        else loadPattern(pattern,keep);
      };
    });
  }
  function library(asStamp = false) {
    const categories = ['全部','创意','飞船','振荡','异规则','其他'];
    show(asStamp?'选择印章':'演示图案',
      '<div class="stack"><p>'+(asStamp?'选择后点击画布叠加图案。印章保留当前的演化规则。':
      '悬停预览演化，选择图案后点击开始或单步观察。载入图案后可撤销。')+'</p>'+
      (!asStamp?'<label class="between setting-row">沿用当前规则 '+esc(time.rule.code)+'<input type="checkbox" id="keep-rule"></label>':'')+
      '<div class="tabs">'+categories.map((name,i) => '<button data-filter="'+i+'">'+name+'</button>').join('')+
      '</div></div><div id="library" class="library"></div>',true);
    function filter(i) {
      all('[data-filter]').forEach(b => pressed(b,+b.dataset.filter===i));
      const list = patterns.filter(p => i===0 || categories[i]===p.category ||
        (i===categories.length-1 && !categories.includes(p.category)));
      renderCards($('library'),list,asStamp?'stamp':'library');
    }
    all('[data-filter]').forEach(b => b.onclick = () => filter(+b.dataset.filter));
    filter(0);
  }
  function renderColors() {
    $('palette-name').textContent = palettes[prefs.palette].name;
    $('palettes').innerHTML = palettes.map((p,i) =>
      '<button aria-label="'+p.name+'" title="'+p.name+'" aria-pressed="'+(i===prefs.palette)+
      '" style="background:linear-gradient(140deg,'+p.stops.join(',')+')">'+icon('check')+'</button>').join('');
    all('#palettes button').forEach((b,i) => b.onclick = () => {
      prefs.palette = i; applySettings(); savePrefs(); scheduleSave();
      if (smallScreen.matches) closeSide();
    });
  }
  function openSide(section) {
    $('toast').hidden = true;
    $('sidebar').dataset.sheet = section;
    $('sidebar').classList.add('open'); $('shade').hidden = false;
    $('side-inner').scrollTop = 0;
    document.querySelector('main').inert = true;
    document.querySelector('header').inert = true;
    $('hide-side').focus({preventScroll:true});
  }
  function closeSide() {
    $('sidebar').classList.remove('open'); $('shade').hidden = true;
    document.querySelector('main').inert = false;
    document.querySelector('header').inert = false;
  }
  on('shade',closeSide); on('hide-side',closeSide);
  smallScreen.addEventListener('change',closeSide);
  on('mobile-rule',() => openSide('rule'));
  on('mobile-gallery',() => library());
  on('mobile-color',() => openSide('color'));
  on('gallery',() => library());
  function saveScene() {
    let suggested = label;
    let n = 2;
    while (scenes.some(s => s.name === suggested)) suggested = label.slice(0,25)+' '+n++;
    show('保存场景','<form id="save-form" class="stack">'+
      '<label>场景名称<input id="scene-name" autocomplete="off" maxlength="32" value="'+esc(suggested)+'"></label>'+
      '<p>保存第 '+number(time.frame.generation)+' 代的图案、规则、边界和配色。可在本浏览器的「我的场景」中打开。</p>'+
      '<p id="err" class="error" role="alert"></p>'+
      '<div class="actions"><button type="button" data-cancel>取消</button><button class="primary" type="submit">保存</button></div></form>');
    $('scene-name').focus(); $('scene-name').select();
    $('save-form').onsubmit = e => {
      e.preventDefault();
      const name = $('scene-name').value.trim();
      if (!name) { $('err').textContent = '请填写场景名称。'; return; }
      if (scenes.some(s => s.name === name)) { $('err').textContent = '这个名称已存在，请换一个名称。'; return; }
      const data = [serialize(name),...scenes];
      if (!store('scenes',data)) { $('err').textContent = '保存失败，请检查本地存储空间和权限。'; return; }
      scenes = data;
      dismiss(); toast('已保存「'+name+'」');
    };
  }
  function sceneList() {
    const blocks = scenes.map((s,i) =>
      '<div class="scene"><button data-scene="'+i+'"><canvas class="scene-preview"></canvas><span><b>'+
      esc(s.name)+'</b><small>第 '+number(s.generation || 0)+' 代</small></span></button>'+
      '<button class="square danger" aria-label="删除场景" data-trash="'+i+'">'+icon('trash')+'</button></div>').join('');
    show('我的场景','<div class="stack"><div class="tabs"><button id="import">'+icon('import')+'导入 RLE</button>'+
      '<button id="export">'+icon('export')+'导出当前图案</button></div>'+
      (blocks || '<div class="empty">'+icon('folder')+'<h3>还没有保存的场景</h3><p>试试画一个图案，或者保存当前这一代。</p></div>')+
      '<button class="bordered" id="save-current">'+icon('save')+'保存当前场景</button></div>');
    on('save-current',saveScene); on('import',importDialog); on('export',exportDialog);
    all('[data-scene]',content).forEach(b => {
      const scene = scenes[+b.dataset.scene];
      try {
        const pattern = decodeRLE(scene.rle);
        const cropped = decodeRLE(encodeRLE(place(pattern),pattern.rule));
        bindMini(b.querySelector('canvas'),cropped,scene.palette || 0);
        b.onclick = () => {
          const data = sceneState(scene);
          beforeChange(); restore(data); savePrefs();
          setTool('pencil'); dismiss(false); toast('已打开「'+scene.name+'」');
        };
      } catch {
        b.disabled = true; b.querySelector('small').textContent = '无法读取此场景';
      }
    });
    all('[data-trash]',content).forEach(b => b.onclick = () => {
      const scene = scenes[+b.dataset.trash];
      askDelete('删除场景',scene.name,() => {
        const list = scenes.filter(s => s!==scene);
        if (!store('scenes',list)) { show('删除失败','<p>请检查本地存储权限。</p>'); return; }
        scenes = list; sceneList();
      },sceneList);
    });
  }
  function importDialog() {
    show('导入图案','<form class="stack" id="import-form"><p>粘贴二态 RLE 文本，或选择文件。最大尺寸为 '+W+' × '+H+'，省略规则时使用康威规则。</p>'+
      '<input type="file" id="file" accept=".rle,.txt" aria-label="选择图案文件">'+
      '<textarea id="rle-input" aria-label="RLE 图案代码" spellcheck="false" maxlength="500000" placeholder="x = 3, y = 3, rule = B3/S23&#10;bo$2bo$3o!"></textarea>'+
      '<div class="error" id="err" role="alert"></div><div class="actions"><button data-cancel type="button">取消</button>'+
      '<button class="primary" type="submit">载入图案</button></div></form>');
    const field = $('rle-input'), error = $('err');
    $('file').onchange = async e => {
      const file = e.target.files[0];
      if (!file) return;
      try {
        if (file.size>500000) throw new Error('文件不能超过 500 KB。');
        field.value = await file.text(); error.textContent = '';
      } catch (err) { field.value = ''; error.textContent = err.message; }
    };
    $('import-form').onsubmit = e => {
      e.preventDefault();
      try {
        const pattern = decodeRLE(field.value);
        newSeed(place(pattern),pattern.title || '导入图案',null,pattern.rule,'');
        view.fit(time.frame.cells,true); setTool('pencil'); dismiss(false); toast('已载入图案');
      } catch (err) { error.textContent = err.message; }
    };
  }
  function exportDialog() {
    const name = label.replace(/[\r\n]/g,' ');
    const text = '#N '+name+'\n'+encodeRLE(time.frame.cells,time.rule.code);
    show('导出当前图案','<div class="stack"><p>导出当前图案及演化规则，可在其他支持二态 RLE 的工具中打开。</p>'+
      '<textarea readonly aria-label="RLE 图案" id="rle-output" spellcheck="false"></textarea>'+
      '<div class="actions"><button id="copy">复制文本</button><button id="download" class="primary">'+icon('export')+'下载 RLE</button></div></div>');
    $('rle-output').value = text;
    on('copy',async () => {
      const output = $('rle-output'), btn = $('copy');
      try { await navigator.clipboard.writeText(text); btn.textContent = '已复制'; }
      catch { output.focus(); output.select(); btn.textContent = '请手动复制'; }
    });
    on('download',() => {
      const a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([text],{type:'text/plain;charset=utf-8'}));
      a.download = 'Cellarium-'+time.frame.generation+'.rle';
      a.click(); setTimeout(() => URL.revokeObjectURL(a.href),3000);
    });
  }
  on('save',saveScene); on('scenes',sceneList);

  // Population history. Scrubbing previews real frames, with an explicit
  // restore point when the panel is closed without selecting a generation.
  let entryCursor = 0;
  function chart() {
    const canvas = $('curve'), frame = time.frame;
    $('at-gen').textContent = number(frame.generation);
    $('at-count').textContent = number(frame.count);
    $('at-born').textContent = time.cursor ? '+'+number(frame.born) : '—';
    $('at-died').textContent = time.cursor ? '−'+number(frame.died) : '—';
    const slider = $('scrub');
    slider.value = time.cursor; rangeStyle(slider);
    const w = canvas.clientWidth, h = canvas.clientHeight;
    const dpr = clamp(devicePixelRatio,1,3);
    canvas.width = Math.round(w*dpr); canvas.height = Math.round(h*dpr);
    const c = canvas.getContext('2d'); c.scale(dpr,dpr);
    const styles = getComputedStyle(document.documentElement);
    const color = prop => styles.getPropertyValue(prop).trim();
    const max = Math.max(1,...time.frames.map(f => f.count)), last = Math.max(1,time.frames.length-1);
    const px = i => 12+i*(w-24)/last;
    const py = i => h-12-time.frames[i].count*(h-24)/max;
    c.strokeStyle = color('--border');
    for (let i=0; i<5; i++) {
      const y = 12+i*(h-24)/4;
      c.beginPath(); c.moveTo(12,y); c.lineTo(w-12,y); c.stroke();
    }
    c.beginPath(); c.moveTo(px(0),py(0));
    for (let i=1;i<time.frames.length;i++) c.lineTo(px(i),py(i));
    c.lineWidth = 2; c.strokeStyle = color('--mint'); c.stroke();
    c.lineTo(px(time.frames.length-1),h-12); c.lineTo(px(0),h-12); c.closePath();
    const fill = c.createLinearGradient(0,0,0,h);
    fill.addColorStop(0,color('--mint')+'52'); fill.addColorStop(1,color('--mint')+'00');
    c.fillStyle = fill; c.fill();
    const x = px(time.cursor), y = py(time.cursor);
    c.lineWidth = 1; c.strokeStyle = color('--accent');
    c.beginPath(); c.moveTo(x,6); c.lineTo(x,h-6); c.stroke();
    c.fillStyle = color('--accent');
    c.beginPath(); c.arc(x,y,4.5,0,Math.PI*2); c.fill();
  }
  function historyPanel() {
    entryCursor = time.cursor;
    const last = time.frames.length-1;
    show('种群变化与回放','<div class="stack"><div class="between"><h3>'+esc(label)+'</h3><code>'+
      esc(time.rule.code)+'</code></div><div class="metrics">'+
      ['代数','存活','新生','消亡'].map((title,i) => '<div><small>'+title+'</small><strong id="at-'+
        ['gen','count','born','died'][i]+'"></strong></div>').join('')+
      '</div><canvas id="curve" aria-label="存活细胞数随代数变化"></canvas>'+
      '<div><input type="range" class="history" id="scrub" min="0" max="'+last+'" aria-label="回看代数" '+(!last?'disabled':'')+'>'+
      '<div class="between"><small>第 '+number(time.frames[0].generation)+' 代</small><small>第 '+
      number(time.frames[last].generation)+' 代</small></div></div>'+
      '<p>'+(last?'拖动滑块，或点击曲线选择某一代。可回看最近 512 代，修改图案或规则后会从第 0 代重新记录。':
      '点击开始或下一代，演化后就能在这里回看。')+'</p>'+
      '<div class="actions"><button data-cancel>返回</button><button id="choose-frame" class="primary" '+(!last?'disabled':'')+'>回到这一代</button></div></div>');
    function scrub(i) { time.seek(i); chart(); updateStats(); requestDraw(); }
    $('scrub').oninput = e => scrub(+e.target.value);
    const curve = $('curve');
    function point(e) {
      const rect = curve.getBoundingClientRect();
      scrub(Math.round((e.clientX-rect.left-12)/(rect.width-24)*last));
    }
    curve.onpointerdown = e => { curve.setPointerCapture(e.pointerId); point(e); };
    curve.onpointermove = e => { if (curve.hasPointerCapture(e.pointerId)) point(e); };
    on('choose-frame',() => { entryCursor = time.cursor; dismiss(false); scheduleSave(); });
    chart();
  }
  on('stats',historyPanel);

  function settings() {
    const option = (value,title,current) => '<option value="'+value+'" '+(value===current?'selected':'')+'>'+title+'</option>';
    const toggle = (key,title) => '<label class="between setting-row">'+title+
      '<input type="checkbox" id="pref-'+key+'" '+(prefs[key]?'checked':'')+'></label>';
    show('设置','<div class="stack">'+
      '<div><h3 class="section-title">外观主题</h3><div class="tabs">'+
      [['light','日间','sun'],['dark','夜间','moon'],['auto','跟随系统','system']].map(([key,title,img]) =>
        '<button data-theme-choice="'+key+'" aria-pressed="'+(prefs.theme===key)+'">'+icon(img)+title+'</button>').join('')+
      '</div></div>'+
      '<label class="between setting-row">字体大小<select id="font">'+[[14,'小'],[15,'标准'],[17,'大'],[18,'特大']].map(([v,t]) =>
        option(v,t+' · '+v+' px',prefs.font)).join('')+'</select></label>'+
      '<div><label class="between setting-row">默认窗口大小<select id="size">'+
        ['auto','1024x720','1280x800','1440x900','1600x1000','1920x1080'].map(s =>
          option(s,s==='auto'?'自适应':s.replace('x',' × '),prefs.size)).join('')+'</select></label>'+
      '<small>下次打开时生效。普通标签页会限制游戏区域大小。</small>'+
      '<div><button id="pop" class="link">'+icon('arrow')+'在独立窗口打开</button></div><small id="pop-error" role="alert"></small></div>'+
      '<div class="stack split">'+toggle('glow','夜间细胞辉光')+toggle('trails','显示消亡轨迹')+toggle('follow','跟随滑翔机和轻型飞船')+
      '<label class="between setting-row">画布边界<select id="wrap">'+
      option('wrap','环绕相连',prefs.wrap?'wrap':'fixed')+option('fixed','固定边界',prefs.wrap?'wrap':'fixed')+'</select></label>'+
      '<label class="between setting-row">随机密度<span class="row"><input id="density" type="range" min="5" max="90" value="'+prefs.density+'">'+
      '<output id="density-val">'+prefs.density+'%</output></span></label></div>'+
      '<div class="actions"><button class="primary" data-cancel>完成</button></div></div>');
    all('[data-theme-choice]').forEach(b => b.onclick = () => {
      prefs.theme = b.dataset.themeChoice;
      all('[data-theme-choice]').forEach(el => pressed(el,el===b));
      applySettings(); savePrefs();
    });
    $('font').onchange = e => { prefs.font = Number(e.target.value); applySettings(); savePrefs(); };
    $('size').onchange = e => { prefs.size = e.target.value; savePrefs(); };
    on('pop',() => {
      persist();
      const [width,height] = windowSize() || [Math.min(1440,screen.availWidth),Math.min(900,screen.availHeight)];
      const child = window.open(location.href,'_blank','popup,width='+width+',height='+height);
      if (child) { child.opener = null; dismiss(false); }
      else $('pop-error').textContent = '浏览器阻止了弹窗，请允许本页打开独立窗口。';
    });
    for (const key of ['glow','trails','follow']) $('pref-'+key).onchange = e => {
      prefs[key] = e.target.checked; applySettings(); savePrefs();
    };
    $('wrap').onchange = e => {
      prefs.wrap = e.target.value==='wrap';
      newSeed(time.frame.cells,label,demoId); savePrefs();
    };
    rangeStyle($('density'));
    $('density').oninput = e => {
      prefs.density = Number(e.target.value); $('density-val').textContent = prefs.density+'%';
      rangeStyle(e.target); savePrefs();
    };
  }
  on('settings',settings);
  on('help',() => {
    const shortcuts = [['空格','开始或暂停'],['←  /  →','上一代或下一代'],['R','回到起始图案'],['B / E / H','画笔、橡皮擦、平移'],
      ['T','选择印章，盖印时用 R 旋转、M 镜像'],['Ctrl + Z / Y','撤销或重做编辑'],['+ / − / 0','放大、缩小、适应图案'],
      ['G / F','网格、专注模式'],['Ctrl + S','保存场景'],['Esc','关闭面板或退出当前工具']];
    show('怎么玩','<div class="stack">'+
      '<div><h3>从一次演化开始</h3><p>选择一个演示图案，点「开始」。用左右单步键观察相邻两代，点击左上角的代数和存活数可以回看历史。</p></div>'+
      '<div><h3>画出自己的世界</h3><p>点击格子切换生死，拖动连续绘制，右键擦除。按住 Shift 拖动画布，滚轮缩放。触屏可双指缩放和平移。印章可以叠加多个图案。</p></div>'+
      '<div><h3>规则如何生效</h3><p>每一代同时更新。每格查看周围 8 格，B 表示诞生，S 表示存活。例如 B3/S23 中，空格有 3 个活邻居时诞生，活细胞有 2 或 3 个活邻居时存活。其他情况都变为空格。</p></div>'+
      '<p>直接点右侧数字可试改规则，再点「自定义」或「保存规则」为它命名。修改规则或绘图会以当前布局重新计代，撤销可恢复编辑前的世界。配色和轨迹只影响显示。</p>'+
      '<p>画布为 '+W+' × '+H+' 格。默认相对的边缘彼此相连，可在设置中改为固定边界。图案离开视野时，点右下角的适应图案按钮。</p>'+
      '<h3 class="split">快捷键</h3><div class="shortcuts">'+shortcuts.map(([k,v]) => '<kbd>'+k+'</kbd><span>'+v+'</span>').join('')+
      '</div><small>规则、场景和设置保存在当前浏览器中。通过「我的场景」可以导入和导出 RLE 图案。</small></div>');
  });

  document.addEventListener('keydown', e => {
    if (modal.open || e.isComposing || e.altKey || stroke) return;
    const key = e.key.toLowerCase();
    if (key==='escape') {
      if ($('sidebar').classList.contains('open')) closeSide();
      else if (app.classList.contains('focus')) $('expand').click();
      else if (tool!=='pencil') setTool('pencil');
      return;
    }
    if (e.target.tagName==='INPUT' && key.startsWith('arrow')) return;
    if (e.metaKey || e.ctrlKey) {
      if (key==='z') history(!e.shiftKey);
      else if (key==='y') history(false);
      else if (key==='s') saveScene();
      else return;
      e.preventDefault(); return;
    }
    if (e.target===world && (key.startsWith('arrow') || key==='enter')) {
      e.preventDefault();
      if (!keyboardCell) keyboardCell = [Math.floor(view.cx),Math.floor(view.cy)];
      const delta = {arrowup:[0,-1],arrowdown:[0,1],arrowleft:[-1,0],arrowright:[1,0]}[key];
      if (delta) {
        keyboardCell = [clamp(keyboardCell[0]+delta[0],0,W-1),clamp(keyboardCell[1]+delta[1],0,H-1)];
      } else {
        stroke = {}; startEdit(keyboardCell,tool==='eraser'); commit(false);
      }
      const [x,y] = keyboardCell;
      const sx = view.ox+(x+.5)*view.step, sy = view.oy+(y+.5)*view.step;
      if (sx<0 || sx>=view.w || sy<0 || sy>=view.h) {
        view.cx=x+.5; view.cy=y+.5; view.align();
      }
      view.hov = keyboardCell;
      requestDraw(); return;
    }
    // Space always toggles playback, even just after clicking a pattern.
    // Enter retains the native activation behavior of the focused button.
    const actions = {
      ' ':'play',arrowleft:'prev',arrowright:'next',r:stamp?'rotate':'restart',
      m:stamp?'mirror':null,t:'stamp',g:'grid',f:'expand','+':'zoom-in','=':'zoom-in','-':'zoom-out',
      '0':'fit','?':'help'
    };
    const selectTool = { b:'pencil', e:'eraser', h:'hand' }[key];
    if (selectTool) setTool(selectTool);
    else if (actions[key]) {
      if (!e.repeat || ['arrowleft','arrowright','+','=','-'].includes(key)) $(actions[key]).click();
    } else return;
    e.preventDefault();
  });
  world.onblur = () => { view.hov = null; keyboardCell = null; requestDraw(); };
  // Two isolated timelines run from the same seed. Their cameras always share
  // one extent, so differing cells are compared at the same pixel coordinates.
  function compareRules() {
    const active = currentRule();
    const list = rules.concat(customRules);
    if (active.unsaved) list.unshift(active);
    const initial = [list.indexOf(active),list.findIndex(r => r.code===(active.code===LIFE?'B36/S23':LIFE))];
    const seed = time.frame.cells;
    const panels = ['左侧','右侧'].map((side,i) =>
      '<section class="test-panel"><select id="rule-'+i+'" aria-label="'+side+'规则">'+list.map((r,j) =>
        '<option value="'+j+'" '+(initial[i]===j?'selected':'')+'>'+esc(r.name)+'</option>').join('')+
      '</select><code id="code-'+i+'"></code><canvas id="test-'+i+'" aria-label="'+side+'演化画布"></canvas>'+
      '<div class="between"><small>存活 <b id="pop-'+i+'"></b></small><button id="apply-'+i+'" class="link">载入画布'+icon('right')+'</button></div></section>').join('');
    show('规则对比','<div class="stack">'+
      '<p>以当前画布为起点，两侧同步演化。切换规则会重新开始，关闭窗口可保留原场景。</p>'+
      '<div class="compare-panels">'+panels+'</div>'+
      '<div class="comparison-summary"><span>第 <strong id="test-gen">0</strong> 代</span><span>状态不同 <strong id="test-diff">0</strong> 格</span></div>'+
      '<div class="test-controls"><button id="test-play" class="primary">'+icon('play')+'开始对比</button>'+
      '<button id="test-next">'+icon('next')+'下一代</button><button id="test-reset">'+icon('reset')+'重置</button></div></div>',true);
    const views = [new BoardView($('test-0')),new BoardView($('test-1'))];
    const simulations = [], union = new Uint8Array(seed.length);
    let timer = 0, extent;
    function render() {
      const left = simulations[0].frame, right = simulations[1].frame;
      let diff = 0;
      for (let i=0; i<union.length; ++i) {
        union[i] = left.cells[i] | right.cells[i];
        diff += left.cells[i] ^ right.cells[i];
      }
      const box = bounds(union);
      if (box) {
        if (!extent) extent = {x:box.x,y:box.y,r:box.x+box.w,b:box.y+box.h};
        extent.x = Math.min(extent.x,box.x); extent.y = Math.min(extent.y,box.y);
        extent.r = Math.max(extent.r,box.x+box.w); extent.b = Math.max(extent.b,box.y+box.h);
      }
      $('test-gen').textContent = number(left.generation); $('test-diff').textContent = number(diff);
      views.forEach((v,i) => {
        if (v.light!==view.light || v.palette!==prefs.palette) v.setPalette(prefs.palette,view.light);
        if (extent && v.w>0) {
          const z = Math.min(22,v.w/(extent.r-extent.x+5),v.h/(extent.b-extent.y+5))/v.base;
          const x = (extent.x+extent.r)/2, y = (extent.y+extent.b)/2;
          if (z!==v.zoom || x!==v.cx || y!==v.cy) {
            v.cx=x; v.cy=y; v.zoom=z; v.align();
          }
        }
        v.draw(simulations[i]);
        $('pop-'+i).textContent = number(simulations[i].frame.count);
      });
    }
    function stop() {
      clearInterval(timer); timer = 0;
      $('test-play').innerHTML = icon('play')+'开始对比';
    }
    function advance() {
      if (document.hidden) { stop(); return; }
      for (const simulation of simulations) simulation.step();
      render();
    }
    function resetBoth() {
      stop(); extent = null;
      views.forEach((v,i) => {
        const choice = list[+$('rule-'+i).value];
        simulations[i] = new Timeline(engine,seed,choice.code,time.wrap,0,64);
        $('code-'+i).textContent = choice.code;
        v.glow = prefs.glow; v.showGrid = prefs.grid; v.trails = prefs.trails;
        v.resize();
      });
      render();
    }
    const observer = new ResizeObserver(() => {
      if (!$('test-gen')) return;
      for (const v of views) v.resize();
      render();
    });
    views.forEach((v,i) => {
      observer.observe(v.canvas);
      $('rule-'+i).onchange = resetBoth;
      on('apply-'+i,() => {
        const sim = simulations[i], name = list[+$('rule-'+i).value].name;
        beforeChange();
        time = new Timeline(engine,seed,sim.rule.code,sim.wrap);
        time.frames = sim.frames; time.cursor = sim.cursor;
        if (time.frames[0].generation===0) time.origin = time.frames[0];
        ruleName = name;
        view.fit(time.frame.cells,true); setTool('pencil');
        sync(); dismiss(false); toast('已载入「'+name+'」的第 '+time.frame.generation+' 代');
      });
    });
    on('test-play',() => {
      if (timer) { stop(); return; }
      $('test-play').innerHTML = icon('pause')+'暂停对比';
      const speed = simulations.some(sim => alternating(sim.rule)) ? Math.min(2,prefs.speed) : prefs.speed;
      advance(); timer = setInterval(advance,1000/speed);
    });
    on('test-next',() => { stop(); advance(); });
    on('test-reset',resetBoth);
    disposePanel = () => { stop(); observer.disconnect(); };
    recolorPanel = render;
    resetBoth();
  }
  on('compare',compareRules);

  renderCards($('favorites'),patterns.slice(0,6));
  view.resize();
  applySettings();
  const current = read('current',null);
  if (current) {
    try { restore(sceneState(current)); }
    catch { toast('上次的场景无法读取，已打开默认图案。'); }
  }
  if (!time) loadPattern(patterns[0]);
  if (unavailable) toast(memoryWarning,4200);
  new ResizeObserver(() => { view.resize(); requestDraw(); }).observe(world);
  window.addEventListener('resize',() => { view.resize(); refreshPreviews(); requestDraw(); });
})(window.Cellarium);
