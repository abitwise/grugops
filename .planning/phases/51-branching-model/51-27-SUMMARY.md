---
phase: 51-branching-model
plan: 27
subsystem: governance
tags: [landing-branch, default-branch, branch-names, commit-convention, third-gap-round]
status: complete

requires:
  - phase: 51 (plans 22, 24 and 25)
    provides: "the rule for `<target>` without a setting, and the texts that repeat it"
provides:
  - "Without a setting and without a local `main`, the landing branch is what the remote says now, also in an old clone (51-WR-07, G-51-03)"
  - "The remote's `main` comes before the host's default branch in every text (51-W-2, D-28)"
  - "The texts check a branch name from a remote before a command holds it (51-W-1)"
affects: [51-28, 51-29]

actuals:
  tokens: 32895   # chars/4 over `git diff feccbe50..a570721b`, this summary not counted
  tasks: 3
  commits: 8
plan_head_before: feccbe50db642a0efb827acc4de8fbed9e03e2fd
plan_head_after: a570721b463367aa515264a20d774bfbe1ff0056

tech-stack:
  added: []
  patterns:
    - "A git case reads its commands back from the workflow text, and changes the host after the clone was made"
    - "One case compares three texts on the same rule, sentence by sentence"

key-files:
  created:
    - docs/audit/29-style-dispositions/51-27.md
  modified:
    - agent-factory/workflows/05-pr-quality-gate.md
    - agent-factory/workflows/00-bootstrap-greenfield.md
    - agent-factory/workflows/21-integration-branch.md
    - agent-factory/config/factory.config.md
    - agent-factory/_commit-convention.md
    - install/README.md
    - install/delivery.ts
    - install/delivery.js
    - CHANGELOG.md
    - scripts/integration-branch-git.test.ts
    - scripts/flow-guidance-text.test.ts
    - scripts/install-docs.test.ts
    - .planning/phases/51-branching-model/51-GAP-FIXES.md

key-decisions:
  - "Without a written target and without a local main, Workflow 05 asks the remote first; copies in the clone count only when the remote does not answer (51-WR-07, G-51-03)"
  - "The remote's main comes before the host's default branch, as the user answered in D-28"
  - "A branch name from a remote is checked against the target rule before a command holds it (51-W-1)"

patterns-established:
  - "An answer of the remote wins over a copy in the clone"

requirements-completed: []   # a gap plan; its requirements are shared with plans 51-28 and 51-29

coverage:
  - id: D1
    description: "A clone made before the host renamed or changed its default branch lands on the branch the host has now"
    requirement: BRANCH-02
    verification:
      - kind: integration
        ref: "scripts/integration-branch-git.test.ts#51-WR-07"
        status: pass
      - kind: unit
        ref: "scripts/flow-guidance-text.test.ts#51-WR-07"
        status: pass
    human_judgment: true
    rationale: "The rule is text that an agent follows; no agent ran it and no real host answered"
  - id: D2
    description: "The remote's main wins over another default branch, and every text says so"
    requirement: BRANCH-02
    verification:
      - kind: integration
        ref: "scripts/integration-branch-git.test.ts#51-W-2"
        status: pass
      - kind: unit
        ref: "scripts/flow-guidance-text.test.ts#51-W-2"
        status: pass
      - kind: unit
        ref: "scripts/install-docs.test.ts#51-W-2"
        status: pass
    human_judgment: false
  - id: D3
    description: "The rule, the lookup and the batch number leave out a branch name that holds shell text"
    requirement: BRANCH-06
    verification:
      - kind: integration
        ref: "scripts/integration-branch-git.test.ts#51-W-1"
        status: pass
      - kind: unit
        ref: "scripts/flow-guidance-text.test.ts#51-W-1"
        status: pass
    human_judgment: true
    rationale: "The tests show which commands would hold the name; whether an agent makes the check is up to the agent"

duration: 29 min
completed: 2026-12-29
---

# Phase 51 Plan 27: The landing branch the host has now Summary

**Without a written `delivery.target` and without a local `main`, an agent now asks the remote for its `main`, else for its default branch, so an old clone no longer brings a renamed branch back or lands on the former default.**

## Performance

- **Duration:** 29 min, up to the last task commit
- **Started:** 2026-12-29T23:21Z
- **Tasks:** 3 of 3
- **Files:** 14 (1 created, 13 modified)

## Accomplishments

- **51-WR-07, G-51-03.** Workflow 05 step 7 asks the remote with one command. The copies in the clone count only when the remote does not answer. A missing landing branch is made only after the question and the fetch both exit `0`.
- **51-W-2, D-28.** The remote's `main` comes before the default branch. The setup, the commit convention, the config reference, the guide, the changelog and the comments of `install/delivery.ts` say the same. The grammar itself is unchanged.
- **51-W-1.** Each name from a remote is checked before a command holds it. A line of the lookup with such a name does not count. For the next batch number, only `grugops/batch-` and digits counts.

## Task Commits

1. **Task 1, tracer: an old clone lands on the branch its host has now** - `fae97cda` (test), `ebd60ea7` (fix)
2. **Task 2: no command holds an unchecked name** - `79c206df` (test), `6fe3d655` (fix)
3. **Task 3: every text gives one answer** - `9397b1b9` (test), `71e33f86` (test), `02cc8ce1` (comments), `a570721b` (fix)

