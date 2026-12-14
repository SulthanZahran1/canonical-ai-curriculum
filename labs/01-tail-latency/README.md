# Lab 01: Tail Latency Amplification

## Predict before you run

Suppose every individual backend shard finishes in 10 ms 99% of the time and stalls at 500 ms 1% of the time. If one user request fans out to **100 independent shards** and waits for the slowest reply, what will the median (p50) and 99th-percentile (p99) user latency look like? Write down your prediction before running the trace.

## The mechanism

In a fan-out service, a single request cannot return until all `N` shards reply. The end-to-end latency is the maximum of `N` independent draws:

```
P(at least one shard is slow) = 1 - (1 - tail_prob)^N
```

When `tail_prob = 0.01`:

- `N = 1`: 1.0% of requests hit the 500 ms tail.
- `N = 10`: 9.6% of requests hit the 500 ms tail, pushing p95 up by 50x.
- `N = 100`: 63.4% of requests hit the 500 ms tail, turning a rare shard hiccup into the median (p50) user latency.

## Run

```bash
# Run the trace table
make lab-01
# or directly:
python3 labs/01-tail-latency/cmd/main.py

# Run unit tests
python3 -m unittest labs/01-tail-latency/test_lab.py
```

## Socratic checks

1. Why does nearest-rank `p99` stay near `base_ms` for 1 shard while jumping above `tail_ms` at 10 shards?
2. If you cut each shard's slow probability in half (from 1% to 0.5%) while keeping `N = 100`, what share of requests still hit the tail?
3. Why is the arithmetic mean a weak alert metric for a fan-out RPC (remote procedure call) tier?
4. Suppose you add a 20 ms hedged request to a second replica. Under what load condition does hedging amplify congestion instead of cutting tail latency?
5. What happens if shard failures are correlated (shared network switch or garbage-collection wave) instead of independent?

## Done when

- `python3 -m unittest labs/01-tail-latency/test_lab.py` passes all checks.
- You can explain the 1, 10, and 100 shard trace table from `1 - (1 - p)^N` without looking at notes.
- You have logged your verified level on `systems-tail` via `tutor/tutor.py`.
