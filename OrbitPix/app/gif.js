// GIF89a. Only compressed frames survive between calls. All code needed by the
// worker lives inside encodeFrame so portable, single-file builds work offline.
(() => {
  'use strict';

  function encodeFrame({ width, height, delay, first, rgba }) {
    const size = width * height;
    const indices = new Uint8Array(size);
    const palette = new Uint8Array(256 * 3);
    let colors = 0;
    // A later rotation can expose transparent pixels even when this view is
    // entirely opaque. Reserve index 0 throughout, including the first frame,
    // so restoring the background never leaves a silhouette behind.
    const start = 1;

    // Preserve line art, stickers and small palettes exactly, even for colors
    // which would occupy the same cell of the photographic histogram.
    function exact() {
      const map = new Map();
      colors = start;
      for (let i = 0; i < size; i++) {
        const p = i * 4;
        if (rgba[p + 3] < 128) continue;
        const key = (rgba[p] << 16) | (rgba[p + 1] << 8) | rgba[p + 2];
        let index = map.get(key);
        if (index === undefined) {
          if (colors === 256) return false;
          index = colors++;
          map.set(key, index);
          palette[index * 3] = rgba[p];
          palette[index * 3 + 1] = rgba[p + 1];
          palette[index * 3 + 2] = rgba[p + 2];
        }
        indices[i] = index;
      }
      return true;
    }

    function quantize() {
      // Summed-volume tables make all candidate color-box cuts constant time.
      const n = 33 ** 3;
      const count = new Float64Array(n);
      const red = new Float64Array(n);
      const green = new Float64Array(n);
      const blue = new Float64Array(n);
      let grayscale = true;
      function cell(p) {
        return ((rgba[p] >> 3) + 1) * 1089 + ((rgba[p + 1] >> 3) + 1) * 33 + (rgba[p + 2] >> 3) + 1;
      }
      const occupied = [];
      for (let p = 0; p < rgba.length; p += 4) {
        if (rgba[p + 3] < 128) continue;
        if (rgba[p] !== rgba[p + 1] || rgba[p] !== rgba[p + 2]) grayscale = false;
        const k = cell(p);
        if (!count[k]++) occupied.push(k);
        red[k] += rgba[p];
        green[k] += rgba[p + 1];
        blue[k] += rgba[p + 2];
      }
      // Keep a complete gray ramp from collapsing to 32 histogram cells.
      if (grayscale) {
        colors = 256;
        for (let i = 1; i < colors; i++) {
          const gray = Math.round((i - 1) * 255 / 254);
          palette.fill(gray, i * 3, i * 3 + 3);
        }
        for (let i = 0; i < size; i++) {
          if (rgba[i * 4 + 3] >= 128) indices[i] = 1 + Math.round(rgba[i * 4] * 254 / 255);
        }
        return;
      }
      const means = new Uint8ClampedArray(n * 3);
      for (const k of occupied) {
        means[k * 3] = red[k] / count[k];
        means[k * 3 + 1] = green[k] / count[k];
        means[k * 3 + 2] = blue[k] / count[k];
      }
      for (const t of [count, red, green, blue]) {
        for (let i = 1; i < n; i++) if (i % 33) t[i] += t[i - 1];
        for (let i = 33; i < n; i++) if (i % 1089 >= 33) t[i] += t[i - 33];
        for (let i = 1089; i < n; i++) t[i] += t[i - 1089];
      }
      function sum(t, lo, hi) {
        const a = lo[0] * 1089, b = hi[0] * 1089;
        const c = lo[1] * 33, d = hi[1] * 33;
        const e = lo[2], f = hi[2];
        return t[b+d+f] - t[a+d+f] - t[b+c+f] - t[b+d+e]
             + t[a+c+f] + t[a+d+e] + t[b+c+e] - t[a+c+e];
      }
      function distance(r, g, b) {
        return 3 * r * r + 4 * g * g + 2 * b * b;
      }
      function box(lo, hi) {
        const mass = sum(count, lo, hi);
        const r = sum(red, lo, hi), g = sum(green, lo, hi), b = sum(blue, lo, hi);
        let gain = 0, axis, split;
        // Select the cut with the greatest reduction in weighted squared error.
        const edge = hi.slice();
        for (let j = 0; j < 3; j++) {
          for (let s = lo[j] + 1; s < hi[j]; s++) {
            edge[j] = s;
            const m = sum(count, lo, edge);
            if (!m || m === mass) continue;
            const dr = sum(red, lo, edge) - r * m / mass;
            const dg = sum(green, lo, edge) - g * m / mass;
            const db = sum(blue, lo, edge) - b * m / mass;
            const score = distance(dr, dg, db) * mass / (m * (mass - m));
            if (score > gain) { gain = score; axis = j; split = s; }
          }
          edge[j] = hi[j];
        }
        return { lo, hi, gain, axis, split, rgb: [r, g, b].map(v => Math.round(v / mass)) };
      }
      const boxes = [box([0, 0, 0], [32, 32, 32])];
      while (boxes.length < 256 - start) {
        let best = 0;
        for (let i = 1; i < boxes.length; i++) {
          if (boxes[i].gain > boxes[best].gain) best = i;
        }
        const { lo, hi, gain, axis, split } = boxes[best];
        if (gain === 0) break;
        const left = hi.slice(), right = lo.slice();
        left[axis] = right[axis] = split;
        boxes[best] = box(lo, left);
        boxes.push(box(right, hi));
      }
      colors = start;
      for (const cluster of boxes) palette.set(cluster.rgb, colors++ * 3);

      // Match each occupied cell once, across box boundaries. A small fixed
      // pattern softens gradients without flickering noise in flat backgrounds.
      const primary = new Uint8Array(n), secondary = new Uint8Array(n);
      const amount = new Uint8Array(n);
      const pattern = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
      for (const k of occupied) {
        const r = means[k * 3], g = means[k * 3 + 1], b = means[k * 3 + 2];
        let firstDist = Infinity, nextDist = Infinity, a = 0, q = 0;
        for (let j = start * 3; j < colors * 3; j += 3) {
          const d = distance(r - palette[j], g - palette[j + 1], b - palette[j + 2]);
          if (d < firstDist) {
            nextDist = firstDist; q = a;
            firstDist = d; a = j;
          } else if (d < nextDist) {
            nextDist = d; q = j;
          }
        }
        primary[k] = a / 3;
        if (firstDist < 64 || nextDist > 3600) continue;
        const dr = palette[q] - palette[a];
        const dg = palette[q + 1] - palette[a + 1];
        const db = palette[q + 2] - palette[a + 2];
        const dot = 3 * dr * (r - palette[a]) + 4 * dg * (g - palette[a + 1]) + 2 * db * (b - palette[a + 2]);
        if (dot <= 0) continue;
        secondary[k] = q / 3;
        amount[k] = Math.round(11 * dot / distance(dr, dg, db));
      }
      for (let i = 0; i < size; i++) {
        if (rgba[i * 4 + 3] < 128) continue;
        const k = cell(i * 4);
        const threshold = pattern[((i / width & 3) << 2) | (i % width & 3)];
        indices[i] = amount[k] > threshold ? secondary[k] : primary[k];
      }
    }
    if (!exact()) quantize();

    // The first palette is global. Each subsequent image uses its own palette.
    const depth = Math.max(1, Math.ceil(Math.log2(colors)));
    const table = palette.subarray(0, 3 << depth);
    const bytes = new Uint8Array(Math.ceil(size * 1.53) + 1024);
    let pos = 0;
    function put(...values) { bytes.set(values, pos); pos += values.length; }
    function str(value) { for (const c of value) bytes[pos++] = c.charCodeAt(0); }
    function word(v) { put(v, v >> 8); }
    if (first) {
      str('GIF89a');
      word(width); word(height);
      put(0xf0 | (depth - 1), 0, 0);
      bytes.set(table, pos); pos += table.length;
      put(0x21, 0xff, 11); str('NETSCAPE2.0');
      put(3, 1, 0, 0, 0);
    }
    put(0x21, 0xf9, 4, 9);
    word(delay); put(0, 0);
    put(0x2c, 0, 0, 0, 0); word(width); word(height);
    put(first ? 0 : 0x80 | (depth - 1));
    if (!first) { bytes.set(table, pos); pos += table.length; }

    // GIF LZW codes are least-significant-bit first, in 255-byte sub-blocks.
    const minBits = Math.max(2, depth);
    put(minBits);
    const clear = 1 << minBits, end = clear + 1;
    const dict = new Uint32Array(8192);
    let next = end + 1, bits = minBits + 1;
    let buffer = 0, pending = 0, block = pos++;
    function emit(code) {
      buffer |= code << pending;
      pending += bits;
      while (pending >= 8) {
        bytes[pos++] = buffer;
        buffer >>>= 8;
        pending -= 8;
        if (pos - block === 256) { bytes[block] = 255; block = pos++; }
      }
      if (next === 1 << bits && bits < 12) bits++;
    }
    emit(clear);
    let prefix = indices[0];
    for (let i = 1; i < indices.length; i++) {
      const c = indices[i];
      const key = (prefix << 8) | c;
      let slot = Math.imul(key, 0x9e3779b1) >>> 19;
      while (dict[slot] && (dict[slot] >>> 12) !== key) slot = (slot + 1) & 8191;
      if (dict[slot]) { prefix = dict[slot] & 4095; continue; }
      emit(prefix);
      if (next === 4096) {
        emit(clear);
        dict.fill(0);
        next = end + 1;
        bits = minBits + 1;
      } else {
        dict[slot] = (key << 12) | next++;
      }
      prefix = c;
    }
    emit(prefix); emit(end);
    if (pending) bytes[pos++] = buffer;
    bytes[block] = pos - block - 1;
    if (bytes[block]) bytes[pos++] = 0;
    return bytes.slice(0, pos);
  }

  function create(width, height, delayMs) {
    if (![width, height].every(v => Number.isInteger(v) && v > 0 && v <= 65535) ||
        width * height > 16777216 || !Number.isFinite(delayMs) || delayMs <= 0) {
      throw new RangeError('GIF 尺寸或帧间隔无效');
    }
    const chunks = [];
    let worker, url, active, closed = false, cancelled = false;
    const stopWorker = () => {
      if (worker) worker.terminate();
      if (url) URL.revokeObjectURL(url);
      worker = url = null;
    };
    const fallback = () => {
      const job = active;
      setTimeout(() => {
        if (!job || active !== job) return;
        try { job.resolve(encodeFrame(job.input)); }
        catch (e) { job.reject(e); }
      }, 0);
    };
    if (typeof Worker === 'function') {
      try {
        const source = 'const encode = (' + encodeFrame.toString() +
          ');\nonmessage = e => { const data = encode(e.data); postMessage(data, [data.buffer]); };';
        url = URL.createObjectURL(new Blob([source], { type: 'text/javascript' }));
        worker = new Worker(url);
        worker.onmessage = e => { if (active) active.resolve(e.data); };
        worker.onerror = e => { e.preventDefault(); stopWorker(); fallback(); };
      } catch { stopWorker(); }
    }
    function abort() {
      cancelled = closed = true;
      stopWorker();
      chunks.length = 0;
      if (active) active.reject(new DOMException('已取消 GIF 导出', 'AbortError'));
      active = null;
    }
    function check() {
      if (cancelled) throw new DOMException('已取消 GIF 导出', 'AbortError');
      if (closed || active) throw new Error('GIF 编码已结束或上一帧尚未完成');
    }
    return {
      async add(rgba) {
        check();
        if (!ArrayBuffer.isView(rgba) || rgba.BYTES_PER_ELEMENT !== 1 || rgba.length !== width * height * 4) {
          throw new RangeError('GIF 帧尺寸与画布不一致');
        }
        // Round accumulated time, preventing drift at e.g. 24 frames/s.
        const total = i => Math.round(i * delayMs / 10);
        const delay = Math.min(65535, Math.max(2, total(chunks.length + 1) - total(chunks.length)));
        const input = { width, height, delay, first: chunks.length === 0, rgba };
        try {
          const bytes = await new Promise((resolve, reject) => {
            active = { resolve, reject, input };
            if (!worker) return fallback();
            try { worker.postMessage(input); }
            catch { stopWorker(); fallback(); }
          });
          if (cancelled) throw new DOMException('已取消 GIF 导出', 'AbortError');
          chunks.push(new Blob([bytes]));
        } catch (e) {
          abort();
          throw e;
        } finally { active = null; }
      },
      async finish() {
        check();
        if (!chunks.length) { abort(); throw new Error('GIF 至少需要一帧'); }
        closed = true;
        stopWorker();
        const output = new Blob([...chunks, new Uint8Array([0x3b])], { type: 'image/gif' });
        chunks.length = 0;
        return output;
      },
      abort
    };
  }

  window.OrbitGif = { create };
})();
