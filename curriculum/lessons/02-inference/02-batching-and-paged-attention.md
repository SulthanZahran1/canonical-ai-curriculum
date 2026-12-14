# Lesson 2.2: Batching and PagedAttention

## Why this lesson

Even when total key-value (KV) cache capacity looks large enough on paper, naive serving engines waste most of high-bandwidth memory (HBM) on fragmentation and idle slots. Static batching forces short 40-token answers to sit idle while a 2,000-token answer finishes, and pre-allocating a contiguous max-length buffer for every request throws away gigabytes of memory that most responses never use.

In production, that waste cuts maximum concurrency by multiples and causes sharp inter-token latency (ITL) stalls whenever a long prompt enters the batch. PagedAttention, continuous batching, and chunked prefill fix these scheduling and memory-layout bugs.

## Read

- [vLLM / PagedAttention (SOSP 2023)](https://arxiv.org/abs/2309.06180), focusing closely on the block-table and virtual-memory paging section.
  Read for: internal versus external fragmentation, logical-to-physical block tables, and copy-on-write prefix sharing.
- [Sarathi-Serve (OSDI 2024)](https://arxiv.org/abs/2403.02310).
  Read for: why long prefills stall active decode steps and how chunked prefill packs compute and bandwidth together.
- [nano-vllm](https://github.com/GeeeekExplorer/nano-vllm) source code (scheduler and block manager).
  Read for: how a compact serving loop allocates fixed-size KV blocks and schedules mixed prefill and decode iterations.

## The mechanism

```text
  Logical KV blocks (per sequence)         Physical HBM block pool (16 tok/block)
  Seq A (40 tok): [L0][L1][L2]   ----->    [P0: A0] [P1: B0] [P2: A1] [P3: C0]
  Seq B (18 tok): [L0][L1]       ----->    [P4: B1] [P5: A2*] [P6: Free] ...
  Seq C (12 tok): [L0]           ----->    (* = 8 of 16 slots filled)

  Block Table:
    Seq A -> [P0, P2, P5]    Seq B -> [P1, P4]    Seq C -> [P3]

  Waste bound: <= (block_size - 1) slots per active sequence (zero external waste)
```

Operating systems solved contiguous memory fragmentation decades ago with virtual memory and fixed-size pages. PagedAttention applies the same mechanism to GPU (graphics processing unit) KV caches. Instead of reserving one huge contiguous slice up to `max_model_len` for each request, the engine splits HBM into fixed-size physical blocks (for example, 16 tokens per block) and assigns blocks on demand as tokens arrive.

Each sequence owns a small block table mapping logical token blocks to non-contiguous physical blocks in HBM. External fragmentation disappears because every physical block has the exact same size, and internal fragmentation is bounded to at most `block_size - 1` unused slots in the single final block of each sequence. When two requests share a system prompt, their block tables can point to the same physical blocks until generation diverges.

Continuous (iteration-level) batching pairs with paged blocks at the scheduler layer. Rather than waiting for the slowest sequence in a batch to emit an end-of-sequence token, the scheduler evicts finished sequences after every single decode step and admits waiting requests immediately into freed slots.

One hazard remains: if a new 8,192-token prompt runs prefill in one monolithic step inside a continuous batch, every active decode sequence stalls until that prefill finishes. Chunked prefill (from Sarathi-Serve) slices long prompts into bounded chunks and piggybacks active decode tokens on the same forward pass, protecting ITL while keeping GPU compute busy.

## Do

Spend 45 to 60 minutes drawing a complete memory layout and block table for three concurrent sequences on a model with `max_model_len = 256` and `block_size = 16`: Sequence A (40 tokens), Sequence B (18 tokens), and Sequence C (12 tokens). Complete all three steps in a Markdown or plain-text artifact:

1. Compute exact reserved, used, and wasted token slots under contiguous max-length pre-allocation.
2. Draw the logical-to-physical block table under PagedAttention and compute exact allocated, used, and wasted slots.
3. Show what happens to the physical free list and block tables when Sequence B finishes and Sequence D (35 tokens) arrives.

Acceptance checks:

1. Your contiguous layout computes exact reserved versus wasted token slots for all three sequences (`3 * 256 = 768` reserved versus `70` used).
2. Your paged block table lists exact logical-to-physical block mappings for Sequences A, B, and C, showing `6` total allocated blocks (`96` slots) and bounding waste to the last block of each sequence.
3. Your follow-up step shows Sequence B's two physical blocks returning to the free list and being reused non-contiguously by Sequence D without moving Sequence A or C.

## Socratic checks

1. What is the difference between internal fragmentation and external fragmentation in KV cache memory?
2. Why does static batching waste GPU work when short and long responses share the same batch?
3. In your three-sequence block-table exercise (`block_size = 16`), how many token slots remain wasted inside PagedAttention blocks when Sequences A (40), B (18), and C (12) are all active at once?
4. Suppose you double `block_size` from 16 to 32 tokens in your three-sequence exercise. Do you predict total allocated token slots increase or decrease, and by how many slots?
5. Why does running an unchunked 8,192-token prefill inside an active continuous batch spike p99 (99th percentile) inter-token latency for every other user in that batch?

## Done when

1. Your contiguous versus paged block-table diagram and slot audit pass all three acceptance checks.
2. You have traced block allocation and freeing in `nano-vllm` from request arrival to completion.
3. Teach-back: explain without notes how PagedAttention eliminates external fragmentation, how continuous batching raises throughput, and why chunked prefill protects ITL.

## Next

Continue to [Lesson 2.3: Kernels and quantization](03-kernels-and-quantization.md).
