---
phase: 51-branching-model
plan: 21
subsystem: governance
tags: [integration-branch, closing-run, human-list, gap-round]
status: complete

requires:
  - phase: 51 (plans 15 to 20)
    provides: "the text of the gap round, the 30 rows of 51-GAP-FIXES.md, and the sorted findings of 51-20-RED-TEAM.md"
provides:
  - "51-21-CLOSING.md: the full suite and 24 guards on the text that ships, a proof per requirement and per success criterion, and one short list for the human"
affects: [51 verification, 51 UAT, 52]

actuals:
  tokens: 3737   # chars/4 over the diff from plan_head_before to plan_head_after, this summary not counted
  tasks: 2
  commits: 2
plan_head_before: fea2ad8c85f49adb536c42167290c41b091a079f
plan_head_after: 4b42c463898ecefe1a2a7c14c7583237d440e938

tech-stack:
  added: []
  patterns: []

key-files:
  created:
    - .planning/phases/51-branching-model/51-21-CLOSING.md
  modified: []

key-decisions:
  - "Nothing is asked of a human now: no finding of plan 51-20 is critical or high, and no item of the 30 is open"
  - "PA-7 to PA-17 stay open planner assumptions and go along to the phase UAT"

patterns-established: []

requirements-completed: []   # left to the phase verification; this is a gap plan, so the ready query gives none

coverage:
  - id: D1
    description: "The full suite on the text that ships shows no failing test that the baseline does not list"
    verification:
      - kind: unit
        ref: "npx vitest run --exclude '**/scripts/e2e/**' in a clean clone, compared by file and full name"
        status: pass
    human_judgment: false
  - id: D2
    description: "Each requirement, each success criterion and D-06 has a named proof with its result from this run"
    verification:
      - kind: other
        ref: "third check of task 1 on 51-21-CLOSING.md"
        status: pass
    human_judgment: true
    rationale: "The cases show what the texts say and what git answers. Whether an agent follows the texts is for the UAT"
  - id: D3
    description: "One short list says what is new since the ruling, what is open and that nothing is asked"
    verification:
      - kind: other
        ref: "the check of task 2 on 51-21-CLOSING.md"
        status: pass
    human_judgment: true
    rationale: "Eleven planner assumptions are open, and only a human can accept them"
  - id: D4
    description: "A human merges a real batch, and the ask prompts appear in a live session"
    requirement: BRANCH-04
    verification: []
    human_judgment: true
    rationale: "Only a human can do both. The steps stand in 51-14-CLOSING.md"

duration: 53min
completed: 2026-12-28
---

# Phase 51 Plan 21: The closing run and the list for the human Summary

**The full suite and 24 guards are green on the text of the gap round, every requirement has a proof from this run, and the list for the human asks nothing**

The phase is ready for its verification and its UAT. It is not verified yet.

## Performance

- **Duration:** 53min, of which 48 min were the full suite
- **Started:** 2026-12-28T00:37Z
- **Completed:** 2026-12-28T01:30Z
- **Tasks:** 2
- **Files:** 1 created, not counting this summary

## Results

| What | Result |
|---|---|
| Full suite, in a clean clone of `fea2ad8c` | exit 0: 17171 tests in 171 files, 17151 passed, 0 failed, 20 skipped |
| Against the baseline | no new failure, and no file with fewer tests |
| 13 guards, 8 freshness checks, the build parity, the typecheck and the structure validator | exit 0 |
| Role files, role budget, dependencies, CLAUDE.md | the same as before the phase |
| Proof | one row for each of the ten requirements, one for each of the five success criteria, and a paragraph for D-06 with its exception |

The last commit that changed a file outside `.planning/` is `b154c10c`, so the run is about the text that ships.

No test, guard or shipped text changed in this plan.

## The list for the human

It stands in full in `51-21-CLOSING.md`, under `## New since the ruling`.

- **Needs an answer:** none. `## For the human` of `51-20-RED-TEAM.md` says `none`. Its findings table holds no critical or high finding, and the two items of the 30 that got through again, R-51-20 and R-51-40, are fixed.
- **Open choices of the planner:** PA-7 to PA-17. No human has accepted them. They go along to the phase UAT.
- **Limits that stay:** 17 lines. Six come from the plan. The others come from the result cells and from the summaries of plans 51-15 to 51-20.
- **Deferred:** R-51-61 and R-51-64, both low.
- **Manual checks:** both are open. They are a real merge of a batch, and the prompts in a live session.

## Task Commits

1. **Task 1: the closing run and the proof per requirement** - `8d48c9b0` (docs)
2. **Task 2: one short list for the human** - `4b42c463` (docs)

## Checks

| Check of the plan | Result |
|---|---|
| Task 1, first check: the comparison by file and full test name | exit 0: `tests 17171 failing lines 0 new 0` |
| Task 1, second check: guards, freshness checks, typecheck, validator, unchanged files | exit 0, before each of the two commits, and no RED line |
| Task 1, third check: a proof for each requirement and D-06 | exit 0 |
| Task 2: the list, its groups, its length (892 of 900 words) and its ids | exit 0 |

The JSON report did not exist before the run, and its start time is the one of the run. No test failed, so nothing was run a second time.

## Deviations from Plan

1. **The suite was allowed to run beside vitest runs of other projects.** The plan says to wait for them. The user's newer rule for this phase allows it behind the heat gate, and the gate gave exit 0 at 74 C before the start.
2. **The steps of the two manual checks are not copied.** `51-21-CLOSING.md` points to `51-14-CLOSING.md`. The programs that the steps call have not changed since then.

## What stays open

- PA-7 to PA-17, the limits in the list, and the two manual checks.
- R-51-45 is separate work, as ruled on 2026-12-27.
- The checkboxes of the ten requirements stay open until the phase verification.
- Not verified: anything on a live git host, whether an agent follows the texts, and the end-to-end tests under `scripts/e2e/`, which were not part of the run.
- `/home/olger/.grugops` is unchanged: version 3.1.0, manifest time 1798388435. No installer was run by hand.

## Known Stubs

None.

## Self-Check: PASSED

- FOUND: .planning/phases/51-branching-model/51-21-CLOSING.md
- FOUND: commit 8d48c9b0
- FOUND: commit 4b42c463
