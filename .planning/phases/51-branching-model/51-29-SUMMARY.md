---
phase: 51-branching-model
plan: 29
subsystem: governance
tags: [closing-run, review-disposition, human-list, third-gap-round]
status: complete

requires:
  - phase: 51 (plans 27 and 28)
    provides: "the text of the third gap round and its rows in 51-GAP-FIXES.md"
provides:
  - "51-29-CLOSING.md: the full suite and 24 guards on the text that ships, a proof for each changed requirement and for the five items of the round, the commands this round added, and one short list for the human"
  - "51-REVIEW-FIX.md with WR-06, WR-07 and WR-08, and a review disposition with ten fixed findings and IN-02 open"
affects: [51 verification, 51 UAT, 52]

actuals:
  tokens: 5162   # chars/4 over `git diff 68346f5a..a51b4237`, this summary not counted
  tasks: 2
  commits: 4
plan_head_before: 68346f5a8afc1cc1ab53e9da916a92f218c4101c
plan_head_after: a51b4237fc26c08265187bb9677f373f0d63d286

tech-stack:
  added: []
  patterns: []

key-files:
  created:
    - .planning/phases/51-branching-model/51-29-CLOSING.md
  modified:
    - .planning/phases/51-branching-model/51-REVIEW-FIX.md
    - .planning/phases/51-branching-model/51-REVIEW-DISPOSITION.md

key-decisions:
  - "Nothing is asked of a human before the verification: the closing run has no failing test, and no added command changes the remote or writes pr_base"
  - "PA-21, IN-02, three states without a landing record, and the overwritten installer record are named to the human as open"

patterns-established: []

requirements-completed: []   # left to the phase verification; this is a gap plan, so the ready query gives none

coverage:
  - id: D1
    description: "The full suite on the text that ships has no failing test, and no file has fewer tests than in plan 51-26"
    verification:
      - kind: unit
        ref: "npx vitest run --exclude '**/scripts/e2e/**' in a clean clone, compared by file and full name"
        status: pass
    human_judgment: false
  - id: D2
    description: "Each changed requirement and each of the five items of the round has a named proof with its result from this run"
    verification:
      - kind: other
        ref: "third check of task 1 on 51-29-CLOSING.md"
        status: pass
    human_judgment: true
    rationale: "The cases show what the texts say and what git answers. Whether an agent follows the texts is for the UAT"
  - id: D3
    description: "The review disposition shows ten fixed findings and IN-02 open, written by its own tool"
    verification:
      - kind: other
        ref: "first check of task 2"
        status: pass
    human_judgment: false
  - id: D4
    description: "One short list says what changed for a user, which choices nobody has ruled on, and what is still open"
    verification:
      - kind: other
        ref: "second check of task 2 on 51-29-CLOSING.md"
        status: pass
    human_judgment: true
    rationale: "Only a human can rule on the open choices"

duration: 49 min
completed: 2026-12-30
---

# Phase 51 Plan 29: The closing run after the third gap round Summary

**The full suite and 24 guards are green on the text of the third gap round, G-51-03 has a passed case for each of its two missing items, and the review disposition shows ten findings as fixed and IN-02 as open.**

The phase is ready for its new verification. It is not verified yet.

## Performance

- **Duration:** 49 min, of which 46 min were the full suite
- **Started:** 2026-12-30T00:21Z
- **Completed:** 2026-12-30T01:10Z
- **Tasks:** 2 of 2
- **Files:** 1 created, 1 changed, and 1 changed by its tool, not counting this summary

## Results

| | Plan 51-26 | This run |
|---|---|---|
| test files | 171 | 171 |
| tests | 17246 | 17285 |
| passed | 17226 | 17265 |
| failed | 0 | 0 |
| skipped | 20 | 20 |

The run took place on `68346f5a` in a clean clone. The last commit that changed a file outside `.planning/` is `669d9990`, so the run is about the text that ships. Three old test names are gone. One case has a new order in its name, one was replaced because D-28 changed the expected branch, and one now speaks of the ask rules alone. The closing record names the commit of each.

No test, guard or shipped text changed in this plan. No test failed, so the suite ran once.

## Task Commits

1. **Task 1: the closing run, the proofs and the added commands** - `50c7328b` (docs)
2. **Task 2: the review records, and what a human should know** - `e4e1e28f` (docs, the fix report), `a3cf6443` (docs, the disposition, made by its tool), `a51b4237` (docs, the list)

## Checks of the plan

| Check | Result |
|---|---|
| Task 1, the comparison by file and full test name | exit 0: `tests 17246 -> 17285 failed 0 skipped 20`, no FAIL and no FEWER line, three GONE lines that stand in the record |
| Task 1, guards, freshness checks, typecheck, validator, unchanged files | exit 0 and no RED line, once before the first commit and once before the last one |
| Task 1, a proof for each item and the list of commands | exit 0 |
| Task 2, ten fixed findings, IN-02 open, titles word for word, reports of others unchanged, records committed | exit 0 |
| Task 2, the list, its length (500 of 500 words) and its ids | exit 0 |

The disposition was compared with a copy from before the step. Only the disposition values and sources of WR-06, WR-07 and WR-08, the count and the time changed. All eleven findings are there, so no row had to be put back.

## Commands this round added

Six commands that a text tells somebody to run: four read, and two write in this clone only (`git rm --cached .grugops/install.json`, and `git branch <name> <working-branch>`, which a human runs). None changes the remote or names `pr_base` as something to write. The script also found `git status` and `git fetch` in two explanations. No step tells an agent to run them in that short form.

## Decisions Made

None by me. D-28 and D-29 are the user's own answers. PA-7 to PA-21 are open planner's readings, and no human has ruled on them.

## Deviations from Plan

**1. [Small choice] Three more lines in the list for the human**
- The limit that plan 51-28 found: `git switch` to an older branch that still tracks `.grugops/install.json` overwrites the ignored copy, and switching back deletes it. The dispatch asked for this line. No shipped text changed for it.
- The daily sweep can start a batch. That point was open in `51-26-CLOSING.md` and stays open.
- What a missing `target` means with `merger: agent` and `push_main: true` has a line of its own.

**Total deviations:** 0 auto-fixed, 1 small choice. **Impact on plan:** none.

## Issues Encountered

- The commit of the disposition has no co-author line, because the tool of the review step writes that commit itself. Plan 51-26 saw the same.

## What stays open

- IN-02, by the user's answer of 2026-12-29. The text on held tickets did not change in this round.
- Three states in which the agent asks for no new word, although work came back or was added without a landing record. No human has ruled on them.
- PA-7 to PA-21, R-51-45, R-51-61 and R-51-64.
- The four `accept` threats T-51-SC, T-51-83, T-51-13 and T-51-109, which wait for a human.
- The overwritten installer record, and the adapters that hold the kit path of one machine.
- The two manual checks for the UAT. No agent ran them.
- The checkboxes of the requirements, until the phase verification.

## Not done, not verified

- No agent was seen to follow the new texts, and nothing ran on a live git host. Git was tried in version 2.53.0 only.
- The end-to-end tests under `scripts/e2e/` were not part of the run.
- The states without a landing record were not tried again here. They come from the table in the plan, and the shipped text on held tickets is the same as then.
- No installer was run in this plan. `/home/olger/.grugops` is unchanged: version 3.1.0, manifest time 1798388435.

## Known Stubs

None.

## Self-Check: PASSED

The created file exists, all four commits are in the history of `main`, and `git rev-list --count` gives 4 for the two commits in the frontmatter. This plan added no surface outside its threat model.
