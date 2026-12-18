---
phase: 49-safe-runs-recovery-and-claim-check
plan: 16
subsystem: bounded-runs
tags: [run-bounded.js, left-running, --check-left, --stop-left, role-switch-protocol, workflow-17, usage-docs, requirements, gap-closure, D-25, D-28, IN-02, WR-09]

requires:
  - phase: 49-safe-runs-recovery-and-claim-check
    provides: "plan 49-15 (the `run-bounded: left running: ...; handle H` stderr line and the `--check-left` / `--stop-left` modes), plan 49-02 (`## Bounded runs and hand-back` and the problem-report form), plan 49-13 (Workflow 17 step 8 and the disposition format)"
provides:
  - "_role-switch-protocol.md: a bounded run's last line, not exit 123 or 124, tells a limit from the command's own exit code (IN-02)"
  - "_role-switch-protocol.md: on a `left running:` line an agent stops nothing, publishes an `observation` whose body opens `left-running: <task-id>` with the whole line below, and says it in the hand-back (D-25)"
  - "REQUIREMENTS.md BOUND-03 names the same exception, landed in the same commit as the protocol (D-28)"
  - "Workflow 17 step 8: the Orchestrator checks each `left-running:` note with `--check-left`, stops by handle with `--stop-left` unless open work needs the processes, or records a `decision` note with the newest handle and the point to check again; it escalates refused and `no handle` lines and verifies none is left before the last open ticket lands (D-25)"
  - "docs/usage.md: a finished command's leftovers are reported and not stopped, and off a systemd user scope no limit applies to them until the Orchestrator acts (D-25)"
  - "docs/audit/29-style-dispositions/49-16.md: 16 rows, one per added clause"
affects: [49-17]

actuals:
  tokens: 5536      # chars/4 over the realized diff of this plan's three task commits (22145 chars of +/- lines)
  tasks: 3
  commits: 3
plan_head_before: 736e96fdca856ead73ac7bbd36c438e015801a3d
plan_head_after: 2500b1d17d4821efaab611212ea75d2e8b388deb

tech-stack:
  added: []
  patterns:
    - "Hand-over by note: an agent copies a program line that carries a handle into an ordinary `observation`, and the Orchestrator acts on the handle read back from the shared context"
    - "A rule that quotes program output is pinned to the program's source, so the rule cannot drift from what the program prints"

key-files:
  created:
    - docs/audit/29-style-dispositions/49-16.md
    - .planning/phases/49-safe-runs-recovery-and-claim-check/49-16-SUMMARY.md
  modified:
    - agent-factory/roles/_role-switch-protocol.md
    - agent-factory/workflows/17-task-claim.md
    - docs/usage.md
    - .planning/REQUIREMENTS.md
    - scripts/runnable-ref/note.test.ts
    - scripts/flow-guidance-text.test.ts

key-decisions:
  - "The plan's protocol, Workflow 17 and usage text went in word for word; every checker and pin passed on it, so no wording changed"
  - "The replaced exit-124 sentence derives no removed clause against base e8d7802 (plan 49-02 added it later); the 49-02 row stays as that plan's record and the 49-16 line 42 row names what replaces it"
  - "The step 8 pin is one `it` in the existing Workflow 17 describe, beside the plan 49-02 problem-report pin; no existing assertion changed"

patterns-established:
  - "left-running note: an `observation` whose body opens `left-running: <task-id>`, then the program's whole `run-bounded: left running: ...; handle H` line"

requirements-completed: [BOUND-01, BOUND-03, BOUND-04]

