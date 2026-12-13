(() => {
  const canvas = document.getElementById("heroCanvas");
  const ctx = canvas?.getContext("2d");
  if (!ctx) return;

  const hero = canvas.parentElement;
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  const particleCount = innerWidth < 768 ? 120 : 280;
  const distance = 130;
  const distanceSquared = distance * distance;
  const wrapMargin = 50;
  const themes = {
    light: { palette: ["#4f46e5", "#06b6d4", "#a855f7", "#3b82f6"], line: "rgba(79, 70, 229, ", alpha: 0.3 },
    dark: { palette: ["#818cf8", "#67e8f9", "#f0abfc", "#a5b4fc"], line: "rgba(129, 140, 248, ", alpha: 0.45 },
  };
  const particles = [];
  let cells = [], columns = 0, rows = 0;
  let width = 0, height = 0, dpr = 0;
  let mouseX = 0, mouseY = 0, targetX = 0, targetY = 0;
  let visible = !("IntersectionObserver" in window);
  let frameId;
  const start = performance.now();

  function glowSprite(color) {
    const tile = document.createElement("canvas");
    tile.width = tile.height = 96;
    const brush = tile.getContext("2d");
    const gradient = brush.createRadialGradient(48, 48, 0, 48, 48, 48);
    gradient.addColorStop(0, color);
    gradient.addColorStop(0.2, color + "AA");
    gradient.addColorStop(0.5, color + "44");
    gradient.addColorStop(1, color + "00");
    brush.fillStyle = gradient;
    brush.fillRect(0, 0, 96, 96);
    return tile;
  }

  function resize() {
    const w = hero.clientWidth;
    const h = hero.clientHeight;
    const ratio = Math.min(devicePixelRatio || 1, 2);
    if (w === width && h === height && ratio === dpr) return;
    width = w;
    height = h;
    dpr = ratio;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    canvas.style.width = width + "px";
    canvas.style.height = height + "px";
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    columns = Math.floor((width + 2 * wrapMargin) / distance) + 1;
    rows = Math.floor((height + 2 * wrapMargin) / distance) + 1;
    cells = Array.from({ length: columns * rows }, () => []);
    if (!particles.length) {
      for (let i = 0; i < particleCount; i++) {
        particles.push({
          x: Math.random() * width,
          y: Math.random() * height,
          vx: (Math.random() - 0.5) * 0.4,
          vy: (Math.random() - 0.5) * 0.4,
          size: Math.random() * 2.2 + 1.2,
          color: Math.floor(Math.random() * 4),
          glow: Math.random() * 0.4 + 0.6,
        });
      }
    }
    for (const p of particles) {
      p.x = Math.min(p.x, width);
      p.y = Math.min(p.y, height);
    }
    updateAnimation();
  }

  function drawFrame(now) {
    frameId = undefined;
    if (!visible || document.hidden) return;

    const colors = themes[document.documentElement.dataset.theme] || themes.dark;
    const animated = !motion.matches;
    const t = (now - start) / 1000;

    for (const cell of cells) cell.length = 0;
    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      if (animated) {
        const flow = Math.sin(p.x * 0.005 + t * 0.3) + Math.cos(p.y * 0.005 + t * 0.2);
        p.vx = (p.vx + Math.cos(flow * 0.5) * 0.02) * 0.98;
        p.vy = (p.vy + Math.sin(flow * 0.5) * 0.02) * 0.98;
        p.x += p.vx;
        p.y += p.vy;
        if (p.x > width + wrapMargin) p.x = -wrapMargin;
        if (p.x < -wrapMargin) p.x = width + wrapMargin;
        if (p.y > height + wrapMargin) p.y = -wrapMargin;
        if (p.y < -wrapMargin) p.y = height + wrapMargin;
      }
      p.column = Math.floor((p.x + wrapMargin) / distance);
      p.row = Math.floor((p.y + wrapMargin) / distance);
      cells[p.row * columns + p.column].push(i);
    }

    ctx.clearRect(0, 0, width, height);
    ctx.save();
    if (animated) {
      mouseX += (targetX - mouseX) * 0.06;
      mouseY += (targetY - mouseY) * 0.06;
      ctx.translate(mouseX * 0.3, mouseY * 0.3);
    }

    // A connected particle must be in the same cell or one of its neighbors.
    ctx.lineWidth = 0.6;
    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      const lastRow = Math.min(rows - 1, p.row + 1);
      const lastColumn = Math.min(columns - 1, p.column + 1);
      for (let row = Math.max(0, p.row - 1); row <= lastRow; row++) {
        for (let col = Math.max(0, p.column - 1); col <= lastColumn; col++) {
          for (const j of cells[row * columns + col]) {
            if (j <= i) continue;
            const other = particles[j];
            const dx = p.x - other.x;
            const dy = p.y - other.y;
            const squared = dx * dx + dy * dy;
            if (squared >= distanceSquared) continue;
            const alpha = (1 - Math.sqrt(squared) / distance) * colors.alpha;
            ctx.strokeStyle = colors.line + alpha + ")";
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(other.x, other.y);
            ctx.stroke();
          }
        }
      }
    }

    const glows = colors.glows ||= colors.palette.map(glowSprite);
    ctx.fillStyle = "#fff";
    for (const p of particles) {
      const radius = p.size * 6;
      ctx.globalAlpha = p.glow;
      ctx.drawImage(glows[p.color], p.x - radius, p.y - radius, radius * 2, radius * 2);
      ctx.globalAlpha = 1;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size * 0.7, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    if (animated) updateAnimation();
  }

  function updateAnimation() {
    if (!visible || document.hidden) {
      if (frameId !== undefined) cancelAnimationFrame(frameId);
      frameId = undefined;
    } else if (frameId === undefined && width && height) {
      frameId = requestAnimationFrame(drawFrame);
    }
  }

  hero.addEventListener("mousemove", event => {
    const rect = hero.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    targetX = ((event.clientX - rect.left) / rect.width - 0.5) * 80;
    targetY = ((event.clientY - rect.top) / rect.height - 0.5) * 80;
  });
  hero.addEventListener("mouseleave", () => {
    targetX = targetY = 0;
  });
  window.addEventListener("resize", resize);
  document.addEventListener("visibilitychange", updateAnimation);
  motion.addEventListener("change", updateAnimation);
  new MutationObserver(updateAnimation).observe(document.documentElement, {
    attributes: true, attributeFilter: ["data-theme"],
  });
  if ("ResizeObserver" in window) new ResizeObserver(resize).observe(hero);
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      updateAnimation();
    }).observe(hero);
  }
  resize();
})();
