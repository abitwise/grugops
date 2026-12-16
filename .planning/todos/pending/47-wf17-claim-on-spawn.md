---
created: 2026-12-05T21:50:00Z
title: Detect a role spawn that skipped Workflow 17's enqueue and claim steps (flag 2)
area: workflow
severity: minor
files:
  - agent-factory/workflows/17-task-claim.md
  - agent-factory/roles/orchestrator.md
  - scripts/runnable-ref/claim.ts
  - scripts/runnable-ref/state-check.ts
  - .planning/phases/47-universal-consultant/47-16-LIVE-RUNS.md
  - .planning/phases/47-universal-consultant/47-SECURITY.md
audit_acknowledged:
  milestone: v3.1
  at: 2026-12-15
resolves_phase: 49
---

## Problem

Unregistered flag 2 in `47-SECURITY.md`. On two of the 2026-12-03 live runs (plan 47-16) the Orchestrator spawned the Designer without Workflow 17's queue steps. The role still wrote its note, and the human passed both runs, so the results stand. But `claim.js done`'s checks (a sealed note since the claim's `at`, and the lens rule) were never on the path, and nothing reported the skip. The queue steps are prose, the same class as R-03 (accepted as AR-47-06). No setting needs changing.

## Ruling

Deferred to this todo by Olger on 2026-12-05 (plan 47-22, Task 3). His reply, verbatim: "1. schedule ; 2. accept, Olger ; 3. defer". Item 3 is this ruling. The name was typed inside the reply, after its item 2, not at its end. Deferral is not an acceptance of the risk.

## The two runs

- **OpenCode v2.4.4**, run by Olger on 2026-12-03, scratch repository `/home/olger/grugops-live-runs/47-16/opencode`. Launched as the `grugops-orchestrator` primary agent; it spawned `grugops-designer` with OpenCode's `subagent` tool.
- **Pi 1.8.0 with pi-subagents 0.90.0**, run by Olger on 2026-12-03, scratch repository `/home/olger/grugops-live-runs/47-16/pi`. Launched with `pi --append-system-prompt .pi/grugops-orchestrator.md`; it spawned `grugops-designer` with the `subagent` tool.

Both repositories have no `.grugops/queue/` folder at all (read only, 2026-12-05). The Codex CLI and GitHub Copilot CLI repositories from the same round have `.grugops/queue/` with the Designer's subtask in `done/`.

## Skipped steps

From `agent-factory/workflows/17-task-claim.md` `## Steps`:

- Step 1: write the subtask to `pending/<task>.md` (Orchestrator).
- Step 3: `node tools/grugops/claim.js claim <task> --by <adapter>` just before the spawn (Orchestrator).
- As a result, step 7 (`claim.js done <task>` as the role's last act) and step 8 (the Orchestrator confirms `done/<task>.md` and the published notes) had nothing to act on.

The 47-16 pass rule asked for the spawn and the note and called the queue close "helpful, not required", so the gap was found by the plan 47-18 executor reading the repositories, not by the run.

## What a check would need to see

For each role spawn in a session, a check must be able to tell, from files on disk:

1. That a subtask for the work existed: `.grugops/queue/claimed/<task>/claim.md`, or later `.grugops/queue/done/<task>.md`.
2. That the claim names the spawned adapter (`by:`) and was taken before the role's first note: the claim's `at` is earlier than the note's stamp.
3. That the subtask closed through `claim.js done`: `done/<task>.md` exists and its context folder holds a sealed note since the claim's `at` (or, for a consultant lens task, its lens thread).
4. The reverse case: a sealed note written by a role adapter in a context folder that no claimed or done subtask refers to. That is the trace a skipped queue leaves, and it is the signal the OpenCode and Pi runs would have raised.

Where the check runs (session start sweep, `state-check.js`, the validator, or a live-run pass rule that requires the queue close) is for the phase that takes this todo to design. A mechanical fix needs a new check outside phase 47's plans. Re-check on OpenCode and Pi, the two hosts that skipped the steps.

## Done when

A check reports a role note with no matching claimed or done subtask, with a test, and a rerun on OpenCode and Pi either shows the queue on the path or shows the check firing. Flag 2 in `47-SECURITY.md` then points at that record.
