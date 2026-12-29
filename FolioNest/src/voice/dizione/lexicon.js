// FolioNest adaptation of tiny-voca/dizione (Apache-2.0). See ../NOTICE.txt.
import { gunzipSync } from "fflate";
import { PHONES } from "./symbols.js";

export const PACKED = "lexicon.packed.gz";
const MARKS = ["", "ˈ", "ˌ"];
const unit = (byte) => MARKS[Math.floor((byte - 1) / PHONES.length)] + PHONES[(byte - 1) % PHONES.length];

export const gunzip = gunzipSync;

// Keep the sorted word list and the parallel phone list in two compact
// byte arrays. Decode only the requested pronunciations during playback.
export function unpackLexicon(bytes) {
  const count = new DataView(bytes.buffer, bytes.byteOffset).getUint32(0, true);
  let at = 4;
  function expand() {
    const offsets = new Uint32Array(count + 1), data = new Uint8Array(bytes.length);
    for (let i = 0; i < count; i++) {
      const same = bytes[at++], end = bytes.indexOf(0, at), pos = offsets[i];
      if (end < at || pos + same + end - at > data.length) throw Error("Invalid speech lexicon");
      if (same) data.copyWithin(pos, offsets[i-1], offsets[i-1] + same);
      data.set(bytes.subarray(at, end), pos + same);
      offsets[i + 1] = pos + same + end - at;
      at = end + 1;
    }
    return {offsets, data};
  }
  const {offsets, data} = expand(), phones = expand(), encoder = new TextEncoder();
  function find(word) {
    const key = encoder.encode(word);
    let lo = 0, hi = count;
    while (lo < hi) {
      const mid = (lo + hi) >>> 1, pos = offsets[mid], length = offsets[mid + 1] - pos;
      let diff = key.length - length;
      for (let i = 0; i < Math.min(key.length, length); i++) {
        if (key[i] !== data[pos + i]) { diff = key[i] - data[pos + i]; break; }
      }
      if (!diff) return mid;
      if (diff < 0) hi = mid;
      else lo = mid + 1;
    }
    return -1;
  }
  return {
    has(word) { return find(word) >= 0; },
    get(word) {
      const i = find(word);
      if (i >= 0) return Array.from(phones.data.subarray(phones.offsets[i], phones.offsets[i + 1]), unit).join(" ");
    }
  };
}
