"""Fast, read-only Spectre PSF ASCII data with bounded, file-aware reuse."""
from collections import OrderedDict
from pathlib import Path
import re
from threading import RLock
from types import MappingProxyType

import numpy as np
from reference_reader import parse_content


def _dense(header, body):
    """Parse standard uncompressed real sweeps. Anything else uses the reference reader."""
    if b"\nSWEEP\n" not in header or b"\nTRACE\n" not in header:
        return None
    sweep, traces = header.split(b"\nSWEEP\n", 1)[1].split(b"\nTRACE\n", 1)
    axis = re.match(rb'"([^"]+)"\s+"sweep"', sweep)
    if not axis or b"GROUP" in traces or b"(" in body:
        return None
    names = [axis[1]]
    for row in traces.splitlines():
        name = re.fullmatch(rb'"([^"]+)"\s+"[^"]+"', row.strip())
        if not name:
            return None
        names.append(name[1])
    if len(names) < 2 or len(set(names)) != len(names):
        return None

    # Verify *every* key and its position before reshaping. Delta-coded rows
    # can omit unchanged traces, and their total length may still be divisible.
    prefix = [b'"' + name + b'" ' for name in names]
    if not body.startswith(prefix[0]):
        return None
    # Use separators that cannot collide with exponent markers in a number.
    if len(names) > 32 or not body.isascii():
        return None
    tags = bytes(range(128, 128 + len(names)))
    numbers = body
    for label, code in zip(prefix, tags):
        numbers = numbers.replace(label, bytes([code]))
    if b'"' in numbers:
        return None
    allowed = b"+-.0123456789eE"
    sequence = numbers.translate(None, allowed)
    pattern = b"".join(bytes([tag]) + b"\n" for tag in tags)
    count, remainder = divmod(len(sequence), len(pattern))
    if not count or remainder or sequence != pattern * count:
        return None
    values = numbers.translate(None, tags)
    try:
        parsed = np.fromstring(values.decode("ascii"), sep=" ", dtype=np.float64)
    except (ValueError, UnicodeError):
        return None
    if parsed.size != count * len(names):
        return None
    matrix = parsed.reshape(count, len(names))
    return {name.decode("utf-8"): matrix[:, i] for i, name in enumerate(names)}


def load_wave(path):
    content = Path(path).read_bytes()
    if b"\r" in content:
        content = content.replace(b"\r\n", b"\n")
    header, sep, tail = content.partition(b"\nVALUE\n")
    if not sep or not tail.rstrip().endswith(b"\nEND"):
        raise ValueError("Missing PSF VALUE/END section or file still being written")
    body = tail.rstrip()[:-3]
    result = _dense(header, body)
    if result is None:
        result = parse_content(content.decode("utf-8"))
    if not result:
        raise ValueError("No PSF samples")
    frozen = {}
    for key, value in result.items():
        if isinstance(value, (list, np.ndarray)):
            array = np.asarray(value)
            if not array.size:
                raise ValueError("Empty signal " + key)
            # Immutable backing prevents accidental changes to a shared cached waveform.
            value = np.frombuffer(array.tobytes(), dtype=array.dtype)
        frozen[key] = value
    return MappingProxyType(frozen)


class WaveStore:
    """Thread-safe LRU for complete simulation outputs. Set max_bytes=0 for cold reads."""

    def __init__(self, max_bytes=128 * 1024 * 1024, max_files=128):
        self.max_bytes = max_bytes
        self.max_files = max_files
        self._waves = OrderedDict()
        self._bytes = 0
        self._lock = RLock()

    @staticmethod
    def _stamp(path):
        stat = path.stat()
        return stat.st_dev, stat.st_ino, stat.st_size, stat.st_mtime_ns, stat.st_ctime_ns

    def read(self, path):
        path = Path(path)
        with self._lock:
            stamp = self._stamp(path)
            hit = self._waves.get(path)
            if hit:
                previous, wave, size = hit
                if previous == stamp:
                    self._waves.move_to_end(path)
                    return wave
                del self._waves[path]
                self._bytes -= size
        wave = load_wave(path)
        if self._stamp(path) != stamp:
            raise ValueError("PSF changed during read. Retry when the analysis finishes.")
        size = sum(getattr(value, "nbytes", 64) for value in wave.values())
        if size <= self.max_bytes and self.max_files > 0:
            with self._lock:
                previous = self._waves.pop(path, None)
                if previous:
                    self._bytes -= previous[2]
                self._waves[path] = (stamp, wave, size)
                self._bytes += size
                while self._bytes > self.max_bytes or len(self._waves) > self.max_files:
                    _, entry = self._waves.popitem(last=False)
                    self._bytes -= entry[2]
        return wave

    def clear(self):
        with self._lock:
            self._waves.clear()
            self._bytes = 0


read_psf_ascii = WaveStore().read
