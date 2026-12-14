# canonical-ai-curriculum

**Five pillars. Twenty lessons. Five labs. One Socratic tutor.**

A free, primary-source path through the systems, inference, training, engineering, and math that production AI teams actually use.

Read the source, build the mechanism, explain it back. The Python lessons, labs, and tutor run locally with Python 3.11 and the standard library, with no GPU and no external packages required. The interactive labs run in the browser with plain JavaScript.

The 14-slide overview lives at [labs.zahranm.dev/curriculum/deck](https://labs.zahranm.dev/curriculum/deck/).

## Watch the film

Watch the 27-second tour at [labs.zahranm.dev/curriculum/film.mp4](https://labs.zahranm.dev/curriculum/film.mp4). Music and film credits are in `site/film-credits.txt`.

## The five pillars

1. **System design** ([curriculum/01-systems.md](curriculum/01-systems.md)): Distributed systems, storage engines, databases, and site reliability engineering (SRE) from MIT 6.5840, CMU 15-445, and production papers.
2. **Inference engineering** ([curriculum/02-inference.md](curriculum/02-inference.md)): GPU serving, memory rooflines, key-value (KV) cache capacity, and continuous batching from the JAX Scaling Book, MIT 6.5940, and serving engine papers.
3. **AI research** ([curriculum/03-research.md](curriculum/03-research.md)): Language model pretraining, tokenization, distributed parallelism, and post-training from Stanford CS336 and the Ultra-Scale Playbook.
4. **AI engineering** ([curriculum/04-ai-engineering.md](curriculum/04-ai-engineering.md)): Retrieval-augmented generation (RAG), offline evaluation, context engineering, and tool-using agents grounded in information retrieval fundamentals.
5. **Advanced ML math** ([curriculum/05-math.md](curriculum/05-math.md)): Linear algebra, probability, and matrix calculus applied directly to backpropagation and structured paper reading.

## Fanout alignment

See [docs/fanout-map.md](docs/fanout-map.md) for how these five tracks, twenty lessons, five Python labs, and eight interactive tools map against Fanout's public five-track catalog, plus the honest scope gaps.

## The lesson sequences

Each pillar breaks down into four focused lessons in [curriculum/lessons/README.md](curriculum/lessons/README.md): one primary reading, one core mechanism, one 30 to 90 minute exercise, and five Socratic checks.

| Pillar | Lessons |
| --- | --- |
| System design | [1.1 RPC and tail latency](curriculum/lessons/01-systems/01-rpc-timeouts-and-tail-latency.md), [1.2 Storage engines](curriculum/lessons/01-systems/02-storage-engines-and-indexes.md), [1.3 Consensus and sharding](curriculum/lessons/01-systems/03-consensus-and-sharding.md), [1.4 Operations and SRE](curriculum/lessons/01-systems/04-operations-and-sre.md) |
| Inference engineering | [2.1 Roofline and KV cache](curriculum/lessons/02-inference/01-roofline-and-kv-cache.md), [2.2 Batching and PagedAttention](curriculum/lessons/02-inference/02-batching-and-paged-attention.md), [2.3 Kernels and quantization](curriculum/lessons/02-inference/03-kernels-and-quantization.md), [2.4 Parallelism and serving](curriculum/lessons/02-inference/04-parallelism-and-serving.md) |
| AI research | [3.1 Tokenization and transformers](curriculum/lessons/03-research/01-tokenization-and-transformers.md), [3.2 Pretraining and scaling](curriculum/lessons/03-research/02-pretraining-and-scaling.md), [3.3 Post-training and RL](curriculum/lessons/03-research/03-post-training-and-reasoning-rl.md), [3.4 Data and evaluation](curriculum/lessons/03-research/04-data-and-evaluation.md) |
| AI engineering | [4.1 Retrieval and BM25](curriculum/lessons/04-ai-engineering/01-retrieval-and-bm25.md), [4.2 RAG and context](curriculum/lessons/04-ai-engineering/02-rag-and-context.md), [4.3 Evaluation harness](curriculum/lessons/04-ai-engineering/03-evaluation-harness.md), [4.4 Agents and MCP](curriculum/lessons/04-ai-engineering/04-agents-and-mcp.md) |
| Advanced ML math | [5.1 Linear algebra for shapes](curriculum/lessons/05-math/01-linear-algebra-for-shapes.md), [5.2 Probability and losses](curriculum/lessons/05-math/02-probability-and-losses.md), [5.3 Matrix calculus and backprop](curriculum/lessons/05-math/03-matrix-calculus-and-backprop.md), [5.4 Reading papers with math](curriculum/lessons/05-math/04-reading-papers-with-math.md) |

## The five labs

| Lab | Pillar | What you build | Command |
| --- | --- | --- | --- |
| [01-tail-latency](labs/01-tail-latency/README.md) | System design | Fan-out shard simulator showing tail latency amplification | `make lab-01` |
| [02-kv-cache](labs/02-kv-cache/README.md) | Inference engineering | KV cache memory sizing and H100 roofline decode calculator | `make lab-02` |
| [03-tokenizer](labs/03-tokenizer/README.md) | AI research | Deterministic byte-pair encoding (BPE) tokenizer with round-trip checks | `make lab-03` |
| [04-retrieval-eval](labs/04-retrieval-eval/README.md) | AI engineering | Best Matching 25 (BM25) ranker with Recall@k, MRR, and nDCG | `make lab-04` |
| [05-gradient-check](labs/05-gradient-check/README.md) | Advanced ML math | Finite-difference gradient checker for a two-layer neural network | `make lab-05` |

## Interactive labs

Browse all eight instruments at [labs.zahranm.dev/curriculum/interactive/](https://labs.zahranm.dev/curriculum/interactive/) (or locally via `make site` from [site/interactive/index.html](site/interactive/index.html)). Every result is calculated locally on your device with plain JavaScript and no runtime API calls.

1. [Math decoder](https://labs.zahranm.dev/curriculum/interactive/math-decoder/) (Advanced ML math)
2. [Latency ladder](https://labs.zahranm.dev/curriculum/interactive/latency-numbers/) (System design)
3. [Tokenizer and context](https://labs.zahranm.dev/curriculum/interactive/tokenizer-context/) (AI research)
4. [KV cache and inference memory](https://labs.zahranm.dev/curriculum/interactive/inference-memory/) (Inference engineering)
5. [RAG chunking and retrieval](https://labs.zahranm.dev/curriculum/interactive/rag-chunking/) (AI engineering)
6. [Agent control room](https://labs.zahranm.dev/curriculum/interactive/agent-control-room/) (AI engineering)
7. [Sampling playground](https://labs.zahranm.dev/curriculum/interactive/sampling-playground/) (AI research)
8. [Eval confidence](https://labs.zahranm.dev/curriculum/interactive/eval-confidence/) (AI engineering)

## Progression

```
  [ Primary sources ]         Read one lecture, chapter, or paper
           |
           v
  [ One build ]               Implement the core mechanism and run its trace
           |
           v
  [ One teach-back ]          Answer Socratic checks without looking at notes
           |
           v
  [ Spaced review ]           Re-test 7 to 21 days later; drop level on a miss
```

Start with [curriculum/00-orientation.md](curriculum/00-orientation.md) for the 12-week cadence and the rule against studying all five pillars at once.

## Quick start

```bash
git clone https://github.com/SulthanZahran1/canonical-ai-curriculum.git
cd canonical-ai-curriculum

# Run all lab tests, tutor tests, and link checks
make test

# See the first module below target level and its lab command
make next

# Start a Socratic tutoring session (or print the prompt with make tutor-dry)
make tutor
```

`make tutor` launches an interactive `agy` session when the Antigravity CLI is on
your `PATH`. Set `AGY_MODEL` to pin a model, or run `make tutor-dry` to print the
same prompt and paste it into any chat model. The labs and tests themselves have
no agent dependency.

You can also view the 14-slide overview deck locally with `make present` or inspect your progress map with `make status`.

## How a session works

The repository ships a local command-line interface (CLI) tutor in [tutor/tutor.py](tutor/tutor.py) backed by the protocol in [tutor/SKILL.md](tutor/SKILL.md).

- **Diagnostic first:** A session starts with five diagnostic questions across the pillars. The tutor does not teach during the diagnostic.
- **One question at a time:** Every turn asks a single concrete question and stops. No hints or mini-lectures tacked onto the end.
- **Evidence over self-report:** Levels run from 0 to 5 across five modules. A level goes up only after two or more independent checks, including at least one unprompted recall check.
- **Honest feedback:** Wrong answers get a narrower question that exposes the contradiction, not flattery or an immediate giveaway.
- **Spaced review:** Logging a level schedules the next review in 7 days for levels below 4, and 21 days for levels 4 and 5. Failing a later review lowers the level.

Read a short sample exchange in [docs/session-example.md](docs/session-example.md).

## What this is not

- **Not a bootcamp or a shortcut.** Finishing the full university sequence takes 12 to 18 months of real engineering work.
- **Not a replacement for the primary courses.** The five Python labs here isolate one mechanism per pillar so you can build intuition on a laptop; the real depth lives in MIT 6.5840 Go labs, CMU BusTub, and Stanford CS336 assignments.
- **Not a certificate program.** Your proof of work is passing code, clear teach-backs, and a finished capstone from [curriculum/06-capstones.md](curriculum/06-capstones.md).
- **Not dependent on a GPU.** Every lab and test in this repository runs on a standard CPU (central processing unit).

## Sources and attribution

Every course, textbook, and paper referenced in this repository is listed with its free or paid status in [curriculum/07-sources.md](curriculum/07-sources.md). All linked primary material belongs to its respective authors and universities. The Socratic tutoring protocol in [tutor/SKILL.md](tutor/SKILL.md) is adapted from the Socratic Tutor skill (MIT, Jane Street). Design audit: unslop by Damir Sokolovsky, CC BY 4.0.

Read the primary source, build the mechanism, and explain it back until it holds under pressure.
