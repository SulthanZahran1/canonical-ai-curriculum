# Pillar 4: AI engineering

## Why this exists

Most application teams do not pretrain frontier models; they build products around existing ones using retrieval, tools, structured prompts, and guardrails. Without an evaluation harness, teams swap models, rewrite prompts, and tweak chunk sizes by guesswork while shipping regressions to users.

This pillar treats retrieval-augmented generation (RAG) and agent workflows as measurable engineering systems. You learn how inverted indexes and Best Matching 25 (BM25) scoring work, how to measure ranking quality before touching a model, and when a simple workflow beats an autonomous agent loop.

## The sequence

| Step | Source | Focus |
| --- | --- | --- |
| 1 | Manning et al., *Introduction to Information Retrieval* | Inverted indexes, term frequency, inverse document frequency, BM25 ranking, and evaluation metrics |
| 2 | Chip Huyen, *AI Engineering* (O'Reilly, 2025) | Evaluation-driven development, RAG, finetuning, dataset engineering, inference optimization, and agents |
| 3 | Anthropic, *Building Effective Agents* and *Contextual Retrieval* | Composable agent patterns, tool interfaces, hybrid lexical + embedding retrieval, and contextual chunk headers |
| 4 | Hugging Face Learn suite | Large Language Model (LLM) course, Agents course, Model Context Protocol (MCP) course, and Context Engineering / Nano Harness |
| 5 | *Designing Data-Intensive Applications*, 2nd edition | Vector indexes, sync engines, and production data pipelines behind retrieval |
| 6 | Foundational papers | RAG (Lewis et al., 2020), Self-Consistency, ReAct, and Let's Verify Step by Step |

## Lesson sequence

1. [Lesson 4.1: Retrieval and BM25](lessons/04-ai-engineering/01-retrieval-and-bm25.md) - Inverted indexes, IDF, BM25 length normalization, and isolating retrieval misses.
2. [Lesson 4.2: RAG and context](lessons/04-ai-engineering/02-rag-and-context.md) - Chunking boundaries, contextual headers, and grounded context assembly.
3. [Lesson 4.3: Evaluation harness](lessons/04-ai-engineering/03-evaluation-harness.md) - Labeled query sets, Recall@k, MRR, task pass rates, and judge calibration.
4. [Lesson 4.4: Agents and MCP](lessons/04-ai-engineering/04-agents-and-mcp.md) - Fixed workflows versus bounded tool-calling agents and Model Context Protocol interfaces.

## The mechanism

```
  Query ---> [ Retriever (BM25 / Hybrid) ] ---> Ranked Doc IDs [d4, d1, d7, ...]
                                                       |
                                                       v
             Labeled Relevant Set  ---> [ Offline Eval Harness ]
                                        - Recall@k : did we find the right docs?
                                        - MRR      : how high is the first hit?
                                        - nDCG@k   : are hits ranked near the top?
```

Retrieval quality is an evaluation problem before it is a model problem. If the retriever puts the right passage at rank 12 while your prompt only includes the top 3 passages, a larger language model cannot fix the missing evidence. Measuring Recall@k, mean reciprocal rank (MRR), and normalized discounted cumulative gain (nDCG@k) on a small labeled query set separates retriever failures from generation failures. Once that baseline is locked in code, you can test chunking changes, contextual headers, or hybrid search and keep only what moves the numbers.

## Build

Lab: [labs/04-retrieval-eval/README.md](../labs/04-retrieval-eval/README.md) | Interactive companions: [RAG chunking and retrieval](https://labs.zahranm.dev/curriculum/interactive/rag-chunking/), [Agent control room](https://labs.zahranm.dev/curriculum/interactive/agent-control-room/), and [Eval confidence](https://labs.zahranm.dev/curriculum/interactive/eval-confidence/) (in [Interactive labs](https://labs.zahranm.dev/curriculum/interactive/))

Command:

```bash
make lab-04
```

Acceptance criteria:

1. `python3 -m unittest labs/04-retrieval-eval/test_lab.py` passes all tests, including exact-term ranking, hand-verified Recall@k, MRR, and nDCG@k scores, empty queries, and `k` larger than the ranked list.
2. Running `make lab-04` prints BM25 metrics alongside a simple keyword-overlap baseline across five labeled queries.
3. You can point to one query where BM25 beats raw keyword overlap and explain why term frequency saturation and document length normalization changed the rank.

## Socratic checks

Answer each question without looking at your notes.

1. A RAG chatbot answers a user question incorrectly. How do you tell whether the retriever missed the document or the generator misread a retrieved document?
2. Why does raw term-frequency counting unfairly favor long documents over short, focused documents?
3. What is the difference between what Recall@5 measures and what MRR measures?
4. Suppose a system returns the single relevant document at rank 2 instead of rank 1. What happens to Recall@3, MRR, and nDCG@3?
5. Why can adding a short document-level summary header to each chunk (contextual retrieval) rescue queries that fail under plain chunking?
6. When should you build a fixed multi-step workflow instead of an open-ended tool-calling agent loop?

## Done when

1. All tests in `labs/04-retrieval-eval/test_lab.py` pass and you can compute Recall@k, MRR, and nDCG@k by hand on a 3-document example.
2. You reach level 4/5 on `engineering-retrieval` in `tutor/tutor.py` across at least two independent checks.
3. You have built an evaluated retrieval or agent workflow (such as the Hugging Face Agents course project or a labeled RAG evaluation harness over your own corpus).

## Sources

- [Chip Huyen: AI Engineering (O'Reilly, 2025)](https://www.oreilly.com/library/view/ai-engineering/9781098166298/) - Paid book
- [Anthropic: Building Effective Agents](https://www.anthropic.com/research/building-effective-agents) - Free
- [Anthropic: Contextual Retrieval](https://www.anthropic.com/news/contextual-retrieval) - Free
- [Hugging Face LLM Course](https://huggingface.co/learn/llm-course) - Free (72-96 hours for 12 chapters)
- [Hugging Face Agents Course](https://huggingface.co/learn/agents-course) - Free (optional GPU credits paid)
- [Hugging Face MCP Course](https://huggingface.co/learn/mcp-course) - Free
- [Hugging Face Context Engineering Course](https://huggingface.co/learn/context-course) - Free
- [Manning et al.: Introduction to Information Retrieval](https://nlp.stanford.edu/IR-book/) - Free online
- [RAG: Retrieval-Augmented Generation (Lewis et al., 2020)](https://arxiv.org/abs/2005.11401) - Free paper
- [Designing Data-Intensive Applications, 2nd edition](https://dataintensive.net/) - Paid book
