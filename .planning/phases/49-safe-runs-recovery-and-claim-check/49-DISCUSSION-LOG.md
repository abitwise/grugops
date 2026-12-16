# Phase 49: Safe runs, recovery and claim check - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md — this log preserves the alternatives considered.

**Date:** 2026-12-16
**Phase:** 49-safe-runs-recovery-and-claim-check
**Areas discussed:** Bounded-run limits, Foreign claims, Salvage of dead edits, Worktree cleanup offer

Todos folded without a question (all three carry `resolves_phase: 49`): bound agent probes after the second OOM kill, the Workflow 17 claim-on-spawn check, the config-reference pointer. The seven other matches are tagged to Phases 50-53.

---

## Bounded-run limits

| Question | Options | Selected |
|----------|---------|----------|
| Default wall-clock limit | 300 s default (Recommended) / No default / 600 s default | 600 s default |
| May an agent raise the limits | Hard ceiling (Recommended) / Ceiling from config / Any value, reported | Hard ceiling |
| Ceiling values | 1800 s, 4 GiB (Recommended) / 3600 s, 4 GiB / 1800 s, % of RAM | Other: "configurable, but by default 3600s and 25% of RAM" |
| Is 25% of RAM the default or the ceiling | 25% is both (Recommended) / 25% max, 4 GiB default / 25% default, 50% max | 25% default, 50% max |
| Which commands go through run-bounded.js | Probes + long runs (Recommended) / Probes only / Every shell command | Probes + long runs |
| No systemd memory cap | Report only (Recommended) / Poll and kill / Refuse by default | Report only |
| Which numbers are configurable | All four (Recommended) / Ceilings only | All four |
| What the agent sees on a limit stop | Named line + fixed code (Recommended) / Pass the child's code | Named line + fixed code |

**Notes:** The free-text answer on ceilings turned the hard ceiling into a configurable one; the follow-up questions settled that 25% is the memory default and 50% the ceiling, and that all four values are config keys.

---

## Foreign claims

| Question | Options | Selected |
|----------|---------|----------|
| What claim.md records for origin | host + session + pid (Recommended) / host only / Nothing new | host + session + pid |
| Claims without the new fields | Unknown, human decides (Recommended) / Treat as this machine | Unknown, human decides |
| TTL sweep on foreign, live-session and unknown claims | Never reclaim them (Recommended) / Reclaim after a long TTL | Never reclaim them |
| Dead own-machine claim after salvage | Re-spawn, as today (Recommended) / Back to pending, report / Hold for a human | Re-spawn, as today |
| Hostname in the committed claim.md | Short hash (Recommended) / Raw hostname | Short hash |
| How a human's decision is carried out | Command + decision note (Recommended) / Human edits by hand | Command + decision note |

---

## Salvage of dead edits

| Question | Options | Selected |
|----------|---------|----------|
| Automatic or asked | Automatic, then report (Recommended) / Ask first | Automatic, then report |
| Mechanism | Snapshot, files untouched (Recommended) / Switch and commit in worktree | Snapshot, files untouched |
| Edits in the main checkout | Snapshot too, flag it (Recommended) / Report only | Snapshot too, flag it |
| Which files go into the snapshot | Tracked + untracked (Recommended) / Tracked changes only | Tracked + untracked |

---

## Worktree cleanup offer

| Question | Options | Selected |
|----------|---------|----------|
| Which worktrees are listed | Known agent paths (Recommended) / Every linked worktree | Known agent paths |
| "Unmerged" measured against | Any branch or remote ref (Recommended) / The delivery target | Any branch or remote ref |
| Offer shape | One list, one answer (Recommended) / One by one | One list, one answer |
| The worktree's branch on removal | Safe delete only (Recommended) / Keep every branch | Safe delete only |

---

## Claude's Discretion

- How a problem-report `observation` note is marked (RECOV-05)
- How `UNQUEUED` is wired into `state-check.js` and Workflow 17 (UNQ-01)
- The `kitRoot` doctor wording and the `writeMarker` fix (RECOV-04)
- Where the Orchestrator-isolation run docs live (BOUND-04)
- The session id and pid source for claim origin
- The memory-limit exit code and the config key names

## Deferred Ideas

- Polling the process tree's RSS for a memory bound on macOS and Windows (rejected for now)