The tracer gate after task 1 ran both checks of that task again. Both passed, so the other tasks followed.

## Checks of the plan

| Check | Result |
|---|---|
| Task 1, vitest on two files and three guards | exit 0, 800 passed; the same again after the commit |
| Task 1, texts | exit 0, also after the commit |
| Task 2, vitest on two files and two guards | exit 0, 804 passed |
| Task 2, texts | exit 0 |
| Task 3, the neighbour tests in a clean clone | exit 0: 48 files, 6958 passed, 15 skipped |
| Task 3, texts and the comments of the grammar | exit 0, again directly before the last two commits |
| Task 3, word limits, unchanged files, guards and the validator | exit 0, again directly before the last two commits |
| `verify.plan-structure` on the plan file | valid, no error, warnings only |
| Two more test files that name `delivery.js` or `delivery.ts` and that the plan's list leaves out | exit 0, 42 passed |

This plan added no skipped test. The neighbour run prints lines that start with `FAIL`; they are output of guards that the tests call with bad input.

**Words.** The limits of three texts went up openly, as the plan says.

| Text | Words | Limit |
|---|---|---|
| Workflow 05 | 11588 | 11600 (was 11460) |
| Config reference | 11747 | 11770 (was 11750) |
| Commit convention | 1200 | 1205 (was 1190) |
| Workflow 00 | 2246 | 2260 |
| Workflow 21 | 5226 | 5230 |
| Guide | 35278 | 35320 |

**Attacks.** I ran three scripts in scratch repositories; `51-GAP-FIXES.md` holds the results. With the old rule, a push from an old clone made the renamed `master` again on the host. With the new rule it moved `main`. A branch named `x$(touch${IFS}PWNED)` made that file when I pasted the two old commands into a shell with the name in them.

## RED evidence

The classifier `tdd-red-evidence` gave `RED_EVIDENCE_OK` for each task. The reports lie under `.gsd/tdd-evidence/51-27/`, which git ignores.

- Task 1: 24 of 800 cases were red. The target case failed because Workflow 05 did not hold the question to the remote.
- Task 2: 6 cases were red. The target case failed because Workflow 05 did not say that a name is checked first.
- Task 3: 9 cases were red. The target case failed because the convention named only the default branch. See deviation 1 for the first run.

In most git cases the check of the text comes first, so the red run stopped there and did not reach git.

## Decisions Made

None by me. D-28 is the user's own answer.

## Open, for a human

- **PA-21.** A missing landing branch is made only after a fetch in the same run. When the remote does not answer, that is a stop, also when an old copy is here. This is a planner's reading. No human was asked.
- **PA-18, PA-19 and PA-20** stay open too, and so do the other open planner assumptions. This plan decided none of them.
- **`merger: agent` and `push_main: true` without a `target`.** Agents merge into, and push, the branch that was found. No human was asked about this by name.
- **IN-02** is out of this round and stays open.

## Known limits

1. A clone with a local `main` uses it, also when the host renamed or deleted its `main`. The config reference says so.
2. A repository that works on `develop` and keeps a `main` for releases gets its tickets on `main` until somebody writes `delivery.target`. The user knew this when choosing D-28.
3. Without a setting and without a local `main`, each reading of the rule asks the remote once.

## Deviations from Plan

**1. [Order] The first test commit of task 3 came before a valid red record**
- The classifier refused the first report as `INVALID_RED`, because one failing case printed a list over several lines. My command line committed `9397b1b9` anyway, and I had already written four of the texts.
- I took those four texts back to the committed state, changed the case so that it compares one line, and ran again: red in 9 cases, `RED_EVIDENCE_OK`. Then I committed `71e33f86` and wrote the texts again. The case compares the same two sentences as before.

**2. [Small choice] More cases than the plan names**
- The case on batch numbers also has the branch `x/refs/heads/grugops/batch-9`, which the pattern of the command prints too. The first case of task 2 also covers a remote that does not answer, and a repository without a remote.

**3. [Small choice] Two more neighbour files**
- `install/checkpoint-ask-rules.test.ts` and `install/path-spelling-census.test.ts` ran beside the plan's list.

**Total deviations:** 1 in the order of work, 2 small choices. **Impact on the shipped texts:** none.

## Not done, not verified

- No agent and no human followed the new texts. The git cases run the commands without a shell.
- The attacks ran on git 2.53.0 only, against local bare repositories. No real host answered.
- The full suite was not run. The plan does not ask for it.
- Workflow 05 has 12 words left under its limit, and Workflow 21 has 4.

## Next Phase Readiness

Ready for plan 51-28. `51-GAP-FIXES.md` has three full rows under `## Fixes of the third gap round`. The real `~/.grugops` kit was not touched: version 3.1.0, and the time of its manifest is unchanged.

## Self-Check: PASSED

The created file exists, all eight commits are in the history of `main`, and `git rev-list --count` gives 8 for the two commits in the frontmatter. This plan left no stub, and it added no surface outside the threat model of the plan.
