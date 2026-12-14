# Lesson template

Use this shape for every lesson under `curriculum/lessons/`. Keep each lesson between 70 and 110 lines. Gloss every acronym on first use, write short sentences with concrete nouns, and omit marketing copy. Do not add a `## Sources` section (`## Read` is the source list), and do not include answers under `## Socratic checks`.

````markdown
# Lesson <pillar>.<n>: <short title>

## Why this lesson

Two short paragraphs in plain language. State what breaks in production if the
learner does not understand this mechanism. Gloss every acronym on first use.

## Read

- Primary source (with exact lecture, chapter, or paper section when known).
  Read for: one concrete question or mechanism to extract.
- Optional second source for contrast.
  Read for: what changes or what trade-off the second source highlights.

## The mechanism

```text
  Small ASCII diagram or formula showing the core invariant
```

Three to five short paragraphs explaining the diagram or formula. This is the
only section where direct teaching belongs.

## Do

One concrete 30 to 90 minute exercise that produces an observable artifact
(a trace table, short derivation, code change, benchmark sheet, or written
failure analysis).

Acceptance checks:

1. First measurable check on the artifact.
2. Second measurable check on the artifact.
3. Third measurable check verifying an edge case or comparison.

## Socratic checks

1. Easy recall or definition check (no answer).
2. Concept check connecting two variables in the mechanism (no answer).
3. Prediction check tied to a measured result in a lab or exercise (no answer).
4. Second prediction or quantitative check tied to a lab or exercise (no answer).
5. Hard failure-mode or adversarial edge-case check (no answer).

## Done when

1. First observable completion criterion tied to the exercise artifact.
2. Second observable completion criterion tied to a calculation or test.
3. Teach-back criterion: explain the mechanism and one failure mode without
   notes to a peer or inside `tutor/tutor.py`.

## Next

Continue to [Lesson <pillar>.<n+1>: <next title>](<next-file>.md) (or link the
pillar lab and [capstones](../../06-capstones.md) on the fourth lesson).
````
