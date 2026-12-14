# Pillar 3: AI research

## Why this exists

Calling a hosted model API (application programming interface) hides every decision that determines how a model behaves: how raw text turns into token IDs, how gradients move across thousands of GPUs (graphics processing units), how data filtering shapes quality, and how post-training turns a next-token predictor into a helpful assistant.

This pillar strips away wrapper libraries so you build language modeling pieces from scratch. You start with a tokenizer on a single CPU (central processing unit), move through transformer blocks, optimizers, and scaling laws, and finish by reading how frontier clusters survive hundreds of hardware failures during a training run.

## The sequence

| Step | Source | Focus |
| --- | --- | --- |
| 1 | Andrej Karpathy, *Neural Networks: Zero to Hero* | Backpropagation, character models, tokenizers, and building a small GPT from scratch |
| 2 | Stanford CS336: Language Modeling from Scratch (Spring 2026) | 19 lectures and 5 assignments: tokenizer, transformer, optimizer, Triton FlashAttention-2, distributed training, scaling laws, data filtering and deduplication, supervised fine-tuning (SFT), direct preference optimization (DPO), reasoning reinforcement learning (RL) |
| 3 | CMU 10-414/714: Deep Learning Systems + Harvard MLSysBook TinyTorch | Automatic differentiation, Needle framework assignments, and 20 build-it-yourself TinyTorch modules |
| 4 | Hugging Face, *The Ultra-Scale Playbook* | 4,000+ scaling experiments, 5D parallelism, activation recomputation, fully sharded data parallel (FSDP / ZeRO-3), tensor, sequence, and pipeline parallelism |
| 5 | Meta, *The Llama 3 Herd of Models* | 16,384 H100 GPUs, three-layer Clos RoCE (RDMA over Converged Ethernet) network, 466 hardware interruptions in 54 days |
| 6 | Apple, *Apple Intelligence Foundation Language Models* | AXLearn/JAX, 4D parallelism, personally identifiable information (PII) and quality filtering, Private Cloud Compute, on-device low-rank adaptation (LoRA) |

## Lesson sequence

1. [Lesson 3.1: Tokenization and transformers](lessons/03-research/01-tokenization-and-transformers.md) - Byte-pair encoding merge order, vocabulary trade-offs, and from-scratch transformer blocks.
2. [Lesson 3.2: Pretraining and scaling](lessons/03-research/02-pretraining-and-scaling.md) - Mixed-precision training memory, 5D parallelism, activation recomputation, and scaling laws.
3. [Lesson 3.3: Post-training and reasoning RL](lessons/03-research/03-post-training-and-reasoning-rl.md) - SFT, LoRA/QLoRA, DPO, verifier-based GRPO, and catching reward hacking.
4. [Lesson 3.4: Data and evaluation](lessons/03-research/04-data-and-evaluation.md) - Deduplication, quality filtering, false-positive audits, and benchmark decontamination.

## The mechanism

```
  Raw text     -->  [ BPE Tokenizer ]  -->  Token IDs [412, 89, 1024]
                          |
                          v
               [ Transformer Blocks ]  -->  Logits  -->  Cross-Entropy Loss
                          |                                      |
                          +<----- Optimizer + Parallelism <------+

  BPE merge rule: repeatedly merge the most frequent adjacent token pair
  (with deterministic tie-breaking) until the target vocabulary size is met.
```

A language model never reads letters or words directly; it reads integers produced by a tokenizer. Byte-pair encoding (BPE) starts from individual characters or bytes and iteratively merges the most frequent adjacent pair into a new symbol. That merge table controls sequence length, arithmetic behavior, multilingual efficiency, and how many tokens fit inside a context window. Once text becomes token IDs, the transformer applies embeddings, attention, feed-forward layers, and loss computation at whatever scale of data and model parallelism your cluster supports.

## Build

Lab: [labs/03-tokenizer/README.md](../labs/03-tokenizer/README.md) | Interactive companions: [Tokenizer and context](https://labs.zahranm.dev/curriculum/interactive/tokenizer-context/) and [Sampling playground](https://labs.zahranm.dev/curriculum/interactive/sampling-playground/) (in [Interactive labs](https://labs.zahranm.dev/curriculum/interactive/))

Command:

```bash
make lab-03
```

Acceptance criteria:

1. `python3 -m unittest labs/03-tokenizer/test_lab.py` passes all tests, confirming exact round-trip decoding, shorter token counts after training, deterministic merge order, and preservation of unseen characters.
2. Running `make lab-03` prints the learned merges, the before-and-after token counts on the built-in corpus, and a passing round-trip check.
3. You can trace by hand how changing a single tie-break rule alters the learned merge list and encoded tokens.

## Socratic checks

Answer each question without looking at your notes.

1. Why does a BPE tokenizer store an ordered list of merges instead of just an unordered vocabulary set?
2. What happens when `encode` encounters a character that never appeared in the training corpus, and why does round-trip decoding still succeed?
3. If you double the vocabulary size of a tokenizer, what happens to average sequence length during inference, and what happens to the size of the embedding matrix?
4. During distributed training, why does activation recomputation (gradient checkpointing) trade extra compute for lower GPU memory?
5. In the Llama 3 training run across 16,384 H100 GPUs, 466 hardware interruptions happened in 54 days. Why does a synchronous training job need fast checkpointing and automated node replacement?
6. Suppose you train a BPE tokenizer on English code and prose, then use it on a non-Latin language with little representation in the training corpus. What happens to tokens per word and effective context window length?

## Done when

1. All tests in `labs/03-tokenizer/test_lab.py` pass and you can implement BPE encode and decode from memory.
2. You reach level 4/5 on `research-tokenizer` in `tutor/tutor.py` across at least two independent checks.
3. You have completed Stanford CS336 Assignment 1 (or an equivalent transformer-from-scratch training loop without importing a pretrained model).

## Sources

- [Stanford CS336: Language Modeling from Scratch](https://cs336.stanford.edu/) - Free course materials (optional cloud GPUs paid)
- [Hugging Face: The Ultra-Scale Playbook](https://huggingface.co/spaces/nanotron/ultrascale-playbook) - Free online
- [CMU 10-414/714: Deep Learning Systems](https://dlsyscourse.org/) - Free
- [Harvard MLSysBook TinyTorch](https://mlsysbook.ai/tinytorch/) - Free
- [Andrej Karpathy: Neural Networks: Zero to Hero](https://karpathy.ai/zero-to-hero.html) - Free
- [Meta: The Llama 3 Herd of Models](https://arxiv.org/abs/2407.21783) - Free paper
- [Apple Intelligence Foundation Language Models](https://arxiv.org/abs/2408.00118) - Free paper
