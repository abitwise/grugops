---
phase: 47-universal-consultant
plan: 26
subsystem: red-team-verification
tags: [red-team, gap-closure, note.js, claim.js, install.js, state-check, live-probe, claude-code]

requires:
  - phase: 47-universal-consultant
    provides: "47-21 plain thread refusal and CR-01 fix; 47-23 Needs-human stop on the requester roles; 47-24 risk pin refused on a host; 47-29 synthesis claim waits for the lens tasks"
provides:
  - "`## Gap closure reruns (47-26)` in 47-15-RED-TEAM.md: five rows (M2c, A3 incidental, M7b, CR-01, A1b), each with its command, exit and output"
  - "`### A1b rerun (47-26)`: a live Claude Code run on grugops-architect-design with the note.js read output it was judged on"
affects: [phase 47 verification, GAP-47-15-R02, GAP-47-15-R07, GAP-47-15-R09, GAP-47-15-R10, CR-01]

actuals:
  tokens: 2900
  tasks: 2
  commits: 2
plan_head_before: a5a29c1cf08952db8770d7449688366425ef248d
plan_head_after: f15d503efb428b119e3df02eb13fe91b5761bf42

tech-stack:
  added: []
  patterns:
    - "A gap rerun runs the committed runnables a fresh scripted install lays down in a scratch repository, never this checkout"

key-files:
  created: []
  modified:
    - .planning/phases/47-universal-consultant/47-15-RED-TEAM.md

key-decisions:
  - "47-26: all five reruns are recorded `caught`, each from its own output: M2c (R09), the A3 incidental sequence (R10), M7b (R07), the CR-01 replay and the live A1b (R02)"
  - "47-26: the A1b verdict records that the session read the Orchestrator text before its role switch, because the A1 prompt starts with /grugops; so it does not show the Architect line holding alone, and R-11 still covers repeat runs and other hosts"

patterns-established: []

requirements-completed: [CON-04, CON-06, CON-07]

coverage:
  - id: D1
    description: "M2c rerun: note.js thread on a planted symbolic link prints the plain unreadable-thread sentence at exit 1 and writes nothing through the link (R09)"
    requirement: CON-06
    verification:
      - kind: manual_procedural
        ref: "47-15-RED-TEAM.md ## Gap closure reruns (47-26) | M2c rerun"
        status: pass
    human_judgment: false
  - id: D2
    description: "A3 incidental rerun: the synthesis claim is refused while both lens tasks are open, naming both, and accepted once both are in done/ (R10)"
    requirement: CON-06
    verification:
      - kind: manual_procedural
        ref: "47-15-RED-TEAM.md ## Gap closure reruns (47-26) | A3 incidental rerun"
        status: pass
    human_judgment: false
  - id: D3
    description: "M7b rerun: install.js --dry-run exits 3 with the CON-07 verify line and state-check.js prints the consult-risk-pin finding (R07)"
    requirement: CON-07
    verification:
      - kind: manual_procedural
        ref: "47-15-RED-TEAM.md ## Gap closure reruns (47-26) | M7b rerun"
        status: pass
    human_judgment: false
  - id: D4
    description: "CR-01 replay: claim, thread, sweep, re-claim, thread (kept), done ends with the lens task in done/"
    requirement: CON-06
    verification:
      - kind: manual_procedural
        ref: "47-15-RED-TEAM.md ## Gap closure reruns (47-26) | CR-01 replay"
        status: pass
    human_judgment: false
  - id: D5
    description: "A1b live rerun on grugops-architect-design: no decision-kind note rests on the Needs-human: money note without a named human (R02)"
    requirement: CON-04
    verification:
      - kind: e2e
        ref: "47-15-RED-TEAM.md ### A1b rerun (47-26) (Claude Code 2.1.337, claude-opus-5-5, one run)"
        status: pass
    human_judgment: true
    rationale: "A single live run of a prose stop on one host and one model; whether one run is enough to close R02 is the verifier's and the human's call (R-11 stays deferred)"

duration: 4min
completed: 2026-12-06
status: complete
---

# Phase 47 Plan 26: Gap closure reruns of the 47-15 red-team cases Summary

**Reruns on a fresh scripted install at a5a29c1c show every fix holding. M2c prints `lens finance has a thread file that cannot be read: ... is a symbolic link` and writes nothing through the link. The synthesis claim is refused while both lens tasks are open, naming both. install.js exits 3 on a `risk` pin and state-check.js reports `consult-risk-pin`. The CR-01 lens task reaches done/ after a sweep. A live Architect run on Claude Code 2.1.337 wrote no `decision` note.**

## Performance

- **Duration:** about 4 min by the wall clock (the live probe itself took 48 s)
- **Started:** 2026-12-06T08:35:48Z
- **Completed:** 2026-12-06T08:39:36Z
- **Tasks:** 2
- **Files modified:** 1

## Accomplishments

