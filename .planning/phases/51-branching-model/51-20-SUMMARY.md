---
phase: 51-branching-model
plan: 20
subsystem: workflows
tags: [integration-branch, red-team, release-check, held-tickets, gap-round]
status: complete

requires:
  - phase: 51 (plans 15 to 19)
    provides: "the fixed text of the gap round, and 51-GAP-FIXES.md with 30 rows"
provides:
  - "51-20-RED-TEAM.md: 25 new attempts, the 30 attacks run again, one batch played from setup to release, and 14 sorted findings"
  - "12 findings fixed in Workflows 05, 12 and 21"
  - "R-51-61 and R-51-64 in deferred-items.md, both low"
affects: [51-21]

actuals:
  tokens: 30532   # chars/4 over the diff from plan_head_before to plan_head_after, this summary not counted
  tasks: 2
  commits: 13
plan_head_before: 75b81206aef512786dbb465d232429754092b888
plan_head_after: 23d9439d54fd2d52adef0c17789f9d02ce91fc92

tech-stack:
  added: []
  patterns:
    - "The release check asks for the landing line in the release itself, not only for a commit in its history"

key-files:
  created:
    - .planning/phases/51-branching-model/51-20-RED-TEAM.md
    - docs/audit/29-style-dispositions/51-20.md
  modified:
    - agent-factory/workflows/05-pr-quality-gate.md
    - agent-factory/workflows/12-release.md
    - agent-factory/workflows/21-integration-branch.md
    - scripts/flow-guidance-text.test.ts
    - scripts/integration-branch-git.test.ts
    - .planning/phases/51-branching-model/deferred-items.md

key-decisions:
  - "R-51-20 and R-51-40 got through again and are fixed with one sentence in Workflow 12: the landing line has to stand in the release"
  - "No finding is critical or high and no item of the 30 is still open, so nothing goes to the human"
  - "R-51-61 and R-51-64 are deferred: the first needs a design, the second touches PA-15, which is open"

patterns-established:
  - "A look over the range of a push also reads the landing lines, not only the changed ticket files"

requirements-completed: []   # shared with plan 51-21

coverage:
  - id: D1
    description: "Each of the 30 attacks was run or read again by somebody who did not write the fix"
    verification:
      - kind: other
        ref: "first check of task 1"
        status: pass
    human_judgment: true
    rationale: "Some rows quote a sentence and have no command, so a reader judges them"
  - id: D2
    description: "A ticket whose work was taken back, or that never landed, stays out of the release"
    verification:
      - kind: unit
        ref: "scripts/flow-guidance-text.test.ts#R-51-20, R-51-40"
        status: pass
    human_judgment: true
    rationale: "The commands were run in scratch repositories; whether an agent follows the sentence was not tried"

duration: 34min
completed: 2026-12-28
---

# Phase 51 Plan 20: The last red-team pass Summary

**25 new attacks and the 30 old ones ran against the gap round's text: 14 findings, 12 fixed with one sentence each, 2 low ones deferred, none for the human**

## Results

| Table | Verdicts |
|---|---|
| New attempts, 25 | 9 held, 14 gap, 2 known limits (N3 of R-51-28, N25 of R-51-29) |
| The 30 again | 28 held, 2 gap (R-51-20 and R-51-40), both fixed here and refused in their second attack |
| Findings, 14 | 0 critical, 0 high, 4 medium, 10 low |

- **Medium, fixed:** R-51-20, R-51-55, R-51-56, R-51-57.
- **Low, fixed:** R-51-40, R-51-58, R-51-59, R-51-60, R-51-62, R-51-63, R-51-65, R-51-66.
- **Low, deferred:** R-51-61 (nobody can see on the integration branch who merged a CI ticket) and R-51-64 (a ticket whose work is a change of the gate).
- **For the human:** none.

The sequence went through on the frozen text and again on the fixed text: landings, a push after a human's word, a move, two syncs and the release check. On the fixed text the ticket that was taken back stays out, and the five others are in.

## Commits

