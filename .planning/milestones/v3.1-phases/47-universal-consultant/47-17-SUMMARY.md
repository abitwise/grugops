---
phase: 47-universal-consultant
plan: 17
subsystem: host-live-runs
status: complete
tags: [live-run, d-21, d-25, d-26, host-06, opencode, copilot, pi-subagents, package-legitimacy]
requires:
  - phase: 47-16
    provides: "The live-run kit and scratch repositories for the five non-Claude hosts"
provides:
  - "OpenCode live run: passed on v2.4.4 (Olger, 2026-12-03); the built-in general agent was denied"
  - "GitHub Copilot CLI live run: passed on v1.0.120 (Olger, 2026-12-03); the /agent picker offered no role agent"
  - "## pi-subagents legitimacy: approved 0.90.0, installed by the human, with the evidence shown before the decision"
affects: [47-18, phase-47-verification, install/README.md]
tech-stack:
  added: []
  patterns:
    - "A row assembled by the orchestrator from short human replies is recorded with the human's words quoted and the confirming typed reply named"
key-files:
  created: []
  modified:
    - .planning/phases/47-universal-consultant/47-16-LIVE-RUNS.md
key-decisions:
  - "Live runs (Olger, 2026-12-03, confirmed \"confirm, Olger\"): OpenCode passed on v2.4.4 with the general agent denied; GitHub Copilot CLI passed on v1.0.120 with only Default and grugops-orchestrator in the /agent picker"
  - "pi-subagents 0.90.0 approved and installed by the human after the orchestrator showed npm, repository, tag and provenance evidence; load-time behaviour not checked"
metrics:
  duration: 5 min (agent time; the human's runs happened before this agent started)
  completed: 2026-12-03
  tasks: 3
  files: 1
estimate:
  tokens: 20000
  tasks: 3
actuals:
  tokens: 1400
  tasks: 3
  commits: 3
plan_head_before: 4c16f70b4dc884e5f569c26ec2835d24e66c3609
plan_head_after: a774ab25b6f9e60f48ee7e2bf3f767d7b5b46f6b
requirements-completed: []
---

# Phase 47 Plan 17: OpenCode and Copilot CLI live runs, pi-subagents legitimacy Summary

OpenCode (v2.4.4) and GitHub Copilot CLI (v1.0.120) both passed the live sub-agent run on 2026-12-03, each with its spawn or picker restriction holding, and the human approved and installed `pi-subagents` 0.90.0 after the orchestrator showed the publisher, repository, tag and provenance evidence.

## Commits

| Commit | Task | What |
|--------|------|------|
| ef7a7e52 | 1 | docs: OpenCode row passed on v2.4.4; step 4 general agent denied; `/agents` picker contents |
| d664e293 | 2 | docs: GitHub Copilot CLI row passed on v1.0.120; `/agent` picker offered no role agent |
| a774ab25 | 3 | docs: `## pi-subagents legitimacy` section, approved 0.90.0 |

`commits: 3` is measured from the plan ledger (`4c16f70b..HEAD`).

## Results

| Host | Result | Version | Date | Human |
|------|--------|---------|------|-------|
| Codex CLI | passed | 0.173.0 | 2026-12-03 | Olger |
| Antigravity CLI | failed | 1.5.23 | 2026-12-03 | Olger |
| OpenCode | passed | v2.4.4 | 2026-12-03 | Olger |
| GitHub Copilot CLI | passed | v1.0.120 | 2026-12-03 | Olger |
| Pi | pending (plan 47-18) | | | |

- **OpenCode, D-21:** "OpenCode general denied: yes". The `/agents` picker listed `build`, `plan` and `grugops-orchestrator`; the 26 role files are `mode: subagent`.
- **Copilot, D-21:** "Copilot CLI /agent picker lists Default and grugops-orchestrator"; `user-invocable: false` kept the role agents out.
- **pi-subagents, D-25:** approved 0.90.0. Evidence: maintainer `nicopreme`, repo github.com/nicobailon/pi-subagents (MIT), 0.90.0 published 2026-11-22, 165 versions since 2026-01-24, 140,951 weekly downloads, no npm `scripts`, `gitHead` equal to the `v0.90.0` tag commit, SLSA v1 provenance. Not checked: what the code does when Pi loads it.

## Provenance

The human gave the facts in short replies (quoted in 47-16-LIVE-RUNS.md). The orchestrator assembled the per-host lines and the ruling and asked for confirmation; Olger confirmed with the typed reply "confirm, Olger". The record says the assembled wording is the orchestrator's.

## Deviations from Plan

1. **Task 3, who checked the package.** The plan asked the human to open npmjs.com and GitHub. The orchestrator gathered those facts and showed them to the human, who made the decision. Recorded in the section's "Who checked what" line.
2. **Task 3, order of install.** The human first installed a different package, `@tintinweb/pi-subagents` 0.26.3 (not checked, not accepted by the installer). The orchestrator flagged it and the human then added `npm:pi-subagents`. Both stayed declared in `~/.pi/agent/settings.json` during the Pi run. Recorded, not hidden. No agent installed any package (the HOST-04 prohibition held).

## Open fix gaps (unchanged by this plan)

GAP-47-15-R02, R07, R08, R09, R10 and GAP-47-16-AG stay open for `/gsd-plan-phase 47 --gaps`. HOST-06, HOST-02 and HOST-04 are not marked complete here: plan 47-18 still declares them, and GAP-47-16-AG stands against the Antigravity sub-agent path.

## Known Stubs

None. The plan produces a record, not code. The Pi row stays `pending` for plan 47-18.

## Next

Plan 47-18: the Pi live run, the docs for each passed host, and the full-suite comparison.

## Self-Check: PASSED

- FOUND: .planning/phases/47-universal-consultant/47-16-LIVE-RUNS.md (OpenCode row 1, Copilot row 1, `## pi-subagents legitimacy` 1)
- FOUND: ef7a7e52, d664e293, a774ab25 (ancestors of HEAD)
