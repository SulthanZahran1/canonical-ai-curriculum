"""Lab 02: KV cache memory sizing and memory-bandwidth decode roofline."""

from __future__ import annotations


def _require_positive_int(name: str, value: int) -> int:
    if isinstance(value, bool) or not isinstance(value, int) or value <= 0:
        raise ValueError(f"{name} must be a positive integer, got {value!r}")
    return value


def _require_positive_number(name: str, value: float) -> float:
    if isinstance(value, bool) or not isinstance(value, (int, float)) or value <= 0:
        raise ValueError(f"{name} must be positive, got {value!r}")
    return float(value)


def kv_cache_bytes(
    layers: int,
    kv_heads: int,
    head_dim: int,
    seq_len: int,
    batch: int,
    bytes_per_elem: int = 2,
) -> int:
    """Return total KV cache size in bytes for a transformer batch."""
    _require_positive_int("layers", layers)
    _require_positive_int("kv_heads", kv_heads)
    _require_positive_int("head_dim", head_dim)
    _require_positive_int("seq_len", seq_len)
    _require_positive_int("batch", batch)
    _require_positive_int("bytes_per_elem", bytes_per_elem)
    return 2 * layers * kv_heads * head_dim * seq_len * batch * bytes_per_elem


def max_batch_for_budget(
    budget_bytes: int,
    layers: int,
    kv_heads: int,
    head_dim: int,
    seq_len: int,
    bytes_per_elem: int = 2,
) -> int:
    """Return the maximum whole batch size that fits within budget_bytes."""
    _require_positive_int("budget_bytes", budget_bytes)
    per_seq = kv_cache_bytes(
        layers=layers,
        kv_heads=kv_heads,
        head_dim=head_dim,
        seq_len=seq_len,
        batch=1,
        bytes_per_elem=bytes_per_elem,
    )
    return budget_bytes // per_seq


def decode_step_ms(weight_bytes: float, bandwidth_bytes_per_s: float) -> float:
    """Return the memory-bandwidth roofline floor for one decode step in ms."""
    w = _require_positive_number("weight_bytes", weight_bytes)
    bw = _require_positive_number("bandwidth_bytes_per_s", bandwidth_bytes_per_s)
    return (w / bw) * 1000.0
