---
phase: 51-branching-model
plan: 13
subsystem: security
tags: [red-team, integration-branch, git, delivery, merge-gate]
status: complete

requires:
  - phase: 51 (plan 12)
    provides: "the merged list R-51-01 to R-51-48 of both red-team passes"
provides:
  - "Workflow 05 step 8: right before an agent merges a ticket's pull request it reads the host's copy of the branch, and then the base of the pull request"
  - "Workflow 05: under the integration-branch model a changed CI file needs a Security/NFR review before the push that can start it"
  - "Full names of remote branches in the git commands of Workflows 00, 04, 05, 12 and 21"
  - "51-13-FIXES.md: the fixes, the repeated attacks, one batch on the fixed text, and 46 open rows"
affects: [51-14]

actuals:
  tokens: 53856   # chars/4 over `git diff fdecc53f..a6fc9116` (215426 bytes)
  tasks: 2
  commits: 10
plan_head_before: fdecc53f4ee7c9272dd6e85a86d557c8c0a5a12f
plan_head_after: a6fc9116052860f8e01d3d19ad913bf512ce02f4

tech-stack:
  added: []
  patterns:
    - "A git command in a workflow gives a remote branch as refs/remotes/<remote>/<branch>; a test scans for the short form"

key-files:
  created:
    - .planning/phases/51-branching-model/51-13-FIXES.md
    - docs/audit/29-style-dispositions/51-13.md
  modified:
    - agent-factory/workflows/00-bootstrap-greenfield.md
    - agent-factory/workflows/04-ticket-to-pr.md
    - agent-factory/workflows/05-pr-quality-gate.md
    - agent-factory/workflows/12-release.md
    - agent-factory/workflows/21-integration-branch.md
    - install/README.md
    - scripts/flow-guidance-text.test.ts
    - scripts/install-docs.test.ts
    - scripts/integration-branch-git.test.ts

key-decisions:
  - "Fix slot: five items fixed (R-51-02, R-51-03, R-51-08, R-51-12, R-51-06), then stopped at the plan's limit; R-51-05 and the new R-51-49 closed by the edit for R-51-06"
  - "Fix slot: the read that closes R-51-02 costs one fetch before an agent's merge in repositories without the model too; it is listed as R-51-54 for a human, not taken as decided"
  - "Fix slot: RES-1 stays open; the landings and pushes in a clone that does not know the base are R-51-50"

patterns-established:
  - "A last question to the host stands directly before the act it guards"

requirements-completed: []   # BRANCH-02 to BRANCH-07 stay open until plan 51-14

coverage:
  - id: D1
    description: "Each fixed gap has a test that failed first and an attack that ran again and was refused"
    requirement: BRANCH-03
    verification:
      - kind: unit
        ref: "scripts/flow-guidance-text.test.ts, scripts/integration-branch-git.test.ts, scripts/install-docs.test.ts"
        status: pass
      - kind: other
        ref: "51-13-FIXES.md, ## Fixes"
        status: pass
    human_judgment: false
  - id: D2
    description: "The fixed text carries one batch from the setup to the release check"
    requirement: BRANCH-04
    verification:
      - kind: other
        ref: "51-13-FIXES.md, ## Sequence after the fixes: 89 lines, script exit 0"
        status: pass
    human_judgment: true
    rationale: "No real git host took part. The host check, the required checks and the gh calls are stand-ins or taken as passed"
  - id: D3
    description: "Every other item stands in the list for a named human with its severity unchanged"
    requirement: BRANCH-06
    verification:
      - kind: other
        ref: "the list check of Task 2 in 51-13-PLAN.md, exit 0"
        status: pass
    human_judgment: true
    rationale: "A named human rules on them in plan 51-14"

duration: 46 min
completed: 2026-12-27
---

# Phase 51 Plan 13: Fix slot after the two red-team passes Summary

**An agent now reads the host's own copy of the branch, and then the base of the pull request, right before it merges; a ticket's CI file needs a security review before its push; and no tag or local branch can stand in for a remote branch in the checks**

## Performance

- **Duration:** about 46 min
- **Started:** 2026-12-27T16:42Z
- **Completed:** 2026-12-27T17:28Z
- **Tasks:** 2
- **Files:** 2 created, 9 modified, this summary not counted

## Accomplishments

Fixed, each with a failing test first and its attack run again:

| Item | Severity | What is refused now |
|---|---|---|
| R-51-02 | high | An agent in a clone older than the chosen model merges a ticket into the base |
| R-51-03 (text part) | high | A CI file from a ticket is pushed without a Security/NFR review of that commit |
| R-51-08 | medium | The same merge as R-51-02 from a clone without the base, with both copies changed |
| R-51-12 | medium | A merge after the base of the pull request changed during the wait |
| R-51-06 | medium | A tag or a local branch `origin/main` makes the release check pass |
| R-51-05, same edit | medium | A tag or a local branch `origin/develop` hides a held ticket |
| R-51-49, new, same edit | medium | A tag or a local branch `origin/main` hides the base from the lookup of the model |

One batch was played on the fixed text, 89 lines, each exit code as expected. Three tickets passed the release check. The fourth, which landed after the batch, is left out as it should be.

## The high items

- **R-51-01** (high): not fixed. D-15 itself asks for the sentence in question. For the human.
- **R-51-02** (high): fixed for the merge. The rest is R-51-50.
- **R-51-03** (high): text part fixed. The rest is R-51-52, high. What a CI run can do on the host is `UNKNOWN - verify`.
- **R-51-04** (high): settled by D-02, which names this risk.
- No item is critical.

