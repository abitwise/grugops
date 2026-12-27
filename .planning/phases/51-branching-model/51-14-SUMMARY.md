---
phase: 51-branching-model
plan: 14
subsystem: governance
tags: [human-ruling, integration-branch, delivery, closing-run]
status: complete

requires:
  - phase: 51 (plan 13)
    provides: "51-13-FIXES.md with 46 open items for a named human"
provides:
  - "51-14-RULINGS.md: the human's reply word for word, and one ruling for each open item, PA-1 to PA-6 and RES-1"
  - "Four rulings applied: R-51-01, R-51-21, R-51-34, R-51-43"
  - "51-14-CLOSING.md: the full suite and 24 guards against the baseline, a proof per requirement, and two manual checks for the UAT"
  - "The list of 30 items for one gap round"
affects: [51 gap round, 51 UAT]

actuals:
  tokens: 24684   # chars/4 over `git diff 3932394f..394127e2`, this summary not counted
  tasks: 2
  commits: 8
plan_head_before: 3932394f21b9d1abe46c73d643e3ae3bbf6b31e9
plan_head_after: 394127e245d4a977d30d85bfe34bb8392e33dcc0

tech-stack:
  added: []
  patterns:
    - "A human's word for a held ticket covers one landing; the landing line in the note shows a later one"

key-files:
  created:
    - .planning/phases/51-branching-model/51-14-RULINGS.md
    - .planning/phases/51-branching-model/51-14-CLOSING.md
    - docs/audit/29-style-dispositions/51-14.md
  modified:
    - CHANGELOG.md
    - agent-factory/_commit-convention.md
    - agent-factory/contracts/board.md
    - agent-factory/workflows/05-pr-quality-gate.md
    - agent-factory/workflows/12-release.md
    - agent-factory/workflows/21-integration-branch.md
    - install/README.md
    - install/checkpoint-ask-rules.ts
    - install/checkpoint-ask-rules.js
    - scripts/flow-guidance-text.test.ts
    - scripts/install-docs.test.ts
    - scripts/integration-branch-git.test.ts

key-decisions:
  - "Olger accepted RES-1 and PA-1 to PA-6 on 2026-12-27; PA-6 goes further than D-12"
  - "Olger changed the wording of D-15 (R-51-01): a direct push of the commits of an open batch with 0 approvals is UNKNOWN - verify on a host"
  - "Olger ruled that a human merges every ticket that changes a CI file under integration-branch (R-51-52), an exception to D-06; the gap round builds it"
  - "Olger ruled that releasing a held ticket covers one landing only (R-51-21), and that a batch never moves by only a part of the landed work (R-51-43)"
  - "Olger accepted R-51-45 as open: how plans, UAT packs and version changes reach the base is separate work"

patterns-established:
  - "A shipped sentence about what the host refuses names what the host documents, and marks the rest UNKNOWN - verify"

requirements-completed: []   # all ten are listed again by the gap plans 51-15 and later, so none is complete yet

coverage:
  - id: D1
    description: "Each open item, each planner assumption and RES-1 has a ruling from a reply that ends with a typed name"
    verification:
      - kind: other
        ref: "the verify command of Task 1 on 51-14-RULINGS.md, exit 0"
        status: pass
    human_judgment: false
  - id: D2
    description: "The four small changes stand in the shipped texts, each with a test that failed first"
    requirement: BRANCH-03
    verification:
      - kind: unit
        ref: "scripts/install-docs.test.ts, scripts/flow-guidance-text.test.ts, scripts/integration-branch-git.test.ts"
        status: pass
    human_judgment: false
  - id: D3
    description: "The full suite shows no failing test that the baseline does not list"
    verification:
      - kind: unit
        ref: "npx vitest run --exclude '**/scripts/e2e/**' on 5a4afc24, exit 0"
        status: pass
    human_judgment: false
  - id: D4
    description: "A human merges a real batch, and the ask prompts appear in a live session"
    requirement: BRANCH-04
    verification: []
    human_judgment: true
    rationale: "An agent may not merge the batch or push to a real host, and the prompt appears only in an interactive session. Written up in 51-14-CLOSING.md"

duration: 2h 32min
completed: 2026-12-27
---

# Phase 51 Plan 14: Human rulings and closing run Summary

**A named human ruled on all 46 open items, the six assumptions and RES-1; four of the rulings are in the shipped texts, and the full suite has no new failure against the baseline**

**The phase is not complete.** 30 items need one gap round, `/gsd-plan-phase 51 --gaps`.

## Performance

- **Duration:** 2 h 32 min, of which 1 h 47 min were two full suite runs
- **Started:** 2026-12-27T17:55Z
- **Completed:** 2026-12-27T20:27Z
- **Tasks:** 2
- **Files:** 3 created, 12 modified, not counting this summary and `deferred-items.md`

## What the human ruled

| Ruling | Items |
|---|---|
| Changed, applied in this plan | R-51-01 (by name), R-51-21, R-51-34, R-51-43 |
| Fix first, for the gap round | R-51-52 (by name) and the 29 items below |
| Accepted as a known limit | RES-1 (by name), R-51-09, R-51-35 to R-51-39, R-51-47, R-51-48, R-51-50, R-51-51 |
| Accepted | PA-1 to PA-6, R-51-54 |
| Accepted as open, separate work | R-51-45, recorded in `deferred-items.md` |

