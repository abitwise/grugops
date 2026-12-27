---
phase: 51-branching-model
plan: 17
subsystem: governance
tags: [integration-branch, push, holds, deleted-branch, rewritten-branch, gap-round]
status: complete

requires:
  - phase: 51 (plan 15)
    provides: "full branch names in Workflows 05 and 21, and the record 51-GAP-FIXES.md"
  - phase: 51 (plan 16)
    provides: "the paragraph for a landing that a named human merges"
provides:
  - "One commit id, `<push-tip>`, that every look of a push reads and that the push sends (R-51-22)"
  - "A look for holds that also finds one that a merge commit brought, and a rule for each ticket file (R-51-28, R-51-41, R-51-40)"
  - "A third base check that reads every push address (R-51-23)"
  - "Two parts in the setup of Workflow 21, for a deleted and for a rewritten integration branch, with a human's commands for both answers (R-51-19, R-51-29)"
affects: [51-18, 51-19, 51-20, 51-21]

actuals:
  tokens: 44488   # chars/4 over `git diff cb3fe0ff..c8caa529`, this summary not counted
  tasks: 2
  commits: 6
plan_head_before: cb3fe0fff55deb8034f660b2ca2114bd6cd92c68
plan_head_after: c8caa5297a7dd879d9d8affedf4072c57d83d321

tech-stack:
  added: []
  patterns:
    - "A push names a commit id, not a branch, so nothing that lands after the look can go out with it"
    - "A command that moves a branch or drops a copy is given to a named human, and the old commits keep a name first"

key-files:
  created:
    - docs/audit/29-style-dispositions/51-17.md
  modified:
    - agent-factory/workflows/05-pr-quality-gate.md
    - agent-factory/workflows/21-integration-branch.md
    - scripts/integration-branch-git.test.ts
    - scripts/flow-guidance-text.test.ts
    - .planning/phases/51-branching-model/51-GAP-FIXES.md

key-decisions:
  - "The looks and the push share one commit id, taken before the first look"
  - "After a rewrite the human fetches with both full names and a plus sign, because a plain fetch does not renew the copy in a clone of a single branch"
  - "PA-17 is still an open planner assumption"

patterns-established:
  - "An old remote-tracking copy counts as evidence: a branch is new only when the remote and the clone both lack it"

requirements-completed: []   # a gap plan; the requirements are shared with plans 51-18 to 51-21

coverage:
  - id: D1
    description: "A push sends the commit that its looks read, and the looks find a held ticket in the spellings that the tests cover"
    requirement: BRANCH-05
    verification:
      - kind: integration
        ref: "scripts/integration-branch-git.test.ts#R-51-22, R-51-28, R-51-41"
        status: pass
      - kind: unit
        ref: "scripts/flow-guidance-text.test.ts#R-51-22, R-51-28, R-51-41, R-51-40"
        status: pass
    human_judgment: true
    rationale: "One hold is still not found: brought by one merge commit and taken out by a second one before any push"
  - id: D2
    description: "A push that goes to two addresses is stopped"
    requirement: BRANCH-03
    verification:
      - kind: integration
        ref: "scripts/integration-branch-git.test.ts#R-51-23"
        status: pass
      - kind: unit
        ref: "scripts/flow-guidance-text.test.ts#R-51-23"
        status: pass
    human_judgment: false
  - id: D3
    description: "A deleted remote integration branch loses no landed ticket that the clone still knows, and both answers of a human lead back to a landing"
    requirement: BRANCH-04
    verification:
      - kind: integration
        ref: "scripts/integration-branch-git.test.ts#R-51-19"
        status: pass
      - kind: unit
        ref: "scripts/flow-guidance-text.test.ts#R-51-19"
        status: pass
    human_judgment: true
    rationale: "Three limits stay; see Limits"
  - id: D4
    description: "A rewritten remote integration branch has a way out for both histories, and no commit is lost"
    requirement: BRANCH-04
    verification:
      - kind: integration
        ref: "scripts/integration-branch-git.test.ts#R-51-29"
        status: pass
      - kind: unit
        ref: "scripts/flow-guidance-text.test.ts#R-51-29"
        status: pass
    human_judgment: true
    rationale: "One limit stays; see Limits"

duration: 29min
completed: 2026-12-27
---

# Phase 51 Plan 17: One commit for the look and the push Summary

**A push of the integration branch now sends exactly the commit that its checks read, to one address, and a named human has written commands for a remote branch that was deleted or rewritten**

## Performance

- **Duration:** 29min
- **Started:** 2026-12-27T22:24Z
- **Completed:** 2026-12-27T22:53Z
- **Tasks:** 2
- **Files:** 1 created, 5 modified, not counting this summary

## What changed

- **R-51-22:** the agent takes one commit id, `<push-tip>`, before the looks. Each look reads that commit and the push sends it. A ticket that lands in between waits for the next push.
- **R-51-28, R-51-41, R-51-40:** the look for holds also reads merge commits, and takes a ticket file and its history by one rule.
- **R-51-23:** the third base check runs `git remote get-url --push --all <remote>`. Two lines are a missing check.
- **R-51-19:** when the remote has no integration branch but the clone holds an old copy, the ancestor check still counts. Workflow 21 has a new part, "A deleted integration branch". A human says whether the work stays or goes. If it goes, its commits first get another name.
- **R-51-29:** a fetch refused as `non-fast-forward` leads to the new part "A rewritten integration branch". A human says which history holds. Case (c) of the human sync also looks for a `forced-update` line before it gives the merge.