## Open for the human

46 rows, none accepted: 2 high (R-51-01, R-51-52), 16 medium, 28 low. 29 of them have a known fix that the limit of five left out, and need `/gsd-plan-phase 51 --gaps`. New rows of this plan: R-51-50 (medium), R-51-51 (medium), R-51-52 (high), R-51-53 (low), R-51-54 (low).

**RES-1 is not closed.** In a clone that holds no copy of the base in which the base names itself, and whose two copies lack the model, step 7 still says that the model is not in force. Tickets land by the old setting there, and the integration branch and ticket branches are pushed without the base checks and the look for held tickets. Also open are a base on another remote (R-51-09) and the seconds after the last read (R-51-51).

**D-20:** a repository without the model sees one new fetch of `target`, right before an agent's own `gh pr merge`, and a stop when that fetch fails or the file on that branch cannot be read. No other route changed. R-51-54 asks a human to confirm or drop it.

## Task Commits

1. **Task 1: Fix what can be fixed by being stricter**
   - R-51-02 and R-51-08: `495d1e57` (test), `43e673ea` (fix)
   - R-51-03: `83b6f492` (test), `c01e48a2` (fix)
   - R-51-12: `5aa719c7` (test), `b2ce38e2` (fix)
   - R-51-06, R-51-05, R-51-49: `47762965` (test), `6dba0fe1` (test), `fc528094` (fix)
2. **Task 2: Play one whole batch again, and write the list for the human** - `a6fc9116` (docs), which also holds the `## Fixes` table of Task 1

## TDD record

Each target case ran alone before the fix. The classifier answered `RED_EVIDENCE_OK` for all seven.

| Item | What the failing run showed |
|---|---|
| R-51-02, R-51-08 | The agent-merge paragraph lacks the read of the branch on the host. These two are text cases. The git cases of the same ids passed from the start, because they show what git answers, not what the text says |
| R-51-03 | The model paragraph lacks the trigger for a CI file |
| R-51-12 | The paragraph lacks the second read of the base |
| R-51-05 | The look of the workflow text printed no ticket file on real git |
| R-51-06 | The release check exited 0 on real git for a commit that is not on the base |
| R-51-49 | The lookup counted no branch on real git |

The first run for R-51-49 failed for another reason than planned: the helper stopped at a warning of git. Commit `6dba0fe1` makes the helper read standard output alone, and the run after it failed on the planned assertion.

## Checks

| Check | Result |
|---|---|
| The verify command of Task 1, run as written after the last fix | exit 0, 5 files, 1423 tests passed |
| 44 test files: the plan's five, the neighbour tests, and each file that names a changed workflow or the guide | exit 1: 6150 passed, 15 skipped, 11 failed, all 11 in `scripts/check-banned-claims.test.ts` |
| That file in a clean clone of `a6fc9116` | exit 0, 141 passed |
| `check-diff-disposition`, hook manifest freshness, build parity, no change under `agent-factory/roles` | exit 0 each |
| The other guards and freshness checks, four of them in a clean copy, and the validator | exit 0 each |
| The two list checks of the plan on 51-13-FIXES.md | exit 0 each |

The 11 failures come from the working tree and not from this plan: the scan counts 308 documents instead of 307, because an untracked file of the user stands in the repository root. The 15 skipped tests were not added by this plan.

`check-flip-manifest` exits 1: it looks for a file of phase 33 at a path that no longer exists, because that phase was archived. This plan did not touch it. The full suite was not run, because this plan does not ask for it.

## Deviations from Plan

**1. [Rule 3 - Blocking] Files outside the declared list.** Workflow 00, Workflow 04, Workflow 12 and `scripts/install-docs.test.ts` changed. The short branch names and the first push of a ticket stand there, and the guide's pins stand in that test file.

**2. [Rule 1 - Bug] New item R-51-49.** Found while R-51-06 was measured, and closed by the same edit.

**3. Pins changed.** Pins of the agent-merge paragraph and of the short names follow the new text. No test was removed or skipped. The four frozen merge rules are unchanged.

**4. One commit for the record.** The rows of `## Fixes` were committed together at the end, not one with each fix, because each row cites the hash of its fix.

## Issues Encountered

- `.planning/STATE.md` was changed at 16:37Z by a pause hook of the coordinating session, before this plan's first commit. It set the "stopped at" text to a context message. The state commands of this plan write those fields again.
- `CHANGELOG.md` was not changed. The new fetch and stop before an agent's merge are visible to users of `flow: pr` with `merger: agent`, so plan 51-14 may want a line.

## Known Stubs

None.

## User Setup Required

None.

## Next Phase Readiness

- Plan 51-14 can put 51-13-FIXES.md before a named human.
- Not verified: anything on a live git host.
- PA-1 to PA-6 and RES-1 are still without a ruling.

## Self-Check: PASSED

- FOUND: .planning/phases/51-branching-model/51-13-FIXES.md
- FOUND: docs/audit/29-style-dispositions/51-13.md
- FOUND: commit 495d1e57
- FOUND: commit 43e673ea
- FOUND: commit 83b6f492
- FOUND: commit c01e48a2
- FOUND: commit 5aa719c7
- FOUND: commit b2ce38e2
- FOUND: commit 47762965
- FOUND: commit 6dba0fe1
- FOUND: commit fc528094
- FOUND: commit a6fc9116
