# Final mixed examination rubric

Run this exam only after all five modules reach target level (`4/5`, or `5/5` for full mastery). Ask one question at a time, give no hints, and grade strictly on causal reasoning rather than buzzwords.

## Part 1: One check per module

1. **Systems (`systems-tail`):** A fan-out search service queries 50 shards with a 2% per-shard slow tail. The team adds immediate retries with zero backoff and zero jitter whenever a shard exceeds 20 ms. Predict both the steady-state tail latency and what happens during a brief garbage-collection pause across 5 shards.
2. **Inference (`inference-kv`):** You serve a 32-layer, 8-KV-head, 128-head-dim model at 16-bit precision with 8,192-token context on a GPU that has 40 GiB left for KV cache after weights and activations. What is the hard ceiling on concurrent full-context sequences, and what happens to inter-token latency if a long 8,192-token prefill runs in the same batch as active decode requests without chunked prefill?
3. **Research (`research-tokenizer`):** Explain why a byte-level BPE tokenizer trained mostly on English code degrades both throughput and effective context length on non-Latin text, and describe how changing vocabulary size trades off sequence length against embedding matrix memory.
4. **AI Engineering (`engineering-retrieval`):** A team switches from BM25 to an uncalibrated dense retriever. Recall@10 goes from 0.80 to 0.84, while MRR drops from 0.72 to 0.48. Explain what changed in the ranking and why a top-3 RAG prompt could actually get worse despite higher Recall@10.
5. **Math (`math-gradients`):** You check your hand-written `backward` function against central finite differences with `eps = 1e-5`. All weights in layer 2 have relative error `< 1e-8`, while all weights in layer 1 have relative error `0.41`. What specific class of bug in the backward pass produces that exact pattern?

## Part 2: Integrative systems problem

6. **Cross-pillar synthesis:** You are designing a low-latency RAG assistant serving 200 concurrent users with a 4,096-token average context. Each user query fans out to 16 retrieval shards (BM25 + dense index) before calling an LLM inference pool.
   - Identify the top bottleneck in retrieval latency, the top bottleneck in LLM decode latency, and the memory limit on concurrent requests.
   - Propose one concrete measurement for each stage and one mitigation that does not cause a cascading overload under traffic spikes.

## Passing standard

- All five module questions answered accurately with concrete mechanisms (no hand-waving).
- Integrative problem correctly connects fan-out tail latency, retrieval ranking quality, KV cache capacity, and decode bandwidth.
- Any missed module drops one level in `tutor/progress.json` and returns to the Socratic loop before re-testing.
