---
phase: 51-branching-model
plan: 30
subsystem: governance
tags: [setup, integration-branch, install-record, human-sync, fourth-gap-round]
status: complete

requires:
  - phase: 51 (plans 17, 24 and 28)
    provides: "the human sync, the routes for a deleted and a rewritten integration branch, and the setup that keeps the installer's record out of the commit"
provides:
  - "The setup with an existing integration branch that tracks `.grugops/install.json` leaves the person's file alone (G-51-04, 51-WR-11)"
  - "Case (d) of the human sync: a named human takes that file out of the integration branch in a new folder"
  - "The guide says what an older branch does to the file and how to open one"
affects: [51-31, 51-32]

actuals:
  tokens: 26288   # chars/4 over `git diff a8a6f874..0452bf13`, this summary not counted
  tasks: 2
  commits: 4
plan_head_before: a8a6f8743380301b3c9ca1d3aa37b65ee82db6da
plan_head_after: 0452bf131db84ff951b2dd3607b196efcf9849f6

tech-stack:
  added: []
  patterns:
    - "Ask a branch whether it tracks an ignored file before a checkout, because git replaces and deletes such a file without a word"
    - "Make and move a local branch with `git branch` and `git fetch .`, so nothing is checked out"

key-files:
  created:
    - docs/audit/29-style-dispositions/51-30.md
  modified:
    - agent-factory/workflows/21-integration-branch.md
    - agent-factory/workflows/00-bootstrap-greenfield.md
    - install/README.md
    - CHANGELOG.md
    - scripts/integration-branch-git.test.ts
    - scripts/flow-guidance-text.test.ts
    - scripts/install-docs.test.ts
    - .planning/phases/51-branching-model/51-GAP-FIXES.md

key-decisions:
  - "Workflow 21 asks each branch whether it tracks the installer's record before anything moves, and makes the local integration branch without a checkout (51-WR-11)"
  - "When the fast-forward does not take the record out, a named human does it in a new folder; that landings wait for it (PA-22) and that it is a new folder (PA-23) are open planner's readings"

patterns-established:
  - "A G case compares the text of the person's file at the start and at the end"

requirements-completed: []   # a gap plan; BRANCH-05, BRANCH-08 and BRANCH-09 are shared with plans 51-31 and 51-32

coverage:
  - id: D1
    description: "After the setup with an existing integration branch the person's record has the same text, and neither the base nor that branch on the host holds the file"
    requirement: BRANCH-05
    verification:
      - kind: integration
        ref: "scripts/integration-branch-git.test.ts#51-WR-11"
        status: pass
      - kind: unit
        ref: "scripts/flow-guidance-text.test.ts#51-WR-11"
        status: pass
    human_judgment: true
    rationale: "The tests play the commands of the text; no agent and no human followed it"
  - id: D2
    description: "The routes for a deleted and a rewritten integration branch and the cut of the setting's branch keep the file too"
    requirement: BRANCH-08
    verification:
      - kind: integration
        ref: "scripts/integration-branch-git.test.ts#51-WR-11"
        status: pass
    human_judgment: true
    rationale: "Two planner's readings (PA-22, PA-23) and one accepted-by-nobody limit (T-51-175) wait for a human"
  - id: D3
    description: "The guide and the changelog say what an older branch does to the file, how to open one, and that the older commits keep the paths"
    requirement: BRANCH-09
    verification:
      - kind: unit
        ref: "scripts/install-docs.test.ts#51-WR-11"
        status: pass
    human_judgment: false

duration: 23 min
completed: 2026-12-30
---

# Phase 51 Plan 30: The setup keeps the installer's record Summary

**The setup with an existing `develop` that tracks `.grugops/install.json` now asks before it moves anything and checks nothing out, and a named human takes the file out of that branch in a new folder, so the person's own file stays.**

## Performance

- **Duration:** 23 min, up to the last task commit
- **Started:** 2026-12-30T13:31Z
- **Tasks:** 2 of 2
- **Files:** 9 (1 created, 8 modified)

## Accomplishments

- **The setup.** Workflow 21 asks `HEAD`, the base and both copies of `<target>` whether they track the record. It makes the local branch with `git branch` instead of `git switch -c`. When the fast-forward takes the file out, nobody has to act.
- **Case (d) of the human sync.** Otherwise a named human takes the file out in a new folder, with a plain `git rm` and a commit. The agent checks and pushes. The text says when the human skips the two commands, and that the older commits keep the paths.
- **The neighbours.** A deleted and a rewritten integration branch and the cut of the setting's branch in Workflow 00 keep the file too.
- **The guide and the changelog** say the same.

## Task Commits

1. **Task 1: the setup with an existing branch keeps the record** - `c2148d09` (test), `9b83add7` (fix)
2. **Task 2: the neighbouring routes, the guide and the last checks** - `0d4468b0` (test), `0452bf13` (fix)

