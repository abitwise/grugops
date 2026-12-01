---
phase: 46-one-command-install-and-install-migrate-docs
plan: 22
subsystem: release
tags: [release, ci-gate, contributing, vitest, gap-closure]

requires:
  - phase: 46-one-command-install-and-install-migrate-docs
    provides: "plan 46-21's step-2 check, its meanings test and the IN-28 lasting reason in CONTRIBUTING.md"
provides:
  - "one module-scope flatOf in scripts/release-workflow.test.ts (IN-29)"
  - "the step-2 meanings test pins all four bullets (IN-31)"
  - "CONTRIBUTING.md step 2 says what an empty check output means"
  - "the gate header and release.yml give the lasting reason the gate ignores the windows leg (IN-30)"
  - "46-REVIEW-DISPOSITION.md marks IN-29, IN-30, IN-31 fixed"
affects: [phase-46-verify-work, next-release-tag]

actuals:
  tokens: 3117      # chars/4 over the realized diff 95dd537c..bc6cb47a (12466 chars)
  tasks: 3
  commits: 7
plan_head_before: 95dd537c15cec3874d03f8a9b61bbbfddc6ae2a0
plan_head_after: bc6cb47a7226ef4e6b439250c5645d4e8d01e3bd

tech-stack:
  added: []
  patterns:
    - "working-tree mutation probe: sed -i one phrase, run the one test, git checkout, git diff --exit-code"

key-files:
  created: []
  modified:
    - scripts/release-workflow.test.ts
    - CONTRIBUTING.md
    - scripts/release-ci-gate.ts
    - scripts/release-ci-gate.js
    - .github/workflows/release.yml
    - .planning/phases/46-one-command-install-and-install-migrate-docs/46-REVIEW-DISPOSITION.md

key-decisions:
  - "IN-29, IN-30, IN-31 and the step-2 empty-output sentence fixed in one gap-closure plan before the next release tag, per the maintainer's UAT test 15 reply ('15: as suggested')"
  - "The IN-30 test forbids two time-bound phrases ('every run today', 'failure today') in all three files, because the gate header's flat text never held the first one"

patterns-established:
  - "One flattening rule (flatOf) at module scope; every describe that reads doc text flattens it the same way"

requirements-completed: [INST-07]

coverage:
  - id: D1
    description: "One module-scope flatOf; the 46-19, 46-20 and 46-21 describes use it (IN-29); 91 tests before and after the lift"
    requirement: INST-07
    verification:
      - kind: unit
        ref: "npx vitest run scripts/release-workflow.test.ts (91 passed before and after the lift)"
        status: pass
    human_judgment: false
  - id: D2
    description: "The step-2 meanings test asserts bullets 1 and 3 (IN-31); probes dropping either phrase pass before and fail after"
    requirement: INST-07
    verification:
      - kind: unit
        ref: "scripts/release-workflow.test.ts#step 2 says what each line means (WR-13)"
        status: pass
      - kind: other
        ref: "Task 1 IN-31 probe command (IN-31 probes OK)"
        status: pass
    human_judgment: false
  - id: D3
    description: "CONTRIBUTING.md step 2 says what an empty check output means; the block prints nothing on the unpushed HEAD and two lines on rc.1"
    requirement: INST-07
    verification:
      - kind: unit
        ref: "scripts/release-workflow.test.ts#no output means no ci push run is listed for that commit yet, and the gate would wait"
        status: pass
      - kind: integration
        ref: "Task 1 step-2 block run read-only on a9de9a47 and on unpushed HEAD b4817d5e"
        status: pass
    human_judgment: true
    rationale: "Plan's end-of-phase human-check: the maintainer reads step 2 with the new sentence and runs the check once on the commit to be tagged before the next release tag"
  - id: D4
    description: "The gate header and release.yml give the lasting reason the gate ignores the windows leg (IN-30); comment lines only; .js fresh"
    requirement: INST-07
    verification:
      - kind: unit
        ref: "scripts/release-workflow.test.ts#the gate header, release.yml and CONTRIBUTING.md give the lasting reason the gate ignores the windows leg (plan 46-22, IN-30)"
        status: pass
      - kind: other
        ref: "comment-only diff gate over 41641d1b..HEAD; npm run freshness"
        status: pass
    human_judgment: false
  - id: D5
    description: "46-REVIEW-DISPOSITION.md marks IN-29, IN-30, IN-31 fixed with plan 46-22's commits; open: 12, total: 44"
    verification:
      - kind: other
        ref: "Task 3 disposition verify command (disposition OK)"
        status: pass
    human_judgment: false

duration: 5min
completed: 2026-12-01
status: complete
---

# Phase 46 Plan 22: Step-2 check gap closure (G-46-15) Summary

**One module-scope flatOf, all four step-2 meanings pinned by tests, a stated meaning for an empty check output, and a windows-leg reason in the gate header and release.yml that stays true after CAP-02 or HOST-02 fixes that leg**

