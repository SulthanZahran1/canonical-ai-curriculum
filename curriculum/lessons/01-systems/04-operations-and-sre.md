# Lesson 1.4: Operations and SRE

## Why this lesson

Correct algorithms still fail in production when deployments roll out too fast, alerts fire on noisy averages, or responders have no practiced plan at 2 a.m. A model serving tier or retrieval cluster rarely dies all at once; it degrades through rising queue depth, thread exhaustion, or a bad config push that turns healthy retries into a cascading outage.

Site reliability engineering (SRE) gives teams concrete levers before and during an incident: service-level objectives (SLOs), error budgets, safe progressive rollouts, static stability, and a fast first-minute triage sequence on Linux hosts.

## Read

- [Google SRE Trilogy](https://sre.google/books/) (*Site Reliability Engineering* and *The SRE Workbook*), chapters on SLOs, error budgets, and managing incidents.
  Read for: how service-level indicators (SLIs) map to user pain and how error budgets decide when to freeze feature launches.
- [Amazon Builders' Library](https://aws.amazon.com/builders-library/), articles on safe hands-off deployments and static stability.
  Read for: canary blast-radius limits, automated rollback triggers, and why a data plane must keep serving when a control plane is down.
- Netflix, *Linux Performance Analysis in 60,000ms* (Brendan Gregg).
  Read for: a fast ten-command sequence (`uptime`, `dmesg`, `vmstat`, `mpstat`, `pidstat`, `iostat`, `free`, `sar`, `top`) to isolate CPU (central processing unit), memory, disk, or network saturation.

## The mechanism

```text
  SLI (measured)  -->  SLO (target, e.g., 99.9% requests < 200 ms)
                              |
                              v
                  Error Budget = 100% - SLO (0.1% bad requests)
                              |
              +---------------+---------------+
              |                               |
       Budget healthy                 Budget burning fast
       Deploy canary -> expand        Freeze deploys / rollback / shed load

  First-minute triage: stabilize SLO first (rollback / shed), debug second.
```

An SLI is a concrete measurement of user experience, such as the share of requests finishing under 200 ms without errors. An SLO sets the target over a rolling window (for example, 99.9% over 30 days). The remaining 0.1% is the error budget: the maximum bad behavior allowed before reliability work takes priority over new releases.

Burn-rate alerting watches how fast the error budget disappears rather than paging on every single error spike. A brief one-second blip rarely consumes the monthly budget; a sustained 1% error rate burns a 0.1% monthly budget in three days and pages immediately.

Safe deployments limit blast radius by shipping to one canary or small zone first, comparing its error rate and p99 (99th percentile latency) against a control fleet, and rolling back automatically when thresholds trip. Static stability extends this idea to architecture: the serving data plane keeps routing traffic using its last known good config even if the control plane cannot push updates.

When an incident starts, responders stabilize user traffic before hunting for root cause. Rolling back a recent change, shedding low-priority traffic, and checking host saturation with the 60-second Linux checklist restore the SLO faster than attaching a debugger to a melting server.

## Do

Write a one-page incident runbook (45 to 60 minutes) for a fan-out service (like the 10-to-100-shard service from Lesson 1.1) with a 99.9% p99 latency SLO of 150 ms. Structure your runbook into three concrete sections:

1. **First five commands:** the exact five Linux and service-health commands to run in the first 60 seconds and what saturation signal each checks.
2. **Rollback trigger:** an explicit automated or operator rollback rule defined with SLI thresholds and an observation window.
3. **Load-shedding decision:** a decision table stating which traffic classes drop first, what HTTP (Hypertext Transfer Protocol) status or retry header clients receive, and when to stop shedding.

Acceptance checks:

1. Each of the first five commands names the exact column or metric to inspect (such as CPU run queue, `dmesg` out-of-memory kills, disk await, or socket drops).
2. The rollback trigger is quantitative (numeric threshold, time window, and owner action) with no vague wording like "if latency looks high."
3. The load-shedding policy prevents retry storms by telling clients whether to back off or stop retrying and defines a clear exit condition to stop shedding.

## Socratic checks

1. What is the difference between an SLI, an SLO, and an error budget?
2. Why does a 99.9% monthly SLO give a team roughly 43 minutes of total downtime budget per 30 days, and why is 100% the wrong target?
3. Suppose your fan-out service hits a 5% error rate after a canary deploy. At that burn rate, how many hours would it take to exhaust a 30-day 0.1% error budget if left running on 100% of traffic?
4. In your incident runbook, suppose `mpstat` shows low CPU usage, `iostat` shows idle disks, and `sar -n DEV` shows clean links, yet service p99 jumped from 40 ms to 520 ms. Where do you predict the bottleneck is?
5. How does static stability prevent a control-plane database outage from taking down an already running inference or retrieval data plane?

## Done when

1. Your one-page incident runbook passes all three acceptance checks.
2. You have completed all four Systems lessons and passed `python3 -m unittest labs/01-tail-latency/test_lab.py`.
3. Teach-back: walk a peer through your first five triage commands, rollback trigger, and load-shedding decision without reading from your notes.

## Next

Finish [Lab 01: Tail Latency Amplification](../../../labs/01-tail-latency/README.md), verify level 4/5 on `systems-tail` with `make tutor`, and pick the Systems capstone in [06-capstones.md](../../06-capstones.md).
