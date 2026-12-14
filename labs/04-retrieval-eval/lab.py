"""Lab 04: BM25 lexical retrieval and offline ranking evaluation metrics."""

from __future__ import annotations

import math
import re
from collections import Counter
from typing import Iterable, Sequence

TOKEN_RE = re.compile(r"[a-z0-9]+")


def tokenize(text: str) -> list[str]:
    """Lowercase text and extract alphanumeric tokens."""
    return TOKEN_RE.findall(text.lower())


def bm25_rank(
    query: str,
    docs: Sequence[str],
    k1: float = 1.5,
    b: float = 0.75,
) -> list[tuple[int, float]]:
    """Rank docs for query with Okapi BM25 (non-negative IDF variant).

    Returns a list of (doc_index, score) tuples sorted by descending score,
    breaking ties by ascending doc_index.
    """
    n_docs = len(docs)
    if n_docs == 0:
        return []

    q_tokens = tokenize(query)
    if not q_tokens:
        return [(idx, 0.0) for idx in range(n_docs)]

    doc_tokens = [tokenize(d) for d in docs]
    doc_freqs: Counter[str] = Counter()
    doc_term_counts: list[Counter[str]] = []
    for toks in doc_tokens:
        counts = Counter(toks)
        doc_term_counts.append(counts)
        for term in counts:
            doc_freqs[term] += 1

    total_len = sum(len(toks) for toks in doc_tokens)
    avgdl = (total_len / n_docs) if total_len > 0 else 1.0

    scores: list[tuple[int, float]] = []
    for idx, counts in enumerate(doc_term_counts):
        dl = len(doc_tokens[idx])
        score = 0.0
        for term in q_tokens:
            tf = counts.get(term, 0)
            if tf == 0:
                continue
            df = doc_freqs[term]
            idf = math.log(((n_docs - df + 0.5) / (df + 0.5)) + 1.0)
            denom = tf + k1 * (1.0 - b + b * (dl / avgdl))
            score += idf * (tf * (k1 + 1.0)) / denom
        scores.append((idx, score))

    scores.sort(key=lambda item: (-item[1], item[0]))
    return scores


def _extract_ids(ranked: Sequence[int] | Sequence[tuple[int, float]]) -> list[int]:
    ids: list[int] = []
    for item in ranked:
        if isinstance(item, tuple):
            ids.append(int(item[0]))
        else:
            ids.append(int(item))
    return ids


def recall_at_k(
    ranked: Sequence[int] | Sequence[tuple[int, float]],
    relevant: Iterable[int],
    k: int,
) -> float:
    """Fraction of relevant documents found in the top-k ranked results."""
    rel_set = set(relevant)
    if not rel_set or k <= 0:
        return 0.0
    top_k = _extract_ids(ranked)[:k]
    hits = len(set(top_k) & rel_set)
    return hits / len(rel_set)


def mrr(
    ranked: Sequence[int] | Sequence[tuple[int, float]],
    relevant: Iterable[int],
) -> float:
    """Reciprocal rank of the first relevant document (average across queries in the trace)."""
    rel_set = set(relevant)
    if not rel_set:
        return 0.0
    for pos, doc_id in enumerate(_extract_ids(ranked), start=1):
        if doc_id in rel_set:
            return 1.0 / pos
    return 0.0


def ndcg_at_k(
    ranked: Sequence[int] | Sequence[tuple[int, float]],
    relevant: Iterable[int],
    k: int,
) -> float:
    """Normalized discounted cumulative gain at k with binary relevance."""
    rel_set = set(relevant)
    if not rel_set or k <= 0:
        return 0.0
    top_k = _extract_ids(ranked)[:k]
    dcg = 0.0
    for idx, doc_id in enumerate(top_k):
        if doc_id in rel_set:
            dcg += 1.0 / math.log2(idx + 2)

    ideal_hits = min(len(rel_set), k)
    idcg = sum(1.0 / math.log2(idx + 2) for idx in range(ideal_hits))
    if idcg == 0.0:
        return 0.0
    return dcg / idcg
