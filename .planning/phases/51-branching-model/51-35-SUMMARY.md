---
phase: 51-branching-model
plan: 35
subsystem: governance
tags: [closing-run, review-disposition, human-list, fifth-gap-round]
status: complete

requires:
  - phase: 51 (plans 33 and 34)
    provides: "the text of the fifth gap round and its rows in 51-GAP-FIXES.md"
provides:
  - "51-35-CLOSING.md: the full suite and 24 guards on the text that ships, a proof for each changed requirement and for the five items of the round, the commands this round added, and one list for the human"
  - "51-REVIEW-FIX.md with WR-14 to WR-16, and a review disposition with eighteen fixed findings and IN-02 and IN-03 open"
affects: [51 verification, 51 security audit, 51 UAT, 52]

actuals:
  tokens: 6492   # chars/4 over `git diff e731c8c3..652d70fe`, this summary not counted
  tasks: 2
  commits: 4
plan_head_before: e731c8c37f0edef456d706d669bedec3b8b71227
plan_head_after: 652d70fe6c3fa851e2982a1076e26ac8a5ecb1ef

tech-stack:
  added: []
  patterns: []

key-files:
  created:
    - .planning/phases/51-branching-model/51-35-CLOSING.md
  modified:
    - .planning/phases/51-branching-model/51-REVIEW-FIX.md
    - .planning/phases/51-branching-model/51-REVIEW-DISPOSITION.md

key-decisions:
  - "Nothing is asked of a human before the verification: the closing run has no failing test, and no added command changes the remote or writes pr_base"
  - "PA-27 to PA-31, IN-02 and IN-03 are named to the human as open; T-51-175 is named as fixed by a text and not accepted"

patterns-established: []

requirements-completed: []   # left to the phase verification; this is a gap plan, so the ready query gives none

coverage:
  - id: D1
    description: "The full suite on the text that ships has no failing test, and no file has fewer tests than in plan 51-32"
    verification:
      - kind: unit
        ref: "npx vitest run --exclude '**/scripts/e2e/**' in a clean clone, compared by file and full name"
        status: pass
    human_judgment: false
  - id: D2
    description: "Each changed requirement and each of the five items of the round has a named proof with its result from this run; G-51-05 has one for each of its four states and T-51-175 one for each of its five"
    verification:
      - kind: other
        ref: "third check of task 1 on 51-35-CLOSING.md"
        status: pass
    human_judgment: true
    rationale: "The cases show what the texts say and what git answers. Whether an agent follows the texts is for the UAT"
  - id: D3
    description: "The review disposition shows eighteen fixed findings, and IN-02 and IN-03 open, written by its own tool"
    verification:
      - kind: other
        ref: "first check of task 2"
        status: pass
    human_judgment: false
  - id: D4
    description: "One list says what changed for a user, which choices nobody has ruled on, and what is still open"
    verification:
      - kind: other
        ref: "second check of task 2 on 51-35-CLOSING.md"
        status: pass
    human_judgment: true
    rationale: "Only a human can rule on the open choices"

duration: 54 min
completed: 2026-12-31
---

# Phase 51 Plan 35: The closing run after the fifth gap round Summary

**The full suite and 24 guards are green on the text of the fifth gap round, G-51-05 has a passed case for each of its four states and T-51-175 one for each of its five, and the review disposition shows eighteen findings as fixed and IN-02 and IN-03 as open.**

The phase is ready for its new verification and security audit. It is not verified yet. `51-SECURITY.md` still lists T-51-175 as open, until that audit decides.

## Performance

- **Duration:** 54 min, of which 49 min were the full suite
- **Started:** 2026-12-30T23:49Z
- **Completed:** 2026-12-31T00:43Z
- **Tasks:** 2 of 2
- **Files:** 1 created, 1 changed, and 1 changed by its tool, not counting this summary

## Results

| | Plan 51-32 | This run |
|---|---|---|
| test files | 171 | 171 |
| tests | 17352 | 17421 |
| passed | 17332 | 17401 |
| failed | 0 | 0 |
| skipped | 20 | 20 |

