---
phase: 51-branching-model
plan: 22
subsystem: governance
tags: [delivery-target, default-branch, new-clone, worktree, integration-branch, second-gap-round]
status: complete

requires:
  - phase: 51 (plan 21)
    provides: "the closed first gap round, on which verification found G-51-01 and G-51-02"
provides:
  - "One rule for `<target>` in Workflow 05 step 7: written value, local `main`, the repository's default branch, else a stop that names `delivery.target` (51-CR-01, D-25)"
  - "A clone that lacks the landing branch makes it from the remote copy before any command reads it or starts from it, on the route of a ticket, a worktree, the gate, a release check and a batch (51-WR-03)"
  - "Start points as full ref names, so git refuses a missing landing branch and does not check it out"
  - "The section `## Fixes of the second gap round` in 51-GAP-FIXES.md, with its first two rows"
affects: [51-23, 51-24, 51-25, 51-26]

actuals:
  tokens: 31661   # chars/4 over `git diff ecf4ccb8..02453443`, this summary not counted
  tasks: 3
  commits: 6
plan_head_before: ecf4ccb8aac96d9b94b2f1203800ca69bb784c61
plan_head_after: 0245344379a4f3ae3d00707fe74ec2a29dc21c2a

tech-stack:
  added: []
  patterns:
    - "A git case fails without the workflow text: it checks that each command it runs stands there (`asWritten`)"
    - "`git show-ref --verify` before a read on a branch, because git exits 128 for a missing branch and for a missing file"

key-files:
  created:
    - docs/audit/29-style-dispositions/51-22.md
  modified:
    - agent-factory/workflows/04-ticket-to-pr.md
    - agent-factory/workflows/05-pr-quality-gate.md
    - agent-factory/workflows/12-release.md
    - agent-factory/workflows/17-task-claim.md
    - agent-factory/workflows/21-integration-branch.md
    - install/README.md
    - scripts/integration-branch-git.test.ts
    - scripts/flow-guidance-text.test.ts
    - scripts/install-docs.test.ts
    - .planning/phases/51-branching-model/51-GAP-FIXES.md

key-decisions:
  - "D-25, the user's answer, is one paragraph in Workflow 05 step 7, and the other workflows point to it"
  - "PA-18 and PA-19 are open planner's readings; no human has ruled on them"

patterns-established:
  - "The landing branch is found and made before the first read on it"

requirements-completed: []   # a gap plan; BRANCH-02, BRANCH-03 and BRANCH-09 are shared with plans 51-23 to 51-26

coverage:
  - id: D1
    description: "A ticket starts, is pushed and lands in a repository that has only `master` and no setting"
    requirement: BRANCH-02
    verification:
      - kind: integration
        ref: "scripts/integration-branch-git.test.ts#51-CR-01: in a repository whose one branch is `master`"
        status: pass
      - kind: unit
        ref: "scripts/flow-guidance-text.test.ts#51-CR-01"
        status: pass
    human_judgment: true
    rationale: "The rule is text that an agent follows; no agent ran it. PA-18 is open"
  - id: D2
    description: "In a new clone under the model a ticket and a fresh worktree start from the integration branch, without a stop"
    requirement: BRANCH-03
    verification:
      - kind: integration
        ref: "scripts/integration-branch-git.test.ts#51-WR-03"
        status: pass
      - kind: unit
        ref: "scripts/flow-guidance-text.test.ts#51-WR-03"
        status: pass
    human_judgment: true
    rationale: "The rule is text that an agent follows; no agent ran it. PA-19 is open"
  - id: D3
    description: "The guide says which branch to protect without a setting, and that a new clone needs nothing from the reader"
    requirement: BRANCH-09
    verification:
      - kind: unit
        ref: "scripts/install-docs.test.ts#51-CR-01, 51-WR-03"
        status: pass
    human_judgment: false

duration: 34 min
completed: 2026-12-28
---

# Phase 51 Plan 22: The landing branch without a setting and in a new clone Summary

**A ticket now starts and lands on the repository's own default branch when nobody wrote `delivery.target` and no local `main` exists, and a clone that lacks its landing branch makes it from the remote copy before anything starts from it.**

## Performance

- **Duration:** 34 min
- **Started:** 2026-12-28T22:14:04Z
- **Completed:** 2026-12-28T22:48:16Z
- **Tasks:** 3 of 3
- **Files modified:** 11

## Accomplishments

- 51-CR-01: Workflow 05 step 7 holds one rule for `<target>`. A written value wins, then a local `main`, then the default branch as `origin/HEAD` or the remote names it. A ticket branch is never the answer. Without an answer nothing is made, landed or pushed, and the human hears that `delivery.target` is the way out.
- 51-WR-03: a new clone under the model makes its local integration branch from the remote one, when the base's own copy names the same `target`. A `--single-branch` clone fetches that branch from then on, so its upstream works.
- Workflow 04 creates the ticket branch from `refs/heads/<target>`, and Workflow 17 writes each worktree start as a full name. With the short name, git 2.53.0 checked out the integration branch in the new folder and made no new branch.
- The gate, the release check and a batch make the branch before they read it. The guide says that the reader has nothing to do.

## Task Commits

1. **Task 1 (tracer): a ticket starts and lands in a repository that has only `master`** - `a1b3aabb` (test), `d5be401b` (fix)
2. **Task 2: a ticket and a fresh worktree start from the integration branch in a new clone** - `dcde4f3d` (test), `99546a2f` (fix)
3. **Task 3: the release check, the batch and the guide** - `966a96d2` (test), `02453443` (fix)

