# Labs

Five small, runnable Python 3.11 labs, one for each pillar of `canonical-ai-curriculum`. Every lab uses only the Python standard library and runs on a laptop CPU with no network access.

## Structure

Each lab directory follows the same layout:

- `README.md` - prediction prompt, mechanism overview, run command, five Socratic checks, and completion criteria
- `lab.py` - minimal, readable core implementation
- `test_lab.py` - unit tests covering invariants and edge cases
- `cmd/main.py` - runnable trace printing a compact table

## Lab index

| Lab | Pillar | Mechanism | Trace command |
| --- | --- | --- | --- |
| [01-tail-latency](01-tail-latency/README.md) | Systems | Fan-out tail latency amplification across shards | `make lab-01` |
| [02-kv-cache](02-kv-cache/README.md) | Inference | KV cache sizing and H100 memory-bandwidth roofline | `make lab-02` |
| [03-tokenizer](03-tokenizer/README.md) | Research | Character-level BPE training, encoding, and decoding | `make lab-03` |
| [04-retrieval-eval](04-retrieval-eval/README.md) | AI engineering | BM25 ranking evaluated with Recall@k, MRR, and nDCG@k | `make lab-04` |
| [05-gradient-check](05-gradient-check/README.md) | Math | Analytical backpropagation verified by finite differences | `make lab-05` |

Run all lab tests at once:

```bash
python3 -m unittest discover -s labs -p 'test_*.py'
```