## Limits that stay, for the human

1. **R-51-28:** one merge commit brings a hold and a second one takes it out, both before any push. No command of the look prints it, so the ticket goes out. A G case holds this limit.
2. **R-51-19:** a pruning fetch removed the old copy, or the clone never fetched after the merge on the host. The check then passes, and the loss is not seen. Workflow 05 says so.
3. **R-51-19:** the local branch holds every commit of the old copy. Nothing is lost, but the next push makes the deleted branch again without a word.
4. **R-51-29:** somebody only took commits off the host, and a plain `git fetch` ran before the check. The next push brings those commits back without a word. The kit text does not say this. The attack script `r19.sh` showed it; no test holds it.

## Task Commits

1. **Task 1, R-51-22, R-51-28, R-51-41 and R-51-40:** `ab975dde` (test), `ad652389` (fix), `ecfdb557` (docs, the record)
2. **Task 2, R-51-23, R-51-19 and R-51-29:** `4723caee` (test), `e97fa3bd` (fix), `c8caa529` (docs, the record)

## RED evidence

The classifier gave `RED_EVIDENCE_OK` for all seven items, each on a text case in `scripts/flow-guidance-text.test.ts`. The two whole files had 24 failing cases before the fix of task 1 and 11 before the fix of task 2. The cases that show only git behavior passed from the start.

Between the test commit and the fix of task 2 some pinned sentences changed again, because three were over the 25-word limit and Workflow 21 was over its word limit. The fix commit holds these changes of the test file. The meaning of the pins stayed.

## Checks

| Check | Result |
|---|---|
| Tasks 1 and 2, vitest on the two test files, on the committed state | exit 0: 693 passed, 0 failed |
| Tasks 1 and 2, `check-diff-disposition` and `check-imperative-lexicon` | exit 0 |
| Task 1, second check: texts, tests and full rows | exit 0 |
| Task 2, second check: both new parts, tests and full rows for all seven items, word limits, unchanged files | exit 0 |
| `51-clean-check.sh node scripts/check-foundation-guards.js` | exit 0 |
| 13 guards, 11 freshness checks and the structure validator (`guards.sh`) | exit 0 |
| 21 neighbour test files, before the fix commit of task 2 | **exit 1: 3494 passed, 2 failed** |
| `scripts/check-diff-disposition.test.ts`, the file with these 2 failures, after that commit | exit 0: 153 passed, 0 failed |
| `check-banned-claims.test.ts` and `check-state-paths.test.ts` in a clean clone | exit 0: 165 passed, 0 failed |
| The attacks A7, N9, M3 and B21 again (`r19.sh`), and those of task 1 (`r22.sh`) | each result stands in its row |

The 2 failures came from the moment of the run. The cases clone the last commit and copy the rows of the working tree over it. The fix removes one sentence of Workflow 21, added in task 1, together with its row, so the clone had the sentence without the row. The commit made both equal.

The full suite did not run; the plan does not ask for it.

Words now, with the limit: Workflow 05 10624 of 10630, Workflow 21 4547 of 4550.

## Deviations from Plan

**1. The record has its own commit in each task**, as in plans 51-15 and 51-16, because a row names the hash of the fix.

**2. [Rule 1 - Bug] Another first command after a rewrite.** The plan gives `git fetch <remote>`. In a clone of a single branch that command does not renew the copy of the integration branch. When the old history holds after a plain fetch, the fetch of Workflow 05 is refused again. The human's command is now `git fetch <remote> +refs/heads/<target>:refs/remotes/<remote>/<target>`, for both answers. It changes the copy in the clone and nothing on the host.

**3. Pins changed that the plan does not name.**
- Task 1: the sentences that open with "After the merge" for R-51-52, R-51-18 and R-51-03, and the G case of R-51-53, which now takes the push tip.
- Task 2: the list of sentences on a rewrite in the case T-51-78 got two new ones, on purpose. Both tell of a rewrite that somebody else did.
- The helper `holdCommits` in G is now `holdLines`.

**4. A sentence of task 1 was taken out in task 2.** It said why the commit of a push is taken after the second check in Workflow 21. It was not in the plan, and its words were needed for the two new parts.

**5. `git rev-parse --verify refs/remotes/<remote>/<target>` stays** for the comparison after a push.

**Impact:** no scope was added.

## Issues Encountered

- `check-imperative-lexicon` refused one modal verb in task 1 and three long sentences in task 2. The texts were changed, not the guard.

## Open, for plan 51-21 and the human

- **PA-17** is not ruled on, and neither are PA-7 to PA-11, PA-15 and PA-16.
- The four limits above.
- Workflow 05 has almost no room left under its limit. A later plan that adds text there has to cut text first or raise the limit openly.

## Known Stubs

None.

## User Setup Required

None.

## Next Phase Readiness

- `51-GAP-FIXES.md` holds 15 of the 30 rows. Plan 51-18 can start.
- `/home/olger/.grugops` is unchanged: version 3.1.0, manifest time 1798388435.
- Not verified: anything on a live git host, and whether an agent follows these texts.

## Self-Check: PASSED

- FOUND: docs/audit/29-style-dispositions/51-17.md
- FOUND: .planning/phases/51-branching-model/51-GAP-FIXES.md
- FOUND: commit ab975dde
- FOUND: commit ad652389
- FOUND: commit ecfdb557
- FOUND: commit 4723caee
- FOUND: commit e97fa3bd
- FOUND: commit c8caa529
