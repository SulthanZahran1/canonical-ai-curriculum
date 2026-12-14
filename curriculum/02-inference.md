# Pillar 2: Inference engineering

## Why this exists

Training a large language model (LLM) happens once; serving it to users happens millions of times a day. Most engineers first assume serving speed is limited by GPU (graphics processing unit) math speed, measured in floating-point operations per second (FLOPs). In practice, generating tokens one by one spends most of its time waiting to move weights and cached state out of GPU memory.

This pillar teaches the hardware and scheduling rules behind fast LLM serving. You learn how to calculate memory rooflines, size a key-value (KV) cache before an out-of-memory crash happens, and see why modern serving engines use PagedAttention, continuous batching, and prefill/decode disaggregation.

## The sequence

| Step | Source | Focus |
| --- | --- | --- |
| 1 | Google / JAX, *How To Scale Your Model* | Parts 1 (rooflines), 7 (transformer inference), 8 (serving LLaMA), and 12 (GPUs) |
| 2 | MIT 6.5940: TinyML and Efficient AI Computing (Song Han) | Pruning, quantization, neural architecture search (NAS), LLM compression, on-device deployment |
| 3 | GPU MODE lectures + Sasha Rush's GPU Puzzles and Triton Puzzles | CUDA (Compute Unified Device Architecture), Triton, FlashAttention, CUTLASS, NCCL (NVIDIA Collective Communications Library), vLLM and SGLang talks |
| 4 | Serving systems papers | vLLM / PagedAttention (SOSP 2023), Sarathi-Serve (OSDI 2024), SGLang / RadixAttention (NeurIPS 2024), DistServe (OSDI 2024), Splitwise (ISCA 2024), DeepSeek-V3 technical report |
| 5 | Readable reference engines | `nano-vllm` and `mini-sglang` source code walkthroughs |
| 6 | Capacity and benchmarking tools | GuideLLM for traffic sweeps, GenZ and llm-analysis for capacity math |

## Lesson sequence

1. [Lesson 2.1: Roofline and KV cache](lessons/02-inference/01-roofline-and-kv-cache.md) - Prefill versus decode rooflines, KV cache sizing, and HBM batch limits.
2. [Lesson 2.2: Batching and PagedAttention](lessons/02-inference/02-batching-and-paged-attention.md) - Block tables, eliminating KV fragmentation, continuous batching, and chunked prefill.
3. [Lesson 2.3: Kernels and quantization](lessons/02-inference/03-kernels-and-quantization.md) - Kernel fusion, FlashAttention SRAM tiling, Triton puzzles, and low-bit weights.
4. [Lesson 2.4: Parallelism and serving](lessons/02-inference/04-parallelism-and-serving.md) - Tensor and pipeline parallelism, prefill/decode disaggregation, and GuideLLM capacity sweeps.

## The mechanism

```
  Prompt tokens (parallel)                Generated tokens (1 per step)
  +------------------------+              +-----------------------------+
  | PREFILL                |  KV Cache    | DECODE                      |
  | Compute-bound (FLOPs)  | -----------> | Memory-bandwidth-bound      |
  | Sets TTFT              |  grows O(S)  | Sets inter-token latency    |
  +------------------------+              +-----------------------------+

  KV cache bytes = 2 * layers * kv_heads * head_dim * seq_len * batch * bytes_per_elem
  Decode floor   = weight_bytes / memory_bandwidth_bytes_per_s
```

LLM serving splits into two phases with opposite hardware bottlenecks. Prefill processes the entire prompt at once as large matrix multiplications, so it is compute-bound and determines time to first token (TTFT). Decode generates one new token per step, loading all model weights from high-bandwidth memory (HBM) just to multiply by a small batch of vectors, so it is memory-bandwidth-bound and determines inter-token latency (ITL). Raising batch size amortizes that weight load across more users until the KV cache runs out of GPU memory. PagedAttention eliminates KV memory fragmentation, continuous batching adds new requests without waiting for long sequences to finish, and chunked prefill or disaggregation stops a big prompt from stalling active decode steps.

## Build

Lab: [labs/02-kv-cache/README.md](../labs/02-kv-cache/README.md) | Interactive companion: [KV cache and inference memory](https://labs.zahranm.dev/curriculum/interactive/inference-memory/) (in [Interactive labs](https://labs.zahranm.dev/curriculum/interactive/))

Command:

```bash
make lab-02
```

Acceptance criteria:

1. `python3 -m unittest labs/02-kv-cache/test_lab.py` passes all tests, confirming that an 8,192-token single sequence at 32 layers, 8 KV heads, head dimension 128, and 2 bytes per element takes exactly 1 GiB.
2. Running `make lab-02` prints a table for batch sizes 1, 8, and 32 plus the H100 roofline decode step time for 16 GB of weights at 3.35 TB/s.
3. You can compute by hand how much KV cache headroom remains on an 80 GB GPU after loading 16 GB of weights, and turn that into a maximum batch size.

## Socratic checks

Answer each question without looking at your notes.

1. Why is there a factor of `2` at the front of the KV cache memory formula?
2. If you switch a model from 16-bit floats (2 bytes) to 8-bit weights (1 byte) during batch-1 decode, roughly what happens to decode step latency, and why?
3. Why does grouped-query attention (GQA, where fewer KV heads are shared across query heads) increase maximum serving batch size?
4. Two users share a GPU: one sends a 50-token prompt and finishes in 30 tokens; another sends a 4,000-token prompt and generates 2,000 tokens. What goes wrong with static batching?
5. How does PagedAttention prevent wasting GPU memory when you do not know in advance how many tokens a response will generate?
6. Why might a serving team put prefill and decode on separate GPU pools (disaggregation) even though doing so requires transferring the KV cache over the network?

## Done when

1. All tests in `labs/02-kv-cache/test_lab.py` pass and you can derive the KV cache size and roofline time from scratch.
2. You reach level 4/5 on `inference-kv` in `tutor/tutor.py` across at least two independent checks.
3. You have read `nano-vllm` or `mini-sglang` (or built the continuous-batching scheduler capstone) and can trace one request from arrival to final token.

## Sources

- [Google / JAX: How To Scale Your Model](https://jax-ml.github.io/scaling-book/) - Free online
- [MIT 6.5940: TinyML and Efficient AI Computing](https://hanlab.mit.edu/courses/2024-fall-65940) - Free
- [GPU MODE Lectures](https://github.com/gpu-mode/lectures) - Free
- [Sasha Rush: GPU Puzzles](https://github.com/srush/GPU-Puzzles) - Free
- [Sasha Rush: Triton Puzzles](https://github.com/srush/Triton-Puzzles) - Free
- [vLLM / PagedAttention (SOSP 2023)](https://arxiv.org/abs/2309.06180) - Free
- [Sarathi-Serve (OSDI 2024)](https://arxiv.org/abs/2403.02310) - Free
- [SGLang / RadixAttention (NeurIPS 2024)](https://arxiv.org/abs/2312.07104) - Free
- [DistServe (OSDI 2024)](https://arxiv.org/abs/2401.09670) - Free
- [Splitwise (ISCA 2024)](https://arxiv.org/abs/2401.18079) - Free
- [nano-vllm](https://github.com/GeeeekExplorer/nano-vllm) - Free open source
- [mini-sglang](https://github.com/sgl-project/mini-sglang) - Free open source
- [GuideLLM](https://github.com/neuralmagic/guidellm) - Free open source
- [GenZ](https://github.com/astra-sim/GenZ-LLM-Analyzer) - Free open source
