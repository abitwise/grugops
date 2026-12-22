---
phase: 50-windows-ci-green
plan: 11
subsystem: release
tags: [release-gate, windows, ci, github-actions, timeout, vitest, tdd]
status: complete

requires:
  - phase: 50-10
    provides: "the green full scratch run 50977787082 at f2fb4844 (both test legs success) and the scratch-run history whose Windows legs this plan measured"
provides:
  - "REQUIRED_CI_JOBS = [test (ubuntu-latest), test (windows-latest)] in scripts/release-ci-gate.ts, with every check of ciGateVerdict run per required job and every reason naming its job; the single-name REQUIRED_CI_JOB export is removed"
  - "DEFAULT_TIMEOUT_MINUTES 250, MAX_TIMEOUT_MINUTES 260 and a ci-passed timeout-minutes of 270, from the slowest measured Windows leg (196m58s, run 50977787082) by the plan's rule"
  - "release-workflow.test.ts: testJobNames over ci.yml's os matrix must equal REQUIRED_CI_JOBS in both directions; a third os gives a third name"
  - "CONTRIBUTING.md, release.yml, ci.yml comments and the CHANGELOG Unreleased block say the Windows leg is required since Phase 50 and give the new wait and timeout"
affects: [50-12, release, windows-ci]

actuals:
  tokens: 23126   # chars/4 over the realized diff 0084566e..304c8bdc (57274 added + 35229 removed chars, 9 files)
  tasks: 2
  commits: 3
plan_head_before: 0084566eee88d367aa3be17ad9ae5e214a8d7810
plan_head_after: 304c8bdc1a99d9af0c19862b3b5b360a32b51149

tech-stack:
  added: []
  patterns:
    - "a release-gate rule is written once and applied per required job; reasons are grouped as `<job> on <sha>: <items>`"
    - "a run that lacks several required jobs is one fail item: `run N completed X without a <job> job or a <job> job`"
    - "the job-name list the gate requires is pinned to the names ci.yml's matrix produces, as a set equality, so a new matrix entry fails until the gate lists it"

key-files:
  created:
    - .planning/phases/50-windows-ci-green/50-11-SUMMARY.md
  modified:
    - scripts/release-ci-gate.ts
    - scripts/release-ci-gate.js
    - scripts/release-ci-gate.test.ts
    - scripts/release-workflow.test.ts
    - .github/workflows/release.yml
    - .github/workflows/ci.yml
    - CONTRIBUTING.md
    - CHANGELOG.md
    - .planning/phases/50-windows-ci-green/50-TRIAGE.md

key-decisions:
  - "Timeout rule, second branch: S = 196m58s (above 190), so DEFAULT 250 (S + 50 rounded up to ten), MAX 260, ci-passed timeout 270; under the 360-minute job limit, so no stop for a named human"
  - "A cancelled test (windows-latest) job fails the gate with the re-run step and failure or timed_out with the red-CI step, the same per-conclusion rule as the ubuntu job"
  - "CONTRIBUTING.md's pre-tag check command now prints both test jobs of each run, so a maintainer does not tag a commit with a red Windows leg"

patterns-established:
  - "Release-gate invariant: set(testJobNames(ci.yml)) == set(REQUIRED_CI_JOBS), with no duplicate names"

requirements-completed: [WIN-02]

