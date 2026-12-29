---
phase: 51-branching-model
plan: 25
subsystem: governance
tags: [ask-rules, installer, setup-order, host-setup-guide, changelog, second-gap-round]
status: complete

requires:
  - phase: 51 (plans 22 to 24)
    provides: "the behavior that the changelog now tells a user about"
provides:
  - "The files that the installer changes for the setting travel in the pull request of the setting, at the setup and at a later change (51-WR-04)"
  - "A test for each of the two parts of the host setup guide that no test read (BRANCH-09)"
  - "Changelog entries for D-25 with its consequences, D-26, and every other change of this round that a user sees"
affects: [51-26]

actuals:
  tokens: 9848   # chars/4 over `git diff 369f063e..1865416c`, this summary not counted
  tasks: 2
  commits: 3
plan_head_before: 369f063e37d4efad91be8c9c777f5c3f7fbdfe23
plan_head_after: 1865416ca02ec082be2926a698c11727398b443e

tech-stack:
  added: []
  patterns:
    - "The git case commits the files that the workflow paragraph names today, so it fails with the real state of the folder"

key-files:
  created:
    - docs/audit/29-style-dispositions/51-25.md
  modified:
    - agent-factory/workflows/00-bootstrap-greenfield.md
    - agent-factory/workflows/21-integration-branch.md
    - install/README.md
    - scripts/integration-branch-git.test.ts
    - scripts/flow-guidance-text.test.ts
    - scripts/install-docs.test.ts
    - CHANGELOG.md
    - .planning/phases/51-branching-model/51-GAP-FIXES.md

key-decisions:
  - "The human re-runs the installer on the branch of the setting before the commit, and its files go into that pull request; the look of Workflow 05 step 8 stays as strict as it was (51-WR-04)"

patterns-established:
  - "What the setup changes on disk is committed with the setting that caused it"

requirements-completed: []   # a gap plan; BRANCH-08 and BRANCH-09 are shared with plan 51-26

coverage:
  - id: D1
    description: "The installer's files reach the base in the pull request of the setting, the folder is clean afterwards, and the first ticket lands"
    requirement: BRANCH-08
    verification:
      - kind: integration
        ref: "scripts/integration-branch-git.test.ts#51-WR-04"
        status: pass
      - kind: unit
        ref: "scripts/flow-guidance-text.test.ts#51-WR-04"
        status: pass
      - kind: unit
        ref: "scripts/install-docs.test.ts#51-WR-04"
        status: pass
    human_judgment: true
    rationale: "The rule is text that an agent and a human follow; nobody ran the setup by it"
  - id: D2
    description: "The guide cannot lose the protection and status checks of github-flow, or the pushes that still ask, without a red test"
    requirement: BRANCH-09
    verification:
      - kind: unit
        ref: "scripts/install-docs.test.ts#BRANCH-09"
        status: pass
    human_judgment: false
  - id: D3
    description: "The changelog tells a user what this round changes"
    verification: []
    human_judgment: true
    rationale: "A text check finds five phrases; whether the entries are clear to a user is a matter of reading"

duration: 20 min
completed: 2026-12-29
---

# Phase 51 Plan 25: The ask rules arrive with the setting Summary

**The human now re-runs the installer on the branch of the setting, so `.claude/settings.json` and `.grugops/install.json` reach the base in the same pull request, and the setup leaves nothing behind that stops the first ticket.**

## Performance

- **Duration:** 20 min
- **Started:** 2026-12-28T23:52Z
- **Completed:** 2026-12-29T00:12Z
- **Tasks:** 2 of 2
- **Files modified:** 9

## Accomplishments

- **51-WR-04.** Workflow 00 step 12, "Later changes" of Workflow 21 and "The order" of the guide give the same order: the installer on the branch of the setting, then the commit, then one pull request. Workflow 05 is unchanged.
- **BRANCH-09.** Two cases read the `github-flow` part of the guide and the sentence on force pushes and pushes to the base.
- **Changelog.** It names the default branch as `target` (D-25) with what it means for `merger: agent` and `push_main: true`, and the hold that a merge ends only for the integration branch (D-26). It also names the new clone, the epic, the refused pair of names, base changes, and the files of the installer.

## Task Commits

1. **Task 1: the ask rules arrive in the pull request of the setting** - `e32a87c9` (test), `4ed02855` (fix)
2. **Task 2: the two pins of BRANCH-09 and the changelog** - `1865416c` (test)

## Checks of the plan

Each check ran before the last commit of its own task.

