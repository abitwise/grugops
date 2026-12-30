---
phase: 51-branching-model
plan: 31
subsystem: governance
tags: [setup, first-commit, install-record, branch-names, commit-guard, fourth-gap-round]
status: complete

requires:
  - phase: 51 (plans 22, 27, 28 and 30)
    provides: "the rule on which branch `<target>` is, the check of names from a remote, and the setup that keeps the installer's record out of the commit under the integration-branch model"
provides:
  - "The installer's record is settled before the first commit of the setup and after every answer (51-W-3, 51-WR-12)"
  - "A folder without a commit beside a remote with commits starts from those commits (51-WR-10)"
  - "A `target` or a `pr_base` from a branch's copy that breaks the name rule is a stop (51-WR-13)"
  - "The commit guard names the host's default branch too (51-WR-09)"
affects: [51-32]

actuals:
  tokens: 40893   # chars/4 over `git diff e6595724..7fe6316e`, this summary not counted
  tasks: 3
  commits: 8
plan_head_before: e6595724c4e3e3d7f5d42b45a3a7bb23090506b7
plan_head_after: 7fe6316e26ae0e711abefefb1673596794c6212f

tech-stack:
  added: []
  patterns:
    - "Ask `HEAD` for a commit, and then the remote, before any branch or commit is made"
    - "Check a name from a branch's copy against the one name rule before a command holds it"

key-files:
  created:
    - docs/audit/29-style-dispositions/51-31.md
  modified:
    - agent-factory/workflows/00-bootstrap-greenfield.md
    - agent-factory/workflows/01-bootstrap-brownfield.md
    - agent-factory/workflows/05-pr-quality-gate.md
    - agent-factory/workflows/21-integration-branch.md
    - agent-factory/_commit-convention.md
    - install/README.md
    - CHANGELOG.md
    - scripts/integration-branch-git.test.ts
    - scripts/flow-guidance-text.test.ts
    - scripts/install-docs.test.ts
    - .planning/phases/51-branching-model/51-GAP-FIXES.md

key-decisions:
  - "Workflow 00 settles the installer's record before the first commit and after every answer; that a tracked record is taken out after answer 3 only (PA-25) is an open planner's reading"
  - "In a folder without a commit the setup asks the remote first and continues its commits (PA-26, an open planner's reading)"
  - "The commit guard adds the default branch from the copy in the clone (PA-24, an open planner's reading)"

patterns-established:
  - "A G case on shell text captures every argument list that git gets, from both `read` and `ask`"

requirements-completed: []   # a gap plan; BRANCH-02, BRANCH-06, BRANCH-08 and BRANCH-09 stay with the closing plan 51-32

coverage:
  - id: D1
    description: "No commit of the setup adds or changes `.grugops/install.json`, from the first one on and after every answer"
    requirement: BRANCH-09
    verification:
      - kind: integration
        ref: "scripts/integration-branch-git.test.ts#51-W-3 and #51-WR-12"
        status: pass
      - kind: unit
        ref: "scripts/install-docs.test.ts#51-WR-12"
        status: pass
    human_judgment: true
    rationale: "The tests play the commands of the text; no agent and no human followed it. PA-25 and T-51-175 wait for a human"
  - id: D2
    description: "A folder without a commit beside a remote with commits continues those commits, and the project's files lose no line"
    requirement: BRANCH-08
    verification:
      - kind: integration
        ref: "scripts/integration-branch-git.test.ts#51-WR-10"
        status: pass
    human_judgment: true
    rationale: "PA-26 is a planner's reading that waits for a human"
  - id: D3
    description: "No command holds a `target` or a `pr_base` from a branch's copy that breaks the name rule"
    requirement: BRANCH-06
    verification:
      - kind: integration
        ref: "scripts/integration-branch-git.test.ts#51-WR-13"
        status: pass
      - kind: unit
        ref: "scripts/flow-guidance-text.test.ts#51-WR-13"
        status: pass
    human_judgment: false
  - id: D4
    description: "The commit guard names the host's default branch, also when tickets land on another branch"
    requirement: BRANCH-02
    verification:
      - kind: integration
        ref: "scripts/integration-branch-git.test.ts#51-WR-09"
        status: pass
    human_judgment: true
    rationale: "PA-24 is a planner's reading that waits for a human"

