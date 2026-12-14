# Lesson 4.1: Retrieval and BM25

## Why this lesson

When a retrieval-augmented generation (RAG) feature gives a wrong answer, teams often blame the large language model (LLM) and swap in a more expensive model. Half the time, the retriever never placed the right document inside the top `k` context slots in the first place. No model can faithfully cite evidence it never saw.

Before touching vector databases or rerankers, you need a strong lexical baseline and offline ranking metrics. Best Matching 25 (BM25) over an inverted index is fast, inspectable, and hard to beat on exact identifiers, error codes, and technical jargon.

## Read

- [Manning et al.: Introduction to Information Retrieval](https://nlp.stanford.edu/IR-book/), chapters on term weighting, scoring, and evaluation in information retrieval.
  Read for: inverted indexes, inverse document frequency (IDF), BM25 saturation and length normalization, and ranked evaluation metrics.
- [Chip Huyen: AI Engineering](https://www.oreilly.com/library/view/ai-engineering/9781098166298/), retrieval chapter.
  Read for: how lexical search (BM25) compares to dense embeddings in production and why hybrid retrieval outperforms either alone.

## The mechanism

```text
  BM25(q, d) = sum_{t in q} IDF(t) * [ tf * (k1 + 1) ] / [ tf + k1 * (1 - b + b * dl / avgdl) ]

  IDF(t) : rare terms carry high weight; common words carry low weight
  k1     : term-frequency saturation (10 hits is not 10x better than 2 hits)
  b      : document length normalization (stops long noisy docs from winning)

  Offline Metrics:
    Recall@k = (relevant docs in top k) / (total relevant docs)
    MRR      = average of 1 / (rank of first relevant doc)
    nDCG@k   = DCG@k / IDCG@k  (rewards top ranks logarithmically)
```

Naive keyword counting breaks in two predictable ways. First, it treats a common word like `system` the same as a rare identifier like `pagedattention`. Second, a long, rambling document that repeats words ten times outscores a short, focused document that directly answers the query.

BM25 fixes both bugs with three pieces. IDF down-weights terms that appear across most documents in the corpus. The saturation parameter `k1` (commonly `1.2` to `1.5`) flattens term frequency so repeating a word ten times yields diminishing returns. The length parameter `b` (commonly `0.75`) penalizes documents whose length `dl` exceeds the corpus average `avgdl`.

Offline ranking metrics isolate retriever behavior from generation. Recall@k checks whether the right documents even reach the prompt window. Mean reciprocal rank (MRR) measures how close to rank 1 the first relevant document lands. Normalized discounted cumulative gain (nDCG@k) evaluates the full ordering of top-k results, rewarding relevant hits near the top and normalizing against the ideal ranking.

Where BM25 fails is vocabulary mismatch: if a user asks for "memory crash" and the document only says "out-of-memory error," exact token overlap misses the match unless you expand queries or fuse BM25 with dense embeddings.

## Do

Run `make lab-04` (from [labs/04-retrieval-eval/README.md](../../../labs/04-retrieval-eval/README.md)) and record the side-by-side metrics comparing keyword overlap against BM25.

Next, spend 30 to 45 minutes inspecting the six documents in `labs/04-retrieval-eval/cmd/main.py` and writing a short failure analysis note (without permanently altering the committed lab tests):

1. Design one new labeled query over that corpus where BM25 fails to place the gold document at rank 1.
2. Call `bm25_rank` from `labs/04-retrieval-eval/lab.py` on your query in Python and record the ranked document IDs and raw scores.
3. Classify whether the failure is vocabulary mismatch, chunking, or ranking (`k1` / `b`), quoting the exact query and document tokens.

Acceptance checks:

1. Your artifact includes the `make lab-04` benchmark table and passing output from `python3 -m unittest labs/04-retrieval-eval/test_lab.py`.
2. Your added query has a clear gold document ID from the corpus and produces a recorded BM25 top-k ranking where the gold doc misses rank 1 (or misses top 3).
3. Your failure analysis explicitly distinguishes vocabulary mismatch from chunking and ranking, supported by the exact query tokens and document tokens.

## Socratic checks

1. Why does raw keyword counting let a long, unfocused document beat a short, precise answer?
2. What changes in BM25 scoring when you set `b = 0.0` instead of `b = 0.75`?
3. In `labs/04-retrieval-eval`, why does keyword counting get `Recall@2 = 1.000` yet only `MRR = 0.600` on the built-in five queries while BM25 gets `1.000` on both?
4. Suppose a single relevant document drops from rank 1 to rank 3 in a top-3 retrieval result. What exact values do you predict for `Recall@3` and `MRR` on that query?
5. If BM25 misses a user query that uses a synonym ("OOM" versus "out of memory"), why will tuning `k1` and `b` never fix that miss?

## Done when

1. Your `make lab-04` trace, failing BM25 query, and root-cause failure classification pass all three acceptance checks.
2. All unit tests in `labs/04-retrieval-eval/test_lab.py` pass locally.
3. Teach-back: explain IDF, term-frequency saturation, and length normalization from memory, and compute Recall@3 and MRR by hand on a three-document ranking.

## Next

Continue to [Lesson 4.2: RAG and context](02-rag-and-context.md).