coverage:
  - id: D1
    description: "A leftover's `left running:` line, written into an `observation` through the committed note.js and read back, gives a handle that the committed run-bounded.js `--stop-left` accepts: `stopped H (1 process)`, exit 0, and the child is gone within 3 s"
    requirement: BOUND-01
    verification:
      - kind: integration
        ref: "scripts/runnable-ref/note.test.ts#a left-running report is an ordinary observation (49-16, D-25)"
        status: pass
    human_judgment: false
  - id: D2
    description: "The protocol reads the last line for a limit (IN-02) and hands a `left running:` line to the Orchestrator (D-25); the stop-before-hand-back sentence stays; the quoted strings occur in run-bounded.ts; REQUIREMENTS.md BOUND-03 agrees on all four parts"
    requirement: BOUND-03
    verification:
      - kind: unit
        ref: "scripts/flow-guidance-text.test.ts#the probe rule reads the last line and hands leftovers to the Orchestrator (D-25, IN-02; plan 49-16)"
        status: pass
      - kind: other
        ref: "Task 1 agreement check (node -e over REQUIREMENTS.md and the protocol): four `agree` lines, exit 0"
        status: pass
    human_judgment: false
  - id: D3
    description: "Workflow 17 step 8 has the sentence and six sub-bullets before `## Keep capacity full`, each opening with an approved verb, naming `--check-left` and `--stop-left`, with no pkill, killall or kill -9; stop bullets stay 69 and session start keeps 9 steps"
    requirement: BOUND-01
    verification:
      - kind: unit
        ref: "scripts/flow-guidance-text.test.ts#step 8 decides on each `left-running:` note: check, stop by handle or record when to check again, escalate, verify none is left (2026-12-18, plan 49-16; D-25)"
        status: pass
      - kind: unit
        ref: "scripts/checkpoints.test.ts (WORKFLOW_STOP_BULLET_COUNT 69)"
        status: pass
    human_judgment: false
  - id: D4
    description: "docs/usage.md states that a leftover is reported and not stopped, and has no limit off a systemd user scope until the Orchestrator acts; the committed tree passes the banned-claims, public-docs vocabulary and audit-register checkers"
    requirement: BOUND-04
    verification:
      - kind: other
        ref: "CHECK_ROOT=<git archive HEAD copy> node scripts/check-banned-claims.js, check-public-docs-vocabulary.js, check-audit-register.js: ALL CHECKS PASSED each"
        status: pass
      - kind: unit
        ref: "scripts/check-uat-oracles.test.ts, scripts/check-audit-register.test.ts"
        status: pass
    human_judgment: false
  - id: D5
    description: "Whether a live Orchestrator actually acts on a `left-running:` note at step 8 (instruction text, not enforced by any program)"
    requirement: BOUND-03
    verification: []
    human_judgment: true
    rationale: "Agent behaviour under instruction text; no test can show a host's Orchestrator follows step 8. Accepted as instruction-only in AR-49-02 (T-49-73)."

duration: 10min
completed: 2026-12-18
status: complete
---

# Phase 49 Plan 16: agents hand a bounded command's leftovers to the Orchestrator, which decides by handle Summary

**Role agents now read a bounded run's last line, not exit 123 or 124, to tell whether a limit stopped it (IN-02). On a `run-bounded: left running:` line an agent stops nothing it names. Instead it publishes an `observation` whose body opens `left-running: <task-id>` with the whole line below it, and says so in the hand-back. REQUIREMENTS.md BOUND-03 names the same single exception, in the same commit (D-28). In Workflow 17 step 8 the Orchestrator then decides on each note. It checks with `--check-left`, stops by handle with `--stop-left` unless open work still needs the processes, or records when to check again. It escalates what it cannot act on and makes sure nothing is left before the last open ticket lands. The usage page states the residual: off a systemd user scope, a leftover has no limit until then.**

## Performance

- **Duration:** 10 min
- **Started:** 2026-12-18T11:23:18Z
- **Completed:** 2026-12-18T11:33:07Z
- **Tasks:** 3
- **Files modified:** 7

## Accomplishments
- D-25 now works end to end through the committed programs. run-bounded.js (on the route without a scope) reports a leftover. Its line goes into an `observation` through note.js and reads back unchanged. The handle taken from that read-back stops the child through `--stop-left`.
- The protocol has one replaced sentence and one new line of three sentences. The role corpus is 66294 B, as the plan measured, below the 68000 B warning line. No other role file changed, and no adapter was regenerated: `npm run freshness:adapters` reports 0 byte differences.
- REQUIREMENTS.md BOUND-03 names the exception. Its ID, the `[x]` and the row `| BOUND-03 | Phase 49 | Complete |` stay, and the protocol and the requirement land in one commit (`97f18df0`).
- Workflow 17 step 8 now has one sentence and six sub-bullets. `## Stop conditions` is unchanged, so WORKFLOW_STOP_BULLET_COUNT stays 69, and `## Session start` keeps its 9 steps.
- docs/usage.md has two sentences in the run-bounded bullet. install/README.md is unchanged.

## Task Commits