The human gave the three serious answers by id. "The rest: as recommended" covers the others. The orchestrator offered the first four lines of the reply as a form, and the human typed the name.

## The gap for `/gsd-plan-phase 51 --gaps`

- **High:** R-51-52. Under this model a human merges every ticket that changes a CI file. The gap for a script that an existing CI file calls stays, and the human knows it.
- **Medium:** R-51-07, R-51-10, R-51-11, R-51-13, R-51-14, R-51-15, R-51-16, R-51-17, R-51-18, R-51-19, R-51-20, R-51-22.
- **Low:** R-51-23 to R-51-33, R-51-40, R-51-41, R-51-42, R-51-44, R-51-46, R-51-53.

## What changed in the shipped texts

- **R-51-01:** the guide has a paragraph "A direct push to the base". It says that the host refuses a push that belongs to no pull request, and that the push of the commits of an open batch with 0 approvals is `UNKNOWN - verify`. The commit convention, the ask-rule part, the paragraph about the clone and the comment in `install/checkpoint-ask-rules.ts` follow it. No grugops text gives an agent leave for that push.
- **R-51-21:** a human's word for a held ticket covers one landing. When the ticket lands again, it is held again. Git finds the later landing by its `Landing:` line, so a change of the ticket's status does not count.
- **R-51-34:** Workflows 05 and 12 give `Done` the meaning of the board contract: landed on the integration branch and passed UAT.
- **R-51-43:** a move takes everything that landed. When a held ticket stops it, the agent names the two ways out.
- **R-51-54:** the changelog names the fetch before an agent's own merge.

**For the human:** in enterprise mode a ticket still moves from `Ready to Release` to `Done` only after the deploy is approved. The Release Manager role says so, and D-24 keeps role files unchanged in this phase. Workflow 12 now says that this wait adds nothing to the meaning of `Done`.

## Task Commits

1. **Task 1: the rulings** - `2fb3546b` (docs)
2. **Task 2: apply and close**
   - R-51-01: `492df42c` (test), `bf7e8691` (fix)
   - R-51-21, R-51-34, R-51-43 and the changelog line: `19ae7b00` (test), `50cd2d14` (fix)
   - R-51-45: `5a46746c` (docs)
   - After the first closing run: `5a4afc24` (fix)
   - The closing record: `394127e2` (docs)

The first runs failed as planned: 2 cases for R-51-01, and 9 for the workflow changes. The three git cases of R-51-21 passed from the start, because they show what git answers and not what the text says.

## Checks

| Check | Result |
|---|---|
| Verify command of Task 1, on the rulings | exit 0 |
| Full suite on `5a4afc24`, in a clean clone | exit 0: 17070 tests, 17050 passed, 0 failed, 20 skipped |
| Comparison with the baseline | exit 0: `new 0` |
| Guards, freshness checks, validator, and no change of role files, role budget, dependencies or CLAUDE.md | exit 0 |
| 51 test files before the workflow commit | exit 1: 13 failed, all in two files that count documents in the working tree. An untracked file of the user stands there. Both files pass in a clean clone (177 tests) |

The end-to-end tests under `scripts/e2e/` were not run.

## Deviations from Plan

**1. [Rule 1 - Bug] The first closing run had 4 new failures, caused by this plan.** It ran on `5a46746c`. A census in `scripts/validate.test.ts` counts files that name both ticket keys. It read the word "column" in a sentence that this plan had pinned as such a name. `scripts/validate.test.ts` was not among the 51 files that ran before the commit. The sentence has other words now (`5a4afc24`), the census is unchanged, and the full suite ran again.

**2. Files outside the declared list.** The plan declares two files and lets a ruling ask for small changes of others. Those are listed above.

**3. A placeholder was renamed.** `<ticket file>` in Workflow 05 step 8 is now `<ticket-file>`, with its pins. The line now holds a `.grugops/context/` path, and the raw-write guard refuses a placeholder with a space there.

**4. The suite ran beside other projects.** The plan says to wait for other vitest runs. The user allowed one grugops run with one worker beside them.

**Impact:** no scope was added beyond the rulings.

## Issues Encountered

- The gap plans `51-15-PLAN.md` to `51-21-PLAN.md` appeared as untracked files while this plan ran. Another agent of the coordinating session writes them. This plan did not touch, stage or commit them.

## Known Stubs

None.

## User Setup Required

None now. The two manual checks in `51-14-CLOSING.md` are for the phase UAT, after the gap round, on a scratch repository. The first one also tries the direct push of R-51-01.

## Next Phase Readiness

- The gap round has its input: `51-14-RULINGS.md` and the list above.
- No requirement is marked complete. No gap item touches what BRANCH-08 and TIDY-02 promise, but the gap plans list both again, so they stay open too.
- Not verified: anything on a live git host, and the prompts in a live session.

## Self-Check: PASSED

- FOUND: .planning/phases/51-branching-model/51-14-RULINGS.md
- FOUND: .planning/phases/51-branching-model/51-14-CLOSING.md
- FOUND: docs/audit/29-style-dispositions/51-14.md
- FOUND: commit 2fb3546b
- FOUND: commit 492df42c
- FOUND: commit bf7e8691
- FOUND: commit 19ae7b00
- FOUND: commit 50cd2d14
- FOUND: commit 5a46746c
- FOUND: commit 5a4afc24
- FOUND: commit 394127e2
