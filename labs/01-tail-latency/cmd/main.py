#!/usr/bin/env python3
"""Runnable trace for Lab 01: Tail Latency Amplification."""

from __future__ import annotations

import pathlib
import sys

LAB_DIR = pathlib.Path(__file__).resolve().parents[1]
if str(LAB_DIR) not in sys.path:
    sys.path.insert(0, str(LAB_DIR))

import lab  # noqa: E402


def main() -> None:
    print("Lab 01: Fan-Out Tail Latency (base=10ms, tail=500ms, p=1%, trials=2000)")
    print(f"{'Shards':>6}  {'p50 (ms)':>10}  {'p95 (ms)':>10}  {'p99 (ms)':>10}  {'mean (ms)':>10}")
    print("-" * 56)
    for shards in (1, 10, 100):
        stats = lab.summarize(lab.simulate(n_shards=shards, trials=2000, seed=7))
        print(
            f"{shards:>6}  {stats['p50']:>10.1f}  {stats['p95']:>10.1f}  "
            f"{stats['p99']:>10.1f}  {stats['mean']:>10.1f}"
        )
    print(
        "\nTail amplification: waiting on 100 shards turns a 1% per-shard slowdown "
        "into a slow median (p50) request because 1 - 0.99^100 = 63.4%."
    )


if __name__ == "__main__":
    main()