coverage:
  - id: D1
    description: "The release gate requires both test legs: a red, cancelled, timed-out or missing test (windows-latest) job fails it naming the job, one still running holds it, and only both successes pass"
    requirement: WIN-02
    verification:
      - kind: unit
        ref: "scripts/release-ci-gate.test.ts (153 cases, incl. 'fails with remedy red on an ubuntu success next to a windows job that concluded failure', 'fails when a completed run lists test (ubuntu-latest) but no test (windows-latest)', 'waits on an ubuntu success next to a windows job in progress or queued', V9, L5)"
        status: pass
    human_judgment: false
  - id: D2
    description: "Wait 250, largest honored wait 260, ci-passed timeout 270, from the measured Windows leg"
    requirement: WIN-02
    verification:
      - kind: unit
        ref: "scripts/release-ci-gate.test.ts#names ci.yml, both test jobs, a 30-second poll, a 250-minute default wait and a 260-minute maximum (D-01, D-02)"
        status: pass
      - kind: unit
        ref: "scripts/release-workflow.test.ts#needs gates, times out at 270 minutes, and holds exactly contents: read and actions: read (D-02)"
        status: pass
    human_judgment: false
  - id: D3
    description: "ci.yml's test matrix names equal REQUIRED_CI_JOBS in both directions"
    requirement: WIN-02
    verification:
      - kind: unit
        ref: "scripts/release-workflow.test.ts#the set of names ci.yml's test job gives over its os matrix equals REQUIRED_CI_JOBS, in both directions"
        status: pass
    human_judgment: false
  - id: D4
    description: "Docs and workflow comments say the Windows leg is required and give the new wait; no old 90-minute or not-required text remains"
    requirement: WIN-02
    verification:
      - kind: unit
        ref: "scripts/release-workflow.test.ts#the gate header, release.yml and CONTRIBUTING.md say the windows leg is required since phase 50 and give the new wait"
        status: pass
      - kind: other
        ref: "npm run check:public-docs && npm run check:banned-claims && npm run check:claim-anchors (clean worktree at 304c8bdc)"
        status: pass
    human_judgment: false
  - id: D5
    description: "The gate behaves as tested on a real tag push (the first release after this phase)"
    verification: []
    human_judgment: true
    rationale: "No tag was pushed and no release workflow was started (forbidden in this plan); the live gate on GitHub, including the re-run-keeps-run-id assumption for a re-run Windows job, is seen only at the next release"

duration: 22min
completed: 2026-12-22
---

# Phase 50 Plan 11: Release gate requires the Windows leg Summary

**The release gate now requires `test (windows-latest)` beside `test (ubuntu-latest)` (REQUIRED_CI_JOBS, judged per job), and it waits up to 250 minutes inside a 270-minute ci-passed timeout, set from the slowest measured Windows leg of 196m58s.**

## Performance

- **Duration:** 22 min
- **Started:** 2026-12-22T08:27:22Z
- **Completed:** 2026-12-22T08:49:40Z
- **Tasks:** 2
- **Files modified:** 9

## Measurement (D-02)

`gh run view <id> --json jobs`, `test (windows-latest)` startedAt to completedAt. The rule's set is the 10 full ci push runs on `win/50-*` started at or after plan 50-05 began (2026-12-21T19:27:40Z): 50884388324 184m53s, 50896857852 185m54s, 50899743548 128m44s, 50919902748 126m19s, 50926335867 183m49s, 50935511396 169m29s, 50936617004 180m51s, 50942475321 166m49s, 50948194116 186m01s, 50977787082 196m58s (the only green one). S = 196m58s. The 8 earlier runs (plans 50-02 to 50-04) took 108m47s to 177m42s, so including them leaves S the same. S > 190, so: DEFAULT 250, MAX 260, timeout 270 (under 360, no human stop). Recorded in 50-TRIAGE.md `## Decisions`.

## Accomplishments
- `ciGateVerdict` counts every observation whose job is in REQUIRED_CI_JOBS and applies the fail, missing-job, tag-run and pending checks per required job. The pass invariant throws for each job with no counted observation.
- The start line and WAIT `seen:` lines name both jobs and the new wait. The gate header has a dated Phase 50 paragraph.
- release.yml ci-passed `timeout-minutes: 270`. CONTRIBUTING.md release steps, release.yml comments and ci.yml comments (only comments changed: `if: matrix.os == 'ubuntu-latest'` still appears 3 times) now say the leg is required.
- The pre-tag `gh run view` check in CONTRIBUTING.md prints both test jobs of each run. I checked it with jq and with `gh` against run 50977787082.
- CHANGELOG `## [Unreleased]` has a `### Changed` entry.

## Task Commits

1. **Task 1 RED:** `0046111e` (test): the cases that require the Windows leg, plus the constants pin
2. **Task 1 GREEN:** `59f49bf0` (feat): REQUIRED_CI_JOBS, the per-job verdict, 250/260, and the 50-TRIAGE decision
3. **Task 2:** `304c8bdc` (docs): release.yml 270, CONTRIBUTING, ci.yml comments, the invariant test, the CHANGELOG

