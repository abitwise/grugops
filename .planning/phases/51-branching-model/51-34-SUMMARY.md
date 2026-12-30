---
phase: 51-branching-model
plan: 34
subsystem: governance
tags: [older-branches, install-record, worktree, deleted-integration-branch, fetch-prune, fifth-gap-round]
status: complete

requires:
  - phase: 51 (plans 30, 31 and 33)
    provides: "the way off a checkout in Workflow 21, the case of a deleted integration branch, and the paragraph on the installer's record that asks `HEAD` and the index"
provides:
  - "A branch that still tracks `.grugops/install.json` takes the integration branch in outside the person's folder before it opens there (51-T-175, T-51-175)"
  - "A human who keeps the work of a deleted integration branch gets commands without a fetch (51-WR-16)"
  - "A record that was staged and then deleted from the folder leaves the index too (51-WR-14, carried from plan 51-33)"
affects: [51-35]

actuals:
  tokens: 32488   # chars/4 over `git diff 0a989c27..8198115b`, this summary not counted
  tasks: 2
  commits: 6
plan_head_before: 0a989c27987deb4583279d2bbb84f905e8086481
plan_head_after: 8198115ba734fd7f170147db99176dc6fbbcbafb

tech-stack:
  added: []
  patterns:
    - "Ask the checkout and the coming branch what they track before a switch, because git replaces an ignored file without a word"
    - "Ask about the start of a new branch, not about a name that does not exist yet"

key-files:
  created:
    - docs/audit/29-style-dispositions/51-34.md
  modified:
    - agent-factory/workflows/00-bootstrap-greenfield.md
    - agent-factory/workflows/04-ticket-to-pr.md
    - agent-factory/workflows/05-pr-quality-gate.md
    - agent-factory/workflows/21-integration-branch.md
    - agent-factory/_commit-convention.md
    - scripts/integration-branch-git.test.ts
    - scripts/flow-guidance-text.test.ts
    - .planning/phases/51-branching-model/51-GAP-FIXES.md

key-decisions:
  - "T-51-175 is mitigated by a text: Workflow 05 step 7 asks the checkout and the coming branch, and Workflow 04 step 5 and the commit convention point there"
  - "The agent takes an older branch through a new folder itself (PA-30, an open planner's reading)"
  - "The agent takes the record out of a ticket that committed it (PA-31, an open planner's reading)"
  - "Workflow 21 names the human's own commands for the work of a deleted integration branch, without a fetch"

patterns-established:
  - "A G helper follows the paragraph sentence by sentence and compares the person's file after each command, so a sentence that is missing turns its cases red"

requirements-completed: []   # a gap plan; BRANCH-05, BRANCH-06 and BRANCH-08 are shared with plan 51-35 and stay open

coverage:
  - id: D1
    description: "The person's install record has the same text before an older ticket opens, while it is open, and after it landed with `ff`, `squash` or `merge`"
    requirement: BRANCH-05
    verification:
      - kind: integration
        ref: "scripts/integration-branch-git.test.ts#51-T-175"
        status: pass
      - kind: unit
        ref: "scripts/flow-guidance-text.test.ts#51-T-175"
        status: pass
    human_judgment: true
    rationale: "The tests play the commands of the text; no agent followed it. PA-30 and PA-31 wait for a human"
  - id: D2
    description: "Where no branch, or every branch, tracks the record, and for the first ticket and a folder without a commit, the step goes on as before"
    requirement: BRANCH-06
    verification:
      - kind: integration
        ref: "scripts/integration-branch-git.test.ts#51-T-175"
        status: pass
    human_judgment: false
  - id: D3
    description: "The work of an integration branch that was deleted on the host stays when a human says so, also with `fetch.prune`"
    requirement: BRANCH-08
    verification:
      - kind: integration
        ref: "scripts/integration-branch-git.test.ts#51-WR-16"
        status: pass
      - kind: unit
        ref: "scripts/flow-guidance-text.test.ts#51-WR-16"
        status: pass
    human_judgment: true
    rationale: "A human runs these commands; the tests only play them"
  - id: D4
    description: "No commit of the setup holds a record that was staged and then deleted from the folder"
    requirement: BRANCH-08
    verification:
      - kind: integration
        ref: "scripts/integration-branch-git.test.ts#51-WR-14"
        status: pass
    human_judgment: false

