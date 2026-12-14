# Lesson 3.2: Pretraining and scaling

## Why this lesson

Launching a pretraining run without a memory and scaling budget burns graphics processing unit (GPU) hours on out-of-memory (OOM) crashes, communication stalls, or under-trained checkpoints. Weights are only a small fraction of training memory: optimizer states, gradients, and saved forward activations routinely take 10x or more memory than inference weights alone.

At cluster scale, hardware failures also become normal events. In Meta's Llama 3 run across 16,384 H100 GPUs, 466 hardware interruptions occurred in 54 days. Pretraining engineering is therefore equal parts memory accounting, parallelism layout, scaling laws, and fault-tolerant systems work.

## Read

- [Stanford CS336: Language Modeling from Scratch](https://cs336.stanford.edu/), Lectures 5 to 14 (GPU architecture, kernels, parallelism, scaling laws, and systems).
  Read for: mixed-precision memory accounting, optimizer state bytes, and compute-optimal scaling between parameter count and token count.
- [Hugging Face: The Ultra-Scale Playbook](https://huggingface.co/spaces/nanotron/ultrascale-playbook).
  Read for: how 5D parallelism (data, tensor, pipeline, context/sequence, and expert) and activation recomputation trade memory, compute, and communication.
- [Meta: The Llama 3 Herd of Models](https://arxiv.org/abs/2407.21783), infrastructure and training sections.
  Read for: how a 16,384-GPU cluster stays productive across three-layer Clos RoCE (remote direct memory access, RDMA, over Converged Ethernet) networking and hundreds of node failures.

## The mechanism

```text
  Mixed-precision AdamW memory per parameter P (baseline, no sharding):
    Weights (fp16/bf16)          :  2 bytes * P
    Gradients (fp16/bf16)        :  2 bytes * P
    Master weights (fp32)        :  4 bytes * P
    Adam moments m, v (fp32)     :  8 bytes * P
    -------------------------------------------
    Static training state        : 16 bytes * P   (+ dynamic activations!)

  Parallelism levers to fit into GPU high-bandwidth memory (HBM):
    ZeRO-3 / FSDP  -> shard weights, grads, and optimizer states across GPUs
    TP / SP        -> shard layer matrices and sequence activations inside a node
    PP             -> split layers across pipeline stages across nodes
    Recomputation  -> drop intermediate activations; recompute during backward
```

In mixed-precision AdamW training, each parameter needs roughly 16 bytes of static state before counting activations: 2 bytes for the working 16-bit weight, 2 bytes for its gradient, 4 bytes for the 32-bit master copy, and 8 bytes for first and second optimizer moments. A 7-billion-parameter model therefore needs roughly 112 GB just to hold static state, exceeding a single 80 GB GPU before processing one batch.

Dynamic activation memory grows with batch size, sequence length, hidden dimension, and number of layers because backpropagation needs intermediate tensors from the forward pass. Activation recomputation (gradient checkpointing) discards most intermediate activations during forward and re-runs parts of the forward pass during backward, trading roughly one extra forward pass of compute for a large drop in HBM usage.

Fully sharded data parallel (FSDP, also called ZeRO-3 for Zero Redundancy Optimizer Stage 3) partitions parameters, gradients, and optimizer states across data-parallel workers, gathering weights just in time for each layer and discarding them right after. When a single layer or long sequence still overflows HBM, teams combine FSDP with tensor parallelism (TP), sequence parallelism (SP), and pipeline parallelism (PP).

Scaling laws guide how to spend a fixed floating-point operations (FLOPs) budget between model size and training tokens so you neither over-build a huge under-trained model nor waste compute training a tiny model too long.

## Do

Compute a complete single-step training memory budget by hand (or in a small plain-Python calculator) for one stated model configuration: for example, a 7B-parameter transformer (32 layers, `d_model = 4,096`, vocabulary 32,000), micro-batch size 2, sequence length 4,096, in bf16 (16-bit brain float) mixed precision with fp32 (32-bit float) AdamW states. Then specify: (1) the exact parallelism strategy (such as FSDP across 8x 80 GB GPUs, or FSDP + TP) that fits in HBM with headroom; and (2) how much memory activation recomputation saves and what compute overhead it adds.

Acceptance checks:

1. Your budget separates weights, gradients, fp32 master weights, Adam moments, and forward activations with explicit formulas and gigabyte totals.
2. Your chosen parallelism strategy shows exact per-GPU static memory after sharding and verifies it fits comfortably below 80 GB.
3. Your activation-recomputation note states both the memory reduction mechanism (discarding per-layer intermediates) and the added compute cost (extra forward recomputation during backward).

## Socratic checks

1. Why does mixed-precision AdamW training require roughly 16 bytes per parameter in static state when inference weights only take 2 bytes per parameter?
2. What does FSDP (ZeRO-3) shard across GPUs that plain data parallelism duplicates on every GPU?
3. In your single-step memory calculation, if you double micro-batch size from 2 to 4 while keeping model size and sequence length fixed, which memory components double and which stay constant?
4. Using your memory budget, suppose you turn on full activation recomputation per transformer block. Do you predict peak GPU memory goes up or down, and do you predict wall-clock time per step goes up or down?
5. In a synchronous distributed run across 16,384 GPUs where hardware failures occur every few hours, what happens to total training throughput if checkpoint writes take 20 minutes and block training?

## Done when

1. Your single-step training memory budget, parallelism selection, and activation-recomputation note pass all three acceptance checks.
2. You can derive the 16-byte-per-parameter mixed-precision AdamW breakdown from memory.
3. Teach-back: explain without notes why activation recomputation trades compute for memory, and when to combine FSDP with tensor or pipeline parallelism.

## Next

Continue to [Lesson 3.3: Post-training and reasoning RL](03-post-training-and-reasoning-rl.md).
