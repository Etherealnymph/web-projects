/* Cellarium · independent two-state Moore-neighborhood simulator */
(function (root) {
  'use strict';
  const WIDTH = 192, HEIGHT = 128;
  const LIFE = 'B3/S23';

  function parseRule(input) {
    const compact = String(input).toUpperCase().replace(/\s/g, '');
    let m = /^B([0-8]*)\/S([0-8]*)$/.exec(compact);
    if (!m) {
      const reversed = /^S([0-8]*)\/B([0-8]*)$/.exec(compact) || /^([0-8]*)\/([0-8]*)$/.exec(compact);
      if (!reversed) throw new Error('请输入 B3/S23 这样的规则，邻居数只能是 0 到 8。');
      m = ['', reversed[2], reversed[1]];
    }
    const digits = s => [...new Set(s)].sort().join('');
    const birth = digits(m[1]), survive = digits(m[2]);
    const table = new Uint8Array(18);
    for (const n of birth) table[+n] = 1;
    for (const n of survive) table[9 + +n] = 1;
    return { birth, survive, code: 'B' + birth + '/S' + survive, table };
  }

  function capture(cells, generation = 0) {
    let count = 0;
    for (const c of cells) count += c;
    return { cells, generation, count, born: 0, died: 0 };
  }

  // One padded row and column on each side keep the inner loop branch-free.
  class Engine {
    constructor(width = WIDTH, height = HEIGHT) {
      if (![width, height].every(v => Number.isSafeInteger(v) && v >= 3 && v <= 4096))
        throw new RangeError('网格宽高应在 3 到 4096 之间。');
      this.width = width;
      this.height = height;
      this.buffer = new Uint8Array((width + 2) * (height + 2));
    }
    step(frame, rule, wrap = true) {
      const { width: w, height: h, buffer: buf } = this;
      const p = w + 2, src = frame.cells, dest = new Uint8Array(src.length);
      if (src.length !== w * h) throw new Error('画布大小不一致。');
      if (!wrap) buf.fill(0);
      for (let y = 0, k = p; y < h; ++y, k += p) {
        buf.set(src.subarray(w * y, w * (y + 1)), k + 1);
        if (wrap) {
          buf[k] = buf[k + w];
          buf[k + w + 1] = buf[k + 1];
        }
      }
      if (wrap) {
        buf.copyWithin(0, p * h, p * (h + 1));
        buf.copyWithin(p * (h + 1), p, 2 * p);
      }
      const table = rule.table;
      let count = 0, born = 0, died = 0, i = 0;
      for (let y = 0; y < h; ++y) {
        for (let k = p * (y + 1) + 1, end = k + w; k < end; ++k) {
          const n = buf[k-p-1] + buf[k-p] + buf[k-p+1] +
            buf[k-1] + buf[k+1] + buf[k+p-1] + buf[k+p] + buf[k+p+1];
          const prev = buf[k], v = table[prev * 9 + n];
          dest[i++] = v;
          count += v;
          born += v & (1 - prev);
          died += prev & (1 - v);
        }
      }
      return { cells: dest, generation: frame.generation + 1, count, born, died };
    }
  }

  // A timeline owns immutable snapshots. A user edit starts a separate timeline.
  class Timeline {
    constructor(engine, seed, rule = LIFE, wrap = true, generation = 0, capacity = 512) {
      this.engine = engine;
      this.rule = parseRule(rule);
      this.wrap = wrap;
      this.origin = capture(seed, generation);
      this.frames = [this.origin];
      this.cursor = 0;
      this.capacity = Math.max(2, capacity);
    }
    get frame() { return this.frames[this.cursor]; }
    step() {
      if (this.cursor + 1 === this.frames.length) {
        this.frames.push(this.engine.step(this.frame, this.rule, this.wrap));
        if (this.frames.length > this.capacity) {
          this.frames.shift();
          --this.cursor;
        }
      }
      return this.frames[++this.cursor];
    }
    seek(i) {
      if (Number.isInteger(i)) this.cursor = Math.min(Math.max(i, 0), this.frames.length - 1);
      return this.frame;
    }
    reset() {
      if (this.frames[0] !== this.origin) this.frames = [this.origin];
      return this.seek(0);
    }
  }

  function bounds(cells, w = WIDTH) {
    let x0 = w, y0 = cells.length, x1 = -1, y1 = -1;
    for (let i = 0; i < cells.length; i++) if (cells[i]) {
      const x = i % w, y = Math.floor(i / w);
      x0 = Math.min(x0, x); x1 = Math.max(x1, x);
      y0 = Math.min(y0, y); y1 = Math.max(y1, y);
    }
    if (x1 < x0) return null;
    return { x: x0, y: y0, w: x1 - x0 + 1, h: y1 - y0 + 1 };
  }

  function decodeRLE(input, maxW = WIDTH, maxH = HEIGHT) {
    if (typeof input !== 'string' || input.length > 500000)
      throw new Error('图案文本过长或格式错误。');
    const lines = input.trim().split(/\r\n?|\n/).map(s => s.trim());
    const title = (lines.find(s => /^#N\s/i.test(s)) || '').slice(3).trim().slice(0, 32);
    const data = lines.filter(l => l && l[0] !== '#');
    const header = /^x\s*=\s*(\d+)\s*,\s*y\s*=\s*(\d+)(?:\s*,\s*rule\s*=\s*(.+))?$/i.exec(data[0]);
    if (!header) throw new Error('缺少 RLE 头，请先填写 x = 宽度, y = 高度。');
    const w = Number(header[1]), h = Number(header[2]);
    if (w < 1 || w > maxW || h < 1 || h > maxH)
      throw new Error('图案宽高至少为 1，最大为 ' + maxW + ' × ' + maxH + '。');
    const rule = parseRule(header[3] || LIFE).code;
    const body = data.slice(1).join('').replace(/\s/g, '').toLowerCase();
    let n = '', x = 0, y = 0;
    const points = [];
    for (const ch of body) {
      if (ch === '!' && !n) return { w, h, points, title, rule };
      if (ch >= '0' && ch <= '9') {
        n += ch;
        if (n.length > 6) throw new Error('RLE 重复次数过大。');
        continue;
      }
      const k = n ? +n : 1;
      n = '';
      if (!k || !'bo$'.includes(ch)) throw new Error('仅支持由 b、o、$ 和 ! 组成的二态 RLE。');
      if (ch === '$') {
        x = 0; y += k;
        if (y > h) throw new Error('行数超出声明的高度。');
      } else {
        if (y >= h || x + k > w) throw new Error('图案超出了声明的尺寸。');
        if (ch === 'o') for (let j = 0; j < k; j++) points.push([x + j, y]);
        x += k;
      }
    }
    throw new Error('RLE 图案需要用 ! 结束。');
  }

  function encodeRLE(cells, code, width = WIDTH, crop = true) {
    const box = crop ? bounds(cells, width) || { x: 0, y: 0, w: 1, h: 1 } :
      { x: 0, y: 0, w: width, h: cells.length / width };
    let output = 'x = ' + box.w + ', y = ' + box.h + ', rule = ' + parseRule(code).code + '\n';
    let line = '', skip = 0;
    const emit = (n, tag) => {
      const run = (n > 1 ? n : '') + tag;
      if (line.length + run.length > 70) { output += line + '\n'; line = ''; }
      line += run;
    };
    for (let y = box.y; y < box.y + box.h; y++) {
      let i = y * width + box.x, end = i + box.w;
      while (end > i && !cells[end - 1]) --end;
      if (end > i) {
        if (skip) emit(skip, '$');
        skip = 0;
        while (i < end) {
          let j = i + 1;
          while (j < end && cells[j] === cells[i]) ++j;
          emit(j - i, cells[i] ? 'o' : 'b');
          i = j;
        }
      }
      skip++;
    }
    emit(1, '!');
    return output + line;
  }

  function place(pattern, width = WIDTH, height = HEIGHT) {
    const cells = new Uint8Array(width * height);
    const left = Math.floor((width - pattern.w) / 2), top = Math.floor((height - pattern.h) / 2);
    if (left < 0 || top < 0) throw new Error('图案大于画布。');
    for (const [x, y] of pattern.points) cells[(y + top) * width + left + x] = 1;
    return cells;
  }

  function rotate(pattern) {
    return { ...pattern, w: pattern.h, h: pattern.w,
      points: pattern.points.map(([x, y]) => [pattern.h - 1 - y, x]) };
  }

  const api = { WIDTH, HEIGHT, LIFE, Engine, Timeline, parseRule, capture, bounds,
    decodeRLE, encodeRLE, place, rotate };
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.Cellarium = api;
})(globalThis);