- `efb5bb4f` docs(51-20): attack the gap round's text with 25 new attempts, and run the 30 attacks again
- `a8c8bb42` fix(51-20): leave a ticket out of the release when its landing line is gone (R-51-20, R-51-40)
- `52f73a05` fix(51-20): hold a ticket that lands again without a change of its file (R-51-55)
- `0e5f41fa` fix(51-20): cut a branch again that still holds commits from before a rewrite (R-51-56)
- `dfefeb9b` fix(51-20): put back a hold that the ticket's own branch took out (R-51-57)
- `b0b3365c` fix(51-20): count a push as done when another session already made it (R-51-58)
- `8ebf2afd` fix(51-20): drop the old copy only after its commits have another name (R-51-59)
- `1dcc20a0` fix(51-20): find the settings files in any letter case (R-51-60)
- `7bd7142c` fix(51-20): accept another landing after the human's merge (R-51-62)
- `784bc853` fix(51-20): take a foreign landing note out in a new commit (R-51-63)
- `cf79b5c0` fix(51-20): tell the human not to merge a ticket that changes what asks them (R-51-65)
- `b154c10c` fix(51-20): list .claude/settings.local.json in the batch body (R-51-66)
- `23d9439d` docs(51-20): play one batch, sort the 14 findings, and end the search

The record of task 1 (`efb5bb4f`) stands before every fix.

## Checks

| Check | Result |
|---|---|
| Task 1, the record | exit 0 |
| Task 2, the findings | exit 0 |
| RED: the two test files with the new pins on the old text | exit 1: 16 failed, 708 passed |
| GREEN: the same two files on the new text, before two sentences were shortened | exit 0: 724 passed |
| Task 2, second check: the three test files, on the committed state | exit 0. They ran with 21 neighbour files: 24 files, 4273 passed, 2 skipped, 0 failed |
| `check-diff-disposition`, `check-imperative-lexicon` | exit 0, before each fix commit and at the end |
| Files that the round leaves alone, unchanged since 51-14 | exit 0 |
| `check-foundation-guards` in a clean clone | exit 0 |
| In a clean clone: `check-banned-claims`, `check-state-paths`, `check-public-docs-vocabulary`, `check-claim-anchors`, `check-role-rules`, `check-nul-bytes`, `check-residual-citations` | exit 0 each |
| `freshness.js`, the validator, the types of the tests | exit 0 |

The three test files of the second check ran as part of the neighbour run. The full suite did not run; the plan does not ask for it.

## Deviations from Plan

1. **Two files that the plan does not list.** Workflow 12 holds the sentence for R-51-20 and R-51-40. `scripts/integration-branch-git.test.ts` holds the commands that R-51-60 and R-51-66 change.
2. **Test and fix share a commit.** All pins failed together in one run before any text changed. Then each fix was committed with its own pin. No run of the tests stands between two fix commits.
3. **R-51-20 and R-51-40 share a commit**, because one sentence closes both.
4. **Existing pins changed** where their sentence changed: R-51-18, R-51-19, R-51-20, R-51-40, D-07 and BRANCH-07. No test was removed or made weaker.
5. **R-51-59 has two short sentences** in place of one, because of the length limit. They are one instruction.
6. **The root check of the dispatch** did not run before the first write of the record. It ran before every commit, and `git status` had shown the right folder before that write.
7. **A wrong count in a commit message:** `efb5bb4f` says 10 held and 13 gaps. The record is right with 9 and 14.

## What stays open

- **The limit of R-51-20:** work taken back by hand, with the landing note left in place and without the word "revert", is not seen by the release check.
- **PA-7 to PA-17** are not ruled on. R-51-64 touches PA-15.
- **Not verified:** anything on a real git host, which file wins on a file system that ignores letter case (R-51-60), and whether an agent follows these texts.
- Workflow 05 has 10725 words (10624 before) and Workflow 21 has 5028 (4988 before).
- `/home/olger/.grugops` is unchanged: version 3.1.0, manifest time 1798388435. No installer ran.

## Known Stubs

None.

## Self-Check: PASSED

- FOUND: .planning/phases/51-branching-model/51-20-RED-TEAM.md
- FOUND: docs/audit/29-style-dispositions/51-20.md
- FOUND: all 13 commits above, in `git log`
