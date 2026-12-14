#!/usr/bin/env python3
"""Runnable trace for Lab 02: KV Cache Sizing and Decode Roofline."""

from __future__ import annotations

import pathlib
import sys

LAB_DIR = pathlib.Path(__file__).resolve().parents[1]
if str(LAB_DIR) not in sys.path:
    sys.path.insert(0, str(LAB_DIR))

import lab  # noqa: E402

GIB = 1024**3


def main() -> None:
    layers, kv_heads, head_dim, seq_len, bpe = 32, 8, 128, 8192, 2
    budget_gib = 48
    max_b = lab.max_batch_for_budget(
        budget_gib * GIB, layers, kv_heads, head_dim, seq_len, bpe
    )

    print("Lab 02: Llama-3-8B-like KV Cache (32L, 8 KV heads, 128 dim, 8192 ctx, fp16)")
    print(f"{'Batch':>6}  {'KV Cache (GiB)':>16}  {'Bytes':>16}")
    print("-" * 44)
    for batch in (1, 8, 32):
        size_b = lab.kv_cache_bytes(layers, kv_heads, head_dim, seq_len, batch, bpe)
        print(f"{batch:>6}  {size_b / GIB:>16.2f}  {size_b:>16,}")

    h100_ms = lab.decode_step_ms(16e9, 3.35e12)
    tok_per_s = 1000.0 / h100_ms
    print(f"\nMax batch in {budget_gib} GiB KV budget: {max_b} sequences")
    print(
        f"H100 decode roofline (16 GB weights @ 3.35 TB/s): "
        f"{h100_ms:.2f} ms/step ({tok_per_s:.1f} tok/s ceiling per stream)"
    )


if __name__ == "__main__":
    main()
