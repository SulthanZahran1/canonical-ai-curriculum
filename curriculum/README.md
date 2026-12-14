# Curriculum guide

This directory holds the reading sequences, core mechanisms, build targets, and Socratic check questions for all five pillars.

## Where to start

1. Read [00-orientation.md](00-orientation.md) before opening any pillar page. It explains the 12-week cadence and why you should pick one pillar first.
2. Pick one pillar below and pair it with its matching Python lab in `../labs/`.
3. After finishing a pillar's lab and reaching level 4/5 with the tutor, pick a larger project from [06-capstones.md](06-capstones.md).

## Pages in this directory

| Page | Focus | Matching lab |
| --- | --- | --- |
| [00-orientation.md](00-orientation.md) | Study method, 12-week cadence, and how to get unstuck | None |
| [01-systems.md](01-systems.md) | Distributed systems, databases, storage, and SRE | [01-tail-latency](../labs/01-tail-latency/README.md) |
| [02-inference.md](02-inference.md) | GPU serving, memory rooflines, KV cache, and batching | [02-kv-cache](../labs/02-kv-cache/README.md) |
| [03-research.md](03-research.md) | Pretraining, tokenization, parallelism, and post-training | [03-tokenizer](../labs/03-tokenizer/README.md) |
| [04-ai-engineering.md](04-ai-engineering.md) | Retrieval, offline evaluation, context, and agents | [04-retrieval-eval](../labs/04-retrieval-eval/README.md) |
| [05-math.md](05-math.md) | Linear algebra, probability, matrix calculus, and paper reading | [05-gradient-check](../labs/05-gradient-check/README.md) |
| [06-capstones.md](06-capstones.md) | Five larger build projects tied to university assignments | All pillars |
| [07-sources.md](07-sources.md) | Complete index of primary sources with free and paid status | Reference |

## Lesson sequences

See [lessons/README.md](lessons/README.md) for the full index, [lesson-template.md](lesson-template.md) for the shared page structure, and the browser-based [Interactive labs](https://labs.zahranm.dev/curriculum/interactive/) for quick visual intuition.

| Pillar | Four lessons | Matching lab |
| --- | --- | --- |
| [System design](01-systems.md) | [1.1 RPC and tail latency](lessons/01-systems/01-rpc-timeouts-and-tail-latency.md), [1.2 Storage engines](lessons/01-systems/02-storage-engines-and-indexes.md), [1.3 Consensus and sharding](lessons/01-systems/03-consensus-and-sharding.md), [1.4 Operations and SRE](lessons/01-systems/04-operations-and-sre.md) | [01-tail-latency](../labs/01-tail-latency/README.md) |
| [Inference engineering](02-inference.md) | [2.1 Roofline and KV cache](lessons/02-inference/01-roofline-and-kv-cache.md), [2.2 Batching and PagedAttention](lessons/02-inference/02-batching-and-paged-attention.md), [2.3 Kernels and quantization](lessons/02-inference/03-kernels-and-quantization.md), [2.4 Parallelism and serving](lessons/02-inference/04-parallelism-and-serving.md) | [02-kv-cache](../labs/02-kv-cache/README.md) |
| [AI research](03-research.md) | [3.1 Tokenization and transformers](lessons/03-research/01-tokenization-and-transformers.md), [3.2 Pretraining and scaling](lessons/03-research/02-pretraining-and-scaling.md), [3.3 Post-training and RL](lessons/03-research/03-post-training-and-reasoning-rl.md), [3.4 Data and evaluation](lessons/03-research/04-data-and-evaluation.md) | [03-tokenizer](../labs/03-tokenizer/README.md) |
| [AI engineering](04-ai-engineering.md) | [4.1 Retrieval and BM25](lessons/04-ai-engineering/01-retrieval-and-bm25.md), [4.2 RAG and context](lessons/04-ai-engineering/02-rag-and-context.md), [4.3 Evaluation harness](lessons/04-ai-engineering/03-evaluation-harness.md), [4.4 Agents and MCP](lessons/04-ai-engineering/04-agents-and-mcp.md) | [04-retrieval-eval](../labs/04-retrieval-eval/README.md) |
| [Advanced ML math](05-math.md) | [5.1 Linear algebra for shapes](lessons/05-math/01-linear-algebra-for-shapes.md), [5.2 Probability and losses](lessons/05-math/02-probability-and-losses.md), [5.3 Matrix calculus and backprop](lessons/05-math/03-matrix-calculus-and-backprop.md), [5.4 Reading papers with math](lessons/05-math/04-reading-papers-with-math.md) | [05-gradient-check](../labs/05-gradient-check/README.md) |
