# Capstones: five real builds

The five Python labs in `labs/` are intentionally small so you can verify one mechanism per pillar on a laptop in an afternoon. Real engineering depth comes from taking on a larger build with messy edge cases.

Pick **one** capstone after reaching level 4/5 on its matching pillar in `tutor/tutor.py`.

## Pillar 1 (Systems): Distributed Raft or storage engine

- **Brief:** Build a crash-tolerant replicated state machine or disk-backed storage engine from a real university test suite.
- **Primary assignment:** [MIT 6.5840 Go labs](https://pdos.csail.mit.edu/6.5840/) (MapReduce, Raft 3A-3D, and KV Raft) or [CMU 15-445 BusTub](https://15445.courses.cs.cmu.edu/) (Buffer Pool Manager and B+Tree index in C++).
- **Deliverable:** A repository containing your implementation, a short architecture note explaining one concurrency bug you fixed, and a log of the test suite running cleanly.
- **Done when:** All course tests for Raft 3A-3C (or the BusTub Buffer Pool and B+Tree tests) pass reliably across 20 consecutive runs under race detection.

## Pillar 2 (Inference): Continuous-batching serving simulator or engine

- **Brief:** Extend KV cache sizing into an iteration-level scheduler that reports time to first token (TTFT), inter-token latency (ITL), and throughput under mixed prompt lengths.
- **Primary reference:** Study [nano-vllm](https://github.com/GeeeekExplorer/nano-vllm) or [mini-sglang](https://github.com/sgl-project/mini-sglang) alongside the [vLLM / PagedAttention paper](https://arxiv.org/abs/2309.06180) and [Sarathi-Serve](https://arxiv.org/abs/2403.02310).
- **Deliverable:** A runnable scheduler (CPU simulation or GPU implementation) that compares static batching against continuous batching with a fixed KV block budget, plus a traffic sweep report.
- **Done when:** Your benchmark reproduces two measurable effects on mixed-length traffic: continuous batching raises tokens per second over static batching, and bounding prefill chunk size lowers p99 inter-token latency.

## Pillar 3 (Research): Language model from scratch

- **Brief:** Train a small transformer language model end to end without importing a pretrained model or high-level trainer wrapper.
- **Primary assignment:** [Stanford CS336 Assignments 1 to 5](https://cs336.stanford.edu/) (start with Assignment 1: byte-level BPE tokenizer, transformer architecture, AdamW optimizer, and training loop; optionally continue into systems, scaling laws, data, and alignment).
- **Deliverable:** Working code for CS336 Assignment 1 passing all unit tests, a loss curve from a real training run, and a short write-up of memory usage and throughput bottlenecks.
- **Done when:** Your tokenizer, transformer block, and training loop pass the CS336 Assignment 1 test suite and decrease validation cross-entropy loss smoothly on a held-out text split.

## Pillar 4 (AI engineering): Evaluated retrieval and agent workflow

- **Brief:** Build a domain-specific retrieval or tool-using agent pipeline governed by an automated offline evaluation suite.
- **Primary assignment:** [Hugging Face Agents Course](https://huggingface.co/learn/agents-course) capstone project, or a custom hybrid retriever (BM25 + embeddings + contextual headers) benchmarked on at least 50 labeled queries following [Chip Huyen's AI Engineering](https://www.oreilly.com/library/view/ai-engineering/9781098166298/) and [Anthropic's Contextual Retrieval](https://www.anthropic.com/news/contextual-retrieval).
- **Deliverable:** An evaluation dataset (queries, gold document IDs or task checks), a single command that prints Recall@k, MRR, and nDCG@k (or task pass rate) for at least two competing configurations, and an error analysis of 10 failures.
- **Done when:** A reproducible benchmark script shows a measurable metric improvement over your baseline and documents the exact failure cases that remain.

## Pillar 5 (Math): Paper reimplementation and breakdown

- **Brief:** Reimplement one core mathematical mechanism from a primary paper in this curriculum from scratch and verify every derivative or distribution assumption.
- **Primary reference:** Any primary paper from [07-sources.md](07-sources.md) (for example, scaled dot-product attention with manual backward pass, BM25 vs probabilistic relevance derivation, or a FlashAttention tiled softmax check in plain Python or PyTorch), paired with [The Matrix Calculus You Need For Deep Learning](https://explained.ai/matrix-calculus/) and [Mathematics for Machine Learning](https://mml-book.github.io/).
- **Deliverable:** A four-part paper breakdown (problem, mechanism, evidence, failure mode) plus a standalone script with unit tests and numerical verification.
- **Done when:** Your implementation passes finite-difference or closed-form checks to `1e-6` relative error and you can explain every equation and one concrete failure mode without notes.
