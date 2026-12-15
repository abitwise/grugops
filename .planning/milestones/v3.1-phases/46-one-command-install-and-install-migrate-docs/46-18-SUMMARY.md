---
phase: 46-one-command-install-and-install-migrate-docs
plan: 18
subsystem: release
tags: [release-gate, github-actions, ci, npm-staged-publishing, typescript, vitest]
gap_closure: true
gap_ids: [G-46-6b]

requires:
  - phase: 46-one-command-install-and-install-migrate-docs
    provides: "plan 46-15's strict CI gate (WR-05), rate-limit handling and the two next-step lines (WR-06)"
provides:
  - "release CI gate that checks for the tag-push ci run by head_branch == GITHUB_REF_NAME and waits while a listed ci push run has no ubuntu job (WR-07)"
  - "fail verdict with a remedy: red only for failure, timed_out or no conclusion; every other non-success conclusion gets the re-run step (WR-08)"
  - "RERUN_NEXT_STEP and CONTRIBUTING.md step 5 scoped to a re-run of ci-passed alone, only when it is the only failed job, with gh run rerun --job (WR-09)"
  - "one five-cause re-run list in the gate header, release.yml and CONTRIBUTING.md, held by a joined-text agreement test (IN-16)"
affects: [release, CONTRIBUTING.md, 46-REVIEW-DISPOSITION]

actuals:
  tokens: 20700
  tasks: 3
  commits: 7
plan_head_before: 044f9d43a78812479489acddeafae260225e8606
plan_head_after: 2217ebbf745643184f7871bf8dd35cd044616c4f

tech-stack:
  added: []
  patterns:
    - "Verdict union with a remedy field on fail; the caller picks the next-step line from the remedy"
    - "Red CI as an allowlist of conclusions; anything else (including future values) gets the re-run remedy"

key-files:
  created: []
  modified:
    - scripts/release-ci-gate.ts
    - scripts/release-ci-gate.js
    - scripts/release-ci-gate.test.ts
    - scripts/release-workflow.test.ts
    - .github/workflows/release.yml
    - CONTRIBUTING.md
    - .planning/phases/46-one-command-install-and-install-migrate-docs/46-REVIEW-DISPOSITION.md

key-decisions:
  - "The release CI gate waits until a listed ci push run on GITHUB_SHA has head_branch equal to GITHUB_REF_NAME, and while any listed push run has no test (ubuntu-latest) job; the 90-minute deadline is only the backstop (WR-07)"
  - "Red CI is exactly failure, timed_out and a completed job with no conclusion; cancelled, skipped, stale, action_required, neutral and unknown conclusions fail with the re-run remedy (WR-08)"
  - "The re-run remedy is a re-run of the ci-passed job alone, by job id with gh run rerun --job, only when it is the release run's only failed job; a red packed-install ships its fix as the next version (WR-09, D-07)"

patterns-established:
  - "Agreement test over gate header, release.yml and CONTRIBUTING.md using joined() and lower-casing for shared phrases"

requirements-completed: [INST-07]

