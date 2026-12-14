# Lab 03: Byte-Pair Encoding (BPE) Tokenizer

## Predict before you run

Suppose you train a character-level BPE (byte-pair encoding) tokenizer on a short English paragraph with a target vocabulary size of 60, and then encode a sentence containing an unseen symbol like `@` or `7`. Will `decode(encode(text, merges))` still recover the exact original string, and will the token count shrink compared to raw characters? Write down your prediction before running the trace.

## The mechanism

BPE starts by splitting training text into individual characters. On every step, it counts all adjacent token pairs and merges the most frequent pair into a single new symbol (breaking frequency ties lexicographically for deterministic results):

```
  "l o w _ l o w e r"  -->  most frequent pair ('l', 'o')  -->  "lo w _ lo w e r"
```

At encode time, the tokenizer replays the exact ordered list of learned merges from first to last. Because base characters are never dropped, any character that never appeared during training stays intact as a single-character token.

## Run

```bash
# Run the trace
make lab-03
# or directly:
python3 labs/03-tokenizer/cmd/main.py

# Run unit tests
python3 -m unittest labs/03-tokenizer/test_lab.py
```

## Socratic checks

1. Why does BPE replay merges in the exact order they were learned instead of greedily matching the longest token in the vocabulary?
2. What happens if two adjacent pairs have the exact same frequency and you do not specify a tie-breaking rule?
3. Why does an unseen character still survive `decode(encode(text, merges))` without throwing an unknown-token error?
4. If you increase `vocab_size` from 1,000 to 100,000, what improves during inference and what gets more expensive in GPU memory?
5. Why do production tokenizers like GPT-2 and Llama run BPE over raw UTF-8 bytes (starting from 256 base tokens) instead of Unicode code points?

## Done when

- `python3 -m unittest labs/03-tokenizer/test_lab.py` passes all checks.
- You can trace two consecutive BPE merges by hand on a short repeated string.
- You have logged your verified level on `research-tokenizer` via `tutor/tutor.py`.
