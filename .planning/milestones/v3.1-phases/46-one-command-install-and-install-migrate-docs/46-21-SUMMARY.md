---
phase: 46-one-command-install-and-install-migrate-docs
plan: 21
subsystem: release
tags: [release-gate, ci, contributing, github-actions, vitest, gap-closure]

requires:
  - phase: 46-one-command-install-and-install-migrate-docs
    provides: "plan 46-20's step-2 check before tagging (WR-12), the ci.yml hint (WR-11) and ubuntuTestJobName agreement test"
provides:
  - "CONTRIBUTING.md step 2 check that prints each ci run's own status/conclusion beside its test (ubuntu-latest) job's state, a list of what each line means, and the lasting reason the run conclusion is not enough"
  - "release-ci-gate ciGateVerdict gives the ci.yml hint only on a jobless run that listed other jobs"
  - "ubuntuTestJobName refuses a ci.yml test job whose matrix has an exclude or include"
  - "46-REVIEW-DISPOSITION.md: WR-13, IN-26, IN-27, IN-28 fixed (open 12 / total 41)"
affects: [release, v3.1.0 tag, CONTRIBUTING.md Each release]

actuals:
  tokens: 6622
  tasks: 3
  commits: 7
plan_head_before: 1619f083d57b01141e5308bc7c9915103d707583
plan_head_after: dac3568e9244b1ee30eb19a5e4341f7adca6e1ec

tech-stack:
  added: []
  patterns:
    - "A doc command is pinned by a test that locates its one line and builds every job name from the exported constant"
    - "A mutation probe on the real ci.yml, working tree only, restored with git checkout and checked with git diff --exit-code"

key-files:
  created: []
  modified:
    - CONTRIBUTING.md
    - scripts/release-workflow.test.ts
    - scripts/release-ci-gate.ts
    - scripts/release-ci-gate.js
    - scripts/release-ci-gate.test.ts
    - .planning/phases/46-one-command-install-and-install-migrate-docs/46-REVIEW-DISPOSITION.md

key-decisions:
  - "Step-2 meanings keyed on the ubuntu job's state first and the run's state second; only a completed run is sent to a re-run (the review's 'a run not yet completed is fine' would miss an unfinished run whose ubuntu job already failed)"
  - "WR-13 supersedes plan 46-20's CONTRIBUTING.md must-have literal (its --json field list and its every-run-must-show truth); the two WR-12 assertions holding them were removed in the red commit and the new describe forbids both"
  - "IN-26 hint text '(it listed other jobs; check that ci.yml still names it)' is built from CI_WORKFLOW_FILE; V12 checks full item texts because the hint holds the item separator ';'"

patterns-established:
  - "Jobless-run FAIL items carry a ci.yml hint only when the run listed jobs (observations hold every job of every listed run)"

requirements-completed: [INST-07]

coverage:
  - id: D1
    description: "CONTRIBUTING.md step 2 check prints each run's own status/conclusion beside its ubuntu job's state, says what each line means, and gives the lasting reason (WR-13, IN-28)"
    requirement: INST-07
    verification:
      - kind: unit
        ref: "scripts/release-workflow.test.ts#CONTRIBUTING.md step 2 prints each run's own state beside its ubuntu job's, says what each line means and gives the lasting reason (plan 46-21, WR-13, IN-28)"
        status: pass
      - kind: other
        ref: "step-2 block extracted from CONTRIBUTING.md, run read-only on a9de9a47 (step-2 check OK)"
        status: pass
      - kind: other
        ref: "jq filter on three planted run objects (combinations OK)"
        status: pass
    human_judgment: true
    rationale: "The plan's end-of-phase human-check: the maintainer runs the step-2 check once on the commit to be tagged and confirms the printed lines and the list of meanings read correctly; tests hold the phrases and the command, not the wording"
  - id: D2
    description: "The gate's ci.yml hint appears only on a jobless-run item whose run listed other jobs (IN-26)"
    requirement: INST-07
    verification:
      - kind: unit
        ref: "scripts/release-ci-gate.test.ts#V1-V4, V10, V11, V12, L1, L2, L6"
        status: pass
      - kind: other
        ref: "direct ciGateVerdict probe prints 'fail red false fail red true'"
        status: pass
      - kind: integration
        ref: "live read-only gate run for a9de9a47 with GITHUB_REF_NAME=v3.1.0-rc.1 prints PASS naming 46276278011 and 46271687399"
        status: pass
    human_judgment: false
  - id: D3
    description: "The agreement test refuses a ci.yml test-job matrix with exclude or include (IN-27)"
    requirement: INST-07
    verification:
      - kind: unit
        ref: "scripts/release-workflow.test.ts#ubuntuTestJobName gives null when the test job's matrix has an exclude or an include (review IN-27)"
        status: pass
      - kind: other
        ref: "mutation probe on the real ci.yml: agreement test passed before the fix, fails after; ci.yml restored (git diff --exit-code rc=0)"
        status: pass
    human_judgment: false
  - id: D4
    description: "46-REVIEW-DISPOSITION.md marks WR-13, IN-26, IN-27, IN-28 fixed with plan 46-21's commits; open 12, total 41"
    verification:
      - kind: other
        ref: "disposition verify command (disposition OK)"
        status: pass
    human_judgment: false