The tracer gate ran the first `<automated>` check again after commit `d5be401b`: exit 0, 740 tests passed.

## Checks of the plan

| Check | Result |
|---|---|
| Task 1, vitest on two files and three guards | exit 0, 740 passed |
| Task 1, order and content of the text | exit 0, on commit `d5be401b` in a clean clone and on the final text; on `ecf4ccb8` it exits 1 |
| Task 2, vitest on three files and two guards | exit 0, 871 passed |
| Task 2, order and content of the text | exit 0, on commit `99546a2f` in a clean clone and on the final text |
| Task 3, the neighbour tests | **exit 1**: 43 files, 6023 passed, 15 skipped, 13 failed. All 13 stand in `check-banned-claims.test.ts` and `check-public-docs-vocabulary.test.ts`, which count the user's untracked file (308 documents instead of 307). In a clean clone of the same tracked content both files pass, 177 tests, exit 0 |
| Task 3, texts, test titles and full rows | exit 0 |
| Task 3, word limits, unchanged files, seven guards and the validator | exit 0 |
| The neighbour tests of the brief that the plan's list does not name | exit 0, 3 files, 261 passed |

Words: Workflow 05 has 11295 (limit 11330), 04 has 3796 (3820), 17 has 5418 (5440), 12 has 1542 (1560), 21 has 5069 (5090), the guide 35224 (35300). The limit of Workflow 05 went up from 10725 openly, as the plan says.

The second checks of tasks 1 and 2 ran late. My extraction of the commands from the plan was off by one task, so at the two commits another command had run in their place. I found that before the commit of task 3 and ran the right ones on both commits.

## RED evidence

The classifier `tdd-red-evidence` accepted one target per task before its text was committed, each failing because the workflow lacked the planned sentence or command.

- Task 1: `51-CR-01: in a repository whose one branch is master ...` failed on the missing `git show-ref --verify --quiet refs/heads/main`. 21 cases were red, all of them new or named pins.
- Task 2: `51-WR-03: a full clone under the model ...` failed on the missing `git remote set-branches`. The first report could not be parsed, because a deep comparison printed several lines. A second run of that file alone, on the test commit in a clean clone, was accepted. The text was already edited in the working tree then, but not committed.
- Task 3: `51-WR-03: the release check makes the branch ...` failed on the missing sentence, run alone for the same reason.
- Five git cases were green when they were written, because they show what git does with commands that stood in the text by then: the new clone without `master`, the host's worktree, the second agent, the states without a branch, and the search and list of task 3.

## Decisions Made

None by me. D-25 is the user's own answer.

## Open, for plan 51-26 to name to the human

No human has ruled on these two planner's readings.

- **PA-18.** While the integration-branch model is in force, the default branch does not fill in for a missing `target`. The reason: choosing the model is the permission to push `target` (D-14), and a human names both branches (D-18). The other choice: the default branch fills in there too, which is often the protected base.
- **PA-19.** Without the model, a written `target` that this clone lacks still ends in a stop, now before the first command. The other choice: make that branch from its remote copy too.

Two consequences of D-25 that nobody has asked the human about by name:

1. The answer belongs to the clone. In a repository whose host default is `develop`, a clone without a local `main` uses `develop`, and one with a local `main` uses `main`. A git case shows both.
2. With a written `merger: agent` and no `target`, agents merge into the default branch that was found. With `push_main: true` they also push it. Before, the same setting meant `main`.

A known limit, measured by the planner and not again here: when the default branch was renamed on the host and nothing was fetched, the clone still gives the old name.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 3 - Blocking] A pin of plan 51-17 that the plan did not name**
- **Found during:** Task 1
- **Issue:** The case "D-12, D-20: the new parts give no push, no reset and no force to anybody ..." asked that the word `show-ref` stands in one paragraph of Workflow 05. The rule of D-25 uses `git show-ref` in two more. The plan says that no other pin is touched.
- **Fix:** The case looks for the whole command of plan 51-17 now, `git show-ref --verify --quiet refs/remotes/<remote>/<target>`. It still asks that this command stands once, in a paragraph of the model. A comment names this plan and the date.
- **Files modified:** scripts/flow-guidance-text.test.ts
- **Committed in:** `d5be401b`

**2. [Small choice] The read of the remote that `target` tracks is a constant in the test, not a row of the COMMANDS table**
- It stood in Workflow 04 before this phase round. The case checks that the text holds it.

---

**Total deviations:** 1 auto-fixed (blocking), 1 small choice. **Impact on plan:** none on the text.

## Issues Encountered

- I stopped my own first start of the neighbour tests after a few seconds, because it held the wrong command (see "Checks of the plan"). Its result is not used.

## Not done, not verified

- No agent followed the new text; the cases run the commands in the order of the text.
- Workflow 09 step 9 lists the ticket files from the local branch and has no sentence on a missing one yet. Plan 51-23 changes that step.
- The setup, the convention, the config reference and the grammar still say `main` for a missing `target`. Plan 51-24 brings them in line.
- Git was tried in version 2.53.0 only, and against a local bare repository, not a real host.
- The full suite was not run. Plan 51-26 runs it.

## Next Phase Readiness

Ready for plan 51-23. It can point to "When `<target>` is not in this clone" in Workflow 05 step 7. The real `~/.grugops` kit was not touched: version 3.1.0, and the time of its manifest is unchanged.

## Self-Check: PASSED

The created file exists, all six commits are in the history of `main`, and `git rev-list --count` gives 6 for the two commits in the frontmatter. No stub, skipped test or unrun check was left behind by this plan. No new surface outside the threat model of the plan.
