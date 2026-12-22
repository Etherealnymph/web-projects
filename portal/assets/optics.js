// Native DOM adapters for React Bits #110 SpotlightCard and #057 ClickSpark.
// Copyright (c) 2026 David Haz. See React-Bits-LICENSE.md in this directory.
(() => {
  const motion = matchMedia('(prefers-reduced-motion: no-preference)');
  const fine = matchMedia('(hover: hover) and (pointer: fine)');
  const items = '.promos .promo, .project-grid .card, .course-cards li, #course-tools li, .packages li, .git-tool, .link-item a, .ai-grid a';
  // Only decorate the content tiles. Leave utility links and excluded entries alone.
  const excluded = '[data-key*="lucky-slots" i], [data-key*="pocketarcade" i], #pocketarcade, :has(a[href*="lucky-slots" i], a[href*="pocketarcade" i])';
  const pick = target => {
    const tile = target.closest?.(items);
    return tile && !tile.matches(excluded) ? tile : null;
  };
  // SpotlightCard falloff, sampled once. Only coordinates change during pointer movement.
  function falloff(softness) {
    const core = (1 - softness) ** 1.5 * .85;
    const stops = ['var(--rb-light)'];
    for (let i = 0; i <= 14; i++) {
      const g = i / 14;
      const smooth = 1 - g * g * (3 - 2 * g);
      const glow = Math.exp(-4.6 * g * g) * (1 - g ** 6);
      const alpha = (smooth + (glow - smooth) * softness) * 100;
      stops.push('color-mix(in srgb,var(--rb-light) ' + alpha.toFixed(2) + '%,transparent) ' +
        ((core + (1 - core) * g) * 100).toFixed(2) + '%');
    }
    return stops.join(',');
  }
  const stops = falloff(.76);
  let active, raf, x, y;
  function clear() {
    cancelAnimationFrame(raf);
    raf = 0;
    active?.removeAttribute('data-rb-lit');
    for (const name of ['--rb-stops','--rb-x','--rb-y']) active?.style.removeProperty(name);
    active = null;
  }
  function paint() {
    raf = 0;
    if (!active?.isConnected) return clear();
    const rect = active.getBoundingClientRect();
    active.style.setProperty('--rb-x', Math.round(x - rect.left) + 'px');
    active.style.setProperty('--rb-y', Math.round(y - rect.top) + 'px');
    if (!active.hasAttribute('data-rb-lit')) active.setAttribute('data-rb-lit', '');
  }
  document.addEventListener('pointermove', e => {
    if (!motion.matches || !fine.matches || e.pointerType === 'touch') return;
    const card = pick(e.target);
    if (card !== active) {
      clear();
      active = card;
      active?.style.setProperty('--rb-stops', stops);
    }
    if (!active) return;
    x = e.clientX;
    y = e.clientY;
    if (!raf) raf = requestAnimationFrame(paint);
  }, {passive:true});
  document.documentElement.addEventListener('pointerleave', clear);
  for (const event of ['scroll','blur','resize']) window.addEventListener(event, clear, {passive:true});
  motion.addEventListener('change', clear);
  fine.addEventListener('change', clear);

  // ClickSpark's radial streaks, with a transient SVG instead of an idle full-screen canvas.
  document.addEventListener('click', e => {
    if (!motion.matches || !e.detail || !Element.prototype.animate) return;
    const pin = e.target.closest?.('.pin-btn');
    if (pin ? !pick(pin) : !e.target.matches?.('.ocean, .ocean .wrap, .sub-hero, .sub-hero .wrap')) return;
    const ns = 'http://www.w3.org/2000/svg';
    const burst = document.createElementNS(ns, 'svg');
    burst.setAttribute('aria-hidden','true');
    burst.setAttribute('viewBox','-36 -36 72 72');
    burst.style.cssText = 'pointer-events:none;position:fixed;z-index:82;width:72px;height:72px;overflow:hidden;left:' +
      (e.clientX-36) + 'px;top:' + (e.clientY-36) + 'px';
    const path = document.createElementNS(ns,'path');
    const polar = (angle, radius) => [Math.cos(angle)*radius, Math.sin(angle)*radius].join(' ');
    path.setAttribute('d', Array.from({length:9}, (_,i) => {
      const a = Math.PI*2*i/9;
      return 'M' + polar(a,16) + 'L' + polar(a, i%2 ? 32 : 26);
    }).join(' '));
    path.setAttribute('stroke','var(--accent-text,#2679b2)');
    path.setAttribute('stroke-width','2.6');
    path.setAttribute('stroke-linecap','round');
    burst.append(path);
    document.body.append(burst);
    const animation = burst.animate([
      {transform:'scale(.2)',opacity:1}, {transform:'scale(.85)',opacity:.8,offset:.48},
      {transform:'scale(1)',opacity:0}
    ],{duration:410,easing:'cubic-bezier(.22,.7,.3,1)'});
    animation.onfinish = animation.oncancel = () => burst.remove();
  });
})();
