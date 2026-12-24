---
phase: 50-windows-ci-green
plan: 19
subsystem: tooling
tags: [windows, ci, installer, cpSync, non-ascii-path, windows-probe, timeout, github-actions]
status: complete

requires:
  - phase: 50-18
    provides: "the run-bounded fix (WR-02), so that this plan's last push holds every code change of the round"
  - phase: 50-04
    provides: "the copy-everything filter on copyKit (W50-T005), which this plan repeats on the second folder copy"
provides:
  - "an install whose temporary folder has a non-English name renders its role agent files on Windows"
  - "ci.yml: a 240-minute limit on the test job, and a report upload that cannot fail a leg"
  - "windows-probe.yml: exit 2 with a `refused:` line for a missing, excluded or unread file and for a name filter that ran no test"
affects: [50-20, 50-verification, installer, windows-probe]

actuals:
  tokens: 5912    # chars/4 over git diff d7f6f393..6f46ea9c
  tasks: 2
  commits: 5      # measured: git rev-list --count
plan_head_before: d7f6f39320a7bf4e9cb537c5b8bc81ed6c3cb209
plan_head_after: 6f46ea9cbb6e3dcb3a93bda445c33707b0d0b046

tech-stack:
  added: []
  patterns:
    - "a workflow's inline script is tested as the workflow's own text: the test takes the heredoc from the file and runs it"
    - "a Windows fix is probed at a head without the fix first, and the case's own status in the report is what counts"

key-files:
  created:
    - .planning/phases/50-windows-ci-green/50-19-SUMMARY.md
  modified:
    - install/install.ts
    - install/install.js
    - install/install.test.ts
    - .github/workflows/ci.yml
    - .github/workflows/windows-probe.yml
    - scripts/release-workflow.test.ts
    - CHANGELOG.md
    - .planning/phases/50-windows-ci-green/deferred-items.md

key-decisions:
  - "WR-01 is recorded as a reproduced fault: the case had status failed on windows-latest without the fix"
  - "The probe's report check reads the whole FILES input, so a file on a second input line, which bash does not read, is refused too"

patterns-established:
  - "continue-on-error stands on the ci.yml report upload only; a test pins that no other step of the test job has it"

requirements-completed: [WIN-02]  # already ticked before this plan; WIN-01 is carried by plan 50-20 and stays open

coverage:
  - id: D1
    description: "An install with a non-English temporary folder renders its role agent files on Windows"
    requirement: WIN-01
    verification:
      - kind: integration
        ref: "install/install.test.ts#model delivery: an install whose temporary folder has a non-English name renders every role adapter; windows-probe runs 51626155862, 51626424639 and 51629677006"
        status: pass
    human_judgment: false
  - id: D2
    description: "The ci.yml test job has one limit, 240 minutes, between the slowest measured Windows leg and the release gate's wait"
    requirement: WIN-02
    verification:
      - kind: unit
        ref: "scripts/release-workflow.test.ts#the ci.yml test job has one job-level limit"
        status: pass
    human_judgment: false
  - id: D3
    description: "A failed report upload does not fail a test leg, and no other step of the job is let off"
    requirement: WIN-02
    verification:
      - kind: unit
        ref: "scripts/release-workflow.test.ts#ci.yml writes a vitest JSON report on every test leg and uploads it per os"
        status: pass
    human_judgment: false
  - id: D4
    description: "The Windows probe refuses a missing file, an e2e file, an unread file and a filter that ran no test"
    requirement: WIN-01
    verification:
      - kind: integration
        ref: "windows-probe runs 51629151317, 51629331460 and 51629504150: conclusion failure, each with its refused: line"
        status: pass
      - kind: unit
        ref: "scripts/release-workflow.test.ts#the report check, over a fake report (8 cases)"
        status: pass
    human_judgment: false

duration: 27min
completed: 2026-12-24
---

# Phase 50 Plan 19: the four remaining review warnings Summary

**The installer now renders its role agent files below a temporary folder with a non-English name, a fault that windows-latest showed before the fix. The CI test job has a 240-minute limit, its report upload cannot fail a leg, and the Windows probe refuses work it did not do.**

## Performance

- **Duration:** about 27 min
- **Started:** 2026-12-24T16:33:35Z
- **Last probe read:** 2026-12-24, before 16:59:27Z
- **Tasks:** 2 of 2
- **Files modified:** 8, plus this summary

## Accomplishments

### Task 1: the installer's second folder copy (WR-01)

The new case was probed on windows-latest without the fix first. The check of the plan printed:

```
run 51625829022, head 24734205067ee4a2b127bff974c3a7d368e49f57, fix absent: true, case status: failed
```

