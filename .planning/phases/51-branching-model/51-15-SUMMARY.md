---
phase: 51-branching-model
plan: 15
subsystem: governance
tags: [integration-branch, git-refs, delivery, gap-round]
status: complete

requires:
  - phase: 51 (plan 14)
    provides: "51-14-RULINGS.md: 30 items that a named human ruled to be fixed first"
provides:
  - "Full branch names in every reading git command of Workflows 04, 05, 12 and 21 (R-51-53)"
  - "The lookup for the base handles a name on another line, a second remote and a setting that stands twice (R-51-26, R-51-27, R-51-25)"
  - "51-GAP-FIXES.md, the record that plans 51-16 to 51-19 fill"
affects: [51-16, 51-17, 51-18, 51-19, 51-20, 51-21]

actuals:
  tokens: 40372   # chars/4 over `git diff 729366cd..7f5a0c9e`, this summary not counted
  tasks: 2
  commits: 6
plan_head_before: 729366cdb7cf8311433ab7fd528ea3027da10954
plan_head_after: 7f5a0c9e82fd5685d680121232a2e28fe038de85

tech-stack:
  added: []
  patterns:
    - "A command that reads the integration branch writes refs/heads/<target>; only <target>@{upstream}, a switch and a push keep the short name"

key-files:
  created:
    - .planning/phases/51-branching-model/51-GAP-FIXES.md
    - docs/audit/29-style-dispositions/51-15.md
  modified:
    - agent-factory/workflows/00-bootstrap-greenfield.md
    - agent-factory/workflows/04-ticket-to-pr.md
    - agent-factory/workflows/05-pr-quality-gate.md
    - agent-factory/workflows/12-release.md
    - agent-factory/workflows/21-integration-branch.md
    - agent-factory/config/factory.config.md
    - scripts/integration-branch-git.test.ts
    - scripts/flow-guidance-text.test.ts

key-decisions:
  - "R-51-53: reads of the integration branch use refs/heads/<target>; the first argument of the upstream check stays short, because git refuses the full name there"
  - "R-51-27: the decision note of Workflow 00 step 12 is where the lookup finds the remote that the human named"
  - "PA-16 is still open: that a setting which stands twice stops a landing is a planner assumption, and it holds under integration-branch only"

patterns-established:
  - "Each gap item has one row in 51-GAP-FIXES.md with the attack before and after the fix"

requirements-completed: []   # a gap plan; the five requirements are shared with plans 51-16 to 51-21

coverage:
  - id: D1
    description: "Beside a tag with the name of the integration branch, every check and look of the four workflows reads the branch"
    requirement: BRANCH-05
    verification:
      - kind: integration
        ref: "scripts/integration-branch-git.test.ts#R-51-53"
        status: pass
      - kind: unit
        ref: "scripts/flow-guidance-text.test.ts#R-51-53"
        status: pass
    human_judgment: false
  - id: D2
    description: "The lookup finds a base whose file has the branch name on another line than its key, or the landing stops"
    requirement: BRANCH-06
    verification:
      - kind: integration
        ref: "scripts/integration-branch-git.test.ts#R-51-26"
        status: pass
      - kind: unit
        ref: "scripts/flow-guidance-text.test.ts#R-51-26"
        status: pass
    human_judgment: false
  - id: D3
    description: "With two remotes that hold the base, the setup ends on the remote the human named"
    requirement: BRANCH-02
    verification:
      - kind: integration
        ref: "scripts/integration-branch-git.test.ts#R-51-27"
        status: pass
      - kind: unit
        ref: "scripts/flow-guidance-text.test.ts#R-51-27"
        status: pass
    human_judgment: false
  - id: D4
    description: "A setting that stands twice stops a landing under the model, and the config reference says which one the tools read"
    requirement: BRANCH-02
    verification:
      - kind: unit
        ref: "scripts/flow-guidance-text.test.ts#R-51-25"
        status: pass
    human_judgment: true
    rationale: "The stop rests on PA-16, on which no human has ruled. Plan 51-21 asks"

duration: 38min
completed: 2026-12-27
---

# Phase 51 Plan 15: Full branch names and a stricter lookup Summary

**A tag named like the integration branch no longer answers for it in Workflows 04, 05, 12 and 21, and the lookup for the base now handles an odd file, a second remote and a repeated setting**

## Performance

- **Duration:** 38 min, of which about 27 min were one run of 31 test files on a loaded machine
- **Started:** 2026-12-27T20:49Z
- **Completed:** 2026-12-27T21:27Z
- **Tasks:** 2
- **Files:** 2 created, 8 modified, not counting this summary

