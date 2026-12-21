---
phase: 50-windows-ci-green
plan: 01
subsystem: ci
tags: [github-actions, windows, vitest, json-reporter, triage]

requires:
  - phase: 49
    provides: "the 3.1.0-era ci.yml matrix and the Windows red baseline runs 49498084134 and 50643252681"
provides:
  - "windows-probe.yml: a workflow_dispatch-only Windows vitest probe over named .test.ts files, proven on windows-latest (run 50771417243)"
  - "ci.yml uploads one vitest JSON report per test leg (vitest-report-<os>)"
  - "a security-shape guard for windows-probe.yml in scripts/release-workflow.test.ts"
  - "50-probe-report.mjs: a by-name reader of vitest JSON reports with a vacuous-pass guard"
  - "50-derive-baseline.mjs + 50-baseline.json: the D-09 baseline by test name for both runs"
  - "50-TRIAGE.md: 174 open triage rows covering the 48-file union and every win32 skip site"
affects: [50-02, 50-03, 50-04, 50-12, windows-ci]

actuals:
  tokens: 211099   # chars/4 over the realized diff; 50-baseline.json (generated data) is 193325 of it, the rest is 17774
  tasks: 3
  commits: 3
plan_head_before: 842690bf1e51cef9ee2ea7de3d35ad4d4657286c
plan_head_after: 48f2cd07ccee7da40a77d9904705095dcd939129

tech-stack:
  added: []
  patterns:
    - "Windows reds are read by test name from vitest JSON reports, never by raw count (D-09)"
    - "Phase tools live in the phase directory, not scripts/, so no pinned module count moves"
    - "Downloaded CI logs and reports go under .tmp-build/w50/ (gitignored)"

key-files:
  created:
    - .github/workflows/windows-probe.yml
    - .planning/phases/50-windows-ci-green/50-probe-report.mjs
    - .planning/phases/50-windows-ci-green/50-derive-baseline.mjs
    - .planning/phases/50-windows-ci-green/50-baseline.json
    - .planning/phases/50-windows-ci-green/50-TRIAGE.md
  modified:
    - .github/workflows/ci.yml
    - scripts/release-workflow.test.ts
    - CONTRIBUTING.md

key-decisions:
  - "The baseline parse is checked by FAIL line count against each run's summary (1097, 1143); distinct names are 1095 and 1141 because two trace-render test pairs share one full name, kept with a duplicateNames count, not folded"
  - "The probe's shell: bash step works on windows-latest (research assumption A2 holds), so no node -e launcher was needed"
  - "Probe run 50771417243 is the tracer's far-end evidence; ci push run 50771169541 (head 02112029) is the run plan 50-02 reads for Windows-only skips by name"

patterns-established:
  - "Probe loop: gh workflow run windows-probe.yml -f files=..., gh run download -n vitest-report -D .tmp-build/w50/<topic>, then 50-probe-report.mjs --files <named files>"

requirements-completed: [WIN-01]

coverage:
  - id: D1
    description: "windows-probe.yml dispatches from main, runs vitest over only the named files on windows-latest and uploads a by-name vitest-report artifact"
    requirement: WIN-01
    verification:
      - kind: e2e
        ref: "gh run view 50771417243 (workflow_dispatch, ref main, windows-latest) conclusion success"
        status: pass
      - kind: other
        ref: "node .planning/phases/50-windows-ci-green/50-probe-report.mjs --files scripts/posix-path.test.ts .tmp-build/w50/tracer/vitest-report.json (exit 0, 8 passed)"
        status: pass
    human_judgment: false
  - id: D2
    description: "The probe's security shape: dispatch-only trigger, contents: read, no persisted credentials, inputs only through env:, anchored .test.ts refusal and empty-list refusal"
    requirement: WIN-01
    verification:
      - kind: unit
        ref: "scripts/release-workflow.test.ts#.github/workflows/windows-probe.yml: the Windows probe (Phase 50, D-11, D-12)"
        status: pass
    human_judgment: false
  - id: D3
    description: "Every ci test leg uploads a vitest JSON report; the three ubuntu-only steps are unchanged (D-03)"
    requirement: WIN-01
    verification:
      - kind: unit
        ref: "scripts/check-foundation-guards.test.ts (no step marker after the ubuntu gate block; vitest invocation prefix)"
        status: pass
      - kind: other
        ref: "grep -c \"if: matrix.os == 'ubuntu-latest'\" .github/workflows/ci.yml == 3"
        status: pass
    human_judgment: false
  - id: D4
    description: "The D-09 baseline by test name and a 50-TRIAGE.md row for every union file and every win32 skip site"
    requirement: WIN-01
    verification:
      - kind: other
        ref: "node .planning/phases/50-windows-ci-green/50-derive-baseline.mjs --verify-triage .planning/phases/50-windows-ci-green/50-baseline.json .planning/phases/50-windows-ci-green/50-TRIAGE.md (174 rows, 48 union files, exit 0)"
        status: pass
    human_judgment: false
  - id: D5
    description: "The ci push run 50771169541 on main produces vitest-report-ubuntu-latest and vitest-report-windows-latest artifacts"
    requirement: WIN-01
    verification: []
    human_judgment: true
    rationale: "Run 50771169541 was still in progress when this plan closed (about 2.5 hours); whether its report artifacts upload is first read by plan 50-02"

