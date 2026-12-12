// Adapted from Wander Plan web_viewer/index.html (joearkon, commit 3c736b7).
// MIT license: ./wander-plan-LICENSE.txt
import * as THREE from './three.module.js';

let maps;
export function waterMaps() {
  maps ??= makeWaterMaps();
  return maps;
}

function makeWaterMaps() {
  const S = 256;
  const hData = new Float32Array(S * S);
  // Smooth anti-aliased multi-octave directional river swell field (ZERO sub-pixel firefly aliasing!)
  for (let y = 0; y < S; y++) {
    const v = (y / S) * Math.PI * 2;
    for (let x = 0; x < S; x++) {
      const u = (x / S) * Math.PI * 2;
      let h = 0;
      h += 0.42 * Math.sin(u * 2 + v * 1 + 0.4) * Math.cos(v * 2 - u * 1);
      h += 0.28 * Math.sin(u * 3 - v * 2 + 1.2);
      h += 0.18 * Math.cos(u * 5 + v * 4 - 0.8);
      h += 0.10 * Math.sin(u * 7 - v * 6 + 2.1);
      hData[y * S + x] = h;
    }
  }
  const nc = document.createElement('canvas'); nc.width = S; nc.height = S;
  const nctx = nc.getContext('2d');
  const nImg = nctx.createImageData(S, S);
  const rc = document.createElement('canvas'); rc.width = S; rc.height = S;
  const rctx = rc.getContext('2d');
  const rImg = rctx.createImageData(S, S);

  const strength = 1.15;
  for (let y = 0; y < S; y++) {
    const ym = (y - 1 + S) % S, yp = (y + 1) % S;
    for (let x = 0; x < S; x++) {
      const xm = (x - 1 + S) % S, xp = (x + 1) % S;
      const dx = (hData[y * S + xp] - hData[y * S + xm]) * strength;
      const dy = (hData[yp * S + x] - hData[ym * S + x]) * strength;
      const len = Math.hypot(dx, dy, 1.0);
      const idx = (y * S + x) * 4;
      nImg.data[idx]     = ((-dx / len) * 0.5 + 0.5) * 255;
      nImg.data[idx + 1] = ((-dy / len) * 0.5 + 0.5) * 255;
      nImg.data[idx + 2] = ((1.0 / len) * 0.5 + 0.5) * 255;
      nImg.data[idx + 3] = 255;
      // Smooth wind-patch roughness (0.26..0.46 -> velvety shimmering water, ZERO flickering pixel fireflies!)
      const rv = Math.max(66, Math.min(122, Math.round(92 + hData[y * S + x] * 26)));
      rImg.data[idx] = rImg.data[idx + 1] = rImg.data[idx + 2] = rv;
      rImg.data[idx + 3] = 255;
    }
  }
  nctx.putImageData(nImg, 0, 0);
  rctx.putImageData(rImg, 0, 0);
  const normTex = new THREE.CanvasTexture(nc);
  normTex.wrapS = normTex.wrapT = THREE.RepeatWrapping;
  normTex.anisotropy = 4;
  const roughTex = new THREE.CanvasTexture(rc);
  roughTex.wrapS = roughTex.wrapT = THREE.RepeatWrapping;
  roughTex.anisotropy = 4;
  return { normTex, roughTex };
}
