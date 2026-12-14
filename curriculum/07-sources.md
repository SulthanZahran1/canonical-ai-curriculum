# Primary sources index

This table lists every primary source referenced across the five pillars. Tuition for the core stack is $0; optional costs are noted explicitly (paid books, optional cloud GPUs for Stanford CS336, or optional Hugging Face Jobs credits). All linked material belongs to its respective authors and institutions.

## Pillar 1: Systems

| Source | Access | What it is for |
| --- | --- | --- |
| [MIT 6.5840 / 6.824: Distributed Systems (Spring 2026)](https://pdos.csail.mit.edu/6.5840/) | Free | Core distributed systems course (~120-200 hours) with five Go labs: MapReduce, KV server, Raft 3A-3D, KV Raft, sharded KV |
| [CMU 15-445/645: Database Systems (Andy Pavlo)](https://15445.courses.cs.cmu.edu/) | Free | Storage engines and database internals (~100 hours): buffer pool, B+tree, query execution, concurrency control, BusTub C++ projects |
| [Designing Data-Intensive Applications, 2nd edition (Kleppmann and Riccomini, March 2026)](https://dataintensive.net/) | Paid book | Architectural synthesis covering replication, partitioning, transactions, consensus, vector indexes, local-first sync, and durable workflows |
| [Google SRE Trilogy](https://sre.google/books/) | Free online | Production operations and reliability (*Site Reliability Engineering*, *The SRE Workbook*, *Building Secure and Reliable Systems*) |
| [Amazon Builders' Library](https://aws.amazon.com/builders-library/) | Free | Practical distributed fault-tolerance patterns: timeouts, retries and jitter, load shedding, queue backlogs, shuffle sharding, static stability |
| [Fly.io Gossip Glomers](https://fly.io/dist-sys/) | Free | Hands-on Maelstrom distributed challenges: unique IDs, gossip broadcast, CRDTs (conflict-free replicated data types), Kafka-style logs, transactional KV |
| [Google: The Tail at Scale (CACM 2013)](https://research.google/pubs/pub40801/) | Free paper | Why fan-out amplifies rare slowdowns into routine p99 spikes, plus hedged and tied requests |
| [Amazon DynamoDB (USENIX ATC 2022)](https://www.usenix.org/conference/atc22/presentation/elhemali) | Free paper | Predictable latency at scale, partitioning, admission control, and request routing |
| [Amazon S3 ShardStore (SOSP 2021)](https://jamesbornholt.com/papers/shardstore-sosp21.pdf) | Free paper | Log-structured object storage durability and lightweight formal methods in production |
| [Meta TAO (USENIX ATC 2013)](https://www.usenix.org/conference/atc13/technical-sessions/presentation/bronson) | Free paper | Geographically distributed read-optimized social graph cache |
| [Meta Scaling Memcache at Facebook (NSDI 2013)](https://www.usenix.org/conference/nsdi13/technical-sessions/presentation/nishtala) | Free paper | Cache leases, thundering herds, and regional invalidation at massive read scale |
| [Apple FoundationDB (SIGMOD 2021)](https://www.foundationdb.org/files/fdb-paper.pdf) | Free paper | Deterministic simulation testing for distributed transactional key-value stores |
| [Google Spanner (2012)](https://research.google/pubs/pub39966/) | Free paper | Globally distributed transactions with TrueTime bounded clock uncertainty |
| [Google Maglev (NSDI 2016)](https://www.usenix.org/conference/nsdi16/technical-sessions/presentation/eisenbud) | Free paper | Software network load balancing with consistent hashing and fast packet processing |

## Pillar 2: Inference

| Source | Access | What it is for |
| --- | --- | --- |
| [Google / JAX: How To Scale Your Model](https://jax-ml.github.io/scaling-book/) | Free online | Hardware rooflines (Part 1), transformer inference (Part 7), serving LLaMA (Part 8), and GPU mechanics (Part 12) |
| [MIT 6.5940: TinyML and Efficient AI Computing (Song Han)](https://hanlab.mit.edu/courses/2024-fall-65940) | Free | Model efficiency techniques: pruning, quantization, neural architecture search (NAS), LLM compression, on-device deployment |
| [GPU MODE Lectures](https://github.com/gpu-mode/lectures) | Free | Practitioner deep dives into CUDA, Triton, FlashAttention, CUTLASS, NCCL, vLLM, and SGLang |
| [Sasha Rush: GPU Puzzles](https://github.com/srush/GPU-Puzzles) | Free | Interactive exercises for thinking in parallel GPU threads, blocks, and shared memory |
| [Sasha Rush: Triton Puzzles](https://github.com/srush/Triton-Puzzles) | Free | Block-level GPU kernel exercises in Triton |
| [vLLM / PagedAttention (SOSP 2023)](https://arxiv.org/abs/2309.06180) | Free paper | Virtual-memory-style KV cache paging to remove fragmentation and raise batch size |
| [Sarathi-Serve (OSDI 2024)](https://arxiv.org/abs/2403.02310) | Free paper | Chunked prefill and stall-free scheduling to balance throughput and inter-token latency |
| [SGLang / RadixAttention (NeurIPS 2024)](https://arxiv.org/abs/2312.07104) | Free paper | Automatic KV cache prefix sharing across requests using a radix tree |
| [DistServe (OSDI 2024)](https://arxiv.org/abs/2401.09670) | Free paper | Disaggregating prefill and decode onto separate GPU pools to meet separate latency targets |
| [Splitwise (ISCA 2024)](https://arxiv.org/abs/2401.18079) | Free paper | Phase splitting across heterogeneous GPU hardware for prefill and decode |
| [nano-vllm](https://github.com/GeeeekExplorer/nano-vllm) | Free open source | Compact, readable reference implementation of a paged-attention LLM serving engine |
| [mini-sglang](https://github.com/sgl-project/mini-sglang) | Free open source | Readable reference engine illustrating prefix caching and scheduling |
| [GuideLLM](https://github.com/neuralmagic/guidellm) | Free open source | Load-generation tool for sweeping request rates and measuring TTFT and ITL |
| [GenZ](https://github.com/astra-sim/GenZ-LLM-Analyzer) | Free open source | Analytical capacity and latency modeling for LLM inference hardware |

## Pillar 3: Research

| Source | Access | What it is for |
| --- | --- | --- |
| [Stanford CS336: Language Modeling from Scratch (Spring 2026)](https://cs336.stanford.edu/) | Free course (optional cloud GPUs paid) | 19 lectures and 5 minimal-scaffolding assignments covering tokenizer, transformer, Triton FlashAttention-2, distributed training, scaling laws, data, SFT, DPO, and reasoning RL |
| [Hugging Face: The Ultra-Scale Playbook](https://huggingface.co/spaces/nanotron/ultrascale-playbook) | Free online | Empirical guide from 4,000+ experiments on 5D parallelism, activation recomputation, FSDP/ZeRO-3, tensor, sequence, and pipeline parallelism |
| [CMU 10-414/714: Deep Learning Systems](https://dlsyscourse.org/) | Free | Automatic differentiation and deep learning framework internals through the Needle assignments |
| [Harvard MLSysBook TinyTorch](https://mlsysbook.ai/tinytorch/) | Free | 20 build-it-yourself modules implementing core deep learning components from scratch |
| [Andrej Karpathy: Neural Networks: Zero to Hero](https://karpathy.ai/zero-to-hero.html) | Free | Ground-up video and code progression from scalar autograd to a small GPT |
| [Meta: The Llama 3 Herd of Models](https://arxiv.org/abs/2407.21783) | Free paper | Production pretraining engineering across 16,384 H100 GPUs, Clos RoCE networking, and handling 466 hardware interruptions in 54 days |
| [Apple Intelligence Foundation Language Models](https://arxiv.org/abs/2408.00118) | Free paper | AXLearn/JAX 4D parallelism, PII and quality filtering, Private Cloud Compute, and on-device LoRA adapters |

## Pillar 4: AI engineering

| Source | Access | What it is for |
| --- | --- | --- |
| [Chip Huyen: AI Engineering (O'Reilly, 2025)](https://www.oreilly.com/library/view/ai-engineering/9781098166298/) | Paid book | End-to-end production AI engineering: evaluation-driven development, RAG, finetuning, dataset engineering, inference optimization, and agents |
| [Anthropic: Building Effective Agents](https://www.anthropic.com/research/building-effective-agents) | Free | Practical design patterns contrasting fixed workflows against autonomous tool-using agents |
| [Anthropic: Contextual Retrieval](https://www.anthropic.com/news/contextual-retrieval) | Free | Combining contextual chunk headers, BM25, and embeddings to cut retrieval failure rates |
| [Hugging Face LLM Course](https://huggingface.co/learn/llm-course) | Free | 12-chapter hands-on course (72-96 hours) covering transformers, tokenization, fine-tuning, and evaluation |
| [Hugging Face Agents Course](https://huggingface.co/learn/agents-course) | Free (optional GPU credits paid) | Practical agent design, tool calling, and training agents (32-48 hours) |
| [Hugging Face MCP Course](https://huggingface.co/learn/mcp-course) | Free | Building and integrating Model Context Protocol (MCP) servers and clients |
| [Hugging Face Context Engineering Course](https://huggingface.co/learn/context-course) | Free | Structuring prompts, memory, and tool context inside minimal agent harnesses |
| [Manning et al.: Introduction to Information Retrieval](https://nlp.stanford.edu/IR-book/) | Free online | Primary textbook for inverted indexes, term weighting, BM25, and retrieval evaluation metrics |
| [RAG: Retrieval-Augmented Generation (Lewis et al., 2020)](https://arxiv.org/abs/2005.11401) | Free paper | Original formulation combining dense passage retrieval with sequence-to-sequence generation |

## Pillar 5: Math

| Source | Access | What it is for |
| --- | --- | --- |
| [Deisenroth, Faisal, and Ong: Mathematics for Machine Learning](https://mml-book.github.io/) | Free PDF | Self-contained linear algebra, vector calculus, probability, and optimization reference |
| [MIT 6.042J: Mathematics for Computer Science](https://ocw.mit.edu/courses/6-042j-mathematics-for-computer-science-spring-2015/) | Free | Rigorous proofs, discrete math, and discrete probability |
| [Harvard Stat 110: Probability](https://stat110.hsites.harvard.edu/) | Free | Intuitive and thorough probability course: conditioning, distributions, expectation, and variance |
| [Kevin Murphy: Probabilistic Machine Learning](https://probml.github.io/pml-book/) | Free online PDF | Modern probabilistic perspective on machine learning, loss functions, and inference |
| [Parr and Howard: The Matrix Calculus You Need For Deep Learning](https://explained.ai/matrix-calculus/) | Free online | Concise guide to vector and matrix derivatives directly applicable to neural network backpropagation |

## Caveats noted in the source brief

- Stanford CS349D publishes a syllabus and project milestones rather than full lecture videos.
- DeepLearning.AI inference courses publish free videos while gating graded labs and certificates behind a paid plan.
- Optional paid items in this map include print or digital books (*Designing Data-Intensive Applications* 2nd ed., *AI Engineering*), cloud GPU rentals for Stanford CS336 ($3.05-$7.49/hour), and Hugging Face Jobs ($21-$22.50 for post-training runs). Every core concept and all five labs in this repository run locally for $0.
