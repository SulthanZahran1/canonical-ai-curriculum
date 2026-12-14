# Lesson 3.3: Post-training and reasoning RL

## Why this lesson

A pretrained language model only predicts the next token from web text; left untouched, it completes a user question with more questions instead of answering it, follows unsafe instructions, or stops short on multi-step reasoning. Post-training shapes that base model into an instruction-following or reasoning system.

When post-training goes wrong, models exhibit reward hacking: they produce long, confident, sycophantic responses that score high on a flawed reward model while failing real user tasks. Understanding supervised fine-tuning (SFT), parameter-efficient adapters, preference optimization, and verifiable reinforcement learning (RL) lets you diagnose alignment failures instead of blindly running more epochs.

## Read

- [Stanford CS336: Language Modeling from Scratch](https://cs336.stanford.edu/), Lectures 15 to 17 (alignment, SFT, preference optimization, and reasoning RL).
  Read for: the mechanics of SFT, direct preference optimization (DPO), and group relative policy optimization (GRPO) with verifiable rewards.
- [Hugging Face Agents Course](https://huggingface.co/learn/agents-course) (Training Agents materials) and the primary sources for low-rank adaptation (LoRA), quantized LoRA (QLoRA), DPO, and GRPO referenced in CS336.
  Read for: how frozen base weights plus low-rank adapters cut fine-tuning memory, and how pairwise preference losses compare to outcome-verified RL.

## The mechanism

```text
  Pretrained Base Model
         |
         v
  [ 1. SFT ]         Cross-entropy on curated (prompt, ideal_response) pairs
         |           (optionally with LoRA: W_eff = W_frozen + (B @ A) * alpha/r)
         v
  [ 2. Preference ]  DPO on (prompt, chosen, rejected) pairs:
         |           raise log-prob margin of chosen over rejected vs ref model
         v
  [ 3. Verifier RL ] GRPO on tasks with automatic checks (code tests, math):
                     sample G rollouts -> score with verifier -> normalize
                     advantage within the group -> update policy with KL penalty
```

SFT teaches format, tone, and instruction following by running standard next-token cross-entropy loss on curated prompt-response demonstrations, masking out the loss on prompt tokens so the model learns only the assistant reply. When full fine-tuning exceeds graphics processing unit (GPU) memory, LoRA freezes the base weight matrix `W` and trains two small low-rank matrices `A` and `B` of rank `r`, shrinking optimizer states by orders of magnitude. QLoRA quantizes the frozen base weights (for example to 4-bit) while training higher-precision LoRA adapters.

SFT alone struggles to distinguish a good answer from a plausible-looking bad answer. Preference optimization trains on pairs `(chosen, rejected)` for the same prompt. DPO removes the separate reward model needed in classic RL from human feedback by optimizing a closed-form objective that increases the log-probability ratio of `chosen` over `rejected` relative to a frozen reference policy.

For domains with objective checks such as unit-tested code or exact math answers, reasoning RL uses a deterministic verifier instead of a learned reward model. GRPO samples a group of `G` candidate responses for each prompt, grades each response with the verifier, computes each rollout's advantage relative to the group mean, and updates the policy while applying a Kullback-Leibler (KL) divergence penalty so the policy does not drift into degenerate text.

Every RL loop can be gamed if the reward signal has shortcuts. Length bias, formatting tricks, or overfitting to a small pool of verifier tests raise training reward while degrading held-out accuracy.

## Do

Write a one-page post-training plan (45 to 60 minutes) for a small open model (for example, 3B to 8B parameters) targeting one concrete domain (such as Python bug fixing or structured JavaScript Object Notation, JSON, extraction). Include four explicit sections:

1. **SFT dataset:** structure, size estimate, and the exact prompt-loss masking rule.
2. **Stage 2 optimization:** whether you use DPO preference pairs or GRPO with a deterministic verifier, and why that signal fits your domain.
3. **Failure mode:** one concrete alignment failure (such as length hacking or overfitting weak tests) that your stage 2 signal invites.
4. **Anti-hacking evaluation:** a held-out evaluation suite that directly detects reward hacking before deployment.

Acceptance checks:

1. Your plan clearly separates stage 1 (SFT format and baseline behavior) from stage 2 (preference or verifier optimization) and states whether LoRA/QLoRA or full fine-tuning fits your memory budget.
2. Your chosen reward or preference signal names the exact failure mode it invites (such as verbose fluff or exploiting weak unit tests).
3. Your evaluation includes both in-domain held-out tasks and a regression check (such as length distribution or general capability checks) that flags reward hacking before deployment.

## Socratic checks

1. During SFT, why do we mask out the cross-entropy loss on user prompt tokens and compute loss only on assistant response tokens?
2. How does LoRA reduce optimizer-state memory compared to full fine-tuning of a base weight matrix `W` of shape `[4096, 4096]`?
3. Suppose a base weight matrix has shape `[4096, 4096]` and you attach a rank `r = 16` LoRA adapter (`A` of `[16, 4096]` and `B` of `[4096, 16]`). Roughly what fraction of the original parameter count are the trainable LoRA parameters?
4. In a GRPO training run with a weak unit-test verifier (only 2 hard-coded test cases per coding problem), what behavior do you predict the model's rollouts will converge toward as training reward climbs?
5. Why does removing the KL divergence penalty against the reference policy often cause high training reward paired with broken, unreadable outputs on new prompts?

## Done when

1. Your one-page post-training plan passes all three acceptance checks.
2. You can compute trainable parameter counts for a LoRA adapter on a given linear layer without notes.
3. Teach-back: explain without notes the difference between SFT, DPO, and verifier-based GRPO, and give one concrete example of reward hacking and how to detect it.

## Next

Continue to [Lesson 3.4: Data and evaluation](04-data-and-evaluation.md).