coverage:
  - id: D1
    description: "Release CI gate checks for the tag-push ci run (head_branch == GITHUB_REF_NAME) and waits while a listed ci push run has no ubuntu job (WR-07)"
    requirement: INST-07
    verification:
      - kind: unit
        ref: "scripts/release-ci-gate.test.ts#a green main-push run alone waits for the tag-push run, then passes after one sleep naming both (review WR-07)"
        status: pass
      - kind: unit
        ref: "scripts/release-ci-gate.test.ts#a listed run with no jobs yet holds the gate next to a green tag-push run, then passes after one sleep (review WR-07)"
        status: pass
      - kind: unit
        ref: "scripts/release-ci-gate.test.ts#a tag-push run that never appears times out naming the tag, and ends with the re-run step (review WR-07)"
        status: pass
      - kind: integration
        ref: "GH_TOKEN=$(gh auth token) GITHUB_REPOSITORY=abitwise/grugops GITHUB_SHA=a9de9a47... GITHUB_REF_NAME=v3.1.0-rc.1 node scripts/release-ci-gate.js (PASS naming 46276278011 and 46271687399)"
        status: pass
      - kind: integration
        ref: "same live read with GITHUB_REF_NAME=v0.0.0-not-a-release CI_GATE_TIMEOUT_MINUTES=1 (WAIT naming the tag, then timeout)"
        status: pass
    human_judgment: false
  - id: D2
    description: "Fail verdict carries a remedy; only failure, timed_out and no conclusion end with RED_CI_NEXT_STEP (WR-08)"
    requirement: INST-07
    verification:
      - kind: unit
        ref: "scripts/release-ci-gate.test.ts#fails with remedy rerun when the only required job completed with cancelled"
        status: pass
      - kind: unit
        ref: "scripts/release-ci-gate.test.ts#a cancelled ubuntu job returns 1 at once and ends with the re-run step, not the red-CI step (review WR-08)"
        status: pass
    human_judgment: false
  - id: D3
    description: "RERUN_NEXT_STEP, release.yml and CONTRIBUTING.md allow a re-run of ci-passed alone, only when it is the only failed job, with gh run rerun --job (WR-09)"
    requirement: INST-07
    verification:
      - kind: unit
        ref: "scripts/release-ci-gate.test.ts#exports two one-line next steps that CONTRIBUTING.md can quote in a fenced block"
        status: pass
      - kind: unit
        ref: "scripts/release-workflow.test.ts#CONTRIBUTING.md names the targeted re-run by job id and neither whole-run form (WR-09)"
        status: pass
    human_judgment: false
  - id: D4
    description: "Gate header, release.yml and CONTRIBUTING.md list the same five re-run causes and name GITHUB_REF_NAME (IN-16)"
    requirement: INST-07
    verification:
      - kind: unit
        ref: "scripts/release-workflow.test.ts#<file> lists the five re-run causes in the header's words (IN-16)"
        status: pass
    human_judgment: false
  - id: D5
    description: "CONTRIBUTING.md 'Each release' steps 2 and 5 and 'Never re-tag, never reuse a version' read correctly for the maintainer"
    verification: []
    human_judgment: true
    rationale: "The plan's human-check: the tests hold only the phrases, not the wording; the maintainer confirms the scoped re-run and the do-not-cancel line read correctly at end of phase"

duration: 11min
completed: 2026-11-30
status: complete
---

# Phase 46 Plan 18: Release CI gate tag-push check, remedy by conclusion and scoped re-run Summary

**The release CI gate now reads GITHUB_REF_NAME and each run's head_branch and waits for the tag-push ci run by checking for it. A cancelled ci job gets the re-run step instead of costing a version. The re-run is limited to `ci-passed` alone (`gh run rerun --job`) when it is the release run's only failed job. The gate header, release.yml and CONTRIBUTING.md list the same five re-run causes.**

Gap id note: the 2026-11-29 UAT also used the id G-46-6, for review findings WR-01 to WR-04, and plans 46-11 to 46-14 carry `gap_ids: [G-46-6]` for that earlier gap. This plan closes the 2026-11-30 UAT test 6 gap, which has the new id **G-46-6b** (review findings WR-07, WR-08, WR-09 and IN-16). It is not the gap that plans 46-11 to 46-14 closed.

## Performance

- **Duration:** 11 min
- **Started:** 2026-11-30T11:03:18Z
- **Completed:** 2026-11-30T11:14:18Z
- **Tasks:** 3
- **Files modified:** 7

## Accomplishments

- WR-07: `ciGateVerdict(sha, tag, runs, observations)` (arity 4, was 2). It waits while a listed ci push run on the commit has no `test (ubuntu-latest)` job, and until one push run's head_branch equals the tag. `pollOnce` reads head_branch, which may be a string or null; any other type is fatal. `runCiGate` refuses an empty or unset GITHUB_REF_NAME before sending any request.
- WR-08: a fail verdict now carries `remedy: "red" | "rerun"`. Red is `failure`, `timed_out` or no conclusion, and red wins when bad jobs are mixed. A cancelled job fails at once with the re-run remedy.
- WR-09: RERUN_NEXT_STEP now tells the maintainer to re-run `ci-passed` alone, only when it is the only failed job of the release run; otherwise the fix ships as the next version. CONTRIBUTING.md step 5 gives the `gh run rerun --job <databaseId>` form and how to find the id. The whole-run failed-jobs forms are gone.
- IN-16: the five re-run causes appear word for word in all three files. A new agreement describe in release-workflow.test.ts checks this.
- 46-REVIEW-DISPOSITION.md: the four findings are marked fixed, and `open: 12`.

