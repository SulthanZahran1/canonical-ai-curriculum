# Lesson 5.4: Reading papers with math

## Why this lesson

Production artificial intelligence (AI) moves through primary engineering papers, not polished textbooks. Engineers who skim only the abstract and headline charts adopt techniques whose hidden assumptions break on their own hardware, traffic pattern, or data distribution.

Reading a paper properly means extracting four concrete items - problem, mechanism, evidence, and failure mode - and turning at least one core equation or algorithm into runnable code. When an equation runs and passes checks on small inputs, notation stops hiding gaps in your understanding.

## Read

- Pick one primary paper from [curriculum/07-sources.md](../../07-sources.md) (for example, *The Tail at Scale*, *vLLM / PagedAttention*, *Sarathi-Serve*, *DistServe*, or *RAG: Retrieval-Augmented Generation*).
  Read for: the exact bottleneck the authors claim to solve, the core equation or algorithm, the benchmark setup, and the regime where the method breaks down.
- [tutor/prompts/examiner.md](../../../tutor/prompts/examiner.md) and the four-part paper breakdown rubric in [curriculum/05-math.md](../../05-math.md).
  Read for: the standard of causal reasoning (problem, mechanism, evidence, failure mode) expected before claiming you understand a source.

## The mechanism

```text
  Four-Part Paper Note:
    1. Problem      : What exact bottleneck or failure exists before this paper?
    2. Mechanism    : What equation, data structure, or algorithm changes?
    3. Evidence     : What measured result proves it works, under what workload?
    4. Failure mode : Under what input, scale, or cost regime does it degrade?
                           |
                           v
  50-Line Reimplementation (small deterministic input + invariant check)
    - Check 1: normal case reproducing the paper's core effect
    - Check 2: boundary or failure-mode case where the assumption breaks
```

A three-pass reading habit prevents getting bogged down on page 2. Pass 1 reads the title, abstract, introduction, headings, figures, and conclusion to state the problem and headline claim in two sentences. Pass 2 studies the main diagram and equations carefully, annotating every symbol with its tensor shape, units, or probability space. Pass 3 inspects the experiments and limitations to separate genuine mechanism gains from hardware or workload assumptions.

Writing the four-part note forces precision. "It makes serving faster" is not a mechanism; "mapping logical 16-token key-value (KV) blocks to non-contiguous physical pages removes external fragmentation and bounds internal waste to the final block per sequence" is a mechanism.

Similarly, every real paper has a failure mode or trade-off. Hedged requests hurt under saturation; prefill/decode disaggregation adds KV transfer overhead; contextual retrieval adds index-time compute. Naming the failure mode proves you see the boundaries of the idea.

Finally, reimplementing one core equation or small algorithm in 50 lines or fewer of plain Python exposes every silent assumption (edge cases, normalization constants, rounding, or tie-breaking) that prose glosses over.

## Do

Choose one primary paper from [curriculum/07-sources.md](../../07-sources.md) and spend 60 to 90 minutes producing two compact artifacts:

1. **Four-part paper note (one page):** write explicit sections for **Problem**, **Mechanism** (with symbol shapes or units), **Evidence** (workload and measured trade-off), and **Failure mode**.
2. **Symbol table:** list every non-obvious variable or acronym in the paper's central equation alongside its dimensions, units, or domain.
3. **50-line Python reimplementation:** write a standalone standard-library script of 50 lines or fewer that implements one core equation or algorithm from that paper (such as tail-amplification math, paged block-table allocation, Best Matching 25 or BM25 scoring, or scaled dot-product attention) with at least two runnable assertions.

Write down your expected output for both assertions before running the script, then record any discrepancy you uncovered while implementing the formula.

Acceptance checks:

1. Your four-part note fills all four sections concretely without copying abstract phrasing, and glosses every symbol or acronym in the core equation.
2. Your reimplementation script is 50 lines or fewer (excluding blank lines or docstrings if needed, ideally 50 lines total), uses Python standard library only, and runs cleanly from the command line.
3. Your script includes at least two explicit assertions: one normal case matching the paper's claim and one boundary or failure-mode case.

## Socratic checks

1. What are the four mandatory parts of a paper note in this curriculum, and why is "failure mode" just as important as "mechanism"?
2. Why does annotating every symbol in a paper equation with its shape or units catch misunderstandings faster than re-reading the prose?
3. In your 50-line reimplementation, what exact input parameter triggers your boundary or failure-mode assertion, and what output do you predict if you push that parameter 2x further?
4. Look at the integrative question in `tutor/prompts/examiner.md` (16 retrieval shards feeding a large language model, LLM, serving pool for 200 concurrent users): which two mathematical formulas from this curriculum govern the retrieval tail and the LLM KV cache ceiling?
5. Suppose a paper reports a 3x throughput speedup on synthetic uniform-length prompts. What concrete workload change could shrink or erase that speedup in production?

## Done when

1. Your four-part paper note and 50-line verified Python reimplementation pass all three acceptance checks.
2. You have completed all four Math lessons and passed `python3 -m unittest labs/05-gradient-check/test_lab.py`.
3. Teach-back: close your notes and deliver a three-minute verbal breakdown of your chosen paper (problem, mechanism, evidence, failure mode) to a peer or inside `tutor/tutor.py`.

## Next

Finish [Lab 05: Finite-Difference Gradient Check](../../../labs/05-gradient-check/README.md), verify level 4/5 on `math-gradients` with `make tutor`, and complete the Math capstone in [06-capstones.md](../../06-capstones.md) or the final mixed exam in [tutor/prompts/examiner.md](../../../tutor/prompts/examiner.md).
