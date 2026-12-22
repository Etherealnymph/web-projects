(() => {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const home = document.querySelector('.ocean[data-scene]');
  const section = document.querySelector('.sub-hero');
  const make = (tag, cls, parent) => {
    const node = document.createElement(tag);
    node.className = cls;
    parent.append(node);
    return node;
  };

  function stars(layer) {
    for (let i=0; i<145; i++) {
      const flare = i < 10;
      const dot = make('i', flare ? 'glint' : '', layer);
      const size = flare ? 7 + i : 1 + Math.random() * 1.6;
      Object.assign(dot.style, {
        width:size+'px', height:size+'px', left:Math.random()*100+'%', top:Math.random()*100+'%',
        opacity:flare ? 1 : .2 + Math.random()*.65, animationDelay:-i*.55+'s'
      });
    }
  }

  // Low-power alternative for browsers with WebGL2 disabled. Cubic curves keep
  // the same input model without running a software approximation of the shader.
  function mountCurves(layer, settings) {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    layer.replaceChildren(canvas);
    let phase=0, last=0, frame=0, visible=true, x=.5, y=.5, aimX=.5, aimY=.5;
    function wake() {
      if (visible && !document.hidden && !frame) frame=requestAnimationFrame(draw);
    }
    function draw(now) {
      frame=0;
      if (!visible || document.hidden) return;
      if (!settings.paused) {
        phase+=Math.min(50,now-last)*.0008;
        x+=(aimX-x)*.12;
        y+=(aimY-y)*.12;
      }
      last=now;
      const w=canvas.width, h=canvas.height;
      ctx.clearRect(0,0,w,h);
      const gradient=ctx.createLinearGradient(w*.35,0,w,0);
      gradient.addColorStop(0,settings.color);
      gradient.addColorStop(.54,'#83dbff');
      gradient.addColorStop(1,settings.accentColor);
      ctx.strokeStyle=gradient;
      ctx.lineWidth=1.15;
      for(let i=0;i<70;i++) {
        const f=i/69-.5, ripple=Math.sin(phase+f*4)*.18;
        ctx.globalAlpha=.23+.43*Math.cos(f*Math.PI);
        ctx.beginPath();
        ctx.moveTo(0,h*.72);
        ctx.bezierCurveTo(w*.34,h*(.94+ripple),w*(.42+x*.19),h*(.02+y*.42+f*.65),
          w*.73,h*(.43-ripple+f*.42));
        ctx.bezierCurveTo(w*.83,h*(.6-ripple+f*.33),w*.88,h*(.74-x*.55-f*.6),w,h*(.37-f*.68));
        ctx.stroke();
      }
      if (!settings.paused) wake();
    }
    function move(e) {
      if (settings.paused) return;
      const box=layer.getBoundingClientRect();
      if (e.clientY<box.top || e.clientY>box.bottom) return;
      aimX=(e.clientX-box.left)/box.width;
      aimY=(e.clientY-box.top)/box.height;
    }
    for (const event of ['pointermove','pointerdown']) home.addEventListener(event,move,{passive:true});
    new ResizeObserver(()=>{
      canvas.width=Math.min(1800,layer.clientWidth);
      canvas.height=layer.clientHeight;
      wake();
    }).observe(layer);
    new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;wake()}).observe(layer);
    document.addEventListener('visibilitychange',wake);
    return {update(value){settings=value;wake()}};
  }

  if (home) {
    stars(home.querySelector('.constellation'));
    const bar = home.querySelector('.scene-bar');
    const pause = bar.querySelector('.motion');
    const strands = home.querySelector('.strands');
    let paused = reduced.matches;
    let engine;
    function draw() {
      const scene = home.dataset.scene;
      const silk = scene === 'silk';
      const settings = {
        color:silk ? '#04dfec' : '#2479ff', accentColor:silk ? '#ff6136' : '#bb63ff',
        enableMouseInteraction:true, parting:1, angle:0, amplitude:silk ? 2.5 : 2.1,
        split:0, fray:.12, softness:.08, thickness:.46, taper:.86,
        distance:silk ? .38 : .24, waves:1.05, lineCount:128, speed:.78, brightness:1.85,
        paused:paused || scene === 'wave'
      };
      if (!engine) {
        engine = window.GuanlanThreads?.mountThreads(strands, strands.firstElementChild, settings)
          || mountCurves(strands, settings);
        strands.classList.toggle('still', !engine);
      } else engine.update(settings);
      home.toggleAttribute('data-rest', paused);
      pause.setAttribute('aria-label', paused ? '播放动效' : '暂停动效');
      pause.title = pause.getAttribute('aria-label');
      pause.querySelector('path').setAttribute('d', paused ? 'M7 5L18 12L7 19Z' : 'M8 6v12M16 6v12');
      for (const button of bar.querySelectorAll('[data-sky]')) {
        button.setAttribute('aria-pressed', String(button.dataset.sky === scene));
      }
    }
    bar.addEventListener('click', event => {
      const change = event.target.closest('button');
      if (!change) return;
      if (change === pause) paused = !paused;
      else home.dataset.scene = change.dataset.sky;
      draw();
    });
    reduced.addEventListener('change', () => { paused = reduced.matches; draw(); });
    bar.hidden = false;
    draw();
  }

  if (section) {
    const sky = make('div', 'sky', section);
    sky.setAttribute('aria-hidden','true');
    stars(make('div', 'constellation', sky));
    const art = make('div', 'orbit-art', sky);
    make('i', 'trajectory', art);
    make('i', 'section-object', art);
  }

  const grid = document.querySelector('#cardsGrid, #entries, #searchResults');
  const controls = document.querySelector('.collection-head, .directory .heading');
  if (grid && controls) {
    const toggle = make('div', 'view-switch', controls);
    toggle.setAttribute('role','group');
    toggle.setAttribute('aria-label','项目视图');
    function show(mode) {
      grid.dataset.view = mode;
      for (const button of toggle.children) {
        button.setAttribute('aria-pressed', String(mode === button.value));
      }
    }
    for (const [mode,title,path] of [
      ['grid','卡片视图','M3 3h7v7H3zm11 0h7v7h-7zM3 14h7v7H3zm11 0h7v7h-7z'],
      ['list','紧凑列表','M3 5h2m4 0h12M3 12h2m4 0h12M3 19h2m4 0h12']
    ]) {
      const button = make('button','',toggle);
      button.type = 'button';
      button.title = title;
      button.setAttribute('aria-label',title);
      button.value = mode;
      button.innerHTML = '<svg viewBox="0 0 24 24" class="ico" aria-hidden="true"><path d="'+path+'"/></svg>';
      button.addEventListener('click', () => {
        show(mode);
        try { localStorage.setItem('portal:view',mode); } catch {}
      });
    }
    let mode;
    try { mode = localStorage.getItem('portal:view'); } catch {}
    show(mode === 'list' ? mode : 'grid');
  }
})();
