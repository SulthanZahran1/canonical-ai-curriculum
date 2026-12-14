# Lesson 2.4: Parallelism and serving

## Why this lesson

Frontier models do not fit on one graphics processing unit (GPU), and production traffic does not arrive at a steady rate. Splitting a model across GPUs without modeling interconnect traffic can make multi-GPU decode slower than expected, while packing heavy prefills and latency-sensitive decodes onto the same pool causes time to first token (TTFT) and inter-token latency (ITL) to fight each other at peak load.

Capacity planning connects hardware math to service-level objectives (SLOs). Before renting a cluster, an inference engineer computes weight memory, key-value (KV) cache headroom, tensor-parallel degree, decode latency floor, and the exact load sweep needed to find saturation.

## Read

- [Google / JAX: How To Scale Your Model](https://jax-ml.github.io/scaling-book/), Parts 3 (sharded matrices), 7 (transformer inference), and 12 (GPUs).
  Read for: tensor parallelism (TP), pipeline parallelism (PP), all-reduce communication overhead, and NVLink versus cross-node network bandwidth.
- [DistServe (OSDI 2024)](https://arxiv.org/abs/2401.09670) and [Splitwise (ISCA 2024)](https://arxiv.org/abs/2401.18079).
  Read for: why disaggregating prefill and decode onto separate GPU pools improves goodput under tight TTFT and ITL targets.
- DeepSeek-V3 technical report and [GuideLLM](https://github.com/neuralmagic/guidellm).
  Read for: large-scale serving architecture trade-offs and sweeping request rates to locate latency knees.

## The mechanism

```text
  Tensor Parallelism (TP=2, inside one node over NVLink)
    GPU 0: W_col_0 -> act -> W_row_0 --+
                                       +--> AllReduce --> residual add
    GPU 1: W_col_1 -> act -> W_row_1 --+

  Prefill / Decode Disaggregation (DistServe / Splitwise)
    [ Prefill Pool (compute-tuned) ] --KV transfer--> [ Decode Pool (bandwidth-tuned) ]

  Capacity check: weights/TP + KV_budget + activations <= per-GPU HBM
```

Tensor parallelism splits each layer's weight matrices across GPUs so every GPU holds `1 / TP` of the weights and `1 / TP` of the KV cache heads. Each layer runs two fast all-reduce collectives (one after attention, one after the multilayer perceptron). Because all-reduce happens on the critical path of every single token, TP works well inside one node over high-speed NVLink, and degrades quickly if stretched across slower cross-node Ethernet or InfiniBand links.

Pipeline parallelism splits layers across stages instead of splitting every matrix. It needs far less interconnect bandwidth, making it fit across nodes, yet it adds pipeline bubbles and does not reduce single-request decode latency the way TP does. Data parallelism replicates the full model across independent workers to multiply throughput once latency targets are already met.

Even with the right parallelism degree, colocating prefill and decode couples their SLOs: scaling up batch size to help decode throughput stretches prefill queueing, while running large prefills spikes decode ITL. Disaggregated serving (DistServe, Splitwise) puts prefill and decode on separate GPU pools sized for each phase's bottleneck and ships the finished KV cache once from prefill to decode.

Once deployed, capacity is validated with traffic sweeps (such as GuideLLM). Plotting TTFT and ITL against increasing requests per second exposes the saturation knee where queues grow unbounded and goodput stops rising.

## Do

Produce a one-page capacity sheet (45 to 60 minutes) for one concrete model and one concrete GPU (for example, a 70B 16-bit model at 140 GB weights on 80 GB H100 GPUs at 3.35 TB/s high-bandwidth memory, HBM, bandwidth, or an 8B model on one H100). Include all four items explicitly:

1. Total weight memory and minimum TP degree needed to fit weights plus KV cache with activation headroom.
2. Per-GPU KV cache budget and maximum concurrent full-context sequences at your chosen context length.
3. The roofline batch-1 decode latency floor (ignoring collective overhead) and the main communication term added by TP.
4. The first metric and traffic axis you would sweep with GuideLLM to locate the saturation knee.

Acceptance checks:

1. Every memory number (weights, per-GPU weights, remaining KV budget, and max concurrency) is derived explicitly with units (GB or GiB) and matches `labs/02-kv-cache/lab.py` formulas.
2. Your TP choice justifies why it stays within one node (NVLink) rather than crossing nodes.
3. Your GuideLLM test plan specifies the exact sweep variable (request rate or concurrency), prompt/output length distribution, and pass/fail SLO thresholds for TTFT and ITL.

## Socratic checks

1. Why does tensor parallelism require synchronization inside every transformer layer while pipeline parallelism only communicates at stage boundaries?
2. Why does stretching TP across two separate servers over standard network links hurt single-token decode latency far more than keeping TP inside one NVLink node?
3. Suppose a 70B 16-bit model (140 GB of weights) runs with `TP = 4` across four 80 GB H100 GPUs (3.35 TB/s each). Ignoring all-reduce overhead, what batch-1 decode step floor in milliseconds do you predict?
4. In your capacity sheet, if you double average prompt length while keeping the GPU count fixed, what do you predict happens to maximum concurrent requests and to the saturation knee in a GuideLLM sweep?
5. Under what traffic mix (short prompts versus very long prompts with short outputs) does prefill/decode disaggregation pay off despite the cost of transferring KV cache across GPUs?

## Done when

1. Your one-page capacity sheet and GuideLLM sweep plan pass all three acceptance checks.
2. You have completed all four Inference lessons and passed `python3 -m unittest labs/02-kv-cache/test_lab.py`.
3. Teach-back: explain without notes when to choose TP versus data parallelism, how to find a serving fleet's saturation knee, and why disaggregated serving splits prefill and decode.

## Next

Finish [Lab 02: KV Cache Sizing and Decode Roofline](../../../labs/02-kv-cache/README.md), verify level 4/5 on `inference-kv` with `make tutor`, and pick the Inference capstone in [06-capstones.md](../../06-capstones.md).
