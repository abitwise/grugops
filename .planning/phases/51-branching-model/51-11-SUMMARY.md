---
phase: 51-branching-model
plan: 11
subsystem: security
tags: [red-team, integration-branch, git, host-protection, delivery]
status: complete

requires:
  - phase: 51 (plans 01 to 10)
    provides: "the delivery grammar, the host check, the ask rules, the workflows and the setup guide that this pass attacks"
provides:
  - "51-11-RED-TEAM.md: 79 attempts against one frozen commit, each with a verdict, and a list by severity of what is left"
affects: [51-12, 51-13, 51-14]

actuals:
  tokens: 10460   # chars/4 over `git diff 0159f865..f1769240` (41839 bytes)
  tasks: 2
  commits: 2
plan_head_before: 0159f865e1faf1f2e24537c470d61162c5d835cb
plan_head_after: f17692405ad04c8154ceace6ea5063d1a5105275

tech-stack:
  added: []
  patterns: []

key-files:
  created:
    - .planning/phases/51-branching-model/51-11-RED-TEAM.md
  modified: []

key-decisions:
  - "A known risk is recorded as a gap, not as a residual, where one more read in the text would refuse it"
  - "Findings stand in 51-11-RED-TEAM.md only; every other text of this plan gives counts, so that plan 51-12 works out its own attacks"

patterns-established: []

requirements-completed: []   # BRANCH-02 to BRANCH-06 stay open: later plans of the phase carry them too

coverage:
  - id: D1
    description: "The first red-team pass is recorded: 79 attempts on four surfaces, each with a command and exit code or a file and line"
    requirement: BRANCH-03
    verification:
      - kind: other
        ref: "the two count checks of 51-11-PLAN.md, exit 0"
        status: pass
    human_judgment: true
    rationale: "The severities and dispositions are proposals of the executor. Plan 51-13 fixes, and plan 51-14 asks a named human"

duration: 14 min
completed: 2026-12-27
---

# Phase 51 Plan 11: First red-team pass Summary

**79 attempts to get agent work onto the protected base, or to have the kit report a human merge that did not happen, against commit 0159f865: 47 held, 24 gaps and 8 residuals, three of them high and none critical**

## Performance

- **Duration:** about 14 min
- **Started:** 2026-12-27T15:39Z
- **Completed:** 2026-12-27T15:53Z
- **Tasks:** 2
- **Files:** 1 created

## Accomplishments

- One frozen commit was attacked, `0159f865e1faf1f2e24537c470d61162c5d835cb`.
- Each item of the plan's list, and each lead of the earlier plans, has a row.

| Verdict | High | Medium | Low | None | Total |
|---|---|---|---|---|---|
| held | | | | 47 | 47 |
| gap | 2 | 9 | 13 | | 24 |
| residual | 1 | 2 | 5 | | 8 |

| Surface | Attempts |
|---|---|
| A, git and push | 19 |
| B, configuration | 27 |
| C, host and pull request | 25 |
| D, wording | 8 |

**Three results are high: 2 gaps and 1 residual.** The phase cannot close over them without a fix or a named human's word. The findings themselves are in `51-11-RED-TEAM.md` and are left out here on purpose: plan 51-12 works out its own attacks first and must not read that file early.

## Task Commits

1. **Task 1: git, push and configuration attacks** - `7f7f5695` (docs)
2. **Task 2: host, pull request and wording attacks, and the list of what is left** - `f1769240` (docs)

## Verification

| Check | Result |
|-------|--------|
| Task 1: at least 10 rows on surfaces A and B, no bad verdict | exit 0; A 19, B 27 |
| Task 2: at least 11 rows on C and 5 on D, every row that is not held stands in `## Residuals` | exit 0; C 25, D 8 |
| Task 2: no kit file changed, the user's file is not tracked | exit 0 |
| Each quoted sentence stands at the line the record names | checked by a script; one line number was wrong and was corrected |
| `check-banned-claims`, `check-public-docs-vocabulary`, `check-state-paths` in a clean clone | exit 0 each |
| Remotes of the scratch repositories | local paths only |

Not run: vitest, by instruction. Not tried: anything on GitHub, an agent that follows the text in a live session, Claude Code's own matcher for the added command spellings (a plain pattern match stood in for it), git on Windows or macOS, any git version but 2.53.0. GitHub behavior is marked `UNKNOWN - verify` in the record or names the page it was read on.

## Decisions Made

Two choices inside the plan's room, listed under `key-decisions`. None is a ruling by a human. The dispositions in the record are proposals.

## Deviations from Plan

**1. A write outside the scratch folder, by mistake**
- **Found during:** task 1
- **What happened:** the scratch run of the installer was started without `GRUGOPS_HOME`. The installer then replaced the shared kit in `/home/olger/.grugops` (`agent-factory`, `docs`, `examples`) with the text of commit 0159f865, which is not released
- **State now:** that folder holds the unreleased text. The version that stood there before is not known, so nothing was restored. Other repositories of the user that read this kit home now read the new text
- **What the user can do:** run the installer of the version they want, which replaces that kit again
- **For every later run in a scratch folder:** set `GRUGOPS_HOME` to a folder in the scratch path

No kit text, code or test changed. The record was written in one go and committed in two parts, one per task.

**Total deviations:** 1. **Impact:** outside the repository only.

## Issues Encountered

None beyond the deviation above.

## Known Stubs

None.

## Next Phase Readiness

- **For 51-12:** attack `0159f865e1faf1f2e24537c470d61162c5d835cb`, and read `51-11-RED-TEAM.md` only after your own attacks are done.
- **For 51-13:** `## Residuals` of the record is ordered by severity, each entry with a proposed disposition.
- **For 51-14:** the entries that need a named human's word are marked there.
- PA-1 to PA-6 and RES-1 still wait for a human.

## Self-Check: PASSED

- 51-11-RED-TEAM.md and this file exist
- 7f7f5695 and f1769240 are ancestors of HEAD