The run took place on `e731c8c3` in a clean clone. The last commit that changed a file outside `.planning/` is `8198115b`, so the run is about the text that ships. One old test name is gone: a 51-WR-12 case says "takes a tracked file out" now and no longer "takes the file out" (plan 51-33, `454f982f`).

No test, guard or shipped text changed in this plan. No test failed, so the suite ran once.

## Task Commits

1. **Task 1: the closing run, the proofs and the added commands** - `15f65910` (docs)
2. **Task 2: the review records, and what a human should know** - `3899fa7f` (docs, the fix report), `7891d1dd` (docs, the disposition, made by its tool), `652d70fe` (docs, the list)

## Checks of the plan

| Check | Result |
|---|---|
| Task 1, the comparison by file and full test name | exit 0: `tests 17352 -> 17421 failed 0 skipped 20`, no FAIL and no FEWER line, one GONE line that stands in the record |
| Task 1, guards, freshness checks, typecheck, validator, unchanged files | exit 0 and no RED line, once before the first commit and once after the last one of the tasks |
| Task 1, a proof for each item and the list of commands | exit 0 |
| Task 2, eighteen fixed findings, IN-02 and IN-03 open, titles word for word, reports of others unchanged, records committed | exit 0 |
| Task 2, the list, its length (748 of 750 words) and its ids | exit 0 |

The disposition was compared with the copy from before the step. Only the disposition values and sources of WR-14 to WR-16, the count and the time changed. All twenty findings are there, so nothing had to be put back.

## Commands this round added

Fourteen commands. Six read. Eight write in this clone or in a new folder only. An agent runs each of them. None changes the remote or names `pr_base` as something to write.

Three things differ from the list in the plan, and the record names them. Plan 51-33 added `--no-overwrite-ignore` to a switch. The sentence "A ticket's own worktree keeps its branch" adds no command. The carried item on a staged record whose file is gone adds none either, but five commands now run in that state too.

## Decisions Made

None by me. PA-7 to PA-31 are open planner's readings, and no human has ruled on them.

## Deviations from Plan

**1. [Small choice] The proof table has more lines than one per item.** The three `missing` items and the four states of G-51-05, the carried item and the five states of T-51-175 each have their own line.

**2. [Ordered by the dispatch] The list for the human names more limits than the plan asks for.** They come from the summaries of plans 51-33 and 51-34: those that can lose a file or work, and two states in which an agent gets stuck.

**3. [Small choice] The list says that `squash` keeps the old paths from the host only when the ticket's branch was not pushed.** The plan says only that `squash` does not carry them. A pushed branch holds the commit itself. This follows from how a push works, and no case of its own tests it.

**Total deviations:** 0 auto-fixed, 1 ordered, 2 small choices. **Impact on plan:** none.

## Issues Encountered

- The commit of the disposition has no co-author line, because the tool of the review step writes that commit itself. Plans 51-29 and 51-32 saw the same.

## What stays open

- **T-51-175** is fixed by a text and accepted by nobody. The next security audit decides whether it closes.
- The three threats that wait for a human: T-51-83, T-51-13 and T-51-109.
- PA-7 to PA-31, IN-02, IN-03, W-4, W-6, the rest of W-2, R-51-45, R-51-61 and R-51-64.
- The known limits in the summaries of plans 51-33 and 51-34. Three of the limits that the list leaves out are small: the question costs one folder in a project without a record, "the main checkout" means the folder with the installed kit, and the guard does not see an unborn protected branch.
- The older points in `51-32-CLOSING.md`.
- The manual checks for the UAT. No agent ran them.
- The checkboxes of the requirements, until the phase verification.

This was the fifth gap round, which Olger ordered above the cap of four (D-32).

## Not done, not verified

- No agent was seen to follow the new texts, and nothing ran on a live git host. Git was tried in version 2.53.0 only.
- The end-to-end tests under `scripts/e2e/` were not part of the run.
- No installer was run by hand in this plan. `/home/olger/.grugops` is unchanged: version 3.1.0, manifest time 1798388435.

## Known Stubs

None.

## Self-Check: PASSED

The created file exists, all four commits are in the history of `main`, and `git rev-list --count` gives 4 for the two commits in the frontmatter. This plan added no surface outside its threat model.