duration: 44 min
completed: 2026-12-30
---

# Phase 51 Plan 34: Older branches and the installer's record Summary

**A ticket branch from before the setup takes the integration branch in outside the person's folder and opens there only after it lost `.grugops/install.json`. A human who keeps the work of a deleted integration branch no longer runs a fetch that can remove the only copy.**

## Performance

- **Duration:** 44 min, up to the last task commit
- **Started:** 2026-12-30T23:03Z
- **Tasks:** 2 of 2, and one carried item
- **Files:** 9 (1 created, 8 modified)

## Accomplishments

- **An older branch (51-T-175, T-51-175).** Workflow 05 step 7 has a new paragraph. Two commands ask whether the checkout and the coming branch track the record. When only the branch does, the agent works in a new folder, takes `<target>` in there, and then opens the branch here. When the checkout does, it commits the open work, moves the file aside, and puts it back.
- **Where the question is asked.** Workflow 04 step 5 points there before the ticket's branch is cut, and the commit convention before an existing branch opens. Workflow 00 names the step as the second place that takes the file out.
- **A deleted integration branch (51-WR-16).** Workflow 21 gives the human the commands themselves in place of "as in case (d)", whose commands start with a fetch.
- **Carried from plan 51-33.** The paragraph on the record is skipped only when the file is neither in the folder nor staged.

## Task Commits

1. **Carried item: a staged record whose file is gone** - `285fdc7c` (test), `cabf3f99` (fix)
2. **Task 1: an older branch never opens here while it tracks the record** - `a0fe7585` (test), `42423680` (fix)
3. **Task 2: the work of a deleted integration branch** - `327b8f71` (test), `8198115b` (fix)

## Checks of the plan

| Check | Result |
|---|---|
| Task 1, vitest on G and T and the three guards | exit 0, 951 passed |
| Task 1, texts in order and the count of cases | exit 0 |
| Task 2, vitest on G and T and the three guards | exit 0, 957 passed |
| Task 2, texts in order | exit 0 |
| Task 2, the neighbour tests in a clean clone | exit 0: 44 files, 6470 passed, 15 skipped. The log has four "FAIL" lines, which are the printed output of guards that their own tests run on broken samples |
| Task 2, word limits, changed files, held tickets, guards, validator and the full rows | exit 0, again after the last commit |
| `verify.plan-structure` on the plan file | valid, no error, one warning (R4 on a `git` inside a pipeline) |

G is `scripts/integration-branch-git.test.ts` and T is `scripts/flow-guidance-text.test.ts`. Words: Workflow 00 3032 (limit 3035), Workflow 04 3815 (3825), Workflow 05 11969 (11970), Workflow 21 5687 (5695), the commit convention 1380 (1390). The full suite was not run, because the plan does not ask for it.

**Red before the text.** The red commit of task 1 was run in a clean clone: 33 failed and 94 passed in the filtered run. The red cases of task 2: 6 failed and 26 passed in the filtered run, with the merge that exits 1 as the harm.

**Mutations of task 1, each on a changed copy of the text in a scratch clone, run on G:**

| Change | Red |
|---|---|
| `git ls-tree` on `HEAD` in place of `git ls-files`, and "another branch" in the convention | both cases in a folder without a commit, and the case that reads the commands |
| without the sentence on the start of a cut | six cases, among them the first ticket of a clean project |
| without the sentence on `git rm` | the eight cases on a ticket that committed the record, and the case that reads the commands |
| without the sentence on a ticket's own worktree | that case |
| `--full-tree` on the second question | the case with the kit in a subfolder, and the case that reads the commands |
| without "and put the file back" | five cases that leave a checkout |
| without the pointer in Workflow 04 | four cases that cut a branch |