1. **Task 1 (tracer): the `left-running:` hand-over, the last-line rule and BOUND-03 (D-25, D-28, IN-02):** `97f18df0` (feat)
2. **Task 2: Workflow 17 step 8 decides on each reported leftover (D-25):** `484db8fb` (feat)
3. **Task 3: the usage page says what happens to a finished command's leftovers (D-25):** `2500b1d1` (docs)

**Plan metadata:** recorded in the docs commit that follows this summary.

## Files Created/Modified
- `agent-factory/roles/_role-switch-protocol.md`: the last-line rule (replaces the exit 124/123 sentence) and the `left-running:` hand-over line
- `agent-factory/workflows/17-task-claim.md`: step 8's decision sentence and six sub-bullets
- `docs/usage.md`: two sentences in the run-bounded bullet
- `.planning/REQUIREMENTS.md`: BOUND-03 reworded (D-28), with the `Last updated` footer line
- `docs/audit/29-style-dispositions/49-16.md`: 4 protocol rows and 12 Workflow 17 rows
- `scripts/runnable-ref/note.test.ts`: the end-to-end left-running case (run-bounded.js → note.js → `--stop-left`)
- `scripts/flow-guidance-text.test.ts`: one describe for the protocol (4 cases) and one `it` for step 8

## Verification

- Plan-level vitest call (note, flow-guidance-text, check-diff-disposition, host-subagents, check-role-rules, adapter-byte-baseline, check-uat-oracles, check-audit-register, install/mode-census): 9 files, 956 tests passed. scripts/checkpoints.test.ts passed as well (119 tests). No EDQUOT error was seen. One vitest process ran at a time.
- `node scripts/check-foundation-guards.js`, `check-role-rules.js`, `check-imperative-lexicon.js` and `check-diff-disposition.js` each exited 0.
- `npm run freshness:adapters`: 27 adapters compared, 0 byte differences.
- Task 1's agreement check printed four `agree` lines and exited 0.
- The committed tree, extracted from `git archive HEAD` into a folder under `~/.cache`, passed check-banned-claims, check-public-docs-vocabulary and check-audit-register with CHECK_ROOT set. Only that folder was removed afterwards.
- Acceptance counts: `Exit 124 is the time limit` 0, protocol `left-running:` 1, `except processes a bounded command left running` 1, the checked BOUND-03 line 1, the BOUND-03 traceability row 1, Workflow 17 `--stop-left` 1 and `left-running:` 1, `no limit applies to such a process until then` 1.
- No test process was left. A listing of node processes running the never-ending child script found none, and no `grugops-bounded-*` unit was listed.
- The full suite was not run here; plan 49-17 runs it.

## Decisions Made

See `key-decisions` in the frontmatter. In short: every piece of text went in word for word as the plan gave it. The replaced sentence has no removed-clause row, because it came after the base commit. The step 8 pin sits beside the problem-report pin of plan 49-02.

## Deviations from Plan

None. The plan was executed exactly as written.

### Plan notes

- Step 1 of Task 1 asked for a RED case first in note.test.ts. That case passed on its first run, because plans 49-15 (run-bounded.js) and 41 (note.js) already carry the whole behaviour. It pins that no program change is needed, as the plan 49-02 problem-report case does. The Task 1 RED came from the protocol pins in flow-guidance-text.test.ts. Before the protocol edit, 3 of 4 cases failed on their assertions. The fourth, which checks that the BOUND-03 sentence is still there, passed, as it should.
- `check-diff-disposition.js` printed no finding for the protocol clauses, because the role-rule inventory stand-in admits them. The 4 protocol rows were written from the clauses `changedClauses` derives, as plan 49-02 did. For step 8 the checker printed 12 findings, and each one now has a row.

## Issues Encountered

None.

## Known Stubs

None.

## Next Phase Readiness

Ready for 49-17, which runs the full suite. ROADMAP.md success criterion 2 of phase 49 still restates BOUND-03 without the exception. The plan leaves it as it is on purpose, because D-28 names REQUIREMENTS.md only.

## Self-Check: PASSED

- FOUND: docs/audit/29-style-dispositions/49-16.md
- FOUND: agent-factory/roles/_role-switch-protocol.md (`left-running:` once)
- FOUND: agent-factory/workflows/17-task-claim.md (`left-running:` once)
- FOUND commits: 97f18df0, 484db8fb, 2500b1d1 (each an ancestor of HEAD)
