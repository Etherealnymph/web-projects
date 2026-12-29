"""Repack the two pinned Apache-2.0 models for FolioNest (optional).

    python scripts/voicebank.py tiny-voca-js.gguf zh5m_female.safetensors

Python 3.10+, numpy. Build and installation use the committed local banks
directly. This script never fetches files. See src/voice/NOTICE.txt.
"""
import argparse
from hashlib import sha256
import json
from pathlib import Path
import struct

import numpy as np

BASE = Path(__file__).resolve().parents[1] / 'src/voice'
EN = '8436ad1c9b57c3533c925588a1b3563f906079a89c081ac0bec9f31ad6e28653'
ZH = 'cd0daa94f9a561b81ba3344270689b2b9e63441307cb1f002e09ca1c57782e55'


def verified(path, digest):
    data = Path(path).read_bytes()
    if sha256(data).hexdigest() != digest:
        raise ValueError('Wrong source revision: ' + path)
    return data


def compact(value):
    return json.dumps(value, separators=(',', ':'), ensure_ascii=False).encode()


class Bank:
    def __init__(self):
        self.tensors = {}
        self.files = {}
        self.data = bytearray()

    def put(self, data):
        self.data.extend(b'\0' * (-len(self.data) % 4))
        start = len(self.data)
        self.data.extend(data)
        return start

    def asset(self, name, data):
        self.files[name] = [self.put(data), len(data)]

    def tensor(self, name, shape, fmt, data):
        if fmt == 0 and len(shape) > 1 and len(data) >= 4096:
            x = np.frombuffer(data, '<f4')
            if name.startswith('model/') and shape[-1] % 32 == 0 and 'vocoder' not in name:
                # Symmetric 32-weight blocks, float16 scale, signed 8-bit values.
                x = x.reshape(-1, 32)
                scale = np.abs(x).max(axis=1) / 127
                block = np.empty((len(scale), 34), dtype='u1')
                block[:, :2] = scale.astype('<f2').view('u1').reshape(-1, 2)
                block[:, 2:] = np.rint(x / np.maximum(scale[:, None], 1e-20)).astype('i1')
                fmt, data = 8, block.tobytes()
            else:
                fmt, data = 1, x.astype('<f2').tobytes()
        self.tensors[name] = [self.put(data), fmt, shape]

    def save(self, name):
        index = compact(dict(tensors=self.tensors, files=self.files))
        index += b' ' * (-len(index) % 4)
        out = b'FNV2' + struct.pack('<I', len(index)) + index + self.data
        (BASE / name).write_bytes(out)
        print(name, len(out), sha256(out).hexdigest())


def english(path):
    # Parse only the metadata and tensor formats of the pinned GGUF.
    buf = verified(path, EN)
    pos = 8

    def take(size):
        nonlocal pos
        pos += size
        return buf[pos-size:pos]

    def number(fmt):
        return struct.unpack('<' + fmt, take(struct.calcsize('<' + fmt)))[0]

    def string():
        return take(number('Q')).decode()

    def value(kind):
        if kind == 8:
            return string()
        if kind == 9:
            item, count = number('I'), number('Q')
            return take(count) if item in (0, 1) else [value(item) for _ in range(count)]
        return number('BbHhIifBxxQqd'[kind])

    count, keys = number('Q'), number('Q')
    meta = {string(): value(number('I')) for _ in range(keys)}
    entries = []
    for _ in range(count):
        key = string()
        shape = [number('Q') for _ in range(number('I'))][::-1]
        entries.append((key, shape, number('I'), number('Q')))
    align = meta.get('general.alignment', 32)
    pos += -pos % align
    en, words = Bank(), Bank()
    for key, shape, fmt, offset in entries:
        length = int(np.prod(shape)) * {0: 128, 1: 64, 8: 34}[fmt] // 32
        bank = words if key.startswith('g2p/') else en
        bank.tensor(key, shape, fmt, buf[pos+offset:pos+offset+length])
    prefix = 'audiocpp.embedded_files.'
    data, starts = meta[prefix+'data'], meta[prefix+'offsets']
    for i, name in enumerate(meta[prefix+'names']):
        (en if name == 'config.json' else words).asset(name, data[starts[i]:starts[i+1]])
    en.save('voice-en.bin')
    words.save('voice-lex.bin')


def mandarin(path):
    buf = verified(path, ZH)
    start = 8 + struct.unpack_from('<Q', buf)[0]
    header = json.loads(buf[8:start])
    config = json.loads(header.pop('__metadata__')['config'])
    zh = Bank()
    zh.asset('config.json', compact(dict(model=config, language='zh')))
    for key, meta in header.items():
        a, b = meta['data_offsets']
        if meta['dtype'] != 'F32':
            raise ValueError(meta['dtype'])
        x = np.frombuffer(buf[start+a:start+b], '<f4').reshape(meta['shape'])
        if x.ndim == 3:  # MLX conv1d uses [output, tap, input].
            x = x.transpose(0, 2, 1)
        zh.tensor('model/' + key, x.shape, 0, x.tobytes())
    zh.save('voice-zh.bin')


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('english')
    parser.add_argument('mandarin')
    args = parser.parse_args()
    english(args.english)
    mandarin(args.mandarin)
