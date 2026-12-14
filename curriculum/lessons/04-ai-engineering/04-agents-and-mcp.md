# Lesson 4.4: Agents and MCP

## Why this lesson

Autonomous tool-calling agents are easy to demo and expensive to run reliably in production. Every open-ended loop iteration adds another large language model (LLM) round trip, multiplies input tokens as tool outputs accumulate in context, and creates new failure paths: malformed tool arguments, infinite retry loops, or unsafe side effects.

Many real tasks need a fixed, predictable workflow rather than an open-ended agent. When a task genuinely requires dynamic planning over tools, standardized tool interfaces such as the Model Context Protocol (MCP), strict step budgets, and explicit guardrails separate reliable systems from fragile demos.

## Read

- [Anthropic: Building Effective Agents](https://www.anthropic.com/research/building-effective-agents).
  Read for: the distinction between workflows (chaining, routing, parallelization, orchestrator-workers) and autonomous agents, and when simplicity wins.
- [Hugging Face Agents Course](https://huggingface.co/learn/agents-course) and [Hugging Face MCP Course](https://huggingface.co/learn/mcp-course).
  Read for: the observe-think-act tool loop, tool schema design, and how MCP standardizes client-server discovery of tools and resources.
- [Chip Huyen: AI Engineering](https://www.oreilly.com/library/view/ai-engineering/9781098166298/), agents chapter.
  Read for: planning failure modes, tool error recovery, sandboxing, and latency/cost compounding in multi-turn loops.

## The mechanism

```text
  Fixed Two-Step Workflow (predictable, bounded cost)
    Input ---> [ Step 1: Retrieve / Lookup ] ---> [ Step 2: Format / Answer ] ---> Output

  Tool-Calling Agent Loop (flexible, variable cost)
    Input ---> [ Decide Tool or Final Answer ] <---+
                    |                              |
               tool_call (via MCP / schema)        | observation + step_count++
                    v                              |
               [ Execute Tool + Validate ] --------+
                    | (stop on final answer OR max_steps reached)
                    v
                  Output
```

A workflow orchestrates models and tools through fixed code paths. Step 1 always runs a deterministic lookup or retrieval call; Step 2 validates and formats the final output. Latency, token budget, and error handling are bounded in code, making workflows easy to test and debug.

An agent hands control flow to the model inside a loop: the model inspects the prompt, chooses a tool and arguments, reads the tool output, and decides whether to call another tool or finish. That flexibility pays off only when the sequence of steps depends on intermediate findings that cannot be hard-coded in advance (for example, diagnosing an unfamiliar repository or multi-hop troubleshooting).

MCP decouples agent hosts from tool implementations by defining a standard client-server interface for listing tools, schemas, and read-only resources. Instead of writing bespoke glue code for every combination of `M` applications and `N` tools, each server exposes typed schemas once.

Good tool design matters as much as the model. Clear parameter descriptions, concise tool outputs, idempotent operations, hard `max_steps` caps, and explicit error messages prevent runaway loops and bloated context windows.

## Do

Spend 60 to 90 minutes implementing both a fixed two-step workflow and a bounded tool-calling agent loop in plain Python (using local deterministic planner rules or an optional local model; no paid application programming interface, API, required) over a small local toolset (`search_docs`, `read_file`, and `calculate`):

1. Run both implementations against the same 10 local test tasks (6 straightforward two-step tasks and 4 branching or missing-information tasks).
2. Log step count, tool calls, wall-clock time, and pass/fail status for every task.
3. Write a one-page comparison covering latency, failure modes, and a concrete decision rule for when the agent earns its extra cost.

Acceptance checks:

1. Both the fixed workflow and the agent loop execute locally against the same 10 tasks and log step count, tool calls, and pass/fail status per task.
2. The agent loop enforces a hard `max_steps` cap and validates tool arguments before execution, cleanly handling at least one malformed or failing tool call.
3. Your comparison table shows where the fixed workflow beats the agent on latency and predictability, and at least two branching tasks where the agent solves what the fixed workflow cannot.

## Socratic checks

1. What is the concrete architectural difference between a multi-step workflow and a tool-calling agent?
2. What integration problem does MCP solve when an organization connects multiple AI applications to multiple internal data sources and tools?
3. In your 10-task comparison, suppose every model step takes 800 ms and every tool call takes 50 ms. What minimum latency difference do you predict between a fixed 2-step workflow and an agent that averages 5 steps on the same straightforward query?
4. In your agent loop, if a tool returns an unhelpful 10,000-token raw stack trace instead of a concise structured error, what do you predict happens to subsequent step latency, token cost, and retry behavior?
5. Give two production scenarios where an open-ended agent is the wrong choice compared to a fixed workflow, and one scenario where the agent earns its extra latency and failure surface.

## Done when

1. Your fixed workflow, bounded agent loop, 10-task benchmark table, and decision rule pass all three acceptance checks.
2. You have completed all four AI engineering lessons and passed `python3 -m unittest labs/04-retrieval-eval/test_lab.py`.
3. Teach-back: explain without notes how MCP structures tool interfaces, why unbounded agent loops fail in production, and how to decide between a workflow and an agent.

## Next

Finish [Lab 04: BM25 Retrieval and Offline Evaluation](../../../labs/04-retrieval-eval/README.md), verify level 4/5 on `engineering-retrieval` with `make tutor`, and build the evaluated retrieval or agent capstone in [06-capstones.md](../../06-capstones.md).
