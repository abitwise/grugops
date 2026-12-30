---
phase: 51-branching-model
plan: 28
subsystem: governance
tags: [setup, first-commit, install-record, gitignore, third-gap-round]
status: complete

requires:
  - phase: 51 (plans 24, 25 and 27)
    provides: "the first commit that a human makes, the installer's files in the pull request of the setting, and the rule for `<target>`"
provides:
  - "A new repository without an answer at setup, or with a mix that no model covers, reaches its first ticket (51-WR-08)"
  - "The stop without an answer names a way out that works at the first try (51-WR-08)"
  - "`.grugops/install.json` stays out of the setup's commit, and git ignores it in every clone (51-WR-06)"
affects: [51-29]

actuals:
  tokens: 21002   # chars/4 over `git diff 87c9f7b3..669d9990`, this summary not counted
  tasks: 2
  commits: 4
plan_head_before: 87c9f7b377cb22301565bace28aa55928398caf2
plan_head_after: 669d99908410ff033832a4ee2281e5f26a99be3d

tech-stack:
  added: []
  patterns:
    - "One helper follows the steps of the text, and each state of the repository runs through it"
    - "A git case shows the old behavior first and only then reads the new command from the text"

key-files:
  created:
    - docs/audit/29-style-dispositions/51-28.md
  modified:
    - agent-factory/workflows/00-bootstrap-greenfield.md
    - agent-factory/workflows/05-pr-quality-gate.md
    - agent-factory/workflows/21-integration-branch.md
    - install/README.md
    - CHANGELOG.md
    - scripts/integration-branch-git.test.ts
    - scripts/flow-guidance-text.test.ts
    - scripts/install-docs.test.ts
    - .planning/phases/51-branching-model/51-GAP-FIXES.md

key-decisions:
  - "Setup asks a human for the first commit after every answer but integration-branch, also after a mix and without an answer; without an answer it writes no setting and suggests main (51-WR-08)"
  - "Under integration-branch the setup keeps .grugops/install.json out of the commit, and git check-ignore on that very file decides on the ignore line (51-WR-06)"

patterns-established:
  - "Ask git about the file itself when the answer decides whether it is published"

requirements-completed: []   # a gap plan; BRANCH-08 and BRANCH-09 are shared with plan 51-29

coverage:
  - id: D1
    description: "A new repository whose human gave no answer at setup gets a first ticket that starts, or one sentence with the command that makes it start"
    requirement: BRANCH-08
    verification:
      - kind: integration
        ref: "scripts/integration-branch-git.test.ts#51-WR-08"
        status: pass
      - kind: unit
        ref: "scripts/flow-guidance-text.test.ts#51-WR-08"
        status: pass
    human_judgment: true
    rationale: "The setup is text that an agent follows; no agent ran it and no human answered it"
  - id: D2
    description: "The setup publishes no `.grugops/install.json`, and two clones with two records are both clean"
    requirement: BRANCH-09
    verification:
      - kind: integration
        ref: "scripts/integration-branch-git.test.ts#51-WR-06"
        status: pass
      - kind: unit
        ref: "scripts/flow-guidance-text.test.ts#51-WR-06"
        status: pass
      - kind: unit
        ref: "scripts/install-docs.test.ts#51-WR-06"
        status: pass
    human_judgment: true
    rationale: "The tests play the commands of the text; whether an agent keeps to them is up to the agent"

duration: 25 min
completed: 2026-12-30
---

# Phase 51 Plan 28: A setup that reaches its first ticket Summary

**A new repository reaches its first ticket whatever the human answered at setup, and the setup keeps `.grugops/install.json` out of git, so a second clone with its own install stays clean.**

## Performance

- **Duration:** 25 min, up to the last task commit
- **Started:** 2026-12-29T23:53Z
- **Tasks:** 2 of 2
- **Files:** 10 (1 created, 9 modified)

## Accomplishments

- **51-WR-08.** In a repository with no commit yet, setup gives a human the two commands for the first commit after answer 1 or 2, after a mix, and without an answer. Without an answer it writes no setting and suggests `main`. The stop in Workflow 05 names a branch this clone has, and the one command that makes it.
- **51-WR-06.** The setup takes the installer's record out of the index, asks git about that very file, adds the ignore line on exit 1, and commits only after exit 0. Workflow 21, the guide and the changelog say the same. The guide also says what other clones do at their next pull.

## Task Commits

1. **Task 1: a new repository without an answer reaches its first ticket** - `be15b5b5` (test), `dc0099d2` (fix)
2. **Task 2: the installer's record stays out of git** - `2bb145ef` (test), `669d9990` (fix)

