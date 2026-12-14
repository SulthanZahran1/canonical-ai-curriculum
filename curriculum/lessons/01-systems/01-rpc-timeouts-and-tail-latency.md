# Lesson 1.1: RPC, timeouts, and tail latency

## Why this lesson

Production artificial intelligence (AI) services rarely run on one machine. A single user request fans out over remote procedure calls (RPCs) to routing tiers, feature stores, retrieval shards, and model workers. When a team tracks only mean latency, a 1% slow tail on each backend server looks harmless on dashboards while most users wait half a second for every reply.

Without timeouts, backoff with jitter, and load shedding, one brief pause triggers a retry storm. Clients time out in lockstep, resend identical RPCs into an already full queue, and turn a five-second hiccup on one shard into a fleet-wide outage.

## Read

- [Google, The Tail at Scale (CACM 2013)](https://research.google/pubs/pub40801/) - Primary source.
  Read for: how fan-out turns a rare per-server slowdown into routine p99 (99th percentile latency) spikes, and when hedged or tied requests help.
- [MIT 6.5840 / 6.824: Distributed Systems](https://pdos.csail.mit.edu/6.5840/), Lecture 2 (RPCs and threads).
  Read for: at-least-once versus at-most-once RPC semantics and why duplicate requests happen under packet loss.
- [Amazon Builders' Library](https://aws.amazon.com/builders-library/) articles on timeouts, retries and jitter, and load shedding.
  Read for: how fixed-interval retries synchronize traffic and why shedding excess load protects goodput.

## The mechanism

```text
                 +---> Shard 1 (10 ms)  --+
                 |                        |
  Client Req ----+---> Shard 2 (10 ms)  --+--> Wait for slowest --> 500 ms
                 |         ...            |
                 +---> Shard N (500 ms) --+

  P(at least one slow shard) = 1 - (1 - p)^N

  With p = 0.01 (1% slow):
    N =   1  ->  P(slow) =  1.0%
    N =  10  ->  P(slow) =  9.6%
    N = 100  ->  P(slow) = 63.4%
```

When a caller waits for `N` independent shards, end-to-end latency equals the maximum across all `N` replies. Each shard stays fast with probability `1 - p`. All `N` shards stay fast together with probability `(1 - p)^N`, so the probability that at least one shard hits the slow tail is `1 - (1 - p)^N`.

At small fan-out, a 1% tail barely shifts median latency (p50). At `N = 100`, more than half of user requests hit at least one slow shard, dragging p50 from 10 ms to 500 ms even though every single server still looks healthy on average.

Timeouts cap how long a caller waits, yet timeouts alone create a second failure mode. If every timed-out client retries immediately or on the same fixed schedule, traffic multiplies on the overloaded tier and queue depth grows faster than servers can drain it.

Adding random jitter spreads retries across time, and capping retry budgets prevents retries from consuming all capacity. When arrivals still exceed service rate, load shedding drops excess requests early so admitted requests finish inside their deadline instead of timing out after doing work.

## Do

Run `make lab-01` (from [labs/01-tail-latency/README.md](../../../labs/01-tail-latency/README.md)) and record the printed p50, p95 (95th percentile), and p99 table for 1, 10, and 100 shards.

Next, calculate `1 - (1 - p)^N` by hand for `N = 20` and `p = 0.02`. Run a quick one-off call into `labs/01-tail-latency/lab.py` with `n_shards=20` and `tail_prob=0.02` to compare your hand calculation against the simulated share of slow requests. Finish with a half-page written explanation of why retries without jitter worsen p99 during a brief shard slowdown.

Acceptance checks:

1. Your artifact includes the `make lab-01` table and passing output from `python3 -m unittest labs/01-tail-latency/test_lab.py`.
2. Your hand calculation for `N = 20, p = 0.02` matches `1 - 0.98^20` and agrees with the simulator within sampling noise.
3. Your written note traces queue depth step by step for synchronized retries versus jittered retries with a retry cap.

## Socratic checks

1. Why does average latency across one shard hide a customer-facing slowdown in a 50-shard fan-out service?
2. What is the difference between at-least-once and at-most-once RPC execution when a reply packet is dropped after the server runs the handler?
3. In `labs/01-tail-latency`, if you change `tail_prob` from `0.01` to `0.005` while keeping `shards = 100`, what share of requests do you predict will still hit the 500 ms tail?
4. In `labs/01-tail-latency`, if `shards = 20` and `tail_prob = 0.02`, do you predict `p50` stays near `10 ms` or jumps near `500 ms`, and what about `p95`?
5. You add hedged requests that send a duplicate read to a second replica after 15 ms. Under what traffic regime does hedging make p99 worse instead of better?

## Done when

1. Your `N = 20, p = 0.02` calculation, simulator comparison, and retry-storm note pass all three acceptance checks.
2. All unit tests in `labs/01-tail-latency/test_lab.py` pass locally.
3. Teach-back: without notes, explain `1 - (1 - p)^N`, why synchronized retries collapse a saturated queue, and when to shed load instead of retrying.

## Next

Continue to [Lesson 1.2: Storage engines and indexes](02-storage-engines-and-indexes.md).