duration: 18min
completed: 2026-12-21
status: complete
---

# Phase 50 Plan 01: Windows probe and triage baseline Summary

**A dispatch-only `windows-probe.yml` that runs vitest over named files on windows-latest and returns a by-name JSON report (proven by run 50771417243), a JSON report on every ci leg, and a 174-row triage table seeded from the D-09 baseline by test name.**

## Performance

- **Duration:** 18 min of active work (Tasks 1-2: 2026-12-20T20:39Z to 20:52Z; Task 3: 2026-12-21T09:34Z to 09:40Z). Wall clock was about 13 h, almost all of it waiting for the human push.
- **Started:** 2026-12-20T20:39:29Z
- **Completed:** 2026-12-21T09:41:00Z
- **Tasks:** 3
- **Files modified:** 8

## Accomplishments

- `.github/workflows/windows-probe.yml` runs only on `workflow_dispatch`, holds `contents: read`, checks out without persisted credentials, takes `files` and `name_filter` only through `env:`, refuses an empty list and any entry that is not an anchored `.test.ts` path before vitest starts, and uploads `vitest-report`. Probe run **50771417243** on `windows-latest` (ref `main`, head 02112029) concluded `success` in 50 s of job time, and the reader mapped its `D:/a/grugops/grugops/scripts/posix-path.test.ts` path to the tracked file and exited 0 (8 passed).
- `ci.yml` keeps its vitest prefix and adds the JSON reporter plus an `Upload the vitest report (every leg)` step before the ubuntu gate block; the three ubuntu-only steps did not change (D-03).
- `scripts/release-workflow.test.ts` guards the probe's security shape; `CONTRIBUTING.md` has a `## Windows probe` section.
- `50-probe-report.mjs` reads vitest JSON reports by file and full name (`--files`, `--allow-failed`, `--forbid`, `--require-pass`, `--skips`, `--skipped-not-in`, `--triage`).
- `50-baseline.json` records both baseline runs by name: 1097 failed in 46 files (49498084134, head f35dd658) and 1143 failed in 48 files (50643252681, head 10c7af8e), union 48 files. `50-TRIAGE.md` holds 174 open rows (48 union files plus the win32 skip sites, the 19 silent `return` sites included), the Ubuntu D-14 record, and the run ids in `## Decisions`.
- The human's push started ci run **50771169541** on `main` (head 02112029). It was not waited on.

## Task Commits

