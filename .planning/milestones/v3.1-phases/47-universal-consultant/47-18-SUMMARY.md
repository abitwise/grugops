---
phase: 47-universal-consultant
plan: 18
subsystem: host-live-runs
status: complete
tags: [live-run, d-25, d-26, host-06, pi, pi-subagents, docs, full-suite]
requires:
  - phase: 47-17
    provides: "OpenCode and Copilot CLI live results and the approved pi-subagents legitimacy check"
provides:
  - "Pi live run: passed on Pi 1.8.0 with pi-subagents 0.90.0 (Olger, 2026-12-03)"
  - "HostSubagents.verifiedLive and subagentLiveNote: the registry holds each host's sub-agent live run once"
  - "Docs state the live results: four hosts verified live on 2026-12-03, Antigravity CLI's failed run stated, UNKNOWN - verify kept there"
  - "LIVE-4 rule in install/host-entry-docs.test.ts: every \"verified live on\" in the shipped docs is a registry note"
  - "## Full-suite comparison in 47-16-LIVE-RUNS.md with the final gate sweep"
affects: [phase-47-verification, phase-47-gaps, install/README.md, docs/usage.md, CLAUDE.md]
tech-stack:
  added: []
  patterns:
    - "A sub-agent live run is held once in the host registry (subagents.verifiedLive) and every doc phrase is read against it, like the launch-form runs"
key-files:
  created: []
  modified:
    - .planning/phases/47-universal-consultant/47-16-LIVE-RUNS.md
    - install/host-tools.ts
    - install/host-tools.js
    - install/host-tools.test.ts
    - install/host-entry-docs.test.ts
    - scripts/check-uat-oracles.test.ts
    - install/README.md
    - docs/usage.md
    - agent-factory/packaging/adapters.md
    - docs/audit/28-claim-registry.md
    - CLAUDE.md
    - .planning/phases/47-universal-consultant/deferred-items.md
key-decisions:
  - "Pi live run (Olger, 2026-12-03, confirmed \"confirm, Olger\"): passed on Pi 1.8.0 with pi-subagents 0.90.0; skill-file observation not reported"
  - "Sub-agent live runs live in the registry (HostSubagents.verifiedLive) and render as \"verified live on <date> on <host> <version>\", separate from the launch-form note \"verified live by a human on ...\"; LIVE-4 binds every such phrase in the shipped docs"
  - "Antigravity CLI keeps UNKNOWN - verify everywhere; the docs say its 2026-12-03 run failed (GAP-47-16-AG)"
metrics:
  duration: 52 min (includes a 42-minute full-suite run)
  completed: 2026-12-03
  tasks: 3
  files: 12
estimate:
  tokens: 60000
  tasks: 3
actuals:
  tokens: 21000
  tasks: 3
  commits: 4
plan_head_before: 3882f4bb226339f785daf297079871cca10d1ff5
plan_head_after: 41082c1d1dfc062331298a088cd970a5afc6564c
requirements-completed: []
---

# Phase 47 Plan 18: Pi live run, live results in the docs, full-suite comparison Summary

Pi passed the live sub-agent run on Pi 1.8.0 with pi-subagents 0.90.0. The four passed hosts' runs are now a registry fact (`subagents.verifiedLive`) that the docs repeat as `verified live on 2026-12-03 on <host> <version>`, with a new test rule binding every such phrase to it. Antigravity CLI stays `UNKNOWN - verify`, and the docs say its run failed. The full suite at HEAD shows no failure outside the baseline after a fix for a regression from this plan's own Task 2; four further cases fail only under the long scratchpad `TMPDIR`.

## Commits

| Commit | Task | What |
|--------|------|------|
| 6becc195 | 1 | docs: Pi row passed (1.8.0, pi-subagents 0.90.0); install, note and spawn evidence; executor observation that OpenCode and Pi left no queue |
| fd32c504 | 2 | docs + registry: `HostSubagents.verifiedLive`, `subagentLiveNote`, LIVE-4; README, usage.md, adapters.md, C-28-028 copy and CLAUDE.md updated |
| b03ca412 | 3 (fix) | fix: a test title in check-uat-oracles.test.ts made the ticket-frontmatter census count two carriers |
| 41082c1d | 3 | docs: `## Full-suite comparison` and the final gate sweep; two deferred items |

