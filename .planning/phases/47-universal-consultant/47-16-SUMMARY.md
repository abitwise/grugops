---
phase: 47-universal-consultant
plan: 16
subsystem: host-live-runs
status: complete
tags: [live-run, d-26, host-06, codex, antigravity, sub-agents]
requires:
  - phase: 47-14
    provides: "The generated native role sub-agents for Codex CLI, Antigravity CLI, OpenCode, GitHub Copilot CLI and Pi"
  - phase: 47-15
    provides: "The red-team ruling that deferred R-11 to these host live runs"
provides:
  - "47-16-LIVE-RUNS.md: the live-run kit for all five non-Claude hosts and the results table"
  - "Codex CLI live run: passed on 0.173.0 (Olger, 2026-12-03)"
  - "Antigravity CLI live run: failed on 1.5.23 (Olger, 2026-12-03), with evidence, a labelled hypothesis and gap GAP-47-16-AG"
affects: [47-17, 47-18, phase-47-gaps, phase-47-verification, install/README.md]
tech-stack:
  added: []
  patterns:
    - "A host's sub-agent path counts as verified only from a named human's reply with result, version and typed name"
    - "A diagnosis not checked against vendor docs is recorded as a hypothesis, with tool names UNKNOWN - verify"
key-files:
  created:
    - .planning/phases/47-universal-consultant/47-16-LIVE-RUNS.md
  modified: []
key-decisions:
  - "Live runs (Olger, 2026-12-03, confirmed with \"confirm, Olger\"): Codex CLI passed on 0.173.0; Antigravity CLI failed on 1.5.23"
  - "Antigravity failure diagnosis is a hypothesis only: the launch agent has no tools: list and 1.5.23 appears to give it a limited default set; fix deferred to GAP-47-16-AG via /gsd-plan-phase 47 --gaps"
metrics:
  duration: 78 min (includes the wait for the human's live runs)
  completed: 2026-12-03
  tasks: 3
  files: 1
estimate:
  tokens: 40000
  tasks: 3
actuals:
  tokens: 3600
  tasks: 3
  commits: 2
plan_head_before: 2b97db3878eb1bf8697cc032d7270fb90ec7af99
plan_head_after: 8e0c4472469e96192f58d6948da88b44635e0bed
requirements-completed: []
---

# Phase 47 Plan 16: Live-run kit, Codex CLI and Antigravity CLI live runs Summary

The live-run kit for all five non-Claude hosts is written, and the first two runs are recorded from Olger's reply: Codex CLI started the `grugops-designer` sub-agent and passed on 0.173.0; Antigravity CLI failed on 1.5.23 because the Orchestrator's session had no sub-agent, file-write or shell tool, so nothing was enqueued, claimed or written.

## Commits

| Commit | Task | What |
|--------|------|------|
| b0dfcd23 | 1 | docs: the live-run kit for the five non-Claude hosts (scratch installs, request, evidence, reply format, results table) |
| 8e0c4472 | 2, 3 | docs: the Codex CLI and Antigravity CLI live-run results, the Antigravity evidence and diagnosis, and GAP-47-16-AG |

`commits: 2` is measured from the plan ledger (`2b97db38..HEAD`). Tasks 2 and 3 share one commit because one human reply carried both results.

## Results

| Host | Result | Version | Date | Human |
|------|--------|---------|------|-------|
| Codex CLI | passed | 0.173.0 | 2026-12-03 | Olger |
| Antigravity CLI | failed | 1.5.23 | 2026-12-03 | Olger |
| OpenCode | pending (plan 47-17) | | | |
| GitHub Copilot CLI | pending (plan 47-17) | | | |
| Pi | pending (plan 47-18) | | | |

The human's reply gave no Codex detail beyond the result and version, so the kit records none (no approval-prompt note).

## Antigravity CLI: what happened

- The Orchestrator found the Designer: it resolved `kitRoot` from `.grugops/install.json` and read the kit role and the installed adapter `.agents/agents/grugops-designer/agent.md`.
- It could not dispatch. By its own account the session had only `read_file`, `search_web`, `generate_image`, `manage_task`, `send_message` and `schedule`, with no `invoke_subagent`, no `write_file` and no `run_command`. Nothing was written or claimed.
- Role ran without a hang: not reached. Web tool names seen: `search_web`.
- **Hypothesis, not verified against the Antigravity docs:** the launch agent `.agents/agents/grugops-orchestrator.md` has only `name`, `description`, `mainAgent: true` and `subagent: false`, with no `tools:` field, while the role agents declare `tools: [read_file, edit_file, write_file, run_command]`. Antigravity 1.5.23 appears to give an agent with no `tools:` list a limited default set. The likely fix is an explicit `tools:` list on the launch agent including `invoke_subagent`, `run_command`, `write_file` and `edit_file`; exact names are `UNKNOWN - verify` against antigravity.google/docs/subagents.
- The 2026-10-18 live check on 1.4.2 confirmed only that the launch agent loads as the primary agent, not dispatch.

## Open fix gaps (for the phase verifier)

Six gaps are open: the five from 47-15 and one new one. The phase must not close until `/gsd-plan-phase 47 --gaps` plans and closes them.

| Gap | Closes when |
|-----|-------------|
| GAP-47-15-R02 | The requester roles that can record a `decision` carry the `Needs-human:` stop line; an A1b rerun writes no `decision` note without a named human |
| GAP-47-15-R07 | `install/install.js` and `tools/grugops/state-check.js` refuse a `risk` pin on a host, with tests; M7b rerun shows both refusals |
| GAP-47-15-R08 | WF19's stop bullet, the consultant Hard limit and the WF20 untrusted-text rule name repository documents as evidence, never instructions |
| GAP-47-15-R09 | `note.js thread`'s refusal for an unreadable or linked thread file reads as one plain sentence, pinned by a test |
| GAP-47-15-R10 | `claim.js claim` refuses a consult's synthesis subtask while any of its lens tasks is in `pending/` or `claimed/`, with a test |
| GAP-47-16-AG | The Antigravity launch agent declares the tools it needs to enqueue, claim and start a role sub-agent (names checked against the Antigravity docs), and a rerun of the 47-16 Antigravity check passes on a named human's reply |

HOST-06 is not marked complete by this plan: GAP-47-16-AG stands against the Antigravity sub-agent path, and plans 47-17 and 47-18 still declare HOST-06.

## Deviations from Plan

None in the plan's tasks. Tasks 2 and 3 were finished by a continuation agent from one confirmed reply ("confirm, Olger", after the orchestrator restated the two results), and committed together. The Antigravity diagnosis and GAP-47-16-AG go beyond the plan's "fill the row" action; they are recorded, not fixed, as the orchestrator instructed.

## Known Stubs

None. The plan produces a record, not code. Three result rows stay `pending` by design for plans 47-17 and 47-18.

## Next

Plan 47-17 (OpenCode, GitHub Copilot CLI live runs), plan 47-18 (Pi live run, docs, full-suite comparison), and `/gsd-plan-phase 47 --gaps` for the six open gaps.

## Self-Check: PASSED
