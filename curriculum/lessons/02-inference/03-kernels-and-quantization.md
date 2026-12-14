# Lesson 2.3: Kernels and quantization

## Why this lesson

Roofline math tells you how fast hardware could run; kernels and precision formats decide how close your engine actually gets. Standard naive attention writes an `N x N` attention score matrix to graphics processing unit (GPU) high-bandwidth memory (HBM) and reads it back for softmax, turning attention into an HBM bottleneck at long context lengths even when fast on-chip static random-access memory (SRAM) sits idle.

At the same time, storing weights and key-value (KV) caches in 16-bit floats consumes twice the HBM capacity and twice the decode bandwidth of 8-bit formats. Understanding kernel fusion, FlashAttention tiling, and quantization explains how production engines cut latency and memory without changing model architecture.

## Read

- [MIT 6.5940: TinyML and Efficient AI Computing](https://hanlab.mit.edu/courses/2024-fall-65940), lectures on quantization and pruning.
  Read for: uniform affine quantization (scale and zero-point), post-training quantization versus quantization-aware training, and why activation outliers break naive scaling.
- [GPU MODE Lectures](https://github.com/gpu-mode/lectures), lectures on Triton and FlashAttention.
  Read for: how tiling keeps attention blocks inside on-chip SRAM so the `N x N` matrix never materializes in HBM.
- [Sasha Rush: GPU Puzzles](https://github.com/srush/GPU-Puzzles) and [Triton Puzzles](https://github.com/srush/Triton-Puzzles).
  Read for: thread/block indexing, boundary masks, and shared-memory tiling mechanics.

## The mechanism

```text
  HBM (slow, large: tens of GB)        On-chip SRAM (fast, tiny: KB per SM)
  +---------------------------+        +----------------------------------+
  | Q, K, V tiles             | --load->  Compute QK^T, online softmax,   |
  | (never write N x N scores)| <-store-  accumulate O tile in SRAM       |
  +---------------------------+        +----------------------------------+

  Quantization (int8 / int4):
    q = clamp(round(x / scale) + zero_point, q_min, q_max)
    x_hat = (q - zero_point) * scale

  Goal: cut HBM bytes moved per step (tiling + fusion + lower-bit weights)
```

A GPU streaming multiprocessor (SM) computes far faster than HBM can feed it. When a framework runs matrix multiply, scale, mask, softmax, and dropout as separate kernels, each kernel writes intermediate tensors back to HBM and the next kernel reads them again. Kernel fusion combines those elementwise steps into one pass so data moves from HBM to SRAM once and back once.

FlashAttention applies this principle to attention using tiling and online softmax. It loads small blocks of queries (`Q`), keys (`K`), and values (`V`) into on-chip SRAM, maintains running row-wise maxima and normalization sums across blocks, and writes only the final output `O` back to HBM. Memory usage drops from quadratic `O(N^2)` to linear `O(N)` in sequence length, and wall-clock speed improves because HBM traffic drops sharply.

Quantization attacks the same memory-bandwidth wall from the data side. Mapping 16-bit weights to 8-bit or 4-bit integers with per-channel or per-group scale factors cuts weight bytes by 2x to 4x. During memory-bandwidth-bound decode, halving weight bytes moves the HBM roofline floor down proportionally, even if the kernel dequantizes weights back to 16-bit floats inside registers before multiplying.

Pruning removes redundant weights or channels, yet unstructured sparsity rarely yields real GPU speedups unless hardware supports structured patterns (such as 2:4 sparsity). Production teams measure real wall-clock latency and quality degradation on held-out tasks rather than trusting parameter-count reductions alone.

## Do

Complete at least one puzzle (45 to 90 minutes) from [Sasha Rush: Triton Puzzles](https://github.com/srush/Triton-Puzzles) (or [GPU Puzzles](https://github.com/srush/GPU-Puzzles) if running on central processing unit, CPU, emulation). Document your solution in a half-page engineering note with three parts:

1. The puzzle name, block size, thread/program indexing, and boundary-masking logic.
2. The measured correctness result (plus timing or HBM load/store count per element).
3. One concrete behavior that surprised you when writing the block indexing or mask, and how you resolved it.

Acceptance checks:

1. Your solution passes the puzzle's built-in correctness test on non-multiple-of-block-size inputs (verifying your boundary mask).
2. Your note explicitly counts how many HBM loads and stores your kernel performs per output element.
3. Your note records one concrete surprise (such as mask defaults, strided memory access, or shared-memory synchronization) and how you fixed it.

## Socratic checks

1. Why can a fused kernel with identical floating-point operations per second (FLOPs) run much faster on a GPU than three separate unfused kernels?
2. What does online softmax track per row so FlashAttention can compute exact attention without storing the full `N x N` score matrix in HBM?
3. In your Triton or GPU Puzzle solution, what happens on an input tensor whose length is not a multiple of the block size if you omit the boundary mask on load and store?
4. Refer back to `labs/02-kv-cache`: if you quantize the 16 GB model weights from 16-bit to 4-bit (4 GB) on a 3.35 TB/s H100 while keeping activations in 16-bit, what batch-1 decode step floor in milliseconds do you predict?
5. Why can a single outlier channel with 10x larger magnitude ruin per-tensor int8 quantization accuracy, and how does per-channel or group-wise scaling reduce that error?

## Done when

1. You have completed one Triton Puzzle or GPU Puzzle with passing correctness checks and written your half-page note.
2. All three acceptance checks on boundary masks, memory traffic count, and recorded surprise are satisfied.
3. Teach-back: explain without notes why FlashAttention lowers both HBM memory and wall-clock time, and why weight quantization speeds up decode more than prefill.

## Next

Continue to [Lesson 2.4: Parallelism and serving](04-parallelism-and-serving.md).
