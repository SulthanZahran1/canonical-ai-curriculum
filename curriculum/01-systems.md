# Pillar 1: System design

## Why this exists

Every production AI (artificial intelligence) service sits on top of ordinary distributed systems: remote procedure calls (RPCs), storage engines, caches, load balancers, and consensus logs. When a model serving fleet stalls, drops requests, or corrupts state after a restart, the root cause is usually a systems failure, not a model weights bug.

This pillar builds the mental models of site reliability engineering (SRE), databases, and distributed coordination. You learn how single-machine storage works on disk, how nodes agree under crashes and network partitions, and why rare slowdowns on individual servers turn into routine latency spikes when a request fans out across many shards.

## The sequence

Work through these primary sources in order. Do not skip the code labs inside the university courses.

| Step | Source | Focus |
| --- | --- | --- |
| 1 | Google, *The Tail at Scale* (CACM 2013) | Fan-out tail amplification, hedged requests, tied requests |
| 2 | Amazon Builders' Library | Timeouts, retries and jitter, load shedding, queue backlogs, shuffle sharding, static stability |
| 3 | MIT 6.5840 / 6.824: Distributed Systems (Spring 2026) | Lectures and five Go labs: MapReduce, key-value (KV) server, Raft 3A-3D, KV Raft, sharded KV |
| 4 | CMU 15-445/645: Database Systems (Andy Pavlo) | Buffer pool, B+tree, query execution, concurrency control, BusTub C++ projects |
| 5 | *Designing Data-Intensive Applications*, 2nd edition (Kleppmann and Riccomini, March 2026) | Replication, partitioning, transactions, consensus, vector indexes, local-first sync, durable workflows |
| 6 | Google SRE trilogy + Fly.io Gossip Glomers | Error budgets, overload handling, and Maelstrom distributed challenges (unique IDs, gossip broadcast, CRDTs, Kafka-style logs, transactional KV) |
| 7 | Production systems papers | Amazon DynamoDB, Amazon S3 ShardStore, Meta TAO, Meta Scaling Memcache at Facebook, Apple FoundationDB, Google Spanner, Google Maglev |

## Lesson sequence

1. [Lesson 1.1: RPC, timeouts, and tail latency](lessons/01-systems/01-rpc-timeouts-and-tail-latency.md) - Fan-out tail amplification, timeouts, retries with jitter, and load shedding.
2. [Lesson 1.2: Storage engines and indexes](lessons/01-systems/02-storage-engines-and-indexes.md) - Buffer pools, B+tree page layouts, and LSM-tree write amplification.
3. [Lesson 1.3: Consensus and sharding](lessons/01-systems/03-consensus-and-sharding.md) - Raft quorums, leader leases, stale-read failure modes, and key partitioning.
4. [Lesson 1.4: Operations and SRE](lessons/01-systems/04-operations-and-sre.md) - SLOs, error budgets, safe rollouts, static stability, and first-minute Linux triage.

## The mechanism

```
                 +---> Shard 1 (10 ms)  --+
                 |                        |
  Client Req ----+---> Shard 2 (10 ms)  --+--> Wait for slowest --> Response: 500 ms
                 |         ...            |
                 +---> Shard N (500 ms) --+

  P(request hits tail) = 1 - (1 - p)^N

  If p = 0.01 (1% slow) and N = 100 shards:
  P(slow request) = 1 - 0.99^100 = 0.634  (63.4% of requests are slow)
```

When a single user request fans out to `N` independent shards and waits for all `N` replies, the request latency is the maximum across every shard. Even if every single shard is fast 99% of the time (`p = 0.01`), fanning out to 100 shards means roughly 63% of all user requests hit at least one slow shard. What looked like a rare p99 (99th percentile) blip on one machine becomes the median (p50) user experience at scale. Production teams fight this with hedged requests, tight budgets, retries with jitter, and load shedding so one slow node cannot drag down an entire fleet.

## Build

Lab: [labs/01-tail-latency/README.md](../labs/01-tail-latency/README.md) | Interactive companion: [Latency ladder](https://labs.zahranm.dev/curriculum/interactive/latency-numbers/) (in [Interactive labs](https://labs.zahranm.dev/curriculum/interactive/))

Command:

```bash
make lab-01
```

Acceptance criteria:

1. `python3 -m unittest labs/01-tail-latency/test_lab.py` passes all tests, including nearest-rank percentiles, deterministic seeding, and rejecting zero shards.
2. Running `make lab-01` prints a clean table comparing p50, p95, and p99 latency across 1, 10, and 100 shards.
3. You can predict the probability of hitting a slow shard for `N = 50` and `p = 0.02` before running the simulator, and match the measured output within sampling noise.

## Socratic checks

Answer each question without looking at your notes.

1. If a service has a mean latency of 12 ms and a p99 latency of 520 ms, why can a single-shard mean hide a customer-facing outage?
2. Each of 20 independent shards is slow 1% of the time. What is the probability that a request waiting on all 20 shards finishes with zero slow shards?
3. Two retries with no jitter fire immediately after a timeout during a brownout. What happens to the overloaded backend queue?
4. Why does a Raft leader commit an entry only after replicating it to a majority of nodes, rather than waiting for all nodes or writing only to itself?
5. In a database buffer pool, why can a single sequential table scan evict hot index pages if you use a plain least-recently-used (LRU) policy?
6. Suppose you add hedged requests (sending a duplicate read to a second replica if the first has not replied after the p95 mark). Under what traffic condition does hedging make tail latency worse instead of better?

## Done when

1. All tests in `labs/01-tail-latency/test_lab.py` pass and you have explained the tail amplification trace without notes.
2. You reach level 4/5 on `systems-tail` in `tutor/tutor.py` across at least two independent checks.
3. You have completed at least one real systems build beyond the repo lab (such as MIT 6.5840 MapReduce/Raft, CMU BusTub Buffer Pool, or a Fly.io Gossip Glomers challenge).

## Sources

- [MIT 6.5840 / 6.824: Distributed Systems](https://pdos.csail.mit.edu/6.5840/) - Free
- [CMU 15-445/645: Database Systems](https://15445.courses.cs.cmu.edu/) - Free
- [Designing Data-Intensive Applications, 2nd edition](https://dataintensive.net/) - Paid book
- [Google SRE Books](https://sre.google/books/) - Free online
- [Amazon Builders' Library](https://aws.amazon.com/builders-library/) - Free
- [Fly.io Gossip Glomers](https://fly.io/dist-sys/) - Free
- [Google: The Tail at Scale (CACM 2013)](https://research.google/pubs/pub40801/) - Free
- [Amazon DynamoDB (USENIX ATC 2022)](https://www.usenix.org/conference/atc22/presentation/elhemali) - Free
- [Amazon S3 ShardStore (SOSP 2021)](https://jamesbornholt.com/papers/shardstore-sosp21.pdf) - Free
- [Meta TAO (USENIX ATC 2013)](https://www.usenix.org/conference/atc13/technical-sessions/presentation/bronson) - Free
- [Meta Scaling Memcache at Facebook (NSDI 2013)](https://www.usenix.org/conference/nsdi13/technical-sessions/presentation/nishtala) - Free
- [Apple FoundationDB (SIGMOD 2021)](https://www.foundationdb.org/files/fdb-paper.pdf) - Free
- [Google Spanner (2012)](https://research.google/pubs/pub39966/) - Free
- [Google Maglev (NSDI 2016)](https://www.usenix.org/conference/nsdi16/technical-sessions/presentation/eisenbud) - Free