duration: 40 min
completed: 2026-12-30
---

# Phase 51 Plan 31: The first commit, the installer's record and names from a branch's copy Summary

**The setup now asks the remote before a first commit and keeps `.grugops/install.json` out of every commit after every answer. A `target` or `pr_base` that breaks the name rule stops the run, and the commit guard protects the host's default branch too.**

## Performance

- **Duration:** 40 min, up to the last task commit
- **Started:** 2026-12-30T13:58Z
- **Tasks:** 3 of 3
- **Files:** 12 (1 created, 11 modified)

## Accomplishments

- **The record (51-W-3, 51-WR-12).** Workflow 00 has the paragraph "The installer's record", which holds for every answer and comes before the first commit. Workflow 01, the guide and the changelog agree with it.
- **A folder without a commit (51-WR-10).** The agent asks `HEAD` and then each remote. When a remote has commits, the working branch is cut from the fetched copy. Files in the way are moved aside, and the project's version of them loses no line.
- **Names (51-WR-13).** Workflow 05 step 7 and the setup in Workflow 21 check both names before a command holds them.
- **The commit guard (51-WR-09).** The commit convention adds the default branch that the clone's copy names, with two exceptions.

## Task Commits

1. **Task 1: the record before the first commit, after every answer** - `ce48b80d` (test), `1986ee9f` (fix)
2. **Task 2: a folder without a commit** - `6fb3f431`, `0130f349` (test), `f7ee2393` (fix)
3. **Task 3: names from a branch's copy, the default branch, the last checks** - `3cc9202d`, `7a7b98ba` (test), `7fe6316e` (fix)

## Checks of the plan

| Check | Result |
|---|---|
| Task 1, vitest on three files and the guards | exit 0, 987 passed |
| Task 1, texts in order | exit 0, again after tasks 2 and 3 |
| Task 2, vitest on two files and the guards | exit 0, 881 passed |
| Task 2, texts in order | exit 0, again after task 3 |
| Task 3, vitest on two files and the guards | exit 0, 888 passed |
| Task 3, texts in order | exit 0 |
| Task 3, the neighbour tests in a clean clone | exit 0: 42 files, 6148 passed, 15 skipped |
| Task 3, word limits, unchanged files, held tickets, guards, validator and the full rows | exit 0, again after the last commit |
| `verify.plan-structure` on the plan file | valid, no error, one warning (R4, on a `git` inside a pipeline) |
| Four test files that the brief names, once more after the last commit: config governance, skills text, tier text, install docs | exit 0, 418 passed |

This plan added no skipped test.

| Text | Words | Limit |
|---|---|---|
| Workflow 00 | 2848 | 2860 (was 2480) |
| Workflow 01 | 670 | 680 (new limit) |
| Workflow 05 | 11666 | 11680 (was 11650) |
| Workflow 21 | 5623 | 5630 |
| Commit convention | 1255 | 1265 (was 1205) |
| Guide | 35494 | 35510 (was 35450) |

**Attacks.** I wrote and ran `record.sh`, `folder.sh` and `names.sh` under `/var/tmp/grugops-w51/ex31`, on real git with local bare hosts. `51-GAP-FIXES.md` holds the results.

## RED evidence

The classifier `tdd-red-evidence` gave `RED_EVIDENCE_OK` for each task before its fix commit. The reports lie under `.gsd/tdd-evidence/51-31/`, which git ignores.

- Task 1: 51 of 987 cases were red. The target case failed because the first commit held the record.
- Task 2: 9 of 881 cases were red. The target case failed because the setup's commit had no shared history with the host's `main`. See deviation 1 for the first report.
- Task 3: 9 of 888 cases were red. The target case failed because `git fetch` got the name `x$(id)`.