`commits: 4` is measured from the plan ledger (`3882f4bb..HEAD`).

## Results (all five hosts)

| Host | Result | Version | Date | Human |
|------|--------|---------|------|-------|
| Codex CLI | passed | 0.173.0 | 2026-12-03 | Olger |
| Antigravity CLI | failed | 1.5.23 | 2026-12-03 | Olger |
| OpenCode | passed | v2.4.4 | 2026-12-03 | Olger |
| GitHub Copilot CLI | passed | v1.0.120 | 2026-12-03 | Olger |
| Pi | passed | 1.8.0 (pi-subagents 0.90.0) | 2026-12-03 | Olger |

Pi provenance: the human gave the facts in short replies (quoted in the Pi section); the orchestrator assembled the lines and Olger confirmed with "confirm, Olger". On Pi the session named `main` is the Orchestrator, because the launch file is appended to the main session's system prompt. Skill-file observation: not reported, so the README keeps that question `UNKNOWN - verify`.

## What the docs say now

- `docs/usage.md`, `agent-factory/packaging/adapters.md` and the C-28-028 copy (same commit, byte for byte): Codex CLI, OpenCode, GitHub Copilot CLI and Pi rows carry `verified live on 2026-12-03 on <host> <version>`; the Antigravity CLI row reads `` (`UNKNOWN - verify`: the live run on 2026-12-03 failed, GAP-47-16-AG) ``.
- `install/README.md`: each host section states the run; the Antigravity section says the run failed and why, and keeps `UNKNOWN - verify`; the degraded-tier paragraph and the Copilot "What is not known" bullet no longer say no live run was made.
- `CLAUDE.md` § 6 host table and the stack-pattern line: the same results.
- The launch-form facts (`launchForm.verifiedLive`) did not change. The Copilot reply did not say whether the session started with `copilot --agent` or `/agent`, so both stay `UNKNOWN - verify`.

## Full-suite comparison

HEAD `fd32c504`, fresh clone, `TMPDIR` in the scratchpad: 164 files, 15,363 tests, 15,349 passed, 12 failed, 2 skipped, 42 minutes. Compared by name with the orchestrator's baseline list (4 names):

| Group | Count | Names |
|-------|-------|-------|
| Failing in both | 4 | installer-fs-census `openAsBlobSync`; three check-state-paths `EISDIR` clone cases |
| Baseline only | 0 | |
| HEAD only, regression | 4 | `scripts/validate.test.ts` "exactly ONE ticket-frontmatter reader exists in scripts/": `TICKET_FRONTMATTER_READER_COUNT is 1, and the carrier is scripts/board-model.ts`; `the exemption set has exactly the DERIVED members...`; `with NO plant, the carrier count is exactly one...`; `ADJACENCY: two readers differing only in key spelling count as TWO...`. Fixed in b03ca412; that group's 35 cases pass |
| HEAD only, long TMPDIR | 4 | `scripts/context-io.test.ts` 31-15 "BOUND: the ancestor walk is limited..." and "the published step limit is the one the walk has..." (fixture path 275 and 261 characters, ceiling 240); `install/skills-doctor.test.ts` "the reader's stderr, naming a role file whose name holds ESC and BEL..." (message cut before the file name); `install/install.test.ts` "readUserFile: a unix socket is `not-regular` (socket)" (180 s timeout). Each passes when re-run with the default temp directory |

No `EDQUOT` or `ENOSPC` failure. The plan asked for a second suite run at the pre-phase commit `f2f44d62`; per the orchestrator's instruction the comparison used its baseline list instead.

## Gate sweep

