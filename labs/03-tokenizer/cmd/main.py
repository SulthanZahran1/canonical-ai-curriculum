#!/usr/bin/env python3
"""Runnable trace for Lab 03: BPE Tokenizer."""

from __future__ import annotations

import pathlib
import sys

LAB_DIR = pathlib.Path(__file__).resolve().parents[1]
if str(LAB_DIR) not in sys.path:
    sys.path.insert(0, str(LAB_DIR))

import lab  # noqa: E402

CORPUS = (
    "When a machine runs a long sequence, every token costs memory and time. "
    "A tokenizer turns raw text into short token sequences by merging common "
    "pairs of characters into single tokens. Better merges shrink the token "
    "count while keeping exact round-trip decoding for every character."
)


def main() -> None:
    base_vocab = len(set(CORPUS))
    target_vocab = base_vocab + 15
    merges = lab.train_bpe(CORPUS, vocab_size=target_vocab)
    encoded = lab.encode(CORPUS, merges)
    decoded = lab.decode(encoded)
    ratio = len(CORPUS) / len(encoded)

    print("Lab 03: Character-Level BPE Tokenizer")
    print(f"{'Step':>4}  {'Pair':<16}  {'Merged Token'}")
    print("-" * 38)
    for idx, (a, b) in enumerate(merges[:8], start=1):
        print(f"{idx:>4}  {repr((a, b)):<16}  {repr(a + b)}")

    print(
        f"\nTokens before: {len(CORPUS)} chars -> after: {len(encoded)} tokens "
        f"({ratio:.2f}x compression, {len(merges)} merges learned)"
    )
    print(f"Round-trip exact match: {decoded == CORPUS}")


if __name__ == "__main__":
    main()