## What changed

- **R-51-53:** 26 reading commands and ranges say `refs/heads/<target>`. The upstream check is `git merge-base --is-ancestor <target>@{upstream} refs/heads/<target>`. The switches, the pushes and `--unset-upstream` keep the short name. Workflow 05 step 7 gives the reason once.
- **R-51-26:** a line of the lookup that shows the key without a branch name is read with `git show <ref>:.grugops/factory.config.json`. A copy that cannot be read stops the landing.
- **R-51-27:** when `target` tracks no remote, the lookup and the fetch of the base take the remote that the `decision` note of the setup names. Workflow 00 step 12 says to write it there.
- **R-51-25:** under this model, a copy that holds `delivery` or one of its keys twice is a missing check. The config reference says that the tools read the last of two.
- **D-20:** a repository without the model still leaves the lookup with exit `1`, without a fetch, a question or a stop.

## Task Commits

1. **Task 1 (tracer), R-51-53:** `7271a63d` (test), `019568d0` (fix), `e0139f85` (docs, the record)
2. **Task 2, R-51-25, R-51-26, R-51-27:** `d402a004` (test), `4195047b` (fix), `7f5a0c9e` (docs, the record)

The tracer gate ran after task 1: the whole check again on the committed state, exit 0.

## RED evidence

Each named text case failed on its own assertion, and the classifier gave `RED_EVIDENCE_OK` for all four: `R-51-53: no command that reads and no range ...`, `R-51-25: ...`, `R-51-26: ...` and `R-51-27: ...` in `scripts/flow-guidance-text.test.ts`. The whole files had 29 failing cases before the fix of task 1 and 7 before the fix of task 2. The cases for real git behavior passed from the start, because they show what git answers and not what the text says.

## Checks

| Check | Result |
|---|---|
| Task 1 and 2, vitest on the two test files | exit 0: 643 passed, 0 failed |
| Task 1 and 2, `check-diff-disposition` and `check-imperative-lexicon` | exit 0, both |
| Task 1, no short name in a read, a test and a full row | exit 0 |
| Task 2, tests, full rows, word limits, unchanged role files, dependencies, config grammar, ask rules, host check and validator | exit 0 |
| `51-clean-check.sh node scripts/check-foundation-guards.js` | exit 0 |
| 12 more guards, 11 freshness checks and the structure validator, in a clean clone | exit 0 |
| 31 test files: the neighbour tests, and each one that names a changed kit file | exit 0: 5025 passed, 0 failed |

The full suite did not run; the plan does not ask for it.

Words now, with the limit: Workflow 05 9578 of 9600, 04 3723 of 3735, 12 1412 of 1430, 21 4013 of 4040, 00 1915 of 1925, config reference 11526 of 11535.

## Deviations from Plan

**1. The record has its own commit in each task.** The plan puts test and fix into the commits of the item. A row names the hash of the fix, which exists only after that commit.

**2. One pinned sentence changed besides those the plan names.** "With neither, the base has no known remote" now reads "With none of them", because there are three sources instead of two. The stop is the same, and its case still checks it.

**3. The skip registry read stands in step 3 of Workflow 05**, not in step 5 as the plan says. The plan names the command, so the right one changed.

**Impact:** no scope was added.

## Issues Encountered

- The TAP report of the first RED run could not be read by the classifier, because one difference had many lines. The assertion now compares one line, and the run was repeated with a filter. The test commit was amended before anything was built on it.
- The first run of the guards was cut off by a time limit of 115 s that I had set. The second run ended with exit 0.

## Open, for plan 51-21 and the human

- **PA-16** is not ruled on.
- The lookup still misses a key that is written with an escape sequence, such as `pr_\u0062ase`. The text names it beside the known limit.
- The validator does not report a key that stands twice. That part was left out on purpose, because it changes an exit code.

## Known Stubs

None.

## User Setup Required

None.

## Next Phase Readiness

- `51-GAP-FIXES.md` is ready for the 26 items that follow. The type of the command table knows the plans up to 51-19.
- `/home/olger/.grugops` is unchanged: version 3.1.0, manifest time 1798388435.
- Not verified: anything on a live git host.

## Self-Check: PASSED

- FOUND: .planning/phases/51-branching-model/51-GAP-FIXES.md
- FOUND: docs/audit/29-style-dispositions/51-15.md
- FOUND: commit 7271a63d
- FOUND: commit 019568d0
- FOUND: commit e0139f85
- FOUND: commit d402a004
- FOUND: commit 4195047b
- FOUND: commit 7f5a0c9e
