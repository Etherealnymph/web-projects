"""Reproducible native PSF read benchmark. Each timing includes the reader call."""
import argparse
import hashlib
import json
from pathlib import Path
import platform
from statistics import median
from time import perf_counter_ns

import numpy as np

from psf import WaveStore
from reference_reader import read_reference


def elapsed(reader, path):
    before = perf_counter_ns()
    value = reader(path)
    return (perf_counter_ns() - before) / 1e6, value


def compare(expected, actual):
    if expected.keys() != actual.keys():
        raise AssertionError("PSF signal names differ")
    for key, original in expected.items():
        np.testing.assert_array_equal(original, actual[key], err_msg=key)


def benchmark(path, repetitions=3, hot_reads=1000):
    path = Path(path)
    store = WaveStore()
    baseline, cold, hot = [], [], []
    digest = hashlib.sha256(path.read_bytes()).hexdigest()
    for _ in range(repetitions):
        store.clear()
        reference_ms, old = elapsed(read_reference, path)
        cold_ms, new = elapsed(store.read, path)
        compare(old, new)
        baseline.append(reference_ms)
        cold.append(cold_ms)
        start = perf_counter_ns()
        for i in range(hot_reads):
            snapshot = store.read(path)
        hot.append((perf_counter_ns() - start) / (hot_reads * 1e6))
        compare(old, snapshot)
        points = sum(np.size(v) for v in new.values())
        del old, new, snapshot
    if hashlib.sha256(path.read_bytes()).hexdigest() != digest:
        raise RuntimeError("Benchmark input changed")
    return dict(file=path.name, bytes=path.stat().st_size, sha256=digest,
                python=platform.python_version(), numpy=np.__version__, os=platform.system(),
                rounds=repetitions, hot_reads_per_round=hot_reads, values=points,
                equal=True, reference_ms=baseline, cold_ms=cold, hot_ms=hot,
                cold_speedup=median(baseline)/median(cold),
                hot_speedup=median(baseline)/median(hot))


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("file", type=Path, nargs="?", default=Path("example/step.tran"))
    parser.add_argument("--out", type=Path)
    args = parser.parse_args()
    report = json.dumps(benchmark(args.file), indent=2)
    if args.out:
        args.out.write_text(report + "\n", encoding="utf-8")
    print(report)