**So the fault is reproduced.** With the temporary folder `tmp-é-ñ` the install ended with exit 3 where the case expects 0. Its message was:

```
verify  .claude/agents/ — the adapter render did not complete: the mirrored generator exited 1. ...
ERROR   kit-model: cannot read kit directory ...\tmp-é-ñ\grugops-install-render-0DLh1V\agent-factory\roles
kit     no skill or adapter was written, linked or unlinked
```

The run failed closed, as the review expected. The sentence `the adapter render could not start` was not printed: the copy itself gave no error, and the generator then could not read the folder.

The fix is `filter: () => true` on that one copy call.

| Probe | Head | Case status |
|---|---|---|
| 51625829022, without the fix | 24734205 (the test commit) | failed |
| 51626155862, with the fix | 9abdc97c | passed |

### Task 2: ci.yml and the Windows probe (WR-03, WR-04, WR-05)

- **ci.yml:** `timeout-minutes: 240` on the `test` job, and `continue-on-error` on the report upload only. No job name, matrix or test line changed.
- **windows-probe.yml:** two refusals before vitest starts (an e2e file, a file not at the commit) and a report check after it (a named file missing from the report, a filter that ran no test). Each prints a `refused:` line and exits 2.
- **Tests:** 12 cases failed on the old workflow files and pass now. The report check is run as the workflow's own text.

The five closing probes, all at head 898cc5d0:

| Probe | Input | Conclusion | What it printed |
|---|---|---|---|
| 51626424639 | the four test files | success | 681 passed, 0 failed, 65 skipped |
| 51629151317 | `scripts/no-such-file.test.ts` | failure | `refused: scripts/no-such-file.test.ts is not a file at this commit` |
| 51629331460 | `scripts/e2e/uat-live.test.ts` | failure | `refused: scripts/e2e/uat-live.test.ts is in the e2e lane, which this probe excludes` |
| 51629504150 | filter `no test has this name` | failure | `refused: the name filter ran 0 of 141 tests` |
| 51629677006 | Task 1's case by filter | success | 1 passed |

The refusal of a named file that is missing from the report was not seen in a dispatch. It is covered by the cases over fake reports, which passed on windows-latest, and by a local run of the step's script.

## Verification

| Check | Exit |
|---|---|
| `install.test.ts -t "model delivery"` (35 passed), and the two installer censuses (43 passed) | 0 |
| the red-run check of Task 1 | 0 |
| `release-workflow` and `release-ci-gate` tests (294 passed) | 0 |
| reader over the closing probes, with `--files`, `--log`, `--triage`, `--require-pass` and the three greps | 0 |
| `typecheck`, `freshness`, `check:build-parity`, `freshness:runnable-embeds`, `freshness:hook-manifest` | 0 |
| `check:public-docs`, `check:claim-anchors`, `check:banned-claims`, in a clean clone of 898cc5d0 | 0 |
| package, lockfile and role diff since 9bf7e1af | 0 |

The full local suite was not run, as the plan says.

## Task Commits

1. **Task 1** - `24734205` (test), `9abdc97c` (fix), `6f46ea9c` (docs, deferred-items.md)
2. **Task 2** - `301ccf02` (fix), `898cc5d0` (docs, changelog)

## Decisions Made

As in the frontmatter.

## Deviations from Plan

**1. The new installer case has a second premise.** It also checks that a child process takes the new folder as its temporary folder. Without that, the case could pass over an ordinary folder.

**2. `check:public-docs` and `check:claim-anchors` ran in a clean clone, not in the working tree.** The user's untracked file makes the first one red there, which plan 50-18 found.

**3. Task 2's tests and workflow changes share one commit,** as the plan asks for one push of code, workflows and tests. The red run is quoted above.

**Total deviations:** 3 of form, no auto-fixed bug. **Impact:** none on scope.

## Issues Encountered

None.

## User Setup Required

None.

## Next Phase Readiness

Ready for 50-20. The full `ci` run 51626425986 on `win/50-gaps`, at head 898cc5d0, holds every code and workflow commit of plans 50-17 to 50-19. It was still running when this was written, so its result is `UNKNOWN - verify`. The later commits change only `.planning/` files and are not pushed.

`50-REVIEW-DISPOSITION.md` is unchanged, because 50-20 records the fixes. This plan adds no skip and no triage row. Six developer tools still copy folders without a filter, by choice; deferred-items.md lists them.

---
*Phase: 50-windows-ci-green*
*Completed: 2026-12-24*

## Self-Check: PASSED

The files named above exist, and the five task commits are ancestors of HEAD.