duration: 9min
completed: 2026-11-30
status: complete
---

# Phase 46 Plan 21: Step-2 run state, scoped ci.yml hint and matrix exclude/include refusal Summary

**The check before tagging now prints each ci run's own `status/conclusion` beside its `test (ubuntu-latest)` job's state with a list of what each line means; the gate's ci.yml hint goes only on a jobless run that listed other jobs; the agreement test refuses a matrix `exclude:`/`include:`; all four review findings (WR-13, IN-26, IN-27, IN-28) are fixed, closing G-46-12 and G-46-13 in the repository.**

## Performance

- **Duration:** about 9 min
- **Started:** 2026-11-30T21:03:35Z
- **Completed:** 2026-11-30T21:12Z
- **Tasks:** 3 of 3
- **Files modified:** 6

## Accomplishments

- CONTRIBUTING.md "Each release" step 2: the `gh run view` line now asks for `databaseId,headBranch,status,conclusion,jobs` and prints `run <id> (<branch>) <status>/<conclusion>: test (ubuntu-latest) <job state>|missing`. A four-bullet list says what each line means, keyed on the ubuntu job first, and sends only a completed run to a re-run. The "today" claim is replaced by the lasting reason: a run's own conclusion includes the windows leg, which the gate ignores (IN-28).
- `ciGateVerdict` adds "(it listed other jobs; check that ci.yml still names it)" only when an observation has that run's id. Red sets, remedies, verdict kinds, `RED_CI_NEXT_STEP` and `RERUN_NEXT_STEP` are unchanged. The only import is still `./is-entry.js`.
- `ubuntuTestJobName` returns null on an `exclude:` or `include:` line in the test job's block. A mutation probe on the real ci.yml shows the gap closed.
- Review disposition: 28 fixed, 12 open, 1 skipped; `open: 12`, `total: 41`.

## Task Commits

1. **Task 1 (tracer): step-2 check (WR-13, IN-28)**
   - RED `20f41255` test(46-21): add failing test for step-2 run state and lasting reason
   - DOCS `237dc73a` docs(46-21): print each run's own state in the step-2 check and say what each line means
2. **Task 2: ci.yml hint scope (IN-26)**
   - RED `0237fdc4` test(46-21): add failing test for the ci.yml hint only on a run that listed other jobs
   - GREEN `46368d18` feat(46-21): give the ci.yml hint only on a jobless run that listed other jobs
3. **Task 3: matrix exclude/include (IN-27) and disposition**
   - RED `46213a11` test(46-21): add failing test for a matrix exclude or include in the ci.yml test job
   - GREEN `541327da` fix(46-21): refuse a ci.yml test job whose matrix has an exclude or include
   - DISPOSITION `dac3568e` docs(46-21): mark WR-13, IN-26, IN-27 and IN-28 fixed in the review disposition

### Commits grouped by finding

- **WR-13:** `20f41255` (red), `237dc73a` (docs)
- **IN-26:** `0237fdc4` (red), `46368d18` (fix)
- **IN-27:** `46213a11` (red), `541327da` (fix)
- **IN-28:** `20f41255` (red), `237dc73a` (docs)

## Evidence

### Task 1 RED (`npx vitest run scripts/release-workflow.test.ts`, before the docs change)

`Tests  4 failed | 86 passed (90)`. Failing, as predicted, each on its planned assertion:
- (a) "the check asks for each run's own status and conclusion and prints them before the job (WR-13)": expected the gh line to contain `--json databaseId,headBranch,status,c…`
- (c) "step 2 says what each line means (WR-13)": expected the flat text to contain `each run must end with completed/succ…`
- (d) "step 2 gives the lasting reason the run conclusion is not enough (IN-28)": expected it to contain `includes the test (windows-latest) le…`
- (e) "the old step-2 wording is gone (WR-13, IN-28)": expected the text not to contain `--json databaseId,headBranch,jobs`

Passing, as predicted: (b) "every job name in the check is REQUIRED_CI_JOB (WR-13)" and the modified 46-20 WR-12 test (`-t "every job name in the check|WR-12"`: 7 passed).

### Task 1 GREEN

