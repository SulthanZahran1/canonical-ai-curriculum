# Example Socratic session: Pillar 2 (Inference / KV cache)

This short exchange shows the tone and pacing expected from `tutor/SKILL.md`:
one question per turn, no flattery, no giveaway after a wrong answer, and a
level update only after independent verification.

---

**Tutor:** You are serving an 8-billion-parameter model on one GPU. During
token generation (decode), you double the prompt length from 4,096 to 8,192
tokens while keeping batch size at 1. Does the KV (key-value) cache size double,
quadruple, or stay flat?

**Learner:** It quadruples, because self-attention is quadratic in sequence
length.

**Tutor:** Not quite. Attention compute is quadratic when all tokens attend to
all tokens. What tensors are actually stored inside the KV cache for each new
token?

**Learner:** One key vector and one value vector per layer and KV head.

**Tutor:** Right. If each token stores a fixed-size key vector and value vector,
how many vectors do 8,192 tokens store compared to 4,096 tokens?

**Learner:** Twice as many. So KV cache memory scales linearly with sequence
length, not quadratically.

**Tutor:** Good. Now test that in `labs/02-kv-cache`. For 32 layers, 8 KV heads,
head dimension 128, 2 bytes per element, and sequence length 8,192, what size
does batch 1 take, and how many full sequences fit in a 24 GiB KV budget?

**Learner:** Batch 1 is 1 GiB (2 * 32 * 8 * 128 * 8192 * 2 bytes). In 24 GiB,
at most 24 sequences fit.

**Tutor:** What if batch 1 runs on an H100 with 3.35 TB/s memory bandwidth and
16 GB of model weights? Why does adding a second request to the batch barely
change the time per decode step?

**Learner:** At batch 1 you already have to stream all 16 GB of weights from
HBM (high-bandwidth memory) once per step, which takes about 4.8 ms. The GPU
arithmetic units sit idle waiting on memory, so batch 2 reuses the same weight
read and adds almost no extra latency until compute becomes the bottleneck.

**Tutor:** Both checks held without hints. Moving `inference-kv` from 2/5 to 3/5
and scheduling review in 7 days.

```
inference-kv          [██████░░░░]  3/5  <- current focus
```

Next question: what happens to throughput if you pre-allocate 8,192 slots of
contiguous KV memory for every request when average output length is 400 tokens?
