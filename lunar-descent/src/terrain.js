// Heights are metres. East = +x, up = +y, north = -z. No rendering dependency.
(function (root) {
  'use strict';
  function random(seed) {
    return function () {
      seed = (seed + 0x6d2b79f5) | 0;
      let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t ^= t + Math.imul(t ^ (t >>> 7), 61 | t);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function smooth(a, b, x) {
    x = Math.max(0, Math.min(1, (x - a) / (b - a)));
    return x * x * (3 - 2 * x);
  }
  function noise2d(seed) {
    const rng = random(seed);
    const values = Float32Array.from({length: 65536}, () => rng() * 2 - 1);
    return (x, z) => {
      const u = Math.floor(x), v = Math.floor(z);
      let i = (u & 255), j = (v & 255) << 8, k = (u + 1) & 255, l = ((v + 1) & 255) << 8;
      x -= u; z -= v;
      x *= x * (3 - 2 * x);
      z *= z * (3 - 2 * z);
      return (values[i+j] * (1-x) + values[k+j] * x) * (1-z) +
             (values[i+l] * (1-x) + values[k+l] * x) * z;
    };
  }
  // Dense, regular landing zone with progressively coarser edges out to the horizon.
  function axis(min, max, step) {
    const low = [], high = [];
    let s = step;
    for (let x = 0; x > -16000;) {
      x -= s;
      low.push(x);
      if (x < min) s *= 1.032;
    }
    s = step;
    for (let x = 0; x < 16000;) {
      x += s;
      high.push(x);
      if (x > max) s *= 1.032;
    }
    return Float32Array.from(low.reverse().concat(0, high));
  }
  function cell(axis, x) {
    let a = 0, b = axis.length - 1;
    while (b - a > 1) {
      const m = (a+b) >> 1;
      if (x < axis[m]) b = m; else a = m;
    }
    return a;
  }
  function create(site, coarse = false) {
    const seed = site.seed, n = noise2d(seed), rnd = random(seed+104);
    const step = coarse ? 2.4 : 1.28;
    const xs = axis(-180, 180, step), zs = axis(-140, 380, step);
    const w = xs.length, d = zs.length;
    const heights = new Float32Array(w * d), tone = new Float32Array(w * d);
    const relief = site.relief;
    for (let j = 0; j < d; j++) {
      for (let i = 0; i < w; i++) {
        const x = xs[i], z = zs[j], k = j*w+i;
        const dist = Math.sqrt(x*x + z*z);
        const warp = n(x/230, z/230) * 60 + n(x/58, z/58) * 11;
        const ridge = 1 - Math.abs(n((x+warp)/465+13.2, z/425-8.1));
        const mass = 0.55 + 0.54*n(x/620-50,z/710) + 0.1*n(x/180,z/190);
        const range = (65+relief*36)*smooth(360,1280,dist) + 116*smooth(2300,6300,dist);
        let h = range * (0.06+mass * (0.73*ridge*ridge + 0.84*ridge)) - dist*dist / 1800000;
        const rocks = n(x/43, z/43);
        const elevation = n(x/192+4.9,z/183-3) * 0.6 + n(x/74,z/80)*0.31 + rocks*0.12;
        h += elevation * (5 + 15*smooth(32,380,dist) + 0.54*range) * relief;
        const s1 = n(x/15, z/16), s2 = n(x/7, z/6), s3 = n(x/3, z/2.8);
        h += (s1*1.1 + s2*0.41 + s3*0.19 + rnd()*0.085) *
          (0.5 + relief*0.25 + 0.32*rocks + 0.011*range);
        heights[k] = h;
        tone[k] = 0.985 + rocks*0.09 + elevation*0.06 + s1*0.065 + s3*0.042 + (rnd()-0.5)*0.077;
      }
    }
    function crater(cx, cz, radius, depth) {
      const start = cell(xs, cx-radius*1.75), end = cell(xs, cx+radius*1.75)+1;
      const top = cell(zs, cz-radius*1.75), bottom = cell(zs, cz+radius*1.75)+1;
      const flank = 0.25 + rnd() * 0.23;
      for (let j = top; j <= bottom; j++) for (let i = start; i <= end; i++) {
        const u = (xs[i]-cx)/radius, v = (zs[j]-cz)/radius;
        const r = Math.sqrt(u*u+v*v);
        if (r>1.64) continue;
        const f = r + n(u*2.7+12.5,v*2.7)*0.045 + n(u*7.1,v*7.1+1.9)*0.018;
        const bowl = smooth(0.18,1.005,f)-1;
        const lip = flank * Math.exp(-((f-1.018)**2) * (f < 1.018 ? 72 : 22));
        const k = j*w+i;
        heights[k] += (bowl + lip)*depth;
        tone[k] *= (1 + bowl*0.13 + lip*0.27);
      }
    }
    for (let k = 0; k < 62; k++) {
      const a = rnd() * Math.PI * 2, r = 350 + rnd() * 2500, size = 35 + rnd()**2 * r*0.22;
      crater(Math.cos(a)*r, Math.sin(a)*r, size, size*(0.13+rnd()*0.21));
    }
    for (let k = 0; k < 145; k++) {
      const a = rnd()*Math.PI*2, r = 65+rnd()*630, size = 5+rnd()**3 * Math.min(64,r*0.25);
      crater(Math.cos(a)*r, Math.sin(a)*r, size, size*(0.14+rnd()*0.22));
    }
    for (const c of site.craters) crater(...c);
    for (let k = 0; k < 380; k++) {
      const x = (rnd()-0.5)*650, z = (rnd()-0.36)*690, size = 1.6+rnd()**3 * 10;
      crater(x,z,size,size*(0.1+rnd()*0.22));
    }
    const clear = Math.max(site.radius+4, 9);
    for (let j = 0; j < d; j++) {
      for (let i = 0; i < w; i++) {
        const k = j*w+i, x = xs[i], z = zs[j];
        heights[k] *= smooth(clear, clear+16, Math.sqrt(x*x+z*z));
      }
    }
    // A single sweep in the direction of sunlight gives long directional shadows.
    const light = new Float32Array(w*d);
    for (let j = 0; j < d; j++) {
      let horizon = -Infinity;
      for (let i = 0; i < w; i++) {
        const k = j*w+i;
        if (i) horizon -= site.sun * (xs[i]-xs[i-1]);
        const shadow = horizon - heights[k];
        light[k] = 1-smooth(0, (xs[i+1]-xs[i] || 2)*0.26, shadow);
        horizon = Math.max(horizon, heights[k]);
      }
    }
    // Barycentric interpolation across exactly the same triangle split as the GPU.
    function height(x,z) {
      const i = cell(xs,x), j = cell(zs,z), k = i+w*j;
      const u = (x-xs[i]) / (xs[i+1]-xs[i]), v = (z-zs[j]) / (zs[j+1]-zs[j]);
      if (u+v <= 1) return heights[k]*(1-u-v) + heights[k+1]*u + heights[k+w]*v;
      return heights[k+w+1]*(u+v-1) + heights[k+1]*(1-v) + heights[k+w]*(1-u);
    }
    return {xs,zs,w,d,heights,light,tone,height};
  }
  const api = {random, noise2d, create, smooth};
  if (typeof module !== 'undefined') module.exports = api;
  else root.LunaTerrain = api;
})(globalThis);
