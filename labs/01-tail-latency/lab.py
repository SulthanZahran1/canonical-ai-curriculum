"""Lab 01: Fan-out tail latency simulator (Google 'The Tail at Scale')."""

from __future__ import annotations

import math
import random
from typing import Sequence


def percentile(values: Sequence[float], p: float) -> float:
    """Return the nearest-rank percentile p (0 <= p <= 100) of values."""
    if not values:
        raise ValueError("values must not be empty")
    if not (0.0 <= p <= 100.0):
        raise ValueError("p must be between 0 and 100")

    ordered = sorted(float(v) for v in values)
    if p == 0.0:
        return ordered[0]
    rank = math.ceil((p / 100.0) * len(ordered))
    idx = max(0, min(len(ordered) - 1, rank - 1))
    return ordered[idx]


def simulate(
    n_shards: int,
    trials: int = 2000,
    base_ms: float = 10.0,
    tail_prob: float = 0.01,
    tail_ms: float = 500.0,
    seed: int = 7,
) -> list[float]:
    """Simulate end-to-end latencies where each request waits for n_shards.

    Each independent shard returns near base_ms with probability (1 - tail_prob)
    and near tail_ms with probability tail_prob, with small bounded jitter so
    taking the maximum across more shards reflects real tail spread.
    """
    if n_shards < 1:
        raise ValueError("n_shards must be at least 1")
    if trials < 1:
        raise ValueError("trials must be at least 1")
    if base_ms <= 0.0 or tail_ms <= 0.0:
        raise ValueError("base_ms and tail_ms must be positive")
    if not (0.0 <= tail_prob <= 1.0):
        raise ValueError("tail_prob must be between 0.0 and 1.0")

    rng = random.Random(seed)
    base_jitter = base_ms * 0.2
    tail_jitter = tail_ms * 0.2
    latencies: list[float] = []

    for _ in range(trials):
        slowest = 0.0
        for _ in range(n_shards):
            if rng.random() < tail_prob:
                sample = tail_ms + rng.uniform(0.0, tail_jitter)
            else:
                sample = base_ms + rng.uniform(0.0, base_jitter)
            if sample > slowest:
                slowest = sample
        latencies.append(slowest)
    return latencies


def summarize(latencies: Sequence[float]) -> dict[str, float]:
    """Return p50, p95, p99, max, and mean latency metrics."""
    if not latencies:
        raise ValueError("latencies must not be empty")
    return {
        "p50": percentile(latencies, 50),
        "p95": percentile(latencies, 95),
        "p99": percentile(latencies, 99),
        "max": float(max(latencies)),
        "mean": sum(latencies) / len(latencies),
    }