## Decisions Made

None by me beyond the plan.

## Open, for a human

- **PA-24,** a planner's reading: the guard reads the default branch from the copy in the clone. That copy can be old, and then it protects one branch too many. The other choices: ask the remote before each commit, or allow a commit only on `grugops/` branches, which would stop the branches that host tools name themselves.
- **PA-25,** a planner's reading: a tracked record is taken out after answer 3 only. The other choice: under every model, which needs one more guard at a landing.
- **PA-26,** a planner's reading: in a folder without a commit the agent starts from the remote's branch, and the project's version of a file stays. The other choice: a human decides each time.
- **T-51-175,** rated high: the fifth known limit below. Nobody has accepted it, and it holds the security gate until a human rules on it.

## Known limits

1. A ticket branch that was cut from a `<target>` without the setup's commit lacks the ignore line. The record shows there until the branch takes the new `<target>` in, and the landing stops.
2. In a project that was set up earlier nobody adds the line. The guide tells the person.
3. The guard stops the commit and does not say from which branch the new working branch starts. Workflow 04 checks that for a ticket, and no text does for a planning branch.
4. With a tracked record under another model the stop at the landing stays until the human took the file out.
5. A ticket branch that was cut before the setup landed still loses the person's file when an agent opens it in this folder: git replaces the file, the switch back to `<target>` deletes it, and nothing warns (T-51-175). A ticket cut from another branch than the base while the pull request waits belongs here too. The summary of plan 51-30 describes the limit in full.

The `<remoteref>` check of a local landing in Workflow 05 step 8 uses the same protected set, so it is stricter now: a `target` that tracks the host's default branch under another name is no longer pushed.

## Deviations from Plan

**1. [Process] The first red commit of task 2 went in before its evidence was valid**
- **Issue:** the classifier called the report of `6fb3f431` `INVALID_RED (invalid_record)`, because two failure messages ran over several lines. I had chained the commit behind that check without stopping on its verdict, and had applied the texts to the working tree too.
- **Fix:** I took the texts out again, made the helper answer on one line, and ran the cases red once more. The same nine cases failed, and the verdict was `RED_EVIDENCE_OK`. The texts came back after `0130f349`.

**2. [Rule 1 - Bug] A fixture of task 3 made an empty commit**
- **Issue:** one `51-WR-13` case stopped at its first assertion while the text was missing, which hid that its fixture could not commit. It showed when the texts were in the working tree.
- **Fix:** the fixture commits a marker file too. No assertion changed. **Commit:** `7a7b98ba`

**3. [Rule 3 - Blocking] Two pins were moved that the plan does not name**
- `51-WR-04: each sentence ... names the human` in `scripts/flow-guidance-text.test.ts`: the count for Workflow 00 goes from 2 to 3, and "The human" at the start of a sentence counts too.
- The `51-WR-11` case in `scripts/install-docs.test.ts`. Both carry a comment on this plan.

**4. [Small choice] Test helpers of plan 51-30** moved one describe up, unchanged, so that the new cases can use them.

**Total deviations:** 1 process, 2 auto-fixed, 1 small choice. **Impact on the shipped texts:** none.

## Not done, not verified

- No agent and no human followed the new texts. The git cases run the commands without a shell.
- Everything ran against local bare repositories. No real host answered.
- The full suite was not run. The plan does not ask for it; plan 51-32 does the closing run.
- No installer ran in this plan. The real `~/.grugops` kit was not touched: version 3.1.0, and the time of its manifest is unchanged.
- IN-02 and IN-03 stay open, as the plan says.

## Next Phase Readiness

Ready for plan 51-32. All six items of the round have a row under `## Fixes of the fourth gap round` in `51-GAP-FIXES.md`.

## Self-Check: PASSED

The created file exists, all eight commits are in the history of `main`, and `git rev-list --count` gives 8 for the two commits in the frontmatter. This plan left no stub, and it added no surface outside the threat model of the plan.