## Performance

- **Duration:** 5 min
- **Started:** 2026-12-01T07:09:54Z
- **Completed:** 2026-12-01T07:15:07Z
- **Tasks:** 3
- **Files modified:** 6

## Accomplishments

- IN-29: `flatOf` is defined once, at line 42 next to `joined`. The two local copies are gone, and the 46-19 describe's three inline flattenings call it.
- IN-31: the meanings test also asserts bullet 1 ("that run is ready, whatever its own conclusion") and bullet 3 ("once the run is completed, re-run it").
- Empty output: CONTRIBUTING.md step 2 says that no output means no `ci` push run is listed for that commit yet, and the gate would wait.
- IN-30: the gate header (WHY THE UBUNTU JOB) and release.yml's ci-passed comment now say that the windows leg "failed every run when this gate was written" and that a gate on the run's conclusion "would tie every release to that leg".
- The review disposition marks IN-29, IN-30 and IN-31 fixed.

## Evidence

### IN-29 lift (Task 1 step 1)

- Before: `npx vitest run scripts/release-workflow.test.ts`: `Tests  91 passed (91)`.
- After: `Tests  91 passed (91)`. No expected string or matcher changed.
- `grep -n "const flatOf"` prints only `42:const flatOf = ...`. The flattening expression grep prints only line 42.

### IN-31 probes (Task 1 step 2)

Before the assertions (CONTRIBUTING.md clean before each probe):
- P1 (drop "whatever its own conclusion"): `Tests  1 passed | 90 skipped (91)`, restored clean (`git diff --exit-code` exit 0).
- P2 (drop "Once the run is `completed`,"): `Tests  1 passed | 90 skipped (91)`, restored clean.

After the assertions:
- P1: `Tests  1 failed | 90 skipped (91)`, `AssertionError: ... to contain 'that run is ready, whatever its own c…'`, restored clean.
- P2: `Tests  1 failed | 90 skipped (91)`, `AssertionError: ... to contain 'once the run is completed, re-run it'`, restored clean.
- The plan's probe verify command, run after the docs commit: `IN-31 probes OK`.

### Empty output (Task 1 steps 3-5)

- RED (b4817d5e): `Tests  1 failed | 91 passed (92)`. The only failure: "no output means no ci push run is listed for that commit yet, and the gate would wait".
- GREEN, after the CONTRIBUTING.md edit: `npx vitest run scripts/release-workflow.test.ts scripts/release-ci-gate.test.ts`: `Test Files  2 passed (2)`, `Tests  218 passed (218)`.
- `git branch -r --contains HEAD`: empty, so `HEAD is on no remote branch`. gh was logged in as abitwise.
- The step-2 block, cut from CONTRIBUTING.md and run read-only (GET only):
  - on a9de9a47 (rc.1):
    ```
    run 46276278011 (v3.1.0-rc.1) completed/failure: test (ubuntu-latest) completed/success
    run 46271687399 (main) completed/failure: test (ubuntu-latest) completed/success
    ```
  - on the unpushed local HEAD b4817d5e: no output, exit 0.
  - Verify line: `empty output on unpushed HEAD, two lines on rc.1: OK`.
- Direct `ciGateVerdict("a9de9a47f1cc549653e8ee9807d1e23078415164", "v3.1.0-rc.1", [], [])` from the committed .js: `wait | no ci.yml run from the push of v3.1.0-rc.1 is listed yet` (unchanged from HEAD).
- `npm run typecheck`: exit 0.

### IN-30 (Task 2)

- RED (d51ca9fa): `Tests  4 failed | 93 passed (97)`. The four failures are the ones the plan predicted:
  - scripts/release-ci-gate.ts does not rest on a claim that holds only today (IN-30)
  - .github/workflows/release.yml does not rest on a claim that holds only today (IN-30)
  - scripts/release-ci-gate.ts gives the lasting reason the gate ignores the windows leg (IN-30)
  - .github/workflows/release.yml gives the lasting reason the gate ignores the windows leg (IN-30)
  - The CONTRIBUTING.md no-claim test passed.
