# Lesson 2.1: Roofline and KV cache

## Why this lesson

Engineers new to large language model (LLM) serving often size a graphics processing unit (GPU) fleet by looking only at peak floating-point operations per second (FLOPs) and raw model weight size. In production, a server with plenty of spare compute still runs slow at low batch size because decode streams billions of weight bytes out of high-bandwidth memory (HBM) for every single generated token.

The second failure is sudden out-of-memory (OOM) crashes under long prompts. Weights stay fixed in HBM, while the key-value (KV) cache grows linearly with every active token and concurrent user. Without exact KV cache math and a roofline floor, concurrency limits are pure guesswork.

## Read

- [Google / JAX: How To Scale Your Model](https://jax-ml.github.io/scaling-book/), Parts 1 (rooflines), 7 (transformer inference), 8 (serving LLaMA), and 12 (GPUs).
  Read for: arithmetic intensity, why prefill is compute-bound while decode is memory-bandwidth-bound, and the exact KV cache formula.
- [vLLM / PagedAttention (SOSP 2023)](https://arxiv.org/abs/2309.06180), background section on LLM serving memory.
  Read for: how KV cache size dominates dynamic HBM usage as batch size and context length grow.

## The mechanism

```text
  Prefill (prompt tokens in parallel)     Decode (1 new token per step)
  +---------------------------------+     +----------------------------------+
  | High arithmetic intensity       |     | Low arithmetic intensity         |
  | Compute-bound -> sets TTFT      | --> | Bandwidth-bound -> sets ITL      |
  +---------------------------------+     +----------------------------------+

  KV cache bytes = 2 * layers * kv_heads * head_dim * seq_len * batch * bytes
  Decode floor   = weight_bytes / hbm_bandwidth_bytes_per_s
  Max batch      = floor(kv_budget_bytes / kv_bytes_per_sequence)
```

The roofline model compares a kernel's arithmetic intensity (FLOPs performed per byte moved from HBM) against the hardware ridge point (peak FLOPs divided by peak HBM bandwidth). When intensity sits above the ridge point, compute sets the speed limit; when intensity sits below it, memory bandwidth sets the speed limit.

Prefill processes all prompt tokens together in large matrix multiplications, giving high arithmetic intensity and making time to first token (TTFT) compute-bound. Decode produces one token per step per sequence, multiplying a thin vector or small batch against the full weight matrices. At small batch size, the GPU spends almost all of its time reading weights from HBM, so inter-token latency (ITL) hits a hard floor of `weight_bytes / hbm_bandwidth`.

Raising batch size reuses each loaded weight across more sequences, raising throughput without much extra step time until compute saturates. The ceiling on batch size is HBM memory left over for the KV cache after loading weights and activations.

Each transformer layer stores both a Key tensor and a Value tensor (the factor of `2`) across `kv_heads` heads of dimension `head_dim` for every token in every active sequence. Grouped-query attention (GQA) reduces `kv_heads` relative to query heads, shrinking KV memory and raising the maximum batch size that fits in HBM.

## Do

Run `make lab-02` (from [labs/02-kv-cache/README.md](../../../labs/02-kv-cache/README.md)) and record the printed KV cache table for batch sizes 1, 8, and 32 plus the H100 decode roofline floor.

Using the same Llama-3-8B-like geometry (32 layers, 8 KV heads, head dimension 128, 16-bit floats at 2 bytes per element), complete this 30 to 45 minute sizing sheet by hand and verify it against `labs/02-kv-cache/lab.py`:

1. Compute the KV cache size in gibibytes (GiB) for one 32,768-token sequence.
2. Compute the maximum batch size that fits in a 48 GiB KV cache budget.
3. Explain in one short paragraph why halving weight precision from 16-bit to 8-bit lowers the decode latency floor while leaving a 16-bit KV cache budget unchanged.

Acceptance checks:

1. Your artifact includes the `make lab-02` trace and passing output from `python3 -m unittest labs/02-kv-cache/test_lab.py`.
2. Your 32,768-token single-sequence KV cache matches `lab.py` (4.0 GiB) and your max batch for a 48 GiB budget is 12 full-context sequences.
3. Your explanation clearly separates HBM capacity limits (KV cache) from HBM bandwidth limits (weight streaming).

## Socratic checks

1. Why does the KV cache formula start with a factor of `2`?
2. What is the difference between TTFT and ITL, and which hardware resource bottlenecks each phase?
3. In `labs/02-kv-cache`, if you keep the default 8,192-token sequence length and double `kv_heads` from 8 to 16, what KV cache size do you predict for batch 8?
4. In `labs/02-kv-cache`, if a 16 GB weight model is quantized to 8 GB (8-bit weights) on the same 3.35 TB/s H100, what new batch-1 decode step floor in milliseconds do you predict?
5. Why does adding more sequences to a decode batch improve total tokens per second until the ridge point, yet stop helping once HBM fills with KV cache?

## Done when

1. Your 32,768-token calculation, 48 GiB batch ceiling, and precision explanation pass all three acceptance checks.
2. All unit tests in `labs/02-kv-cache/test_lab.py` pass locally.
3. Teach-back: derive the KV cache formula and the H100 decode latency floor from scratch on blank paper without notes.

## Next

Continue to [Lesson 2.2: Batching and PagedAttention](02-batching-and-paged-attention.md).
