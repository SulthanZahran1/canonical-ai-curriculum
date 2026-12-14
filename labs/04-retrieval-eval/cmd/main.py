#!/usr/bin/env python3
"""Runnable trace for Lab 04: BM25 vs keyword overlap baseline."""

from __future__ import annotations

import pathlib
import sys
from collections import Counter

LAB_DIR = pathlib.Path(__file__).resolve().parents[1]
if str(LAB_DIR) not in sys.path:
    sys.path.insert(0, str(LAB_DIR))

import lab  # noqa: E402

DOCS = [
    # 0: Long noisy overview repeating generic terms
    (
        "system system system model model latency latency cache cache query query "
        "this general overview mentions system performance, model latency, cache size, "
        "query speed, training loops, gradient checks, and serving fleets without detail "
        "system model latency cache query latency model system."
    ),
    # 1: Tail latency
    "Fan-out requests across many shards amplify p99 tail latency; hedged requests cut stragglers.",
    # 2: KV cache / PagedAttention
    "PagedAttention manages KV cache blocks like virtual memory to raise decode batch size.",
    # 3: BPE tokenizer
    "Byte-pair encoding merges frequent adjacent character pairs in deterministic order.",
    # 4: BM25 / contextual retrieval
    "Contextual retrieval prepends chunk headers before BM25 and embedding search to lift recall.",
    # 5: Finite-difference gradient check
    "Central finite differences verify analytical backpropagation gradients to 1e-6 relative error.",
]

QUERIES = [
    ("system latency hedged requests p99", {1}),
    ("model cache PagedAttention decode batch", {2}),
    ("character pairs deterministic merge BPE", {3}),
    ("query contextual retrieval chunk headers", {4}),
    ("model gradient finite differences backpropagation", {5}),
]


def keyword_count_rank(query: str, docs: list[str]) -> list[tuple[int, float]]:
    """Naive baseline: sum raw term frequencies without IDF or length normalization."""
    q_tokens = lab.tokenize(query)
    scored: list[tuple[int, float]] = []
    for idx, doc in enumerate(docs):
        counts = Counter(lab.tokenize(doc))
        scored.append((idx, float(sum(counts[t] for t in q_tokens))))
    scored.sort(key=lambda item: (-item[1], item[0]))
    return scored


def evaluate(rank_fn) -> tuple[float, float, float]:
    recalls, mrrs, ndcgs = [], [], []
    for query, rel in QUERIES:
        ranked = rank_fn(query, DOCS)
        recalls.append(lab.recall_at_k(ranked, rel, k=2))
        mrrs.append(lab.mrr(ranked, rel))
        ndcgs.append(lab.ndcg_at_k(ranked, rel, k=3))
    n = len(QUERIES)
    return sum(recalls) / n, sum(mrrs) / n, sum(ndcgs) / n


def main() -> None:
    bm25_r, bm25_m, bm25_n = evaluate(lab.bm25_rank)
    kw_r, kw_m, kw_n = evaluate(keyword_count_rank)

    print("Lab 04: Retrieval Evaluation (5 labeled queries, 6 documents)")
    print(f"{'Retriever':<18}  {'Recall@2':>10}  {'MRR':>10}  {'nDCG@3':>10}")
    print("-" * 54)
    print(f"{'Keyword baseline':<18}  {kw_r:>10.3f}  {kw_m:>10.3f}  {kw_n:>10.3f}")
    print(f"{'BM25 (k1=1.5)':<18}  {bm25_r:>10.3f}  {bm25_m:>10.3f}  {bm25_n:>10.3f}")
    print(
        "\nIDF weighting and length normalization keep the long generic document "
        "from outranking short, exact matches."
    )


if __name__ == "__main__":
    main()
