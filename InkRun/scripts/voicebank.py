"""Optional rebuild of the bundled Mandarin voice, not needed for normal builds.
Python >=3.11, numpy, soundfile, soxr and (3.13+) audioop-lts.
Pass the path to 64k/syllabs from Audio-CMN and the output file.
"""
from pathlib import Path
import audioop
import json
import re
import struct
import sys

import numpy as np
import soundfile
import soxr

# Keep consonant attacks and a small amount of trailing breath. Shorten voiced
# centres with waveform-similarity overlap-add. Speeding up raw PCM instead
# would transpose lexical tones as well as changing duration.
HZ = 12000


def fit(x, target):
    window, overlap, seek = 384, 192, 82
    if len(x) <= target:
        return x
    out = np.zeros(target + window, np.float32)
    out[:window] = x[:window]
    ramp = np.linspace(0, 1, overlap)
    hop = window - overlap
    attacks = 2 * hop
    for i in range(hop, target, hop):
        guess = i if i < attacks else attacks + round(
            (len(x) - attacks - window) * (i - attacks) / (target - attacks))
        low, high = max(0, guess-seek), min(guess+seek, len(x)-window)
        samples = x[low:high+overlap]
        grain = out[i:i+overlap]
        weights = np.cumsum(np.r_[0., samples*samples], dtype=float)
        corr = np.correlate(samples, grain) / np.sqrt(weights[overlap:]-weights[:-overlap]+1.e-6)
        offset = low + np.argmax(corr)
        grain += (x[offset:offset+overlap]-grain)*ramp
        out[i+overlap:i+window] = x[offset+overlap:offset+window]
    return out[:target]


def render(src):
    x, sr = soundfile.read(src, dtype='float32')
    x = soxr.resample(x, sr, HZ)
    rms = np.sqrt(np.mean(x[:len(x)//60*60].reshape(-1,60)**2, axis=1))
    indices = np.flatnonzero(rms > rms.max()*.026)
    start, end = indices[0], indices[-1]
    x = x[max(0,start-4)*60:(end+5)*60]
    # The 3rd tone has a longer vowel valley, retain more of the contour.
    target = {1:2670, 2:2860, 3:3210, 4:2480}[int(src.stem[-1])]
    x = fit(x, target + int(min(390, max(0, (len(x)-4900)*.11))))
    x *= min(.18 / np.sqrt((x*x).mean()), .98/np.abs(x).max())
    x[:42] *= np.linspace(0,1,42)
    x[-160:] *= np.linspace(1,0,160)**1.3
    return audioop.lin2adpcm((x*32766).astype('<i2').tobytes(), 2, None)[0]


if __name__ == '__main__':
    data = bytearray()
    offsets = {}
    for f in sorted(Path(sys.argv[1]).glob('cmn-*.mp3')):
        name = f.stem[4:].lstrip('_')
        # Tone 5 in the original directory contains multi-word recordings.
        if not re.fullmatch('[a-z]+[1-4]', name):
            continue
        raw = render(f)
        offsets[name] = (len(data), len(raw))
        data.extend(raw)
    assert len(offsets)>1600 and all(s in offsets for s in ['shi4','ni3','hao3','nv3'])
    header = json.dumps(offsets, separators=(',',':')).encode('ascii')
    out = Path(sys.argv[2])
    out.parent.mkdir(exist_ok=True, parents=True)
    out.write_bytes(struct.pack('<I', len(header))+header+data)
    print(len(offsets), 'syllables,', out.stat().st_size, 'bytes')
