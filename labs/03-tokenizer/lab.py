"""Lab 03: Deterministic character-level Byte-Pair Encoding (BPE) tokenizer."""

from __future__ import annotations

from collections import Counter


def _apply_merge(tokens: list[str], pair: tuple[str, str]) -> list[str]:
    a, b = pair
    merged = a + b
    out: list[str] = []
    i = 0
    n = len(tokens)
    while i < n:
        if i + 1 < n and tokens[i] == a and tokens[i + 1] == b:
            out.append(merged)
            i += 2
        else:
            out.append(tokens[i])
            i += 1
    return out


def train_bpe(text: str, vocab_size: int) -> list[tuple[str, str]]:
    """Train character-level BPE merges up to vocab_size.

    Tie-breaking is deterministic: pick the highest-frequency adjacent pair,
    breaking ties by lexicographically smallest (left, right) tuple.
    """
    if vocab_size < 1:
        raise ValueError("vocab_size must be at least 1")
    if len(text) < 2:
        return []

    tokens = list(text)
    vocab = set(tokens)
    merges: list[tuple[str, str]] = []

    while len(vocab) < vocab_size and len(tokens) >= 2:
        counts = Counter(zip(tokens, tokens[1:]))
        if not counts:
            break
        best_pair, best_freq = min(counts.items(), key=lambda kv: (-kv[1], kv[0]))
        if best_freq < 2:
            break
        merges.append(best_pair)
        vocab.add(best_pair[0] + best_pair[1])
        tokens = _apply_merge(tokens, best_pair)

    return merges


def encode(text: str, merges: list[tuple[str, str]]) -> list[str]:
    """Encode text into tokens by replaying merges in learned order."""
    tokens = list(text)
    for pair in merges:
        if len(tokens) < 2:
            break
        tokens = _apply_merge(tokens, pair)
    return tokens


def decode(tokens: list[str]) -> str:
    """Decode a list of string tokens back into text."""
    return "".join(tokens)


def vocab_from_merges(merges: list[tuple[str, str]]) -> set[str]:
    """Return the set of all symbols referenced or produced by merges."""
    vocab: set[str] = set()
    for a, b in merges:
        vocab.add(a)
        vocab.add(b)
        vocab.add(a + b)
    return vocab