`npx vitest run scripts/release-workflow.test.ts scripts/release-ci-gate.test.ts`: `Test Files 2 passed (2)`, `Tests 215 passed (215)`. `npm run typecheck` rc=0. `npm run check:public-docs` and `npm run check:banned-claims`: ALL CHECKS PASSED.

Step-2 check, extracted from CONTRIBUTING.md and run read-only for `sha=a9de9a47f1cc549653e8ee9807d1e23078415164`:

```text
run 46276278011 (v3.1.0-rc.1) completed/failure: test (ubuntu-latest) completed/success
run 46271687399 (main) completed/failure: test (ubuntu-latest) completed/success
step-2 check OK
```

The block held exactly one `gh run view` line and no tag, push, rerun or write method. The new gh line is byte-identical to the Interfaces line in the plan.

jq filter from CONTRIBUTING.md on planted run objects:

```text
run 1 (main) queued/: test (ubuntu-latest) missing
run 2 (main) completed/startup_failure: test (ubuntu-latest) missing
run 3 (v9) in_progress/: test (ubuntu-latest) completed/failure
combinations OK
```

Tracer feedback gate: interactive run with `human_verify_mode: end-of-phase`, and the tracer's `<verify>` has only `<automated>` entries. I re-ran the verify commands and they passed, so I continued with Tasks 2 and 3 without a checkpoint.

### Task 2 RED (`npx vitest run scripts/release-ci-gate.test.ts`, against HEAD's build)

`Tests  19 failed | 107 passed (126)`. Failing, as predicted: V1, V2, V3 and the ten V4 rows (13, each `expected ... not to contain 'check that ci.yml still names it'`); V10 and V11 (`to contain 'it listed other jobs; check that ci.y…'`); V12 (`to contain 'run 11 completed failure without a te…'`); L1 and L2 (no-hint `to be false`); L6 (LISTED_HINT `to be true`). All other cases passed.

### Task 2 GREEN

`npm run build && npx vitest run scripts/release-ci-gate.test.ts scripts/release-workflow.test.ts`: `Test Files 2 passed (2)`, `Tests 216 passed (216)`. `npm run typecheck` rc=0. `npm run freshness`: "All build outputs fresh: 103 committed .js file(s) match a rebuild of their sources." (re-checked after the commit too).

Direct ciGateVerdict probe: `fail red false fail red true` (at planning HEAD it printed `fail red true fail red false`).

Live read-only gate (`GITHUB_SHA=a9de9a47…`, `GITHUB_REF_NAME=v3.1.0-rc.1`), rc=0, token absent from the output:

```text
ci-passed: waiting up to 90 minutes for every test (ubuntu-latest) job of a ci.yml push run on a9de9a47f1cc549653e8ee9807d1e23078415164, including a run from the push of v3.1.0-rc.1
PASS ci-passed: test (ubuntu-latest) on a9de9a47f1cc549653e8ee9807d1e23078415164 concluded success in every counted run: 46276278011, 46271687399; run 46276278011 is from the push of v3.1.0-rc.1 [seen: run 46276278011 (push v3.1.0-rc.1, a9de9a47f1cc) completed/success; run 46271687399 (push main, a9de9a47f1cc) completed/success]
```

Acceptance greps: "it listed other jobs" in the gate .ts: 1; "review IN-26" in the gate .ts: 2; "it listed other jobs" in the gate test: 2; `^import ` in the gate .ts: 1. No chmod call and no `.mode` read in the gate test (count 0).

### Task 3 RED

`npx vitest run scripts/release-workflow.test.ts`: `Tests 1 failed | 90 passed (91)`. Only the new case failed: "ubuntuTestJobName gives null when the test job's matrix has an exclude or an include (review IN-27)", `expected 'test (ubuntu-latest)' to be null`.

Mutation probe **before** the fix. In the working tree only, I added `        exclude:` / `          - os: ubuntu-latest` after ci.yml's os line, then ran `npx vitest run scripts/release-workflow.test.ts -t "WR-11"`: `Tests 1 passed | 90 skipped (91)`, so the agreement test passed over a matrix with no ubuntu leg. That is the gap. I restored ci.yml with `git checkout -- .github/workflows/ci.yml`, and `git diff --exit-code HEAD -- .github/workflows/ci.yml` gave rc=0.

### Task 3 GREEN

`npx vitest run scripts/release-workflow.test.ts`: `Tests 91 passed (91)`.

Mutation probe **after** the fix, same plant: `× the ubuntu leg of ci.yml's test job is named exactly REQUIRED_CI_JOB`, `AssertionError: expected null to be 'test (ubuntu-latest)'`, `Tests 1 failed | 90 skipped (91)`. ci.yml restored, `git diff --exit-code` rc=0.

