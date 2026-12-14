# Lesson 1.3: Consensus and sharding

## Why this lesson

Once state outgrows one server or must survive hardware failure, teams replicate data across nodes and partition keys across shards. Naive replication looks easy on a whiteboard until a network partition splits a cluster in two: both sides accept writes, diverge silently, and lose committed updates when the link heals.

Consensus protocols like Raft and quorum designs prevent split-brain writes, while sharding spreads load across many machines. Production AI metadata stores, feature registries, and job coordinators rely on these guarantees every time a node restarts or a rack loses connectivity.

## Read

- [MIT 6.5840 / 6.824: Distributed Systems](https://pdos.csail.mit.edu/6.5840/), Raft Labs 3A-3D.
  Read for: leader election, term numbers, log matching, majority commit rules, and snapshotting.
- [*Designing Data-Intensive Applications*, 2nd edition](https://dataintensive.net/), replication and partitioning sections.
  Read for: quorum intersection (`W + R > N`), linearizability versus eventual consistency, and hot-key skew in sharded stores.
- [Amazon DynamoDB (USENIX ATC 2022)](https://www.usenix.org/conference/atc22/presentation/elhemali), [Google Spanner (2012)](https://research.google/pubs/pub39966/), and [Apple FoundationDB (SIGMOD 2021)](https://www.foundationdb.org/files/fdb-paper.pdf).
  Read for: how real systems pair consensus, leases, bounded clock uncertainty, and deterministic simulation testing.

## The mechanism

```text
  3-Replica Cluster (Quorum = 2 of 3)

  Client --write(k=v)--> [ Leader (term 4) ]
                            |            |
                     AppendEntries   AppendEntries
                            v            v
                      [ Follower A ]  [ Follower B ]
                       (acked: 2/3)    (partitioned)
                            |
                     Commit entry & reply OK

  Quorum overlap: any majority of 2 nodes shares at least 1 node
  with every other majority of 2 nodes.
```

In a three-node cluster, waiting for all three replicas means a single crashed machine halts every write. Writing only to the leader risks losing acknowledged data if the leader dies before replicating. Requiring a majority quorum (two of three nodes) solves both problems: the cluster tolerates one failure while guaranteeing that any new leader elected by a majority overlaps with at least one node holding every committed entry.

Raft enforces this with monotonically increasing term numbers and an election restriction. A candidate wins election only if its log is at least as up to date as a majority of voters. Once elected, a leader commits an entry from its current term only after replicating it to a majority.

Even with a safe write quorum, reads can still return stale values. If an isolated former leader thinks its lease is still valid while the other two nodes elect a new leader and commit a newer write, a client reading from the old leader observes stale state unless the leader confirms leadership via a quorum heartbeat or a strictly bounded clock lease (such as TrueTime in Spanner).

Sharding partitions the key space across multiple replica groups so throughput scales horizontally. Consistent hashing or range partitioning assigns keys to shards, yet a single hot key still hits one shard and one leader, requiring careful key design, caching, or partition splitting.

## Do

Write a 50 to 100 line Python 3.11 script using only the standard library that simulates three replicas, a leader lease timer, and a two-of-three write quorum. Drive the simulator through two deterministic scenarios and print a clear event log for each: (1) a stale-read scenario where a partitioned old leader serves a read before its lease expires while the other two nodes elect a new leader and commit a newer value; (2) a safe failover where leadership confirmation or lease expiry prevents any stale read.

Acceptance checks:

1. The script runs with plain `python3` and zero external packages in under one second.
2. The stale-read log shows the old leader returning the old value after the new leader has already committed a newer value on two of three nodes.
3. The safe-failover log shows the old leader rejecting or refreshing the read so every acknowledged read reflects the latest committed write.

## Socratic checks

1. Why does a five-node Raft cluster tolerate two crashed nodes while a four-node cluster only tolerates one?
2. What happens if a Raft leader writes an entry to its local log and replies to the client before replicating to a majority?
3. In your three-replica Python simulator, if two nodes are partitioned away from the leader and elect a new leader in term 2, what value do you predict a client gets when writing to the isolated term-1 leader?
4. In your simulator's stale-read scenario, suppose you shorten the old leader's lease duration below the minimum election timeout of the other two nodes. What do you predict happens to the stale read?
5. Why does adding more shards fail to fix latency when 80% of reads target a single popular key, and what design change actually relieves that shard?

## Done when

1. Your 50 to 100 line Python simulator runs cleanly and reproduces both the stale-read and safe-failover traces.
2. All three acceptance checks pass on the printed event logs.
3. Teach-back: explain without notes why majority quorums intersect, how a stale read happens under a leader lease, and why FoundationDB relies on deterministic simulation testing.

## Next

Continue to [Lesson 1.4: Operations and SRE](04-operations-and-sre.md).
