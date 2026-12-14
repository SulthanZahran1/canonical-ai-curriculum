# Lab 02: KV Cache Sizing and Decode Roofline

## Predict before you run

Take a Llama-3-8B-like transformer with 32 layers, 8 key-value (KV) heads, head dimension 128, and 16-bit precision (2 bytes per element). How much GPU (graphics processing unit) memory does a single 8,192-token sequence consume in the KV cache, and how long does one decode step take at minimum on an H100 (3.35 TB/s memory bandwidth) with 16 GB of weights? Write down both numbers before running the trace.

## The mechanism

During autoregressive decoding, each layer caches the key (`K`) and value (`V`) vectors for every previous token so attention does not recompute them:

```
kv_cache_bytes = 2 * layers * kv_heads * head_dim * seq_len * batch * bytes_per_elem
decode_step_ms = (weight_bytes / bandwidth_bytes_per_s) * 1000
```

Memory grows linearly with sequence length and batch size. At small batch sizes, decode latency is set by how fast the GPU can stream model weights out of high-bandwidth memory (HBM), not by raw compute speed.

## Run

```bash
# Run the trace table
make lab-02
# or directly:
python3 labs/02-kv-cache/cmd/main.py

# Run unit tests
python3 -m unittest labs/02-kv-cache/test_lab.py
```

## Socratic checks

1. Why does the KV cache formula multiply by `2` at the start?
2. If you double the sequence length from 8,192 to 16,384 tokens at batch 32, what happens to KV cache memory and maximum batch size under a fixed GPU memory budget?
3. Why does grouped-query attention (8 KV heads instead of 32 query heads) shrink the KV cache by 4x?
4. At batch 1 on an H100, loading 16 GB of weights at 3.35 TB/s sets a ~4.8 ms floor per token. Why does moving from batch 1 to batch 8 barely increase step latency until compute saturates?
5. Why does `max_batch_for_budget` round down instead of rounding to the nearest integer?

## Done when

- `python3 -m unittest labs/02-kv-cache/test_lab.py` passes all checks.
- You can calculate the 1 GiB single-sequence cache size and the H100 decode floor by hand.
- You have logged your verified level on `inference-kv` via `tutor/tutor.py`.
