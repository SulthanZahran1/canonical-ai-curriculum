# Speaker notes (14 slides)

1. **Cover:** Introduce the repository plainly: five pillars of production AI systems, twenty focused lessons, five small Python labs that need no GPU and no external packages, and a strict Socratic tutor. Emphasize that it is built for software engineers who already write code but have not worked on production AI infrastructure yet.

2. **The problem:** Contrast condensed video summaries with primary university courses. A 3.8-hour summary track gives you vocabulary for meetings, while MIT 6.5840 (120 to 200 hours, five Go labs), CMU 15-445 (around 100 hours with BusTub), and Stanford CS336 (19 lectures, five minimal-scaffolding assignments) build instincts you keep when production breaks.

3. **The rule:** Walk through the three-step loop: read one primary source, build one mechanism, and explain it back without notes. Keeping reading tightly coupled to code prevents the illusion of competence.

4. **The map:** Point down the vertical stack of five pillars: Systems, Inference, Research, AI engineering, and Math. Deliver the key warning aloud: pick one pillar first instead of trying to study all five at once.

5. **Systems:** Connect MIT 6.5840, CMU 15-445, and Google's *The Tail at Scale* to Lab 01. Walk through the table: when a single shard is slow 1% of the time, waiting on 100 shards turns a rare hiccup into 63.4% slow user requests, dragging median latency up to 534 ms.

6. **Inference:** Explain the two-phase hardware model: prefill processes the prompt in parallel and is compute-bound, while decode generates one token at a time and is memory-bandwidth-bound. Point to Lab 02: a single 8,192-token sequence on a Llama-3-8B-like model takes 1 GiB of KV cache, and streaming 16 GB of weights at 3.35 TB/s sets a 4.78 ms floor on an H100.

7. **Research:** Show how Stanford CS336 removes pretrained model wrappers. Start on a CPU with Lab 03 by implementing deterministic byte-pair encoding so you understand merge order, compression, and round-trip guarantees before moving to transformer blocks and distributed parallelism.

8. **AI engineering:** Frame retrieval as an evaluation problem before it is a model problem. Point to Lab 04: on five labeled queries, a naive keyword counter drops to 0.600 MRR because one long generic document hijacks rank 1, while BM25 hits 1.000 through IDF weighting and length normalization.

9. **Math:** Ground linear algebra, probability, and matrix calculus in a single verification habit. In Lab 05, you hand-write backpropagation for a tiny two-layer `tanh` MLP and check every derivative with central finite differences until the max relative error is under `1e-6`.

10. **The Socratic loop:** Describe how `tutor/tutor.py` enforces real recall: start with a five-question diagnostic without teaching, ask one question at a time, give narrower questions instead of answers on a miss, require two independent checks before raising a level, and schedule 7-day or 21-day spaced reviews.

11. **A week:** Make the schedule concrete at 6 to 8 hours per week: two hours reading a primary source, three hours building and testing, one hour predicting and checking edge cases, one hour explaining back in the tutor, and half an hour reviewing an older module.

12. **What done means:** Give four concrete finish lines for a pillar: level 4/5 in the tutor, a passing runnable lab, a clear teach-back without notes, and one larger capstone from `curriculum/06-capstones.md`.

13. **What this is not:** Be direct about scope. This is not a bootcamp, not a replacement for MIT, CMU, or Stanford assignments, requires no GPU, and hands out no certificates. Working code and solid reasoning are the proof.

14. **Start:** End with the exact four commands: clone the repository, enter the folder, run `make test`, and launch `make tutor`. Point listeners to `labs.zahranm.dev/curriculum/`.