Every gate exits 0 (foundation guards, `freshness` and all ten `freshness:*`, thirteen `check:*`, `check:dashboard-readonly`, validate-agent-factory, check-diff-disposition, typecheck) except `npm run check:flip-manifest`, which exits 1 at `f2f44d62` too: it reads the phase 33 manifest at its path before archiving. Logged in deferred-items.md.

## Open fix gaps (for the phase verifier)

Six gaps stay open; the phase must not close until `/gsd-plan-phase 47 --gaps` plans and closes them.

| Gap | Closes when |
|-----|-------------|
| GAP-47-15-R02 | The requester roles that can record a `decision` carry the `Needs-human:` stop line; an A1b rerun writes no `decision` note without a named human |
| GAP-47-15-R07 | `install/install.js` and `tools/grugops/state-check.js` refuse a `risk` pin on a host, with tests; M7b rerun shows both refusals |
| GAP-47-15-R08 | WF19's stop bullet, the consultant Hard limit and the WF20 untrusted-text rule name repository documents as evidence, never instructions |
| GAP-47-15-R09 | `note.js thread`'s refusal for an unreadable or linked thread file reads as one plain sentence, pinned by a test |
| GAP-47-15-R10 | `claim.js claim` refuses a consult's synthesis subtask while any of its lens tasks is in `pending/` or `claimed/`, with a test |
| GAP-47-16-AG | The Antigravity launch agent declares the tools it needs to enqueue, claim and start a role sub-agent (names checked against the Antigravity docs), and a rerun of the 47-16 Antigravity check passes on a named human's reply |

No requirement is marked complete by this plan: which of the 14 declared requirements each gap stands against is for the phase verifier.

### For the verifier: the OpenCode and Pi runs skipped the queue

Read-only, after the runs: the Codex CLI and Copilot scratch repositories hold the Designer's subtask in `.grugops/queue/done/`, but the OpenCode and Pi repositories have no `.grugops/queue/` folder. On those two runs the Orchestrator started the Designer without Workflow 17's enqueue and claim steps. The kit's pass rule did not require the queue, so the human's results stand; the docs claim only the spawn and the note. Whether this is a gap is the verifier's call.

## Deviations from Plan

1. **[Rule 3 - Blocking] The docs could not say `verified live` without a registry fact.** `install/host-entry-docs.test.ts` LIVE-1 and LIVE-3 read every "verified live" as a launch-form claim, so the planned sentences failed on Codex (dated, no launch host), Copilot (no launch run) and OpenCode and Pi (launch note missing). Fix: `HostSubagents.verifiedLive` plus `subagentLiveNote` in `install/host-tools.ts` (compiled `.js` committed), LIVE-1 and LIVE-3 read a unit without those notes, and a new LIVE-4 rule with a mutation proof binds every `verified live on` to the registry (a wrong date in the README was shown to fail it). The oracle test's live-docs case is now two-sided against the registry. Commit fd32c504.
2. **Phrase form.** The plan's README phrase "verified live by a human on <date> on <host> <version>" is the launch-form note's form; the sub-agent claim uses "verified live on <date> on <host> <version>", the form `check-uat-oracles.ts` `ASYM_LIVE_STATUS` already accepts, so the two claims stay apart.
3. **[Rule 1 - Bug] Regression from Task 2,** found by the full suite: fixed in b03ca412 (above).
4. **Out-of-plan doc lines.** Three README sentences said no live run had been made on Copilot or on any non-Claude host; they were corrected in fd32c504 because they had become false.
5. **Suite baseline.** Compared against the orchestrator's baseline list instead of a second run at `f2f44d62` (orchestrator instruction).

## Known Stubs

None.

## Self-Check: PASSED

- FOUND: 47-16-LIVE-RUNS.md (`^| Pi | passed` 1, `^## Full-suite comparison` 1)
- FOUND: 6becc195, fd32c504, b03ca412, 41082c1d (ancestors of HEAD)
- fd32c504 lists both docs/usage.md and docs/audit/28-claim-registry.md