The first three are the plan's. No mutation was run for task 2.

## Decisions Made

None beyond the plan, except the deviations below. PA-30 and PA-31 are planner's readings. They are open, and no human has ruled on them. T-51-175 is fixed by a text, not accepted.

## Deviations from Plan

### Ordered by the orchestrator

**1. The staged record whose file is gone, carried from plan 51-33**
- **Issue:** "Skip the rest when the file is not here" skipped the paragraph while the index still held the file, so a commit could publish it.
- **Fix:** "when the file is neither here nor staged", with its own test and fix commit, a row in `51-GAP-FIXES.md` and a style row.
- **Committed in:** `285fdc7c`, `cabf3f99`

### Auto-fixed Issues

**2. [Rule 1 - Bug] The last sentence of the new paragraph sent an agent into a refusal of git**
- **Found during:** Task 1, on a remark of the last plan check
- **Issue:** a ticket in a worktree of its own cannot open in the main checkout, because git refuses it with exit 128.
- **Fix:** one added sentence, "A ticket's own worktree keeps its branch."
- **Files modified:** agent-factory/workflows/05-pr-quality-gate.md
- **Verification:** a G case, red without the sentence
- **Committed in:** `42423680`

**3. [Rule 3 - Blocking] A pin that the plan did not name**
- **Issue:** the `51-W-5` case in T pinned two sentences of the commit convention as neighbours, and the new pointer stands between them.
- **Fix:** the pin holds the new sentence too. It got stricter, not weaker.
- **Committed in:** `a0fe7585`

**Total deviations:** 1 ordered, 2 auto-fixed (Rules 1 and 3)
**Impact on plan:** one added sentence. All word limits hold.

## Known limits

1. The rule is a text that an agent follows. Git itself does not stop the switch.
2. A host tool that checks out an old branch before any text is read still replaces the file.
3. In a folder without a record the route costs one folder and protects nothing.
4. A ticket that committed the record keeps that commit, so a landing with `ff` or `merge` carries the old paths in its history.
5. Not covered: only `<target>` tracks the file and the ticket's branch does not. It needs a person who commits the file to `<target>` later.
6. "The main checkout" is the folder with the installed kit, as in Workflow 17.
7. A new branch of another workflow than Workflow 04 is not asked for.

**Found during the work, not fixed:**

8. When `.grugops/` holds only `install.json`, the folder disappears with the switch, and the file cannot be put back until the folder is made again. The text does not name that step, because the word limit leaves no room. The file stays where the agent moved it.
9. A branch that tracks another ignored file replaces that file on a plain switch, as every switch did before. `--no-overwrite-ignore` was looked at and not used for it: the new commands do not create that state.
10. With a merge in progress on an older branch, git refuses the way off with exit 128. A later `git merge --abort` by hand puts the old tracked copy over the person's file.
11. Two branches that both track the record with different texts give equal answers, and a switch between them replaces the text, which is in a commit.
12. Under `fetch.prune`, a person or a tool that fetches before the human's merge still removes the old copy of a deleted integration branch. The text forbids it and git does not.

**Carried from plan 51-33, recorded and not fixed:**

13. A merge that was started while no branch is checked out has no named way on: the guard forbids the commit, and `git switch -c` exits 128 during a merge.
14. The guard's command exits 128 on an unborn protected branch. This is older than the round, and the first-commit rules of Workflow 00 cover it.

## Issues Encountered

The neighbour run was started while the run of task 2 was still going. The heat gate held it back until that run ended, so no two runs of this repository overlapped.

## Next Phase Readiness

Plan 51-35 can follow. `51-GAP-FIXES.md` has a full row for each of the five items of the fifth gap round, and a sixth row for the carried item. PA-30 and PA-31 wait for a human, beside the older open readings.

---
*Phase: 51-branching-model*
*Completed: 2026-12-30*

## Self-Check: PASSED

The created file and the six commits exist.
