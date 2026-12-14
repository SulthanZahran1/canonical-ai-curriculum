# Socratic tutor

This directory contains the local command-line interface (CLI) tutor, curriculum map, prompt templates, and portable skill definition for `canonical-ai-curriculum`.

The tutoring method in [SKILL.md](SKILL.md) is adapted from the Socratic Tutor skill (MIT, Jane Street).

## Files

- [SKILL.md](SKILL.md): Strict Socratic teaching rules (diagnostic first, one question per turn, evidence-gated levels, spaced review).
- [curriculum.json](curriculum.json): Machine-readable map of the five modules, pillar page anchors, labs, subskills, and prerequisites.
- [tutor.py](tutor.py): Zero-dependency Python 3.11+ CLI for tracking progress, launching sessions, logging evidence, and scheduling reviews.
- [prompts/diagnostic.md](prompts/diagnostic.md): Five placement questions spanning the five pillars.
- [prompts/session.md](prompts/session.md): Session prompt template with `{{module}}`, `{{skills}}`, `{{lab}}`, and `{{progress}}`.
- [prompts/examiner.md](prompts/examiner.md): Final mixed assessment rubric.
- [progress.example.json](progress.example.json): Clean initial progress template.
- [tests/test_tutor.py](tests/test_tutor.py): Standard-library unit tests.

## Common commands

```bash
# View your current ASCII skill map
python3 tutor/tutor.py status

# See the first module below target level (4/5)
python3 tutor/tutor.py next

# Print the five placement questions
python3 tutor/tutor.py diagnostic

# Print a session prompt without launching an agent
python3 tutor/tutor.py session --dry-run

# Launch an interactive session with the default agent (agy)
python3 tutor/tutor.py session systems-tail

# Log a verified level update with evidence
python3 tutor/tutor.py log systems-tail 3 --evidence "Derived 1-(1-p)^N and passed lab-01 checks"

# Generate a spaced-review prompt for the oldest reviewed module (level >= 2)
python3 tutor/tutor.py review

# Reset local progress back to level 0
python3 tutor/tutor.py reset --yes
```

`session` launches `agy -i` when the Antigravity CLI is on `PATH`. Set
`AGY_MODEL=...` to pin a model, or use `--dry-run` / `--agent none` to print the
prompt and paste it into any chat model.

Progress is stored locally in `tutor/progress.json`, which is ignored by git. You can override the path with `--progress PATH` or the `TUTOR_PROGRESS` environment variable.
