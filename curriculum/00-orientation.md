# Orientation: how to use this curriculum

This curriculum is a reading and building plan for software engineers who write code every day but do not yet have production AI (artificial intelligence) systems experience. Every link points to a primary source: a university course, an open textbook, an engineering paper, or a readable reference engine.

## Warning: choose one pillar first

Do not try to study all five pillars in parallel. The full spine takes 12 to 18 months if you complete the real university assignments (MIT 6.5840 alone is 120 to 200 hours; CMU 15-445 is around 100 hours; Stanford CS336 has 19 lectures and five minimal-scaffolding assignments).

Pick **one** pillar that matches the bottleneck in your current work, finish its lab, reach level 4/5 with the Socratic tutor, and complete one capstone or primary course milestone before opening a second pillar. Breadth without working code fades in two weeks.

## The core rule

Every study block follows one loop:

```
  1. One primary source   ->   2. One build   ->   3. One teach-back
```

- **One primary source:** Open one lecture, one textbook chapter, or one paper. Do not open ten browser tabs of blog summaries.
- **One build:** Write code that reproduces the mechanism, breaks it on purpose, and verifies the fix with tests.
- **One teach-back:** Close your notes and explain the mechanism aloud or inside `tutor/tutor.py`. If you cannot derive why a failure happens from first principles, you have not learned it yet.

## Reading versus building

Condensed video tracks and summary threads build vocabulary. You learn to recognize words like Raft, PagedAttention, BPE (byte-pair encoding), or nDCG (normalized discounted cumulative gain) in a meeting, yet you still hesitate when a system breaks at 2 a.m.

Building changes what sticks. Reading about tail latency tells you that slow shards hurt p99 (the 99th percentile latency). Simulating 100 shards and watching p99 jump 50x while each individual shard is still 99% fast builds an instinct you keep. Reading about Raft is not Raft.

## A 12-week cadence

Aim for 6 to 8 focused hours per week on a single pillar:

| Weeks | Focus | Output |
| --- | --- | --- |
| Weeks 1-2 | Diagnostic, orientation, first two primary sources, repo lab | Passing lab tests, trace output, level 2-3 in tutor |
| Weeks 3-6 | Core lectures and papers from the pillar sequence | Running notes, level 4 in tutor, spaced reviews passed |
| Weeks 7-10 | Capstone build or university assignment (see [06-capstones.md](06-capstones.md)) | Working implementation with your own test cases |
| Weeks 11-12 | Hard edge cases, spaced review, and final teach-back | Level 4-5 in tutor, written failure-mode summary |

This 12-week cadence is a first pass through one pillar, not the full university assignment sequence. The 12 to 18 month estimate above assumes you complete the real course labs and capstones, not only this repository's small lab.

A single typical week looks like this:

- **2 hours:** Read one primary source with pen and paper. Write down every assumption the authors make.
- **3 hours:** Build or extend the code mechanism and run its tests.
- **1 hour:** Predict what happens when you change one parameter, then check the output.
- **1 hour:** Run a Socratic tutor session (`make tutor`) and log your level with evidence.

## What to do when you get stuck

1. **Shrink the input.** If a distributed algorithm, tokenizer, or gradient check fails, test it on 2 nodes, 6 characters, or a 1-hidden-unit network by hand.
2. **State the exact invariant that broke.** Do not say "it does not work." Say "the numerical gradient at `w1.h0.0` is `0.142` while my analytical gradient is `-0.142`."
3. **Go back to the primary source.** Re-read the exact section or equation instead of hunting for a third-party summary.
4. **Use the tutor to isolate the gap.** Run `python3 tutor/tutor.py session` and let it ask narrower questions until the missing link shows up.
5. **Log honestly.** If you miss a review question two weeks later, drop your recorded level and revisit the mechanism.

## Next step

The five tracks follow the same public five-track map as Fanout: **System design**, **Inference engineering**, **AI research**, **AI engineering**, and **Advanced ML math** (see [docs/fanout-map.md](../docs/fanout-map.md)). You can also explore the eight browser-based [Interactive labs](https://labs.zahranm.dev/curriculum/interactive/) alongside the Python labs.

Run `make test` to verify your local Python environment, run `python3 tutor/tutor.py diagnostic` to gauge where you stand across all five pillars, and then pick one pillar from [curriculum/README.md](README.md).
