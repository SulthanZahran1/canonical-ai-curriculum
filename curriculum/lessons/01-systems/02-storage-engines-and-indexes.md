# Lesson 1.2: Storage engines and indexes

## Why this lesson

Feature stores, document indexes, training metadata catalogs, and vector databases all rest on disk-backed storage engines. When an engineer treats a database as a black box, a single sequential scan can evict hot index pages from random-access memory (RAM), or a high-write telemetry stream can saturate solid-state drive (SSD) input/output operations per second (IOPS) through hidden write amplification.

Understanding how pages move between disk and the buffer pool, and why a B+tree behaves differently from a log-structured merge-tree (LSM-tree), lets you predict read latency, write throughput, and disk space before deploying a schema under production traffic.

## Read

- [CMU 15-445/645: Database Systems](https://15445.courses.cs.cmu.edu/), buffer pool manager and B+tree lectures, plus the BusTub Buffer Pool and B+Tree project specifications.
  Read for: slotted page layout, pin counts, dirty flags, replacement policies, and how B+tree splits keep height small.
- [*Designing Data-Intensive Applications*, 2nd edition](https://dataintensive.net/) (Kleppmann and Riccomini), storage and retrieval chapter.
  Read for: how write-ahead logs (WALs), SSTables (sorted string tables), and compaction trade write throughput against read amplification.

## The mechanism

```text
  B+tree (in-place update)                 LSM-tree (append + compact)
  ------------------------                 ---------------------------
  [Root Page]  (pinned in RAM)             Write -> [WAL] + [Memtable]
       |                                                 | flush (seq)
  [Internal Page]                                        v
       |                                   L0: [SSTable] [SSTable]
  [Leaf] <-> [Leaf] <-> [Leaf]                           | compaction
                                           L1: [Merged Sorted SSTables]

  Point read: O(log_B N) page hops         Write: sequential append
  Range scan: walk leaf sibling links      Read: memtable + Bloom + levels
  Update:     rewrite full 4 KiB page      Compact: background merge I/O
```

A disk-oriented database divides files into fixed-size pages (often 4 KiB to 16 KiB) and caches them in a buffer pool in RAM. Every page frame tracks a pin count so active readers do not have pages evicted underneath them, plus a dirty flag so modified pages flush to disk before eviction. Plain least-recently-used (LRU) eviction fails during a full table scan because one-off scan pages kick out hot B+tree root and internal pages.

In a B+tree, keys stay sorted inside fixed-size pages and all record pointers live in linked leaf pages. Because each internal node holds hundreds of separator keys, a billion-row index stays only three or four levels deep. Point lookups touch a handful of pages, and range scans follow horizontal leaf pointers without climbing back up the tree. The cost is random in-place writes and page splits: changing one 64-byte row still forces writing an entire page plus a WAL record.

An LSM-tree avoids random disk writes by appending every mutation to a sequential WAL and an in-memory sorted structure (the memtable). When the memtable fills, it flushes sequentially to disk as an immutable SSTable. Background compaction merges overlapping SSTables across levels to discard overwritten keys and bound read cost.

Because a key may live in the memtable or any SSTable level, reads use per-table Bloom filters (probabilistic membership bit arrays) to skip files that cannot contain the key. Compaction rewrites data multiple times over its lifetime, so engineers compare write amplification, read amplification, and space amplification rather than assuming one engine always wins.

## Do

Work through this 45 to 60 minute tracing exercise on paper or in a plain-text file:

1. Trace one point read and one 50-key range scan through a 3-level B+tree with 4 KiB pages, counting exact page reads, buffer-pool pins, and disk seeks when only the root page starts in RAM.
2. Trace 1,000 random 100-byte updates on the same B+tree versus an LSM-tree with sequential memtable flushes and one compaction pass.
3. Produce a one-page Markdown or plain-text comparison table covering read amplification, write amplification, space overhead, and crash recovery via the WAL.

Acceptance checks:

1. Your trace lists every visited B+tree level (root, internal, leaf) and leaf sibling hop for both the point read and the range scan.
2. Your write-amplification calculation shows bytes written per 100-byte update for full-page B+tree writes versus sequential LSM-tree flushes plus compaction.
3. Your one-page table names one concrete workload where the B+tree wins and one where the LSM-tree wins, citing the exact bottleneck.

## Socratic checks

1. Why does a buffer pool frame need a pin count in addition to a dirty bit?
2. Why do B+trees store all value pointers in leaf pages and link leaf pages together?
3. In your 3-level B+tree trace, how many total pages must be read from disk for a 50-key range scan if each leaf holds 25 keys and only the root is cached?
4. Suppose you run 1,000 random 100-byte updates against a B+tree with 4 KiB pages that touch 1,000 distinct leaves. Ignoring WAL overhead, roughly how many megabytes of dirty pages must flush to disk compared to the 100 KB of logical updates?
5. Why can an LSM-tree still suffer sudden p99 (99th percentile) read and write latency spikes even though foreground writes only append to memory and the WAL?

## Done when

1. Your one-page B+tree trace and LSM-tree comparison table passes all three acceptance checks.
2. You can compute write amplification for a single-row B+tree update without looking at notes.
3. Teach-back: explain to a peer why plain LRU breaks a database buffer pool during a sequential scan and how Bloom filters limit LSM-tree read cost.

## Next

Continue to [Lesson 1.3: Consensus and sharding](03-consensus-and-sharding.md).