## TDD: RED and GREEN

- **RED (`0046111e`):** 31 of 153 cases failed against the unchanged gate. All 31 were Windows-requirement cases or the constants pin, and none was a load or collection fault. Evidence: JUnit XML report, target "ciGateVerdict: which observations count and how they combine > fails with remedy red on an ubuntu success next to a windows job that concluded failure, naming test (windows-latest) and its run (D-01)". `gsd_run check tdd-red-evidence` gave `RED_EVIDENCE_OK` (target_test_failed). Semantic assessment: the target ran and failed on its planned `toMatchObject` assertion, because the old gate returned `pass` beside a failed Windows job. A first TAP capture was refused as `invalid_record`: Vitest's multi-line assertion message is not valid TAP. That was a reporter-format problem, not the test, so I reran with the JUnit reporter.
- **GREEN (`59f49bf0`):** all 153 passed, and `npm run freshness` passed (111 .js files fresh).
- **REFACTOR:** none as a separate commit.

## Files Created/Modified
- `scripts/release-ci-gate.ts` / `.js`: REQUIRED_CI_JOBS, per-job verdict, new timeouts, header
- `scripts/release-ci-gate.test.ts`: cases per job, rewritten Windows cases (none deleted), new missing-Windows, renamed-Windows and log-line cases
- `scripts/release-workflow.test.ts`: `testJobNames` helper, matrix invariant, third-os case, 270 pin, doc pins moved to the new wording
- `.github/workflows/release.yml`, `.github/workflows/ci.yml`, `CONTRIBUTING.md`, `CHANGELOG.md`: text and timeout
- `.planning/phases/50-windows-ci-green/50-TRIAGE.md`: the measured durations and the chosen numbers

## Decisions Made
- See key-decisions. The behavior line "Windows failure (or cancelled, or timed_out): fail with remedy red" is applied per conclusion: a cancelled Windows job fails with the re-run step, like a cancelled ubuntu job. The verdict is fail in all three cases, and the prohibition holds.

## Deviations from Plan

**1. [Rule 2 - Missing critical] CONTRIBUTING.md pre-tag check prints both test jobs**
- **Found during:** Task 2
- **Issue:** the documented `gh run view` check printed only `test (ubuntu-latest)`. A maintainer following it could tag a commit with a red Windows leg and spend a version.
- **Fix:** the jq program loops over both job names. The two WR-13 tests now require each name to appear exactly once.
- **Commit:** `304c8bdc`

**2. [Rule 3 - Blocking] Gate header wording changed in Task 2**
- **Found during:** Task 2. The shared doc pins in release-workflow.test.ts read the gate header too ("is required since phase 50", "failed every run when this gate was written"), so the header was adjusted and the .js rebuilt in the Task 2 commit.

**3. Transient between commits:** release-workflow.test.ts imported the removed `REQUIRED_CI_JOB` from `59f49bf0` until `304c8bdc`, because the plan puts that file in Task 2. HEAD is green.

**Total deviations:** 2 auto-fixed (1 missing critical, 1 blocking), plus 1 noted transient. **Impact:** no scope creep. packed-install.yml had no statement about the test job's Windows leg, so it was left unchanged.

## Issues Encountered
- In the main working tree, `check:public-docs`, `check:banned-claims` and 13 cases of their test files fail on scan counts (48 vs 47, 307 vs 306). The cause is the user's untracked `grugops-roadmap-proposal.md` at the repo root, which the scan includes. I confirmed this with the module's own `bannedClaimScan()`. That file was not touched. In a clean `git worktree` at 304c8bdc, the plan's 6-file vitest set passed 922/922, the three check scripts exited 0, and 20 more test files that read the changed files passed 1643/1643. The worktree was removed afterwards.

## Known Stubs
None.

## User Setup Required
None. No branch ruleset or repository setting was changed (D-01), and no `gh api` write was run.

## Next Phase Readiness
- Ready for 50-12. The live gate is first exercised at the next release tag (D5, human judgment). Flagged assumption from the plan, still not probed: a GitHub re-run keeps the run id and the gate reads the latest attempt of a re-run Windows job.

---
*Phase: 50-windows-ci-green*
*Completed: 2026-12-22*

## Self-Check: PASSED