Final gates:
- `npm run build && npx vitest run scripts/release-workflow.test.ts scripts/release-ci-gate.test.ts`: `Tests 217 passed (217)`.
- Sweep (same grep as 46-20, list unchanged at seven): install/mode-census.test.ts, scripts/check-banned-claims.test.ts, scripts/check-foundation-guards.test.ts, scripts/check-public-docs-vocabulary.test.ts, scripts/install-docs.test.ts, scripts/release-ci-gate.test.ts, scripts/release-workflow.test.ts. Result: `Test Files 7 passed (7)`, `Tests 782 passed (782)`, exit 0, no EDQUOT.
- `npm run check:public-docs` and `npm run check:banned-claims`: ALL CHECKS PASSED, rc=0.
- `npm run typecheck` rc=0; `npm run freshness`: 103 committed .js fresh; ci.yml unchanged in the tree and in `5438401e..HEAD`.
- `grep -cE "^\s*(exclude|include):" .github/workflows/ci.yml`: 0. "review IN-27" in release-workflow.test.ts: 4.
- Disposition verify: `disposition OK` (28 fixed, 12 open, `open: 12`, `total: 41`, IN-13 still skipped, WR-11 still plan 46-20).

### Disposition rows as written

```text
| WR-13 | warning | fixed | plan 46-21 (20f41255, 237dc73a) |
| IN-26 | info | fixed | plan 46-21 (0237fdc4, 46368d18) |
| IN-27 | info | fixed | plan 46-21 (46213a11, 541327da) |
| IN-28 | info | fixed | plan 46-21 (20f41255, 237dc73a) |
```

## Files Created/Modified

- `CONTRIBUTING.md`: "Each release" step 2 now has the new gh line, the list of what each line means and the lasting reason.
- `scripts/release-workflow.test.ts`: adds the plan 46-21 describe; the WR-12 test is trimmed; `ciShape` takes extra matrix lines; adds the IN-27 case and the exclude/include refusal in `ubuntuTestJobName`.
- `scripts/release-ci-gate.ts` / `.js`: the jobless-run hint is now conditional, with header and JSDoc updated.
- `scripts/release-ci-gate.test.ts`: adds LISTED_HINT, no-hint assertions on V1-V4, L1 and L2, the listed hint on V10, V11 and L6, and the new V12.
- `46-REVIEW-DISPOSITION.md`: the four findings are marked fixed.

## Decisions Made

- **WR-13 supersedes 46-20's CONTRIBUTING.md must-have literal.** That literal was its `contains:` field list `--json databaseId,headBranch,jobs` and its truth that "every run must show" `completed/success`. The maintainer's decision on WR-13 replaces that text. A later verifier should not read its absence as a regression. The new describe forbids both literals, and the WR-12 test keeps its select assertion and its negative cancelled-instruction assertion.
- The step-2 bullets follow the plan's wording, which keys on the ubuntu job first. The review's single sentence "a run that is not yet completed is fine" was not used, because check 1 fails at once on a completed non-success ubuntu job even while the run is still in progress.

## Deviations from Plan

None. The plan was executed as written.

Note: the plan's Interfaces gave the ci.yml test job as lines 28-578 with the os line at 34. In the tree the os line is at 33. This made no difference: the probe's sed matched the os line by its text.

## Issues Encountered

None.

## TDD Gate Compliance

All three tasks have a RED `test(46-21)` commit before their change: `20f41255` before docs `237dc73a`, `0237fdc4` before feat `46368d18`, and `46213a11` before fix `541327da`. Each RED failed only on the planned assertions, and no failure came from a load, syntax or fixture error. The two GREEN commits that are not `feat` are docs (Task 1, a docs-only change) and fix (Task 3, a test-helper fix). The plan is `type: execute` and `workflow.tdd_mode` is false, so the strict gate does not apply.

## User Setup Required

None.

## Next Phase Readiness

G-46-12 and G-46-13 are fixed in the repository; /gsd-verify-work records their resolution in 46-UAT.md. One step is still for the human: before the next release tag, the maintainer runs the step-2 check once on the commit to be tagged (it is read-only) and confirms that the printed lines and the list of meanings read correctly.

No tag was pushed, no run was re-run, no setting was changed and no stage was approved (D-03, D-07). The only GitHub calls were the read-only GETs of the step-2 check and the live gate read.

---
*Phase: 46-one-command-install-and-install-migrate-docs*
*Completed: 2026-11-30*

## Self-Check: PASSED

- All six modified files exist; all seven commits (20f41255, 237dc73a, 0237fdc4, 46368d18, 46213a11, 541327da, dac3568e) are ancestors of HEAD.