## Checks of the plan

| Check | Result |
|---|---|
| Task 1, vitest on two files and three guards | exit 0, 840 passed |
| Task 1, texts in order | exit 0 |
| Task 2, vitest on three files and two guards | first run exit 1: one failure of 961, see Deviations. After the fix exit 0, 961 passed |
| Task 2, texts in order | exit 0, again directly before the last commit |
| Task 2, the neighbour tests in a clean clone | exit 0: 35 files, 4687 passed, 14 skipped. The output holds lines with "FAIL" that belong to guard tests with a planted fault. No test failed |
| Task 2, word limits, unchanged files, held tickets, guards, validator and the full row | exit 0, again directly before the last commit |
| `verify.plan-structure` on the plan file | valid, no error, one warning |
| `scripts/config-governance-consistency.test.ts`, which the brief names and the plan's list leaves out | exit 0, 31 passed |

This plan added no skipped test.

| Text | Words | Limit |
|---|---|---|
| Workflow 21 | 5612 | 5630 (was 5260) |
| Workflow 00 | 2466 | 2480 (was 2450) |
| Guide | 35422 | 35450 (was 35380) |

**Attacks.** I wrote and ran `old.sh`, `new.sh` and `routes.sh` under `/var/tmp/grugops-w51/ex30`, on git 2.53.0. `51-GAP-FIXES.md` holds the results.

## RED evidence

The classifier `tdd-red-evidence` gave `RED_EVIDENCE_OK` for both tasks, and each test commit stands before its text. The reports lie under `.gsd/tdd-evidence/51-30/`, which git ignores.

- Task 1: 23 of 840 cases were red. The target case made the old `develop` and the merged setting in real git, then failed because Workflow 21 did not hold the question.
- Task 2: 9 of 961 cases were red. The target case deleted the branch on the host, then failed because Workflow 21 did not name the new folder. The case on the old ticket branch was green already, because task 1 had brought its command.

## Decisions Made

None by me beyond the plan.

## Open, for a human

- **PA-22,** a planner's reading: no ticket lands until the human took the record out, and the setup waits while the base tracks it. The other choice: only the batch waits, and tickets land in a folder of their own.
- **PA-23,** a planner's reading: the human works in a new folder that `git worktree add` makes. The other choice: the human copies the file out, switches in this folder, and puts it back after the merge.
- **T-51-175:** the second known limit below. Nobody has accepted it.

## Known limits

1. The older commits keep the paths of a machine. The push of `<target>` and the next batch carry them on, also when that branch was never pushed before.
2. A ticket branch that was cut before the setup landed still tracks the record. Tickets in flight when a project adopts the model are the ordinary case.
   - When an agent opens such a branch in this folder, git replaces the person's file, and the switch back to `<target>` deletes it. Both exit 0 with an empty status, and a git case shows it.
   - `## Setup` warns the agent that runs it. Nothing warns an agent in a later session.
   - The installer writes a new record, but the older ledger is lost, so a later uninstall leaves files behind.
   - A person can open such a branch in a folder of its own, as the guide says. No text says that it opens here without harm once `<target>` was merged in there.
   - The other choice is a guard at that switch, such as `git switch --no-overwrite-ignore`. It is beyond D-30.

## Deviations from Plan

**1. [Rule 3 - Blocking] One more pin was moved**
- **Found during:** Task 2, first run of its check
- **Issue:** the case `R-51-30: the bootstrap's own branch is kept` in `scripts/flow-guidance-text.test.ts` holds four sentences of Workflow 00 as one string. The plan puts two new sentences between the first and the second, and its list of pins does not name this case.
- **Fix:** the two new sentences stand in that string now, with a comment on this plan and the date. Every old sentence is still in it.
- **Commit:** `0452bf13`

**2. [Small choice] One more entry in COMMANDS**
- `cutSettingBranch` reads the command that cuts the setting's branch from Workflow 00, so that case fails when the text loses it. The command is from plan 51-09, and the entry has a count case of its own.

**Total deviations:** 1 auto-fixed, 1 small choice. **Impact on the shipped texts:** none.

## Not done, not verified

- No agent and no human followed the new texts. The git cases run the commands without a shell.
- Everything ran on git 2.53.0 against local bare repositories. No real host answered.
- The full suite was not run. The plan does not ask for it; plan 51-32 does the closing run.
- No installer ran in this plan. The real `~/.grugops` kit was not touched: version 3.1.0, and the time of its manifest is unchanged.

## Next Phase Readiness

Ready for plan 51-31. The section `## Fixes of the fourth gap round` in `51-GAP-FIXES.md` exists with its first row.

## Self-Check: PASSED

The created file exists, all four commits are in the history of `main`, and `git rev-list --count` gives 4 for the two commits in the frontmatter. This plan left no stub, and it added no surface outside the threat model of the plan.