## Task Commits

1. **Task 1 (tracer): end-to-end tag-push check (WR-07)**
   - RED `6adb02dc` (test)
   - GREEN `2e9ad2e2` (feat)
   - Tracer gate: the verify block passed again (build, vitest, both live reads), so expansion went ahead.
2. **Task 2: remedy by conclusion (WR-08), scoped re-run (WR-09), the header's causes (IN-16)**
   - RED `54fd8dde` (test)
   - GREEN `636672de` (fix)
3. **Task 3: release.yml and CONTRIBUTING.md wording, the sweep, the disposition**
   - RED `6e0947a0` (test)
   - Docs `65016451` (docs)
   - Disposition `2217ebbf` (docs)

### Commits by finding

| Finding | Commits |
|---------|---------|
| WR-07 | 6adb02dc (red), 2e9ad2e2 (fix), 6e0947a0 (red, docs agreement), 65016451 (docs) |
| WR-08 | 54fd8dde (red), 636672de (fix), 6e0947a0 (red, docs agreement), 65016451 (docs) |
| WR-09 | 54fd8dde (red), 636672de (fix), 6e0947a0 (red, docs agreement), 65016451 (docs) |
| IN-16 | 636672de (fix, header), 6e0947a0 (red, docs agreement), 65016451 (docs) |

## RED / GREEN runs

### Task 1

- **RED** against HEAD's build (`npx vitest run scripts/release-ci-gate.test.ts`): **9 failed | 74 passed (83)**. The failing cases:
  - the lone-main-push, empty-jobs and windows-only waits (`expected [] to deeply equal [ 30000 ]`): HEAD passed on poll 1;
  - never-listed tag, head_branch as a number, null head_branch alone, and the rerunCases "a tag-push run that never appears" (`expected +0 to be 1`);
  - `GITHUB_REF_NAME empty` and `GITHUB_REF_NAME missing` (`expected +0 to be 1`).

  Every existing case passed, as did the null-next-to-tag case, which is a keep-green case. Semantic assessment: each new case ran and failed on its planned assertion because HEAD ignores the tag. There were no load, syntax or fixture failures. The `gsd tdd-red-evidence` classifier was not run (workflow.tdd_mode is false), so the machine verdict is `UNKNOWN - verify`. The assessment above is a reading of the vitest output.
- **GREEN** (`npm run build && npx vitest run scripts/release-ci-gate.test.ts`): **88 passed (88)**, 1 file. `npm run typecheck` exit 0.

### Task 2

- **RED** against Task 1's build: **14 failed | 83 passed (97)**. The failing cases:
  - the constants case (`expected 'next step: nothing was staged and CI …' to contain 'ci-passed'`);
  - all 8 rows of the per-conclusion remedy table (`expected { verdict: 'fail', …(1) } to match object { verdict: 'fail', remedy: … }`);
  - no-conclusion is red, red wins, and cancelled-next-to-running;
  - the cancelled loop case and the rerunCases "a cancelled ci job" (`expected 'next step: CI is red on the tagged co…' to be 'next step: nothing was staged and CI …'`).

  The timed_out and no-conclusion loop cases already passed, because they keep the red line. Semantic assessment: every failure was the missing remedy field or the old line. There were no load errors. Classifier not run, so `UNKNOWN - verify` as above.
- **GREEN** (`npm run build && npx vitest run scripts/release-ci-gate.test.ts scripts/release-workflow.test.ts`): **137 passed (137)**, 2 files. `npm run typecheck` exit 0.

### Task 3

