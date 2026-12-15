---
phase: 46-one-command-install-and-install-migrate-docs
plan: 20
subsystem: release
tags: [release-gate, ci, github-actions, contributing, vitest]

requires:
  - phase: 46-one-command-install-and-install-migrate-docs
    provides: "plan 46-19's release-ci-gate (WR-10 run-level rule, RERUN_NEXT_STEP, the 46-15/46-18/46-19 agreement describes)"
provides:
  - "ubuntuTestJobName and an agreement test that fails ordinary CI when ci.yml stops producing REQUIRED_CI_JOB (WR-11)"
  - "the ci.yml hint on each jobless-run FAIL item of the release gate (WR-11)"
  - "CONTRIBUTING step 2's per-run test (ubuntu-latest) check before tagging (WR-12)"
  - "true reasons in the gate header for the start-up rule (IN-22) and the run-level timed_out (IN-24)"
  - "release.yml's direct cancelled-job rule and its test (IN-23); 'a skipped job or run' in RERUN_NEXT_STEP, CONTRIBUTING.md and release.yml (IN-24)"
  - "one module-scope CONTRIBUTING, GATE and joined in release-workflow.test.ts (IN-25)"
affects: [release, phase-46-verification]

actuals:
  tokens: 11367
  tasks: 3
  commits: 8
plan_head_before: 8a595ad23fde218fd83c5dffda551575e9025d1e
plan_head_after: fbeb03230adbe744c488782f5090717e43b01284

tech-stack:
  added: []
  patterns:
    - "Derive a name from the workflow file and compare it with the gate constant; an unreadable shape returns null and fails closed"
    - "Mutation probe in the working tree only, restored with git checkout and checked with git diff --exit-code"

key-files:
  created: []
  modified:
    - scripts/release-ci-gate.ts
    - scripts/release-ci-gate.js
    - scripts/release-ci-gate.test.ts
    - scripts/release-workflow.test.ts
    - CONTRIBUTING.md
    - .github/workflows/release.yml
    - .planning/phases/46-one-command-install-and-install-migrate-docs/46-REVIEW-DISPOSITION.md

key-decisions:
  - "WR-11 agreement by derivation: ubuntuTestJobName reads ci.yml's test job name line and os list; null for any shape it cannot read, so the agreement fails closed"
  - "The ci.yml hint is a parenthetical on each jobless-run item only; counted-job items carry none; both red sets and both remedies unchanged"
  - "IN-22 keeps the start-up rule and corrects only the comment: a safe default, whose cost is a version number (UAT test 11)"

patterns-established:
  - "Agreement tests read each document once at module scope (CONTRIBUTING, GATE, joined)"

requirements-completed: [INST-07]

coverage:
  - id: D1
    description: "Ordinary CI fails when ci.yml stops producing the job name the release gate requires (WR-11)"
    requirement: INST-07
    verification:
      - kind: unit
        ref: "scripts/release-workflow.test.ts#the ubuntu leg of ci.yml's test job is named exactly REQUIRED_CI_JOB"
        status: pass
      - kind: unit
        ref: "scripts/release-workflow.test.ts#ubuntuTestJobName planted cases (3 tests)"
        status: pass
      - kind: other
        ref: "mutation probe: ci.yml name line with a second dimension made the agreement test fail; ci.yml restored, git diff --exit-code 0"
        status: pass
    human_judgment: false
  - id: D2
    description: "The gate's FAIL line for a run that completed without the job asks to check ci.yml; counted-job items do not (WR-11)"
    requirement: INST-07
    verification:
      - kind: unit
        ref: "scripts/release-ci-gate.test.ts#V1-V4, V10, V11, L6 and the job-level remedies table"
        status: pass
      - kind: integration
        ref: "live read of the real GitHub API for a9de9a47 with GITHUB_REF_NAME=v3.1.0-rc.1: PASS naming 46276278011 and 46271687399"
        status: pass
    human_judgment: false
  - id: D3
    description: "CONTRIBUTING.md step 2's check before tagging prints each run's test (ubuntu-latest) job state (WR-12)"
    requirement: INST-07
    verification:
      - kind: unit
        ref: "scripts/release-workflow.test.ts#CONTRIBUTING.md step 2 checks the test (ubuntu-latest) job of each run before tagging (WR-12)"
        status: pass
      - kind: other
        ref: "the command as written in CONTRIBUTING.md, run read-only on the rc.1 commit: two completed/success lines"
        status: pass
    human_judgment: true
    rationale: "The plan's end-of-phase human-check: the maintainer runs the step-2 check once on the commit to be tagged and confirms the step reads correctly; the tests hold the phrases and the command, not the wording."
  - id: D4
    description: "Gate header gives true reasons for the start-up rule and run-level timed_out; RERUN_NEXT_STEP, CONTRIBUTING.md and release.yml say 'a skipped job or run'; release.yml states the cancelled-job rule directly (IN-22, IN-23, IN-24)"
    requirement: INST-07
    verification:
      - kind: unit
        ref: "scripts/release-workflow.test.ts#plan 46-20 describe and the WR-08 release.yml test"
        status: pass
      - kind: unit
        ref: "scripts/release-ci-gate.test.ts#exports two one-line next steps that CONTRIBUTING.md can quote in a fenced block"
        status: pass
    human_judgment: false
  - id: D5
    description: "release-workflow.test.ts defines CONTRIBUTING, GATE and joined once (IN-25)"
    verification:
      - kind: unit
        ref: "scripts/release-workflow.test.ts (79 passed before and after the refactor)"
        status: pass
    human_judgment: false