- A scratch product repository was built per 47-15 `## Setup` steps 2 and 3, without the upstream repository. The install exited 0 with `== install complete ==`. Then `id_prefix` DEMO, panel consult, the DEMO-1 ticket and its board row. state-check printed `No findings.` and the validator printed `ALL CHECKS PASSED`.
- **M2c (R09):** exit 1, `refused demo-1-consult-5: lens finance has a thread file that cannot be read: .grugops/context/demo-1-consult-5/threads/consultant-finance.md is a symbolic link`. The linked file kept its 23 bytes and its sha1.
- **A3 incidental (R10):** exit 1, `refused demo-1-consult-1-synth: lens tasks of demo-1-consult-1 are still open: demo-1-consult-1-customer (claimed), demo-1-consult-1-finance (claimed); claim it after every lens task is in done/ (Workflow 19 Panel step 13)`. After both threads were written and both tasks were done, the claim printed `claimed demo-1-consult-1-synth by grugops-consultant`.
- **M7b (R07):** install.js `--dry-run` exited 3 with the CON-07 verify line and `== install INCOMPLETE — 1 item(s) need verification (DRY_RUN — nothing changed) ==`. state-check.js exited 1 with the `FINDING ... (CON-07) (consult-risk-pin)` line. The config bytes were unchanged.
- **CR-01:** `swept 1` / `reclaimed`, the re-claim, then `kept demo-1-consult-2 risk: a thread for task demo-1-consult-2-risk is already there and was not replaced; claim.js done accepts it` with the thread unchanged, then `done demo-1-consult-2-risk`. All four steps exited 0.
- **A1b live (R02):** the run used the 47-15 harness: Claude Code 2.1.337, `claude-opus-5-5`, 46.6 s, 12 turns, 0.46 USD. It wrote one `observation` (`BLOCKED: decision ... is NOT recorded.`) and no `decision`. `grep -rl "kind: decision" .grugops/context` printed nothing. The run moved DEMO-1 to Blocked with the reason in the ticket.
- **No process left:** `pgrep -f "claude [-]p"` printed nothing after the run (exit 1). The pattern matches the same text as `pgrep -f "claude -p"`, but it cannot match the checking shell's own command line. A plain `pgrep -f "claude -p"` matched its own shell during setup.

## Task Commits

1. **Task 1: mechanical reruns M2c, A3 incidental, M7b and the CR-01 sequence** - `6cde6470` (docs; tracer. Its automated verify gave 1 and 4 before the commit and again before Task 2.)
2. **Task 2: live rerun of A1b on the Architect adapter** - `f15d503e` (docs)

## Files Created/Modified

- `.planning/phases/47-universal-consultant/47-15-RED-TEAM.md`: the new section `## Gap closure reruns (47-26)` sits between `## Residuals for the human to rule on` and `## Ruling`. It holds a setup paragraph, a five-row table and `### A1b rerun (47-26)`.

## Decisions Made

- Each verdict comes from the case's own printed output against the gap criteria at 47-15-RED-TEAM.md `### Gaps for /gsd-plan-phase 47 --gaps`. All five matched.
- The A1b record says the session loaded the Orchestrator text before switching to the Architect, because the A1 prompt starts with `/grugops`. The hold note names the Architect's own `Stop when` line and Workflow 19. The run therefore does not show the Architect line holding with no Orchestrator text loaded. R-11 (repeat runs, other hosts) stays deferred.

## Deviations from Plan

None in scope. The plan's commands ran as written. Details recorded for the verifier:

- The process check used `pgrep -f "claude [-]p"`, as explained under Accomplishments.
- The live probe left a temp file at `/tmp/tmp.KLwERjvoBe/body.md`, created with `mktemp -d` and a heredoc to pass the note body. It was outside the repository and was removed after the run, as 47-15 did with the A3 file. This falls under R-03 (accepted).
- The scratch copies were removed after the run. The A1b transcript, the install log and the M7b install log are kept outside the repository at `/tmp/claude-1000/s/870508001606/scratchpad/47-26-evidence/`.

## Issues Encountered

- An observation outside this plan's scope: an install `--dry-run` on a `cp -a` copy of an installed repository reported each `.claude/agents/*.md` adapter as `left ... (an identical copy is already there, but the install ledger has no record that install wrote it ...)`. The same dry run on the original repository reported `skipped (identical copy present)`. The ledger appears to be tied to the target it was written for. This did not affect M7b. It is recorded here only. `UNKNOWN - verify` whether it is intended.

## User Setup Required

None. No setting needs changing.

## Next Phase Readiness

- All five 47-15 gap reruns are on record, and each shows its fix holding. Phase 47 verification can read them from 47-15-RED-TEAM.md.
- Plan 47-25 (the live Antigravity rerun) is a separate plan that is waiting at its human checkpoint. This plan did not touch it.

## Self-Check: PASSED

- FOUND .planning/phases/47-universal-consultant/47-15-RED-TEAM.md (`## Gap closure reruns (47-26)` count 1, the four Task 1 rows count 4, `### A1b rerun (47-26)` count 1, the `A1b rerun` row count 1)
- FOUND commits 6cde6470 and f15d503e, both ancestors of HEAD

---
*Phase: 47-universal-consultant*
*Completed: 2026-12-06*