- **RED** against Task 2's tree (`npx vitest run scripts/release-workflow.test.ts`): **10 failed | 45 passed (55)**.
  - All 4 release.yml rows failed: the five causes, only failed job, GITHUB_REF_NAME, and the no always-waits / no whole-run wording row.
  - The release.yml `cancelled` row failed.
  - 5 CONTRIBUTING.md rows failed: the five causes, GITHUB_REF_NAME, no always-waits / no whole-run wording, the gh `--job`/databaseId row, and the do-not-cancel line.

  As predicted, CONTRIBUTING.md's "only failed job" row and all 4 header rows passed.
- **GREEN** (`npm run build && npx vitest run scripts/release-workflow.test.ts scripts/release-ci-gate.test.ts`): **152 passed (152)**, 2 files.

### Sweep and gates (Task 3)

The file list matched the 7 named in the plan's interfaces (`grep -rlE "CONTRIBUTING\.md|release\.yml|release-ci-gate" --include='*.test.ts' scripts install | sort`):

```
install/mode-census.test.ts
scripts/check-banned-claims.test.ts
scripts/check-foundation-guards.test.ts
scripts/check-public-docs-vocabulary.test.ts
scripts/install-docs.test.ts
scripts/release-ci-gate.test.ts
scripts/release-workflow.test.ts
```

Result: **Test Files 7 passed (7), Tests 717 passed (717), Duration 126.26s**. There was no EDQUOT error, so TMPDIR was not overridden.

The other gates:
- `npm run check:public-docs`: exit 0, no `FAIL` line.
- `npm run check:banned-claims`: exit 0, no `FAIL` line.
- `npm run typecheck`: exit 0.
- `npm run freshness`: exit 0, "All build outputs fresh: 103 committed .js file(s) match a rebuild of their sources."

Acceptance greps:
- `ciGateVerdict.length` prints `4`.
- `GITHUB_REF_NAME` in the gate .ts: 5.
- `head_branch` in the gate test: 9.
- RERUN_NEXT_STEP includes both fragments: `true true`.
- `timed_out` in the .ts: 4.
- `only failed job` in CONTRIBUTING.md: 1.
- `GITHUB_REF_NAME` in release.yml: 4; `cancelled` in release.yml: 2.
- `rerun --job` in CONTRIBUTING.md: 1; `Do not cancel a` in CONTRIBUTING.md: 1.
- `plan 46-18 (` in the disposition: 4.

## Live reads (read-only GETs against api.github.com; the token appeared in neither output)

Read 1, `GITHUB_REF_NAME=v3.1.0-rc.1`. Run after Task 1 and again after Task 2 with identical output: exit 0, and the verify check printed `LIVE1_OK`.

```
ci-passed: waiting up to 90 minutes for every test (ubuntu-latest) job of a ci.yml push run on a9de9a47f1cc549653e8ee9807d1e23078415164, including a run from the push of v3.1.0-rc.1
PASS ci-passed: test (ubuntu-latest) on a9de9a47f1cc549653e8ee9807d1e23078415164 concluded success in every counted run: 46276278011, 46271687399; run 46276278011 is from the push of v3.1.0-rc.1 [seen: run 46276278011 (push v3.1.0-rc.1, a9de9a47f1cc) completed/success; run 46271687399 (push main, a9de9a47f1cc) completed/success]
```

Read 2, `GITHUB_REF_NAME=v0.0.0-not-a-release CI_GATE_TIMEOUT_MINUTES=1`. Run after Task 1: exit 1, and the verify check printed `LIVE2_OK`. The last line is the RERUN_NEXT_STEP text as it was before Task 2.

```
ci-passed: waiting up to 1 minutes for every test (ubuntu-latest) job of a ci.yml push run on a9de9a47f1cc549653e8ee9807d1e23078415164, including a run from the push of v0.0.0-not-a-release
WAIT ci-passed (poll 1): no ci.yml run from the push of v0.0.0-not-a-release is listed yet; test (ubuntu-latest) on a9de9a47f1cc549653e8ee9807d1e23078415164 already succeeded in run 46276278011, run 46271687399 [seen: run 46276278011 (push v3.1.0-rc.1, a9de9a47f1cc) completed/success; run 46271687399 (push main, a9de9a47f1cc) completed/success]
WAIT ci-passed (poll 2): (same)
WAIT ci-passed (poll 3): (same)
FAIL ci-passed: timed out after 1 minutes; still waiting because no ci.yml run from the push of v0.0.0-not-a-release is listed yet; test (ubuntu-latest) on a9de9a47f1cc549653e8ee9807d1e23078415164 already succeeded in run 46276278011, run 46271687399
next step: nothing was staged and CI is not known to be red; the maintainer may re-run the failed jobs of this release run (CONTRIBUTING.md, Each release, step 5).
```

