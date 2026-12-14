# Lesson 3.1: Tokenization and transformers

## Why this lesson

Engineers who only call hosted application programming interfaces (APIs) rarely see how raw strings turn into integer token IDs. Yet the tokenizer quietly sets sequence length, arithmetic quirks, multilingual cost, and the size of the embedding and output projection matrices. A poor tokenizer can double token counts on non-English text or code, cutting effective context length in half before a single attention head runs.

Inside the transformer block, every dimension connects directly back to those token IDs. Building a byte-pair encoding (BPE) tokenizer and tracing a transformer block from scratch removes the black-box mystery that wrapper libraries hide.

## Read

- [Stanford CS336: Language Modeling from Scratch](https://cs336.stanford.edu/), Lectures 1 to 4 and Assignment 1 specification.
  Read for: byte-level BPE training, pre-tokenization, token embeddings, RMSNorm (root mean square normalization), causal self-attention, and feed-forward layers.
- [Andrej Karpathy: Neural Networks: Zero to Hero](https://karpathy.ai/zero-to-hero.html), the GPT (generative pre-trained transformer) and tokenizer videos.
  Read for: a ground-up code walkthrough of BPE merges, attention masking, and next-token cross-entropy training with zero wrapper frameworks.

## The mechanism

```text
  Raw text   ---> [ BPE Merge Table (ordered) ] ---> Token IDs [t_0, ..., t_{S-1}]
                                                           |
                                                           v
  Embedding lookup: E[V, d_model]  --->  Tensor of shape [B, S, d_model]
                                                           |
                                                           v
  Transformer block (x L):
    x = x + CausalSelfAttention(Norm(x))
    x = x + FeedForward(Norm(x))
                                                           |
                                                           v
  LM head: W_out[d_model, V]       --->  Logits [B, S, V]
```

BPE begins with a base alphabet (individual characters in Lab 03, or the 256 raw 8-bit Unicode bytes in UTF-8 for production models) so every possible input string can be represented without unknown-token failures. During training, it counts all adjacent token pairs across the corpus, merges the most frequent pair into a new symbol using a deterministic tie-break rule, and repeats until reaching target vocabulary size `V`.

At encode time, BPE replays that exact ordered list of merges from earliest to latest. Because later merges depend on symbols created by earlier merges, changing the merge order or tie-break rule changes how the same string splits into tokens.

Each resulting token ID indexes a row of the embedding table of shape `[V, d_model]`, and at the end of the stack the language-modeling head projects `[B, S, d_model]` back to `[B, S, V]` logits. Raising `V` compresses text into shorter sequences `S` (saving quadratic attention work and key-value cache memory) while enlarging both the embedding matrix and final softmax projection linearly with `V`.

Inside each block, causal self-attention masks future positions (`j > i`) so token `i` predicts token `i + 1` using only past context. Residual connections carry gradients cleanly through deep stacks of blocks.

## Do

Run `make lab-03` (from [labs/03-tokenizer/README.md](../../../labs/03-tokenizer/README.md)) and confirm all unit tests pass with `python3 -m unittest labs/03-tokenizer/test_lab.py`.

Without using any pretrained model or tokenizer library, spend 30 to 45 minutes writing a crisp 30-line explanation (plus a small hand-worked trace on a repeated string) covering three points:

1. How BPE merge order determines the final token sequence on the same input string.
2. How raising vocabulary size `V` lowers average sequence length `S`.
3. How raising `V` increases parameter count and memory in the embedding table `V * d_model`.

Acceptance checks:

1. Your artifact includes the `make lab-03` trace output and passing test output from `labs/03-tokenizer/test_lab.py`.
2. Your worked string trace shows at least two consecutive merges and demonstrates that reversing the merge order changes the output tokens.
3. Your memory calculation computes exact embedding parameter counts for `d_model = 4,096` at `V = 32,000` versus `V = 128,000` in 16-bit floats (2 bytes per parameter).

## Socratic checks

1. Why does a BPE tokenizer store an ordered list of merge rules instead of only an unordered set of vocabulary strings?
2. Why do production models run BPE over 256 raw UTF-8 bytes instead of starting from Unicode code points?
3. In `labs/03-tokenizer`, if you encode a string containing a character that never appeared in the training corpus (such as `@`), what do you predict `decode(encode(text, merges))` returns?
4. In `labs/03-tokenizer`, suppose you raise `vocab_size` on the built-in corpus so more merges run. Do you predict the encoded token count stays flat, shrinks, or grows, and what happens to exact round-trip decoding?
5. Suppose a tokenizer trained on English code is evaluated on a non-Latin language with low corpus share. What happens to tokens per word, attention compute, and effective context window length?

## Done when

1. Your 30-line explanation, merge-order trace, and embedding memory comparison pass all three acceptance checks.
2. All unit tests in `labs/03-tokenizer/test_lab.py` pass locally.
3. Teach-back: trace two BPE merges by hand and explain the `V` versus `S` trade-off without looking at notes.

## Next

Continue to [Lesson 3.2: Pretraining and scaling](02-pretraining-and-scaling.md).