1. **Task 1: Tracer, the Windows probe end to end** - `f7ac5e3a` (feat)
2. **Task 2: The D-09 baseline by test name and the seeded triage table** - `02112029` (docs)
3. **Task 3: The named human pushes main, then the executor proves the probe on windows-latest** - `48f2cd07` (docs; the push itself was the human's: `10c7af8e..02112029  main -> main`)

**Plan metadata:** recorded in the final docs commit for this plan.

## Files Created/Modified

- `.github/workflows/windows-probe.yml` - the dispatch-only Windows probe (D-11, D-12, D-13)
- `.github/workflows/ci.yml` - JSON reporter on the vitest step and the per-leg report upload
- `scripts/release-workflow.test.ts` - the windows-probe.yml security-shape describe block
- `CONTRIBUTING.md` - `## Windows probe` section
- `.planning/phases/50-windows-ci-green/50-probe-report.mjs` - the by-name report reader
- `.planning/phases/50-windows-ci-green/50-derive-baseline.mjs` - baseline derivation and the `--verify-triage` check
- `.planning/phases/50-windows-ci-green/50-baseline.json` - failed tests by name per baseline run, and the file union
- `.planning/phases/50-windows-ci-green/50-TRIAGE.md` - the D-08 triage table and phase records

## Decisions Made

- The baseline count check compares FAIL lines with each run's summary line, and records distinct names separately (see deviation 1).
- The probe's `shell: bash` step is kept: it ran on windows-latest, so research assumption A2 holds.
- The tracer evidence is probe run 50771417243; the ci push run for plan 50-02 is 50771169541. Both are in `50-TRIAGE.md` `## Decisions`.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug] The baseline count check compared distinct names, which can never equal the summary**
- **Found during:** Task 2
- **Issue:** The plan asked the derive script to exit 1 when the number of distinct failed names differs from the summary's N. Two trace-render test pairs share one full name, so the distinct counts are 1095 and 1141 while the summaries say 1097 and 1143; the check as written fails on a correct parse.
- **Fix:** The check compares the number of FAIL lines with the summary (1097/1097, 1143/1143), and each run record carries a `duplicateNames` count so the two shared names stay visible instead of being folded away.
- **Files modified:** `.planning/phases/50-windows-ci-green/50-derive-baseline.mjs`, `.planning/phases/50-windows-ci-green/50-baseline.json`
- **Verification:** `--logs` mode exits 0 on both logs; `--verify-triage` exits 0.
- **Committed in:** `02112029`

**2. [Rule 2 - Missing critical] Extra guards in the probe and the ci report step**
- **Found during:** Task 1
- **Issue:** The threat register (T-50-01, T-50-02) needs the guard to prove more than the plan's case list named.
- **Fix:** The release-workflow guard also asserts that the inputs appear only on the two `env:` lines, that both refusals come before the vitest call, that the probe has its upload step, and that ci.yml has its report flags and upload step.
- **Files modified:** `scripts/release-workflow.test.ts`
- **Verification:** `scripts/release-workflow.test.ts` passes.
- **Committed in:** `f7ac5e3a`

---

**Total deviations:** 2 auto-fixed (1 bug, 1 missing critical)
**Impact on plan:** Both needed for a correct baseline and a guard that covers the threat register. No scope creep.

## Issues Encountered

- **Environment, not a plan defect:** `scripts/check-public-docs-vocabulary.test.ts` and `scripts/check-banned-claims.test.ts` (and their `npm run check:*` scripts) are red only in the main checkout, because of the untracked root file `grugops-roadmap-proposal.md`, which is not part of this plan and was not staged. In a clean clone they passed 177/177. Every other Task 1 check passed: build, release-workflow, check-foundation-guards, check-story-docs, install-docs, uat-gate-exit-contract, release-ci-gate.
- The full local suite was not run (more than 600 s, `/tmp` quota false failures); this phase reads full-suite results from ci runs by name. Ci run 50771169541 was still in progress at close.

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

- Plan 50-02 can read the `vitest-report-ubuntu-latest` and `vitest-report-windows-latest` artifacts of ci run 50771169541 once it finishes, and use the probe for fast Windows checks on `win/50-*` branches.
- Every triage row is `open`; the kinds and clusters are proposals for later plans to confirm.

---
*Phase: 50-windows-ci-green*
*Completed: 2026-12-21*

## Self-Check: PASSED

- FOUND: .github/workflows/windows-probe.yml, 50-probe-report.mjs, 50-derive-baseline.mjs, 50-baseline.json, 50-TRIAGE.md
- FOUND commits on HEAD: f7ac5e3a, 02112029, 48f2cd07
- Measured commits since 842690bf: 3
- Plan verification: the probe run on windows-latest completed and the reader exited 0; `git status --porcelain` shows nothing under `.tmp-build/`