## Disposition rows as written

```
| WR-07 | warning | fixed | plan 46-18 (6adb02dc, 2e9ad2e2, 6e0947a0, 65016451) |
| WR-08 | warning | fixed | plan 46-18 (54fd8dde, 636672de, 6e0947a0, 65016451) |
| WR-09 | warning | fixed | plan 46-18 (54fd8dde, 636672de, 6e0947a0, 65016451) |
| IN-16 | info | fixed | plan 46-18 (636672de, 6e0947a0, 65016451) |
```

Frontmatter: the four findings are at `disposition: fixed`, and `open: 12` (was 16). `total: 25` is unchanged. `grep -c "disposition: fixed"` gives 12 and `grep -c "disposition: open"` gives 12. IN-13 stays skipped. The disposition commit `2217ebbf` is not listed in the Source cells, because it is the commit that writes them. Every listed hash was checked with `git cat-file -e`.

## Files Created/Modified

- `scripts/release-ci-gate.ts`, `.js`: CiRunSeen, CiGateRemedy, the verdict union, the GITHUB_REF_NAME check, head_branch in pollOnce and seen, the new header text (exit codes, WHY IT WAITS, WHAT COUNTS, NEXT STEP), and the new RERUN_NEXT_STEP.
- `scripts/release-ci-gate.test.ts`: TAG, head_branch in runsBody, `verdictOf` and `run` helpers, the WR-07 loop and verdict cases, the remedy table, the cancelled, timed_out and no-conclusion loop cases, and new token-check harnesses.
- `scripts/release-workflow.test.ts`: the plan 46-18 agreement describe.
- `.github/workflows/release.yml`: comments only. Changed: the header gate list, NEVER REUSE A VERSION, SECURITY SHAPE and the ci-passed block. No YAML key changed.
- `CONTRIBUTING.md`: step 2 (the tag-push check and the do-not-cancel line), the step 5 fenced line and bullets, and the Never re-tag sentence.
- `46-REVIEW-DISPOSITION.md`: the four findings marked fixed.

## Decisions Made

- The wait reason for a listed run with no ubuntu job names the run ids ("... are listed but not judged yet: run 12; each has no test (ubuntu-latest) job yet"). The tag wait also names runs that already succeeded, so the log shows the real state.
- The pass reason names every counted run and which run is from the push of the tag.
- Task 2's GREEN commit uses the `fix` type, because it corrects a wrong remedy rather than adding a feature. Task 1's GREEN uses `feat`.

## Deviations from Plan

None. The plan was executed as written. One small addition: the token check now also covers three of the new harnesses (main-push-only timeout, main-push then pass, and empty GITHUB_REF_NAME). Threat T-46-61's mitigation asks for this ("The token check runs over the new harnesses").

## Issues Encountered

None.

## Known Stubs

None.

## User Setup Required

None. No tag was pushed, no run was re-run, and no GitHub or npm setting was changed (D-03).

## Next Phase Readiness

- G-46-6b is ready for `/gsd-verify-work`. 46-UAT.md was not edited.
- End-of-phase human check: the maintainer reads CONTRIBUTING.md "Each release" steps 2 and 5 and "Never re-tag, never reuse a version", and confirms that the scoped re-run and the do-not-cancel line read correctly.

## Self-Check: PASSED

- All 7 modified files exist.
- All 7 plan commits (6adb02dc, 2e9ad2e2, 54fd8dde, 636672de, 6e0947a0, 65016451, 2217ebbf) are ancestors of HEAD.
- `git rev-list --count 044f9d43..HEAD` = 7.

---
*Phase: 46-one-command-install-and-install-migrate-docs*
*Completed: 2026-11-30*
