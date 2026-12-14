# Lesson 4.3: Evaluation harness

## Why this lesson

Teams building artificial intelligence (AI) products often ship prompt edits, chunking changes, and model swaps after eyeballing five hand-picked examples in a chat window. That "vibe check" misses silent regressions: a prompt tweak that fixes two demo questions can quietly break 30% of edge-case queries in production.

An offline evaluation harness replaces guesswork with a versioned dataset, clear labeling rules, and repeatable metrics. Every change to retrieval, prompting, or reasoning strategy must earn its place by moving the harness numbers without regressing core slices.

## Read

- [Chip Huyen: AI Engineering](https://www.oreilly.com/library/view/ai-engineering/9781098166298/), Chapters 3 and 4 (evaluation methodology and evaluating AI systems).
  Read for: exact-match versus rubric scoring, large language model (LLM)-as-a-judge biases, inter-annotator agreement, and dataset slicing.
- [Hugging Face Agents Course](https://huggingface.co/learn/agents-course), Bonus Unit 2 (evaluation and observability).
  Read for: tracing multi-step runs, measuring tool-call accuracy, and turning production failures into regression tests.
- *Self-Consistency* and *ReAct* papers (referenced in [curriculum/04-ai-engineering.md](../../04-ai-engineering.md)).
  Read for: how majority voting across reasoning paths and interleaving thought with tool observation change pass rates and latency.

## The mechanism

```text
  Labeled Eval Set (20+ queries, gold doc IDs, task check rule)
                     |
                     v
  [ Candidate System: Retriever + Prompt / Agent ]
                     |
        +------------+------------+
        |                         |
        v                         v
  Retrieval Metrics         Task-Level Checks
  - Recall@k                - Deterministic (schema, unit test, citation)
  - MRR / nDCG@k            - Rubric / Judge (calibrated against humans)
        |                         |
        +------------+------------+
                     v
       Slice Report + Failure Taxonomy (keep only verified gains)
```

A useful evaluation harness splits metrics into component checks and end-to-end task checks. Component metrics (such as Recall@k, mean reciprocal rank or MRR, and normalized discounted cumulative gain or nDCG@k for retrieval, or valid JavaScript Object Notation, JSON, rate for tool arguments) tell you which stage broke. End-to-end task pass rate tells you whether the user actually got a correct, safe outcome.

Deterministic checks belong at the bottom of the pyramid because they are fast, cheap, and noise-free: exact citations, JSON schema validation, numeric tolerance checks, or unit tests. When outputs are open-ended prose, a written labeling rubric (defining exact pass/fail criteria with positive and negative examples) keeps human graders and LLM judges aligned.

LLM-as-a-judge is convenient yet carries known biases: position bias (preferring the first option in pairwise comparison), verbosity bias (rewarding longer answers), and self-preference bias. Calibrating any judge against a human-labeled subset catches drift before bad scores steer engineering work.

Techniques like ReAct (interleaving reasoning steps with tool observations) and Self-Consistency (sampling multiple reasoning paths and taking the majority answer) raise task pass rate at the cost of extra tokens and latency. Only an offline harness tells you whether the gain justifies the extra compute.

## Do

Build a 20-query labeled evaluation set (saved as local JSON or JSON Lines, JSONL) for either your Lesson 4.2 local retrieval-augmented generation (RAG) corpus or a small deterministic agent task. Write a plain Python evaluation runner that executes the dataset in one command and reports: (1) `Recall@k`; (2) `MRR`; (3) one end-to-end task-level pass rate (for example, exact required-fact match, valid citation check, or deterministic tool-output match); and (4) a short written labeling rule explaining what counts as relevant and what counts as a task pass, plus a failure breakdown of the missed queries.

Acceptance checks:

1. Your dataset contains exactly 20 distinct labeled queries (including at least 4 hard or negative/edge-case queries) with documented labeling rules.
2. One local Python command runs all 20 queries deterministically and prints `Recall@k`, `MRR`, and task-level pass rate.
3. Your written failure breakdown classifies at least 3 failed or lowest-scoring queries into concrete buckets (retrieval miss, bad chunk, formatting/citation error, or reasoning error).

## Socratic checks

1. Why should an evaluation harness report both retrieval metrics (`Recall@k`, `MRR`) and end-to-end task pass rate instead of only one combined number?
2. What two biases make an uncalibrated LLM-as-a-judge unreliable when comparing a short terse answer against a long verbose answer?
3. In your 20-query evaluation harness, if one change raises `Recall@3` from `0.75` to `0.90` while task pass rate stays flat at `0.60`, where do you predict the remaining bottleneck sits?
4. Suppose you add Self-Consistency (sampling 5 reasoning paths and taking a majority vote) to a task with a 1.2-second base latency. What do you predict happens to token cost, parallel versus sequential latency, and variance on multi-step queries?
5. Why can optimizing a prompt repeatedly against the exact same 20-query set produce a rising offline score while production accuracy gets worse?

## Done when

1. Your 20-query dataset, labeling rule, evaluation script, and failure breakdown pass all three acceptance checks.
2. Running your harness script produces reproducible `Recall@k`, `MRR`, and task pass rate numbers in one command.
3. Teach-back: explain without notes why deterministic checks beat LLM judges where applicable, how to write an unambiguous labeling rule, and how to prevent overfitting an evaluation set.

## Next

Continue to [Lesson 4.4: Agents and MCP](04-agents-and-mcp.md).