## Checks of the plan

| Check | Result |
|---|---|
| Task 1, vitest on two files and three guards | exit 0, 812 passed |
| Task 1, texts | exit 0 |
| Task 2, vitest on three files and two guards | exit 0, 935 passed |
| Task 2, texts | exit 0, again directly before the last commit |
| Task 2, the neighbour tests in a clean clone | exit 0: 41 files, 6050 passed, 15 skipped |
| Task 2, word limits, unchanged files, held tickets, guards, validator and the five rows | exit 0, again directly before the last commit |
| `verify.plan-structure` on the plan file | valid, no error, warnings only |
| `scripts/config-governance-consistency.test.ts`, which the brief names and the plan's list leaves out | exit 0, 31 passed |

This plan added no skipped test. The text on held tickets (IN-02) is the same as at e9f790a2.

| Text | Words | Limit |
|---|---|---|
| Workflow 05 | 11635 | 11650 (was 11600) |
| Workflow 00 | 2437 | 2450 (was 2260) |
| Workflow 21 | 5241 | 5260 (was 5230) |
| Guide | 35347 | 35380 (was 35320) |

**Attacks.** I ran the scripts of the planner again: `first.sh`, `record2.sh`, and `wr06.sh` with the real installer, a scratch `HOME` and a scratch `GRUGOPS_HOME`. `51-GAP-FIXES.md` holds the results.

## RED evidence

The classifier `tdd-red-evidence` gave `RED_EVIDENCE_OK` for both tasks before the test commit, and no shipped text was written before it. The reports lie under `.gsd/tdd-evidence/51-28/`, which git ignores.

- Task 1: 8 of 812 cases were red. The target case played the old way out in git, then failed because Workflow 05 did not hold the new command.
- Task 2: 16 of 935 cases were red. The target case saw `?? .grugops/` in git, then failed because Workflow 00 did not hold the question about the file.

## Decisions Made

None by me beyond the plan.

## Open, for a human

- **PA-19 and PA-20** are planner's readings, and no human has ruled on them. PA-20: a human makes the first commit; setup asks for it in two more cases now. PA-19: a written `target` that a clone lacks is a stop.
- **IN-02** is out of this round and stays open, and so do the other open planner assumptions.
- **The installed Claude Code adapters still publish a path of the machine.** Their `KIT=` line holds the kit path. In my run 28 committed files had it, and with an ordinary install that path is in the home folder. So the sentence "The setup publishes no path of a person's machine" in the plan is true for `.grugops/install.json` only. In a second clone the installer leaves these files alone and exits 3. That is older than this phase, and this plan did not change it.

## Known limits

1. Under `github-flow` and `trunk` the setup adds no ignore line. The guide tells the person to add it.
2. A `.grugops/install.json` that was committed once stays in the history.
3. `git check-ignore` also counts a rule that only this machine has. Setup then adds no line, and another clone shows the record.
4. When `.grugops` is a link, the question exits 128, and nothing is committed.
5. **New, found here:** an older branch can still track the record. `git switch` to it overwrites the ignored record with the old copy without a word, and the switch back deletes the file. The installer then writes a new one that lists 1 entry instead of 80, so uninstall leaves the files that are no longer listed. No text warns about it. An old local `main` or a kept bootstrap branch is such a branch.

## Deviations from Plan

**1. [Small choice] One more git case**
- The case on another clone's next pull plays what the guide now says: the tracked copy goes, git refuses the pull while the file is changed there, and moving it aside helps.

**2. [Small choice] A helper stages what git lists as changed or untracked**
- It does not name the files to commit, so a wrong text would bring the record into the commit and turn the case red.

**Total deviations:** 0 auto-fixed, 2 small choices. **Impact on the shipped texts:** none.

The acceptance line "in every G case the host holds no record" holds for each case that follows the new text to its end. One case also plays the old text on purpose, and there the host holds it. The case on the pull shows it through the deleted copy.

## Not done, not verified

- No agent and no human followed the new texts. The git cases run the commands without a shell.
- Everything ran on git 2.53.0 against local bare repositories. No real host answered.
- The full suite was not run. The plan does not ask for it.

## Next Phase Readiness

Ready for plan 51-29. `51-GAP-FIXES.md` has a full row for all five items of the round. The real `~/.grugops` kit was not touched: version 3.1.0, and the time of its manifest is unchanged.

## Self-Check: PASSED

The created file exists, all four commits are in the history of `main`, and `git rev-list --count` gives 4 for the two commits in the frontmatter. This plan left no stub, and it added no surface outside the threat model of the plan.
