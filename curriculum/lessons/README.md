# Lesson index

Twenty focused lessons arranged as four-lesson sequences across the five pillars. Each lesson pairs one primary reading with one core mechanism, one 30 to 90 minute build or derivation exercise, and five Socratic checks.

Read [00-orientation.md](../00-orientation.md) first, pick **one** pillar, and work through its four lessons in order alongside the matching Python lab and browser-based [Interactive labs](https://labs.zahranm.dev/curriculum/interactive/). All lessons follow [lesson-template.md](../lesson-template.md).

## Pillar 1: System design

Overview: [01-systems.md](../01-systems.md) | Lab: [01-tail-latency](../../labs/01-tail-latency/README.md) (`make lab-01`)

1. [Lesson 1.1: RPC, timeouts, and tail latency](01-systems/01-rpc-timeouts-and-tail-latency.md)
2. [Lesson 1.2: Storage engines and indexes](01-systems/02-storage-engines-and-indexes.md)
3. [Lesson 1.3: Consensus and sharding](01-systems/03-consensus-and-sharding.md)
4. [Lesson 1.4: Operations and SRE](01-systems/04-operations-and-sre.md)

## Pillar 2: Inference engineering

Overview: [02-inference.md](../02-inference.md) | Lab: [02-kv-cache](../../labs/02-kv-cache/README.md) (`make lab-02`)

1. [Lesson 2.1: Roofline and KV cache](02-inference/01-roofline-and-kv-cache.md)
2. [Lesson 2.2: Batching and PagedAttention](02-inference/02-batching-and-paged-attention.md)
3. [Lesson 2.3: Kernels and quantization](02-inference/03-kernels-and-quantization.md)
4. [Lesson 2.4: Parallelism and serving](02-inference/04-parallelism-and-serving.md)

## Pillar 3: AI research

Overview: [03-research.md](../03-research.md) | Lab: [03-tokenizer](../../labs/03-tokenizer/README.md) (`make lab-03`)

1. [Lesson 3.1: Tokenization and transformers](03-research/01-tokenization-and-transformers.md)
2. [Lesson 3.2: Pretraining and scaling](03-research/02-pretraining-and-scaling.md)
3. [Lesson 3.3: Post-training and reasoning RL](03-research/03-post-training-and-reasoning-rl.md)
4. [Lesson 3.4: Data and evaluation](03-research/04-data-and-evaluation.md)

## Pillar 4: AI engineering

Overview: [04-ai-engineering.md](../04-ai-engineering.md) | Lab: [04-retrieval-eval](../../labs/04-retrieval-eval/README.md) (`make lab-04`)

1. [Lesson 4.1: Retrieval and BM25](04-ai-engineering/01-retrieval-and-bm25.md)
2. [Lesson 4.2: RAG and context](04-ai-engineering/02-rag-and-context.md)
3. [Lesson 4.3: Evaluation harness](04-ai-engineering/03-evaluation-harness.md)
4. [Lesson 4.4: Agents and MCP](04-ai-engineering/04-agents-and-mcp.md)

## Pillar 5: Advanced ML math

Overview: [05-math.md](../05-math.md) | Lab: [05-gradient-check](../../labs/05-gradient-check/README.md) (`make lab-05`)

1. [Lesson 5.1: Linear algebra for shapes](05-math/01-linear-algebra-for-shapes.md)
2. [Lesson 5.2: Probability and losses](05-math/02-probability-and-losses.md)
3. [Lesson 5.3: Matrix calculus and backprop](05-math/03-matrix-calculus-and-backprop.md)
4. [Lesson 5.4: Reading papers with math](05-math/04-reading-papers-with-math.md)

## After finishing a pillar

Return to [curriculum/README.md](../README.md), verify level 4/5 with `make tutor`, and select a larger build from [06-capstones.md](../06-capstones.md).
