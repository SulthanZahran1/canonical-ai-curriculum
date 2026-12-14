# Lab 04: BM25 Retrieval and Offline Evaluation

## Predict before you run

Suppose you compare a raw keyword-count baseline against Best Matching 25 (BM25) on five technical queries over a small corpus where one long, noisy document repeats common words many times. Which retriever will score higher on mean reciprocal rank (MRR) and normalized discounted cumulative gain (nDCG@3), and why? Write down your prediction before running the trace.

## The mechanism

Raw keyword overlap treats every word equally and rewards long documents that mention a word ten times. BM25 corrects both flaws:

```
  score(q, d) = sum_{t in q} IDF(t) * [ tf * (k1 + 1) ] / [ tf + k1 * (1 - b + b * dl / avgdl) ]
```

- **Inverse document frequency (IDF):** Rare, specific query terms weigh much more than common terms.
- **Term frequency saturation (`k1`):** Seeing a term 10 times is not 10x better than seeing it twice.
- **Length normalization (`b`):** Short, focused documents are not buried by long, rambling documents.

Offline evaluation locks retrieval quality to numbers before you ever touch a prompt: **Recall@k** checks whether relevant docs enter the top `k`, **MRR** measures how high the first relevant hit ranks, and **nDCG@k** rewards placing relevant docs near rank 1 with logarithmic discounting.

## Run

```bash
# Run the side-by-side benchmark table
make lab-04
# or directly:
python3 labs/04-retrieval-eval/cmd/main.py

# Run unit tests
python3 -m unittest labs/04-retrieval-eval/test_lab.py
```

## Socratic checks

1. Why does a rare term like `pagedattention` get a higher IDF weight than a common term like `system`?
2. What happens to BM25 length normalization if you set `b = 0.0` versus `b = 1.0`?
3. Two retrievers both achieve Recall@3 = 1.0 on a query with one relevant document, yet one gets MRR = 1.0 and the other gets MRR = 0.33. What changed?
4. Why does nDCG@k divide DCG by IDCG (ideal discounted cumulative gain)?
5. When building a retrieval-augmented generation (RAG) app, why should you measure BM25 Recall@k before spending money on a larger language model?

## Done when

- `python3 -m unittest labs/04-retrieval-eval/test_lab.py` passes all checks.
- You can compute Recall@3, MRR, and nDCG@3 by hand on a 3-document ranked list.
- You have logged your verified level on `engineering-retrieval` via `tutor/tutor.py`.
