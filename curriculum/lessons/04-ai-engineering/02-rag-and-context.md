# Lesson 4.2: RAG and context

## Why this lesson

Retrieval-augmented generation (RAG) breaks far more often from bad chunking and context assembly than from weak generation models. Slice a document at arbitrary character boundaries and a paragraph loses its title, subject, and date: a chunk saying "revenue grew 3% over the prior quarter" cannot match a query for "Company X Q2 2024 growth" because the header got severed two chunks earlier.

Stuffing too many low-relevance chunks into the prompt creates a second failure mode: higher latency, higher token cost, and distracted answers when contradictory or noisy passages crowd out the single relevant paragraph.

## Read

- [RAG: Retrieval-Augmented Generation (Lewis et al., 2020)](https://arxiv.org/abs/2005.11401).
  Read for: how combining non-parametric retrieved memory with parametric language model weights improves factual grounding and updatability.
- [Anthropic: Contextual Retrieval](https://www.anthropic.com/news/contextual-retrieval).
  Read for: how prepending a short document-level context header to each chunk before indexing improves both BM25 (Best Matching 25) and embedding retrieval.
- [Chip Huyen: AI Engineering](https://www.oreilly.com/library/view/ai-engineering/9781098166298/), RAG and context chapter.
  Read for: chunk size and overlap trade-offs, hybrid lexical plus dense search, reranking, and prompt context ordering.

## The mechanism

```text
  Documents (20 local files)
       |
       v
  [ Chunking Strategy ]  --> Strategy A: Fixed-window slices (loses headers)
       |                 --> Strategy B: Section/header-prefixed chunks
       v
  [ Index & Retrieve ]   --> BM25 / Hybrid top-k chunks
       |
       v
  [ Context Assembly ]   --> System rules + Top-k chunks with doc IDs + Query
       |
       v
  [ Generator / Answer ] --> Grounded answer citing chunk IDs (or abstain)
```

Chunking sets the unit of retrieval. Very small chunks (for example, one sentence) match narrow phrases cleanly yet lose surrounding caveats, units, and definitions. Very large chunks preserve context yet dilute BM25 length normalization and waste prompt token budget on irrelevant paragraphs.

Boundary loss is the most common chunking bug: splitting by raw character count separates a heading ("Pillar 2: Inference") from the bullet points under it. Contextual retrieval fixes this at index time by prepending a concise header (document title, section name, and one-sentence scope) to every chunk before computing BM25 statistics or embeddings. That restores the missing entities directly into the indexed text.

Context assembly determines how the generator uses retrieved chunks. Including explicit source IDs, deduplicating overlapping windows, keeping `k` tight enough to avoid noise, and instructing the system to abstain when evidence is absent turn retrieval hits into verifiable answers instead of hallucinations.

Separating retrieval metrics (Recall@3 over gold chunks) from answer inspection ensures you know whether a bad answer came from missing context or poor synthesis.

## Do

Build a tiny local RAG pipeline in plain Python (reusing `bm25_rank` from `labs/04-retrieval-eval/lab.py` or writing a small local script) over 20 short local Markdown documents (for example, the Markdown pages in this repository or 20 short local notes you write). Keep the corpus completely local. Implement two chunking strategies over the exact same 20 documents: (A) fixed 40-word sliding windows with no headers, and (B) section-aware chunks with the document title and section heading prepended to every chunk. Measure `Recall@3` on at least 5 labeled queries under both strategies, and produce one grounded answer (with cited chunk IDs) for the same question under each strategy.

Acceptance checks:

1. Both chunking strategies run locally on the exact same 20-document corpus with zero external paid APIs required.
2. Your benchmark table reports chunk counts and exact `Recall@3` for Strategy A versus Strategy B on the same labeled queries.
3. Your side-by-side answer comparison highlights at least one query where prepending the document/section header rescues a chunk that fixed-window chunking missed.

## Socratic checks

1. Why does severing a section heading from its body text during fixed-size chunking hurt BM25 recall?
2. What is the trade-off between choosing 50-word chunks versus 500-word chunks when your prompt budget allows only 1,500 tokens of retrieved context?
3. In your 20-document RAG exercise, suppose a query mentions the document's topic title plus a detail that only appears in paragraph 4. Which of your two chunking strategies do you predict scores higher on `Recall@3`, and why?
4. In your exercise, if you increase `k` from `Recall@3` to `Recall@10` on the same index, what do you predict happens to `Recall@k`, prompt token count, and noise ratio in the assembled context?
5. Why can a RAG pipeline with `Recall@3 = 1.0` still output a wrong answer, and how do you isolate that failure from a retrieval failure?

## Done when

1. Your local 20-document two-strategy RAG script, `Recall@3` table, and side-by-side answer comparison pass all three acceptance checks.
2. You can trace a failing RAG query back to either chunking, retrieval, or context assembly.
3. Teach-back: explain without notes how contextual retrieval fixes boundary loss and why increasing `k` is not a free lunch.

## Next

Continue to [Lesson 4.3: Evaluation harness](03-evaluation-harness.md).
