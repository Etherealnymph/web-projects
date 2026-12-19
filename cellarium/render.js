(function (lib) {
  'use strict';
  const { WIDTH: W, HEIGHT: H, bounds } = lib;
  const palettes = [
    ['极光', '#75fff0', '#39ccff', '#638aff', '#9f76ff', '#e68cf6', '#ffb8d8'],
    ['薄荷', '#baffda', '#52f5cc', '#2ccad5', '#499bec'],
    ['琥珀', '#fff0a2', '#ffc660', '#ff8658', '#ff646c'],
    ['青柠', '#f2ffb1', '#b9ed6b', '#61e992', '#30c99c'],
    ['玫瑰', '#ffc4dd', '#fe8cbc', '#f868ac', '#ad68f7'],
    ['星海', '#c5edff', '#67bbff', '#5e88ff', '#866cff']
  ].map(([name, ...stops]) => ({ name, stops }));
  const clamp = (n, a, b) => Math.min(b, Math.max(a,n));
  const toRGB = s => [1,3,5].map(i => parseInt(s.slice(i, i+2),16));
  function ramp(index, light) {
    const rgb = palettes[index].stops.map(toRGB);
    return Array.from({length: 256}, (_,i) => {
      const n = i/255*(rgb.length-1), a = Math.floor(n), b = Math.ceil(n);
      const v = rgb[a].map((c,k) => {
        let mixed = c + (rgb[b][k]-c)*(n-a);
        if (light) mixed = mixed * .81 - 24;
        return Math.round(clamp(mixed,0,255));
      });
      return v;
    });
  }
  const css = channels => 'rgb(' + channels.join(',') + ')';
  const noise = (x,y) => {
    const h = Math.sin(Math.abs(x)*122.421 + y*78.233)*43758.5453;
    return h - Math.floor(h);
  };
  function cellColor(gradient, x, y, t) {
    const a = noise(x,y), b = noise(x-2,y+5);
    const color = gradient[clamp(Math.floor((t + .12*(a-.5))*256),0,255)];
    const light = (b > .88 ? (b-.87)*2 : (b-.5)*.22);
    return css(color.map(v => Math.round(clamp(v + (light > 0 ? 255-v : v)*light,0,255))));
  }
  function pixels(canvas, w, h, dpr) {
    canvas.width = Math.max(1,Math.round(w*dpr));
    canvas.height = Math.max(1,Math.round(h*dpr));
    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr,0,0,dpr,0,0);
    return ctx;
  }
  function tile(c, x, y, step, gap) {
    const size = step-gap;
    if (step < 5 || !c.roundRect) {
      c.fillRect(x+gap/2,y+gap/2,size,size);
    } else {
      c.beginPath();
      c.roundRect(x+gap/2, y+gap/2, size, size, Math.min(3,size*.14));
      c.fill();
    }
  }
  function preview(canvas, pattern, palette, light) {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    const c = pixels(canvas,w,h,Math.min(3,Math.max(2,window.devicePixelRatio)));
    const step = Math.min(w*(pattern.id==='wings' ? .82 : .93)/pattern.w, h*.94/pattern.h, 17);
    const ox = (w-step*pattern.w)/2, oy = (h-step*pattern.h)/2;
    const grad = ramp(palette, light);
    for (const [x,y] of pattern.points) {
      const t = (y+.5)/pattern.h*.7 + (x+.5)/pattern.w*.3;
      c.fillStyle = cellColor(grad,x,y,t);
      tile(c,ox+x*step,oy+y*step,step, Math.min(step*.14,1.6));
    }
  }
  class BoardView {
    constructor(canvas) {
      this.canvas = canvas;
      this.bg = document.createElement('canvas');
      this.lightMap = document.createElement('canvas');
      this.lightMap.width = W; this.lightMap.height = H;
      this.halo = document.createElement('canvas');
      this.halo.width = W; this.halo.height = H;
      this.zoom = 1;
      this.cx = (W-1)/2; this.cy = (H-1)/2;
      this.hov = null;
      this.showGrid = true;
      this.trails = false;
      this.glow = true;
      this.setPalette(0,false);
    }
    setPalette(palette, light) {
      this.palette = palette;
      this.light = light;
      const grad = ramp(palette,light);
      this.colors = Array.from({length:W*H},(_,i) => {
        const x = i % W - (W/2-1), y = Math.floor(i/W) - (H/2-1);
        const offset = y*.022 + .005*(12-Math.abs(x));
        const t = .5 + Math.asin(Math.sin(offset*2.8))/3.14;
        return cellColor(grad,x,y,t);
      });
      this.bgDirty = true;
    }
    resize() {
      const r = this.canvas.getBoundingClientRect();
      this.w = r.width; this.h = r.height;
      this.dpr = clamp(window.devicePixelRatio || 1,1,2.5);
      this.base = Math.max(2,Math.min(this.w*(this.w < 680 ? .83 : .68)/59, this.h*.71/39));
      this.c = pixels(this.canvas,this.w,this.h,this.dpr);
      this.background = pixels(this.bg,this.w,this.h,this.dpr);
      this.align();
    }
    get step() { return this.base*this.zoom; }
    get minZoom() { return Math.min(1,Math.max(.25,Math.min(this.w*.91/W,this.h*.84/H))/this.base); }
    get maxZoom() { return Math.max(2,Math.min(32,64/this.base)); }
    align() {
      this.zoom = clamp(this.zoom,this.minZoom,this.maxZoom);
      this.cx = clamp(this.cx,0,W);
      this.cy = clamp(this.cy,0,H);
      this.ox = Math.round((this.w*.5 - this.cx*this.step)*this.dpr)/this.dpr;
      this.oy = Math.round((this.h*.5 - this.cy*this.step)*this.dpr)/this.dpr;
      this.bgDirty = true;
    }
    reset() {
      this.cx = (W-1)/2; this.cy = (H-1)/2; this.zoom = 1;
      this.align();
    }
    fit(cells, stageDemo = false) {
      const box = bounds(cells);
      if (!box) { this.reset(); return; }
      this.cx = box.x + box.w/2; this.cy = box.y + box.h/2;
      const margin = stageDemo ? 13 : 5;
      this.zoom = Math.min(this.w*.83/(box.w+margin),this.h*.76/(box.h+margin),stageDemo ? 32 : 54)/this.base;
      this.align();
    }
    zoomAt(factor, px = this.w/2, py = this.h/2) {
      const before = this.step;
      this.zoom = clamp(this.zoom*factor,this.minZoom,this.maxZoom);
      this.cx += (px - this.w/2)*(1/before - 1/this.step);
      this.cy += (py - this.h/2)*(1/before - 1/this.step);
      this.align();
    }
    pan(dx,dy) {
      this.cx -= dx/this.step; this.cy -= dy/this.step;
      this.align();
    }
    position(px, py) {
      return [Math.floor((px-this.ox)/this.step),Math.floor((py-this.oy)/this.step)];
    }
    drawGrid() {
      const c = this.background, { w, h, light, ox, oy, step: s, dpr } = this;
      const fullW = W*s, fullH = H*s;
      c.fillStyle = light ? '#e1e6f1' : '#070910';
      c.fillRect(0,0,w,h);
      c.save();
      c.beginPath(); c.rect(ox,oy,fullW,fullH); c.clip();
      const g = c.createRadialGradient(w/2,h*.48,0,w/2,h*.48,Math.hypot(w,h)*.62);
      g.addColorStop(0, light ? '#ffffff' : '#111529');
      g.addColorStop(.74,light ? '#f8f9fe' : '#0c0f1c');
      g.addColorStop(1,light ? '#f0f3fb' : '#0a0c16');
      c.fillStyle = g; c.fillRect(0,0,w,h);
      if (this.showGrid && s >= 3.7) {
        const snap = a => (Math.round(a*dpr)+.5)/dpr;
        c.lineWidth = 1/dpr;
        for (let pass = 0; pass < 2; pass++) {
          c.beginPath();
          const channel = light ? '54,78,124' : '126,143,207';
          const strength = light ? .095 : .112;
          const alpha = strength*(pass ? 1.48 : 1)*Math.min(1,(s-2.5)/5)*Math.sqrt(dpr);
          c.strokeStyle = 'rgba('+channel+','+alpha+')';
          for (let i = 0; i <= W; ++i) {
            if (+(i%8 === 0) !== pass) continue;
            const x = snap(ox+i*s);
            c.moveTo(x,0); c.lineTo(x,h);
          }
          for (let j = 0; j <= H; ++j) {
            if (+(j%8 === 0) !== pass) continue;
            const y = snap(oy+j*s);
            c.moveTo(0,y); c.lineTo(w,y);
          }
          c.stroke();
        }
        if (s >= 7) {
          c.fillStyle = light ? '#455d9430' : '#adbfff39';
          for (let x=0;x<=W;x+=8) for (let y=0;y<=H;y+=8) {
            const px = snap(ox+x*s), py = snap(oy+y*s);
            c.fillRect(px-1,py-1,2,2);
          }
        }
      }
      c.restore();
      c.strokeStyle = light ? '#b7c1de' : '#41496b';
      c.lineWidth = 1;
      c.strokeRect(ox,oy,fullW,fullH);
      this.bgDirty = false;
    }
    draw(time, edit = null, stamp = null) {
      if (!this.w || !this.h) return;
      if (this.bgDirty) this.drawGrid();
      const { c, ox, oy, step:s, colors } = this;
      const cells = edit || time.frame.cells;
      c.drawImage(this.bg,0,0,this.w,this.h);
      const x0 = Math.max(0,Math.floor(-ox/s)), x1 = Math.min(W,Math.ceil((this.w-ox)/s));
      const y0 = Math.max(0,Math.floor(-oy/s)), y1 = Math.min(H,Math.ceil((this.h-oy)/s));
      const glow = this.glow && !this.light && s >= 3.5;
      const a = this.lightMap.getContext('2d');
      if (glow) a.clearRect(0,0,W,H);
      const gap = s < 4 ? s*.06 : Math.min(2.4,s*.145);
      const trails = !edit && this.trails && time.cursor > 0;
      for (let y=y0; y<y1; y++) {
        for (let x=x0; x<x1; x++) {
          const i = y*W+x;
          if (cells[i]) {
            c.fillStyle = colors[i];
            tile(c,ox+x*s,oy+y*s,s,gap);
            if (glow) {
              a.fillStyle = colors[i];
              a.fillRect(x,y,1,1);
            }
          } else if (trails) {
            for (let d=1;d<=Math.min(7,time.cursor);d++) {
              if (!time.frames[time.cursor-d].cells[i]) continue;
              c.fillStyle = colors[i]; c.globalAlpha = .36*Math.pow(.71,d-1);
              tile(c,ox+x*s,oy+y*s,s,gap);
              c.globalAlpha = 1;
              break;
            }
          }
        }
      }
      if (glow) {
        const b = this.halo.getContext('2d');
        b.clearRect(0,0,W,H);
        b.filter = 'blur(1.4px)';
        b.drawImage(this.lightMap,0,0);
        c.save();
        c.globalCompositeOperation = 'screen';
        c.globalAlpha = .32;
        c.drawImage(this.halo,ox,oy,W*s,H*s);
        c.restore();
      }
      if (this.hov && !edit) {
        const [hx,hy] = this.hov;
        if (stamp) {
          c.globalAlpha = .68;
          for (const [dx,dy] of stamp.points) {
            const x=hx-Math.floor(stamp.w/2)+dx, y=hy-Math.floor(stamp.h/2)+dy;
            c.fillStyle = x<0 || y<0 || x>=W || y>=H ? '#ff758a' : colors[y*W+x];
            tile(c,ox+x*s,oy+y*s,s,gap);
          }
          c.globalAlpha = 1;
        } else if (hx>=0 && hy>=0 && hx<W && hy<H) {
          c.fillStyle = this.light ? '#423fc62e' : '#b4afff44';
          c.strokeStyle = this.light ? '#5348ce' : '#e2e2ff';
          c.lineWidth = 1.3;
          c.fillRect(ox+hx*s,oy+hy*s,s,s);
          c.strokeRect(ox+hx*s,oy+hy*s,s,s);
        }
      }
    }
  }
  Object.assign(lib, { BoardView, palettes, preview, clamp });
})(window.Cellarium);
