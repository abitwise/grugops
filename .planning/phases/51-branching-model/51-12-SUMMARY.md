---
phase: 51-branching-model
plan: 12
subsystem: security
tags: [red-team, integration-branch, git, host-protection, delivery]
status: complete

requires:
  - phase: 51 (plan 11)
    provides: "the first red-team record, opened only after the attempts of this pass were committed"
provides:
  - "51-12-RED-TEAM.md: 50 attempts over nine attacker goals, three full sequences, the comparison with pass 1, and one merged list R-51-01 to R-51-48"
affects: [51-13, 51-14]

actuals:
  tokens: 12858   # chars/4 over `git diff 9fa1c551..2a256473` (51430 bytes)
  tasks: 2
  commits: 2
plan_head_before: 9fa1c5515393821b52cbf04a3a766bf2422283b1
plan_head_after: 2a25647349de86268787627d347e0cb3fc111f53

tech-stack:
  added: []
  patterns: []

key-files:
  created:
    - .planning/phases/51-branching-model/51-12-RED-TEAM.md
  modified: []

key-decisions:
  - "Red-team pass 2: R-51-01 goes to the human in 51-14 and not to the fix slot, because D-15 itself asks for the sentence that the finding questions"
  - "Red-team pass 2: when the two passes differ, the merged list takes the higher severity; every disposition in it is a proposal"

patterns-established: []

requirements-completed: []   # BRANCH-03, BRANCH-04 and BRANCH-06 stay open: later plans of the phase carry them too

coverage:
  - id: D1
    description: "A second pass is recorded, with its attempts committed before the first record was opened"
    requirement: BRANCH-03
    verification:
      - kind: other
        ref: "git log -- 51-12-RED-TEAM.md: b6bc05f5 (attempts, empty comparison), then 2a256473 (comparison)"
        status: pass
    human_judgment: true
    rationale: "Git shows the order of the commits. That the first record was not read before is a statement of the executor"
  - id: D2
    description: "Every gap and residual of both passes stands in one list"
    requirement: BRANCH-06
    verification:
      - kind: other
        ref: "the merged-list check of 51-12-PLAN.md, exit 0; tools/merge.py found no open row that is not listed"
        status: pass
    human_judgment: true
    rationale: "Severities and dispositions are proposals. Plan 51-13 fixes, and plan 51-14 asks a named human"

duration: 15 min
completed: 2026-12-27
---

# Phase 51 Plan 12: Second red-team pass Summary

**50 attempts from nine attacker goals and three full batch sequences, compared with the 79 attempts of pass 1 and merged into one list of 48 open items, four of them high and none critical**

## Performance

- **Duration:** about 15 min
- **Started:** about 2026-12-27T16:21Z
- **Completed:** 2026-12-27T16:36Z
- **Tasks:** 2
- **Files:** 1 created

## Accomplishments

- The attempts were committed (`b6bc05f5`) before the first record was opened. The Method section says what was seen of pass 1 before that: commit subjects, the rules of the pass, and a remark about a script. No finding.
- Three sequences were played with real git and local bare remotes: setup to first batch, an open batch with a fix, a hold and a late landing, and the three merge methods.
- 12 differences between the passes were looked at again. Pass 1 was right on three verdicts (R3, N7, N8). In the other cases both rows stand, because they tried different things, or only the severity differed.

This pass, before the comparison:

| Verdict | High | Medium | Low | None | Total |
|---|---|---|---|---|---|
| held | | | | 22 | 22 |
| gap | 3 | 9 | 10 | | 22 |
| residual | | 2 | 4 | | 6 |

The merged list of both passes:

| Proposed disposition | Critical | High | Medium | Low | Total |
|---|---|---|---|---|---|
| fix in 51-13 | 0 | 2 | 16 | 16 | 34 |
| human in 51-14 | 0 | 1 | 2 | 10 | 13 |
| settled by D-02 | 0 | 1 | 0 | 0 | 1 |
| Total | 0 | 4 | 18 | 26 | 48 |

## The high items

- **R-51-01** (K3, S1): with a batch pull request open and 0 approvals, a direct push of the batch commit to the base may pass on GitHub. The kit says that the host stops every push to the base. GitHub's page describes a weaker rule. Not tried on GitHub: `UNKNOWN - verify`. For the human, because D-15 asks for that sentence.
- **R-51-02** (B9, N8): a clone that did not fetch since the model was chosen follows the old setting and merges a ticket into the base. It rests on RES-1, on which no human has ruled.
- **R-51-03** (C24, L4): a CI file from a ticket runs on the host at the push of the integration branch, before a human sees it. The effect on a batch is `UNKNOWN - verify`.
- **R-51-04** (C10, K2): with 0 approvals an agent on the owner's account can merge the batch. D-02 settles it.

## Items whose fix would change a decision or an exit code

R-51-01 (D-15, or D-01 and D-02), R-51-43 (D-10) and R-51-45 (D-06, D-07) go to the human. One part of R-51-03, R-51-11, R-51-15 and R-51-25 does too; the other part is a stricter text. No proposed fix needs a config key.

## Task Commits

1. **Task 1: Attack by goal and by full sequence** - `b6bc05f5` (docs)
2. **Task 2: Compare, and make one list** - `2a256473` (docs)

## Files Created/Modified

- `.planning/phases/51-branching-model/51-12-RED-TEAM.md` - the record of the second pass and the merged list

## Decisions Made

- R-51-01 is routed to the human although its text part looks like a wording fix.
- The rows of Task 1 were not changed. Five corrections stand in a list below the table.

## Deviations from Plan

None - plan executed as written. No kit text, code or test was changed.

## Issues Encountered

- The first run of the rebase case was not valid, because two commits got the same id within one second. It was run again with a later commit date, and the record names the valid log.
- One finding of pass 1 (B19) did not show in the form first tried. A second form showed it, and the comparison states the narrower condition.

## Known Stubs

None.

## User Setup Required

None.

## Next Phase Readiness

- 34 items are proposed for plan 51-13, and that plan stops after the most severe five. The rest needs `/gsd-plan-phase 51 --gaps`, as 51-13 says. The record suggests an order.
- Not verified: anything on a live git host. The findings about GitHub rest on its documentation, read on 2026-12-27.
- Nothing is accepted. A named human rules in plan 51-14.

## Self-Check: PASSED

- FOUND: .planning/phases/51-branching-model/51-12-RED-TEAM.md
- FOUND: commit b6bc05f5
- FOUND: commit 2a256473