duration: 10min
completed: 2026-11-30
status: complete
---

# Phase 46 Plan 20: Release gate job-name agreement and doc precision Summary

**ci.yml's ubuntu test job name is now derived and pinned to REQUIRED_CI_JOB by a test that fails ordinary CI on drift, the gate's jobless-run FAIL item asks to check ci.yml, and CONTRIBUTING step 2 checks each run's `test (ubuntu-latest)` job with `gh run view` before tagging.**

## Performance

- **Duration:** 10 min
- **Started:** 2026-11-30T18:56:30Z
- **Completed:** 2026-11-30T19:06:14Z
- **Tasks:** 3
- **Files modified:** 7

## Accomplishments

- WR-11: `ubuntuTestJobName(CI)` must equal `REQUIRED_CI_JOB`; a second matrix dimension in ci.yml makes the test fail (mutation probe). Each jobless-run FAIL item now ends with "(check that ci.yml still names it)".
- WR-12: CONTRIBUTING step 2 holds a check, run as is, that prints each ci push run's `test (ubuntu-latest)` job state or `missing`, and says every run must show `completed/success`.
- IN-22 and IN-24: the gate header gives the true reason for the start-up rule (a safe default) and says why a run-level `timed_out` takes the re-run step. RERUN_NEXT_STEP, CONTRIBUTING.md and release.yml say "a skipped job or run".
- IN-23: release.yml states "A cancelled ci job is not red CI; it takes the re-run step", and the WR-08 test asserts that phrase.
- IN-25: CONTRIBUTING, GATE and joined are defined once at module scope.

## Task Commits

1. **Task 1 (tracer): WR-11 job-name agreement**: `bac5cc4d` (test, red), `085f0cf4` (feat, fix)
2. **Task 2: IN-22, IN-24 gate wording**: `90bc5050` (test, red), `3b9cfa10` (feat, fix)
3. **Task 3: WR-12, IN-23, IN-24, IN-25 docs and tests**: `5fd6e5cd` (refactor, IN-25), `6f76dc90` (test, red), `6f223b17` (docs), `fbeb0323` (docs, disposition)

Commits grouped by finding:
- **WR-11:** `bac5cc4d`, `085f0cf4`
- **WR-12:** `6f76dc90`, `6f223b17`
- **IN-22:** `3b9cfa10`
- **IN-23:** `6f76dc90`, `6f223b17`
- **IN-24:** `90bc5050`, `3b9cfa10`, `6f76dc90`, `6f223b17`
- **IN-25:** `5fd6e5cd`

## Evidence

### Task 1 red run (against the committed build at 8a595ad2)

`npx vitest run scripts/release-ci-gate.test.ts scripts/release-workflow.test.ts`: `Tests 16 failed | 188 passed (204)`. Failed, as predicted: V1, V2, V3, the ten V4 rows, V10, V11 and L6, all in release-ci-gate.test.ts. 15 failed on `expected '...' to contain 'check that ci.yml still names it'` and L6 on its FAIL-line `some(...)` check. Every case in release-workflow.test.ts passed, including the new agreement test, because ci.yml and the constant agree today. Semantic check: each failure is on the HINT assertion; verdict and remedy assertions before it passed.

### WR-11 mutation probe

ci.yml line 29 changed in the working tree to `    name: test (${{ matrix.os }}, node 22)`. `npx vitest run scripts/release-workflow.test.ts -t "WR-11"`:

```
× the ubuntu leg of ci.yml's test job is named exactly REQUIRED_CI_JOB
AssertionError: expected 'test (ubuntu-latest, node 22)' to be 'test (ubuntu-latest)'
Tests  1 failed | 78 skipped (79)
```

Then `git checkout -- .github/workflows/ci.yml`; `git diff --exit-code HEAD -- .github/workflows/ci.yml` exited 0. At the end of the plan, `git diff --exit-code HEAD -- .github/workflows/ci.yml && test -z "$(git log --format=%h e0ff26c0..HEAD -- .github/workflows/ci.yml)"` printed `ci-unchanged`.

### Task 1 green run

After the fix and `npm run build`: `Tests 204 passed (204)` over both files. `npm run typecheck` exit 0.

Direct ciGateVerdict probe (two runs completed `failure`, only a renamed `test (ubuntu-latest, 22)` job): `fail red true` (the plan's baseline at HEAD was `fail red false`). Reason text:

```
test (ubuntu-latest) on a9de9a47f1cc549653e8ee9807d1e23078415164: run 11 completed failure without a test (ubuntu-latest) job (check that ci.yml still names it); run 12 completed failure without a test (ubuntu-latest) job (check that ci.yml still names it)
```

### Live read (read-only GET; token absent from output, checked with grep -F)

Run after Task 1 and again at the end of the plan, with the same output both times:

```
ci-passed: waiting up to 90 minutes for every test (ubuntu-latest) job of a ci.yml push run on a9de9a47f1cc549653e8ee9807d1e23078415164, including a run from the push of v3.1.0-rc.1
PASS ci-passed: test (ubuntu-latest) on a9de9a47f1cc549653e8ee9807d1e23078415164 concluded success in every counted run: 46276278011, 46271687399; run 46276278011 is from the push of v3.1.0-rc.1 [seen: run 46276278011 (push v3.1.0-rc.1, a9de9a47f1cc) completed/success; run 46271687399 (push main, a9de9a47f1cc) completed/success]
```

### Task 2 red and green runs

Red (against Task 1's build): `npx vitest run scripts/release-ci-gate.test.ts`: `Tests 1 failed | 124 passed (125)`. Only failure: "exports two one-line next steps that CONTRIBUTING.md can quote in a fenced block", `expected 'next step: nothing was staged and CI …' to contain 'a skipped job or run'`.

Green: after the gate edit and build, the first run of both files showed `1 failed | 203 passed (204)`: "CONTRIBUTING.md quotes both next-step lines verbatim", as expected before step 3. After CONTRIBUTING.md took the new line from the build: `Tests 204 passed (204)`, typecheck exit 0. Acceptance: `true false`; old skipped clause count 0; `defect in that` count 0; `to stay safe` 1; `review IN-22` 1; `review IN-24` 1.

### Task 3 runs

- IN-25 refactor: `release-workflow.test.ts` passed 79 of 79 before and 79 of 79 after. `const joined = `, `const CONTRIBUTING = readFileSync` and `const GATE = readFileSync` now each appear once.
- Red: `Tests 3 failed | 82 passed (85)`. Failed: "release.yml says a cancelled ci job is not red CI (WR-08)", ".github/workflows/release.yml says 'a skipped job or run' (IN-24)" and "CONTRIBUTING.md step 2 checks the test (ubuntu-latest) job of each run before tagging (WR-12)". Every gate .ts row passed, and CONTRIBUTING.md's skipped row passed through the quoted next-step line, as predicted.
- Green: `Tests 210 passed (210)` over both files.
- The WR-12 command as written in CONTRIBUTING.md, extracted from the file and run read-only with sha=a9de9a47f1cc549653e8ee9807d1e23078415164:

```
run 46276278011 (v3.1.0-rc.1): test (ubuntu-latest) completed/success
run 46271687399 (main): test (ubuntu-latest) completed/success
```

### Sweep

The file list was re-derived with the 46-19 grep and gave the same seven files: install/mode-census.test.ts, scripts/check-banned-claims.test.ts, scripts/check-foundation-guards.test.ts, scripts/check-public-docs-vocabulary.test.ts, scripts/install-docs.test.ts, scripts/release-ci-gate.test.ts and scripts/release-workflow.test.ts. Result: `Test Files 7 passed (7)`, `Tests 775 passed (775)`. There was no EDQUOT error. `npm run check:public-docs` and `npm run check:banned-claims` both printed ALL CHECKS PASSED with no FAIL line. `npm run typecheck` exited 0. `npm run freshness` reported "All build outputs fresh: 103 committed .js file(s) match a rebuild of their sources."

### Disposition rows as written

```
| WR-11 | warning | fixed | plan 46-20 (bac5cc4d, 085f0cf4) |
| WR-12 | warning | fixed | plan 46-20 (6f76dc90, 6f223b17) |
| IN-22 | info | fixed | plan 46-20 (3b9cfa10); rule kept, comment reason corrected, the maintainer's UAT test 11 choice |
| IN-23 | info | fixed | plan 46-20 (6f76dc90, 6f223b17) |
| IN-24 | info | fixed | plan 46-20 (90bc5050, 3b9cfa10, 6f76dc90, 6f223b17) |
| IN-25 | info | fixed | plan 46-20 (5fd6e5cd) |
```

The frontmatter now has `open: 12` and `total: 37`, with 24 fixed entries and 12 open. The disposition verify printed `disposition OK`.

## Files Created/Modified

- `scripts/release-ci-gate.ts` / `.js`: the ci.yml hint on each jobless-run item. Header notes for WR-11, the IN-22 reason, the IN-24 timed_out sentence and a skipped job or run. The new RERUN_NEXT_STEP.
- `scripts/release-ci-gate.test.ts`: HINT, the V1-V4 hint assertions, the no-hint assertion on the job-level table, V10, V11, L6 (also added to the token check) and the IN-24 fragment and negative check.
- `scripts/release-workflow.test.ts`: ubuntuTestJobName and its planted cases, the WR-11 agreement describe, the module-scope CONTRIBUTING, GATE and joined, the IN-23 assertion and the plan 46-20 describe.
- `CONTRIBUTING.md`: step 2's per-run check, step 5's quoted RERUN_NEXT_STEP and the skipped job or run sub-bullet.
- `.github/workflows/release.yml`: comments only. The cancelled-job rule is stated directly, plus the skipped job or run remedy.
- `46-REVIEW-DISPOSITION.md`: the six findings are marked fixed.

## Decisions Made

- I followed the plan's discretion choices as written: the agreement is derived rather than checked as a literal, the hint is a parenthetical on each jobless item, the WR-12 command uses `sha=$(git rev-parse HEAD)` and `--limit 100`, and IN-22 corrects only the comment.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Formatting] Re-wrapped two header comment lines in the gate that the IN-22/IN-24 edit made over-long**
- **Found during:** Task 2
- **Issue:** After the WHAT COUNTS insertion, one line ran past the header's width. The rewrap also touched the existing run-level-state sentence and the 15:04:03Z sample sentence.
- **Fix:** Re-wrapped those comment lines only. The words and their order are unchanged, and the 15:04:03Z sample sentence is kept.
- **Files modified:** scripts/release-ci-gate.ts, scripts/release-ci-gate.js
- **Verification:** the agreement tests join wrapped lines, and all 204 then 210 passed.
- **Committed in:** 3b9cfa10

### TDD evidence note

The tasks carry `tdd="true"`, but `workflow.tdd_mode` is `false` in config. The machine classifier `gsd_run check tdd-red-evidence` was not run. For each RED, I recorded the real vitest output above and checked by hand that every failure was on the planned assertion (no load, syntax or fixture failure). Each RED commit (`test(46-20)`) comes before its GREEN commit (`feat(46-20)` or `docs(46-20)`).

---

**Total deviations:** 1 auto-fixed (formatting), plus the TDD evidence note.
**Impact on plan:** None on behavior. No rule, red set or remedy changed. No import, module or dependency was added.

## Issues Encountered

- The first attempt to commit Task 2's fix hit a transient `.git/index.lock: File exists`. When I checked, there was no lock file and no git process, so I retried the same commit and it succeeded (3b9cfa10). Nothing was removed by hand.

## User Setup Required

None. No tag was pushed, no run was re-run and no setting was changed (D-03).

## Next Phase Readiness

- Every plan of phase 46 now has a SUMMARY. G-46-11 is ready for `/gsd-verify-work`, which records the UAT resolution.
- End-of-phase human check (D3): before the next release tag, the maintainer runs the step-2 check once on the commit to be tagged (it is read-only) and confirms the step reads correctly.

## Self-Check: PASSED

- All seven modified files exist.
- Commits bac5cc4d, 085f0cf4, 90bc5050, 3b9cfa10, 5fd6e5cd, 6f76dc90, 6f223b17 and fbeb0323 are on HEAD (checked with `git cat-file -e` and `git log 8a595ad2..HEAD`).
- I re-ran every acceptance criterion of all three tasks, and all passed.

---
*Phase: 46-one-command-install-and-install-migrate-docs*
*Completed: 2026-11-30*