| Check | Result |
|---|---|
| Task 1, vitest on three files and two guards | exit 0, 894 passed |
| Task 1, texts and test titles | exit 0 |
| Task 2, the neighbour tests | **exit 1**: 33 files, 4379 passed, 14 skipped, 13 failed. The 13 stand in `check-banned-claims.test.ts` (11) and `check-public-docs-vocabulary.test.ts` (2), which count the user's untracked file (308 documents instead of 307). In a clean clone of the same tracked content both files and `check-state-paths.test.ts` pass, 201 tests, exit 0 |
| Task 2, pins, changelog and full rows | exit 0 |
| Task 2, word limits, unchanged files, seven guards and the validator | exit 0, also before the fix commit of task 1 |
| Three neighbour files of the brief that the plan's list does not name | exit 0, 261 passed |

Words: Workflow 00 has 2227 (limit 2260), Workflow 21 has 5206 (5230), the guide 35277 (35320). The limits went up openly, as the plan says. This plan added no skipped test.

**A run of the real installer.** In a scratch repository, with a scratch `HOME` and `GRUGOPS_HOME`, I wrote the setting and ran the installer again. `git status --porcelain` then named exactly three files: the configuration, `.claude/settings.json` and `.grugops/install.json`. With all three committed it printed nothing. The planner's experiment had not said whether the real installer was used.

## RED evidence

- Task 1: the classifier `tdd-red-evidence` accepted the git case before the test commit. Expected `nothing`, got `.claude/settings.json, .grugops/install.json`. 8 cases were red: six new ones and the two old pins that the plan names. An earlier run was red in the same 8 cases. I then changed two assertions so that each prints one line, and ran again for the record.
- Task 2 is no TDD task. Both texts were right, so both cases passed at once. In a clean clone I took five texts out of the guide, one at a time. The matching case failed each time, and the other one passed.

## Decisions Made

None by me. D-25 and D-26 are the user's own answers.

## Open, for plan 51-26 to name to the human

- **`merger: agent` and `push_main: true` without a `target`.** The changelog now tells users that agents merge into, and push, the default branch that was found. This follows from D-25. Nobody has asked the human about it by name.
- **The changelog describes two behaviors that rest on open points.** The empty first commit of a human in a repository without a commit is PA-20. That the daily sweep finds a finished epic follows from D-08, and the human was not asked about the sweep by name. If a ruling changes either one, its entry changes too.
- **The other two models.** After answer 1 or 2, step 12 still asks for the installer after the commit of the configuration, so its files can stay uncommitted there. No look stops a ticket that carries them without the model, so the first ticket is not refused for its ask rules. I read this in the text and did not run it. It is outside 51-WR-04.
- PA-7 to PA-20 and R-51-45, R-51-61 and R-51-64 are not touched by this plan and stay open.

## Deviations from Plan

**1. [Small choice] Four changelog points extend an entry instead of standing alone**
- The plan asks for this where an entry already describes the behavior. The refused pair, the epic, the merge of a held ticket and the installer's files went into the entries on `delivery.model`, Workflow 21, the hold and the setup. The new clone and the base changes are entries of their own.

**2. [Small choice] One changelog sentence that the plan does not list**
- The setup asks a human for an empty first commit in a repository without a commit (plan 51-24). A user meets that, and the plan wants each changed behavior in the changelog.
- **Committed in:** `1865416c`

**3. [Small choice] A third text case and one entry in the COMMANDS table**
- The case checks that each sentence on a run of the installer in Workflows 00 and 21 names the human (T-51-125). `git status --porcelain` is in the table with a check that Workflow 00 holds it.
- **Committed in:** `e32a87c9`

**Total deviations:** 0 auto-fixed, 3 small choices. **Impact on plan:** none on the workflow texts.

## Issues Encountered

None beyond the red neighbour run above.

## Not done, not verified

- No agent and no human followed the new order. The git case runs the commands, and the script ran the installer.
- Git was tried in version 2.53.0 only, against a local bare repository. No real host answered.
- The installer was tried with `--claude` only.
- The full suite was not run. Plan 51-26 runs it.

## Next Phase Readiness

Ready for plan 51-26. All seven findings of `51-REVIEW.md` and the two pins have a full row in `51-GAP-FIXES.md`. The real `~/.grugops` kit was not touched: version 3.1.0, and the time of its manifest is unchanged.

## Self-Check: PASSED

The created file exists, all three commits are in the history of `main`, and `git rev-list --count` gives 3 for the two commits in the frontmatter. No stub was left behind by this plan. No new surface outside the threat model of the plan.
