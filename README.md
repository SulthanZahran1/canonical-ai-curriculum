# canonical-ai-curriculum

**Five pillars. Five labs. One Socratic tutor.**

A free, primary-source path through the systems, inference, training, engineering, and math that production AI teams actually use. Read the source, build the mechanism, explain it back. Everything in this repository runs locally with Python 3.11 and the standard library, with no GPU (graphics processing unit) and no external packages required.

The 14-slide overview lives at [labs.zahranm.dev/curriculum/deck](https://labs.zahranm.dev/curriculum/deck/).

## The five pillars

1. **Systems** ([curriculum/01-systems.md](curriculum/01-systems.md)): Distributed systems, storage engines, databases, and site reliability engineering (SRE) from MIT 6.5840, CMU 15-445, and production papers.
2. **Inference** ([curriculum/02-inference.md](curriculum/02-inference.md)): GPU serving, memory rooflines, key-value (KV) cache capacity, and continuous batching from the JAX Scaling Book, MIT 6.5940, and serving engine papers.
3. **Research** ([curriculum/03-research.md](curriculum/03-research.md)): Language model pretraining, tokenization, distributed parallelism, and post-training from Stanford CS336 and the Ultra-Scale Playbook.
4. **AI engineering** ([curriculum/04-ai-engineering.md](curriculum/04-ai-engineering.md)): Retrieval-augmented generation (RAG), offline evaluation, context engineering, and tool-using agents grounded in information retrieval fundamentals.
5. **Math** ([curriculum/05-math.md](curriculum/05-math.md)): Linear algebra, probability, and matrix calculus applied directly to backpropagation and structured paper reading.

## The five labs

| Lab | Pillar | What you build | Command |
| --- | --- | --- | --- |
| [01-tail-latency](labs/01-tail-latency/README.md) | Systems | Fan-out shard simulator showing tail latency amplification | `make lab-01` |
| [02-kv-cache](labs/02-kv-cache/README.md) | Inference | KV cache memory sizing and H100 roofline decode calculator | `make lab-02` |
| [03-tokenizer](labs/03-tokenizer/README.md) | Research | Deterministic byte-pair encoding (BPE) tokenizer with round-trip checks | `make lab-03` |
| [04-retrieval-eval](labs/04-retrieval-eval/README.md) | AI engineering | Best Matching 25 (BM25) ranker with Recall@k, MRR, and nDCG | `make lab-04` |
| [05-gradient-check](labs/05-gradient-check/README.md) | Math | Finite-difference gradient checker for a two-layer neural network | `make lab-05` |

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

Every course, textbook, and paper referenced in this repository is listed with its free or paid status in [curriculum/07-sources.md](curriculum/07-sources.md). All linked primary material belongs to its respective authors and universities. The Socratic tutoring protocol in [tutor/SKILL.md](tutor/SKILL.md) is adapted from the Socratic Tutor skill (MIT, Jane Street).

Read the primary source, build the mechanism, and explain it back until it holds under pressure.
