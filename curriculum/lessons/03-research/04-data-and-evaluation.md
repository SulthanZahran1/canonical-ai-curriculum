# Lesson 3.4: Data and evaluation

## Why this lesson

Architecture tweaks rarely rescue a noisy training corpus. Duplicate web scrapes waste compute and cause models to memorize boilerplate verbatim; unfiltered personally identifiable information (PII) creates legal and privacy exposure; and benchmark contamination turns offline accuracy numbers into fiction when test questions leak into training data.

Production frontier teams spend massive engineering effort on data pipelines and evaluation hygiene. Both Meta's Llama 3 report and Apple's foundation model report treat deduplication, quality filtering, domain mixing, and contamination checks as first-class drivers of final model quality.

## Read

- [Stanford CS336: Language Modeling from Scratch](https://cs336.stanford.edu/), data filtering, deduplication, and evaluation lectures.
  Read for: exact versus near-deduplication (MinHash / locality-sensitive hashing), heuristic versus classifier quality filters, and n-gram decontamination.
- [Apple Intelligence Foundation Language Models](https://arxiv.org/abs/2408.00118) and [Meta: The Llama 3 Herd of Models](https://arxiv.org/abs/2407.21783), data curation and filtering sections.
  Read for: how production pipelines combine PII scrubbing, language identification, deduplication, and model-based quality scoring.
- [Chip Huyen: AI Engineering](https://www.oreilly.com/library/view/ai-engineering/9781098166298/), evaluation chapters.
  Read for: separating benchmark scores from real task performance, contamination risks, and slice-level error inspection.

## The mechanism

```text
  Raw Corpus (HTML, docs, code)
       |
       v
  [ 1. Text Extraction & Language ID ]  --> drop markup boilerplate
       |
       v
  [ 2. PII Scrubbing ]                  --> redact emails, keys, IDs
       |
       v
  [ 3. Exact & Near Deduplication ]     --> hash lines/docs; MinHash Jaccard
       |
       v
  [ 4. Quality & Toxicity Filtering ]   --> rules + classifier score threshold
       |
       v
  [ 5. Decontamination & Domain Mix ]   --> strip eval n-gram overlap; balance domains
```

Data cleaning works as a staged funnel where cheap rules run before expensive models. First, extraction and language identification strip navigation chrome and separate scripts so downstream filters see real prose or code. Second, PII scrubbing removes emails, phone numbers, secrets, and identifiers before text enters training shards.

Third, deduplication removes repeated boilerplate. Exact hashing catches identical documents or repeated template lines; near-deduplication (such as MinHash with locality-sensitive hashing) estimates Jaccard similarity over word or character n-grams to collapse pages that differ only by timestamps or headers. Removing duplicates improves sample efficiency and reduces verbatim memorization.

Fourth, quality filtering combines fast heuristics (document length, symbol ratio, repetition rate) with learned classifiers trained to recognize informative text. Every filter trades precision against recall: aggressive thresholds remove junk while silently deleting valid code, tables, short answers, or underrepresented dialects (false positives).

Finally, decontamination checks n-gram overlap against held-out benchmarks so evaluation scores reflect generalization rather than memorized answers.

## Do

Assemble a local dataset of 200 short text samples (from public documentation, synthetic notes, or plain-text snippets in your workspace, including deliberate duplicates, near-duplicates, noisy boilerplate, and tricky valid samples like short code snippets or tables). Write a plain Python script with two stages: (1) a deduplication rule (exact normalized hash plus Jaccard n-gram threshold) and (2) a heuristic quality filter (for example, minimum token count, uppercase/symbol ratio, or repeated-line ratio). Run it and write a short data-audit report showing how many samples each stage removes plus three concrete false positives that your filter wrongly discarded.

Acceptance checks:

1. Your script runs locally on all 200 samples using Python standard library only and prints exact counts for input, removed by deduplication, removed by quality filter, and kept.
2. Your report inspects at least 15 dropped samples by eye and documents three specific false positives (valid samples wrongly dropped) with the exact rule that triggered each drop.
3. Your report proposes one concrete rule adjustment to recover those false positives without letting clear noise back through.

## Socratic checks

1. Why does training on heavily duplicated web pages hurt both compute efficiency and privacy?
2. What kind of duplicate does MinHash near-deduplication catch that an exact SHA-256 document hash misses?
3. In your 200-sample filtering script, if you tighten your maximum symbol-ratio threshold to drop noisy logs, what category of valid text do you predict will suffer the most false positives?
4. In your script, suppose you lower the near-duplicate Jaccard similarity threshold from `0.85` to `0.40`. What do you predict happens to both the removal count and the false-positive rate on short technical snippets?
5. A team notices its model jumped 12 points on a coding benchmark after adding a new web scrape, yet internal user coding tests did not improve. What data bug should they check first, and how?

## Done when

1. Your 200-sample deduplication and quality-filtering script and false-positive audit pass all three acceptance checks.
2. You have completed all four Research lessons and passed `python3 -m unittest labs/03-tokenizer/test_lab.py`.
3. Teach-back: explain without notes why production pipelines inspect false positives manually after filtering, and how benchmark contamination invalidates evaluation metrics.

## Next

Finish [Lab 03: Byte-Pair Encoding (BPE) Tokenizer](../../../labs/03-tokenizer/README.md), verify level 4/5 on `research-tokenizer` with `make tutor`, and take on Stanford CS336 Assignment 1 from [06-capstones.md](../../06-capstones.md).
