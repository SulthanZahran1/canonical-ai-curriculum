import { clamp } from "./format.js";

export const YEAR_MIN = 1990;
export const YEAR_MAX = 2026;
export const LOG_MAX_NS = 1e9; // 1 second upper visual scale (log10 = 9)

export const OPERATIONS = [
  {
    id: "l1-cache",
    name: "L1 cache reference",
    family: "CPU",
    ns1990: 10,
    ns2026: 1,
    note: "On-core static RAM hit.",
  },
  {
    id: "branch-mispredict",
    name: "Branch mispredict",
    family: "CPU",
    ns1990: 30,
    ns2026: 3.5,
    note: "Pipeline flush on wrong branch guess.",
  },
  {
    id: "l2-cache",
    name: "L2 cache reference",
    family: "CPU",
    ns1990: 50,
    ns2026: 4.5,
    note: "Private mid-level cache lookup.",
  },
  {
    id: "mutex-lock",
    name: "Mutex lock and unlock",
    family: "CPU",
    ns1990: 250,
    ns2026: 18,
    note: "Uncontended atomic synchronization.",
  },
  {
    id: "main-memory",
    name: "Main memory (DRAM) reference",
    family: "Memory",
    ns1990: 150,
    ns2026: 90,
    note: "Off-chip DRAM latency barely scaled compared to CPU clocks.",
  },
  {
    id: "compress-1kb",
    name: "Compress 1 KB with fast codec",
    family: "CPU",
    ns1990: 80000,
    ns2026: 2000,
    note: "CPU-bound LZ-style compression on 1 KB.",
  },
  {
    id: "read-1mb-mem",
    name: "Read 1 MB sequentially from memory",
    family: "Memory",
    ns1990: 4000000,
    ns2026: 15000,
    note: "Benefits from wide memory channels and prefetching.",
  },
  {
    id: "send-2kb-net",
    name: "Serialize 2 KB over datacenter NIC",
    family: "Network",
    ns1990: 1600000,
    ns2026: 200,
    note: "Wire serialization time drops with 100 Gbps+ links.",
  },
  {
    id: "ssd-random",
    name: "NVMe / SSD random 4 KB read",
    family: "SSD",
    ns1990: 250000,
    ns2026: 16000,
    note: "Flash random access latency.",
  },
  {
    id: "read-1mb-ssd",
    name: "Read 1 MB sequentially from SSD",
    family: "SSD",
    ns1990: 10000000,
    ns2026: 150000,
    note: "High-throughput PCIe NVMe sequential stream.",
  },
  {
    id: "dc-rtt",
    name: "Round trip inside same datacenter",
    family: "Network",
    ns1990: 2000000,
    ns2026: 250000,
    note: "Switch hops plus kernel or RPC stack overhead.",
  },
  {
    id: "read-1mb-disk",
    name: "Read 1 MB sequentially from spinning disk",
    family: "Disk",
    ns1990: 300000000,
    ns2026: 4000000,
    note: "Sequential platter transfer rate.",
  },
  {
    id: "disk-seek",
    name: "Spinning disk mechanical seek",
    family: "Disk",
    ns1990: 15000000,
    ns2026: 3500000,
    note: "Mechanical actuator movement scales slowly.",
  },
  {
    id: "wan-rtt",
    name: "Packet round trip across continent / ocean (WAN)",
    family: "WAN",
    ns1990: 200000000,
    ns2026: 150000000,
    note: "Bounded by the speed of light in fiber.",
  },
];

export function interpolateLatency(op, year) {
  const clampedYear = clamp(Number(year), YEAR_MIN, YEAR_MAX);
  const t = (clampedYear - YEAR_MIN) / (YEAR_MAX - YEAR_MIN);
  return op.ns1990 * Math.pow(op.ns2026 / op.ns1990, t);
}

export function logScalePercent(ns) {
  if (ns <= 0) return 0;
  // Map 0.5 ns .. 1e9 ns onto 4% .. 100%
  const minLog = Math.log10(0.5);
  const maxLog = Math.log10(LOG_MAX_NS);
  const valLog = Math.log10(Math.max(0.5, ns));
  return clamp(((valLog - minLog) / (maxLog - minLog)) * 100, 2, 100);
}

export function computeLatencyLadder(year) {
  const clampedYear = Math.round(clamp(Number(year), YEAR_MIN, YEAR_MAX));
  const rows = OPERATIONS.map((op) => {
    const ns = interpolateLatency(op, clampedYear);
    return {
      ...op,
      ns,
      barPct: logScalePercent(ns),
      ratioVs1990: op.ns1990 / ns,
    };
  });
  return {
    year: clampedYear,
    rows,
  };
}