- GREEN: `npm run build && npx vitest run scripts/release-ci-gate.test.ts scripts/release-workflow.test.ts`: `Tests  223 passed (223)`.
- After `npm run build`, `git status --short` listed only the three intended files (plus the orchestrator's earlier uncommitted STATE.md change).
- `npm run typecheck`: exit 0. `npm run freshness`: `All build outputs fresh: 103 committed .js file(s) match a rebuild of their sources.`
- Comment-only diff gate over 41641d1b..HEAD: no non-comment changed line printed, then `comment-only change OK`.
- `grep -c today`: 0 in the gate .ts, its .js and release.yml. Each of the two lasting-reason phrases: 1 in each of the three files. `review IN-30`: 1 in the gate .ts and 1 in release.yml. `grep -n "^import "` in the gate .ts: only `157:import { isEntrypoint } from "./is-entry.js";`.

### Sweep and doc gates (Task 3)

- Sweep file list (the same seven as the Interfaces): install/mode-census.test.ts, scripts/check-banned-claims.test.ts, scripts/check-foundation-guards.test.ts, scripts/check-public-docs-vocabulary.test.ts, scripts/install-docs.test.ts, scripts/release-ci-gate.test.ts, scripts/release-workflow.test.ts.
- Sweep totals: `Test Files  7 passed (7)`, `Tests  788 passed (788)`, 111.95 s. No EDQUOT error.
- `npm run check:public-docs`: `ALL CHECKS PASSED`, exit 0. `npm run check:banned-claims`: `ALL CHECKS PASSED`, exit 0. Neither flagged the new sentence or the new header lines.
- `npm run typecheck && npm run freshness`, CONTRIBUTING.md and ci.yml clean, no ci.yml commit since 41641d1b, no plan 46-22 commit touched 46-UAT.md: `probes clean; ci.yml untouched; no plan 46-22 commit touched 46-UAT.md`.
- `grep -cE "^\s*(exclude|include):" .github/workflows/ci.yml`: 0.

### Disposition rows as written

```
| IN-29 | info | fixed | plan 46-22 (e3602454) |
| IN-30 | info | fixed | plan 46-22 (d51ca9fa, e4d774ef) |
| IN-31 | info | fixed | plan 46-22 (24f51df4) |
```

Frontmatter: `open: 12`, `total: 44`. Disposition verify: `disposition OK`. Every hash passed `git cat-file -e`.

## Task Commits

Grouped by finding:

- **IN-29:** `e3602454` refactor(46-22): one module-scope flatOf
- **IN-31:** `24f51df4` test(46-22): pin step-2 bullets 1 and 3
- **Empty output:** `b4817d5e` test(46-22) red, `dd9f94c0` docs(46-22) CONTRIBUTING.md sentence
- **IN-30:** `d51ca9fa` test(46-22) red, `e4d774ef` docs(46-22) gate header, its .js and release.yml
- **Disposition:** `bc6cb47a` docs(46-22) IN-29, IN-30, IN-31 marked fixed

## Files Created/Modified

- `scripts/release-workflow.test.ts`: module-scope flatOf; bullets 1 and 3 in the meanings test; the plan 46-22 empty-output and IN-30 describes
- `CONTRIBUTING.md`: step 2 sentence on an empty check output
- `scripts/release-ci-gate.ts`: WHY THE UBUNTU JOB header paragraph gives the lasting reason (comment only)
- `scripts/release-ci-gate.js`: fresh build of the .ts
- `.github/workflows/release.yml`: ci-passed comment gives the lasting reason (comment only)
- `.planning/phases/46-one-command-install-and-install-migrate-docs/46-REVIEW-DISPOSITION.md`: IN-29, IN-30, IN-31 fixed

## Decisions Made

None beyond the plan. The wording follows the review and the plan's Interfaces word for word.

## Deviations from Plan

**1. Commit order in Task 1 (no change in content).** The plan runs the Task 1 verify commands (step 5) before the CONTRIBUTING.md commit (step 6). The IN-31 probe command refuses to run unless CONTRIBUTING.md is clean against HEAD, so I ran the test and the read-only block first, committed CONTRIBUTING.md (dd9f94c0), then ran the probe command and typecheck. All passed.

**2. Cosmetic.** Removing the local flatOf from the 46-20 describe left one blank line right after that describe's opening line. No test or behaviour depends on it.

**Total deviations:** 0 auto-fixed. **Impact:** none.

## TDD Gate Compliance

- Empty output: RED `b4817d5e` (test), GREEN `dd9f94c0` (docs, since the change is documentation, not code).
- IN-30: RED `d51ca9fa` (test), GREEN `e4d774ef` (docs, comment-only).
- IN-31: test-only change. Its RED is shown by the working-tree probes (passing before the assertions, failing after), as the plan specifies.
- `workflow.tdd_mode` is false in config, so the RED-evidence classifier was not run. The RED runs above are the real vitest output.

## Issues Encountered

None.

## User Setup Required

None. Nothing was pushed, tagged or re-run, and no setting was changed (D-03, D-07). The only network calls were the read-only `gh run list` and `gh run view` GETs of the step-2 block.

## Next Phase Readiness

- G-46-15's fixes are in the repository. /gsd-verify-work records its resolution in 46-UAT.md; this plan did not edit that file.
- Human check, end of phase: before the next release tag, the maintainer reads CONTRIBUTING.md "Each release" step 2 with the new sentence, and runs the check once on the commit to be tagged (it is read-only).

---
*Phase: 46-one-command-install-and-install-migrate-docs*
*Completed: 2026-12-01*

## Self-Check: PASSED

- All six modified files exist; all seven commits (e3602454, 24f51df4, b4817d5e, dd9f94c0, d51ca9fa, e4d774ef, bc6cb47a) are ancestors of HEAD.
