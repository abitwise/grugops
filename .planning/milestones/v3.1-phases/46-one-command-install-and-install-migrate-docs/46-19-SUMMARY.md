---
phase: 46-one-command-install-and-install-migrate-docs
plan: 19
subsystem: release
tags: [release-gate, github-actions, ci, typescript, vitest, contributing]

requires:
  - phase: 46-18
    provides: the tag-push check, the red-CI rule for jobs, the two next-step lines and the 46-18 agreement tests
provides:
  - the gate fails at once on a listed ci push run that completed without the ubuntu job (red for failure, startup_failure or no conclusion; re-run step otherwise)
  - a fail-closed assertion before the pass in place of the unreachable no-counted-job wait
  - one list of re-run conclusions and a remedy for each, the same in the gate header, release.yml and CONTRIBUTING.md
  - the IN-19 header note, the IN-20 rule-carrying test and the IN-21 check before tagging
affects: [release, contributing, phase-46-verification]

actuals:
  tokens: 16800
  tasks: 3
  commits: 7
plan_head_before: 048d867d24a9b23c40bbf81f7567bad8cdfc6504
plan_head_after: 7ab5ef70759c24d214eba7944f0d80e7b536be07

tech-stack:
  added: []
  patterns:
    - "Run-level state is judged only for a run with no counted job; a run with a green ubuntu job passes whatever the run-level conclusion"
    - "Unreachable verdict branches become fail-closed assertions that main()'s catch turns into FAIL plus RERUN_NEXT_STEP"

key-files:
  created:
    - .planning/phases/46-one-command-install-and-install-migrate-docs/46-19-SUMMARY.md
  modified:
    - scripts/release-ci-gate.ts
    - scripts/release-ci-gate.js
    - scripts/release-ci-gate.test.ts
    - scripts/release-workflow.test.ts
    - .github/workflows/release.yml
    - CONTRIBUTING.md
    - .planning/phases/46-one-command-install-and-install-migrate-docs/46-REVIEW-DISPOSITION.md

key-decisions:
  - "Two red sets: a counted job is red for failure, timed_out or no conclusion; a completed run with no counted job is red for failure, startup_failure or no conclusion (WR-10)"
  - "A null run status counts as not completed and keeps the wait; a status or conclusion of any other non-string type is a response the gate cannot read"
  - "IN-17 kept as a fail-closed assertion before the pass, not deleted, because this is a release gate"
  - "Per-conclusion remedies live inside RERUN_NEXT_STEP; the remedy enum stays red | rerun"

patterns-established:
  - "Agreement describe per plan: joined, lower-cased, backtick-free text of the header, release.yml and CONTRIBUTING.md checked against the same phrases"

requirements-completed: [INST-07]

coverage:
  - id: D1
    description: "A ci push run on the tagged commit that completed without the ubuntu job fails the gate at once: red for failure, startup_failure or no conclusion, the re-run step otherwise; only an unfinished run waits"
    requirement: INST-07
    verification:
      - kind: unit
        ref: "scripts/release-ci-gate.test.ts#V1-V9 and L1-L5"
        status: pass
      - kind: other
        ref: "node -e direct ciGateVerdict probe (green tag run + startup_failure run) prints 'fail red'"
        status: pass
      - kind: integration
        ref: "live read-only GitHub API read for a9de9a47 with GITHUB_REF_NAME=v3.1.0-rc.1 prints PASS naming 46276278011 and 46271687399"
        status: pass
    human_judgment: false
  - id: D2
    description: "ciGateVerdict holds no unreachable wait: a fail-closed assertion before the pass (IN-17)"
    requirement: INST-07
    verification:
      - kind: unit
        ref: "scripts/release-ci-gate.test.ts (full file, 122 tests)"
        status: pass
      - kind: other
        ref: "grep -cF '(a guard)' scripts/release-ci-gate.ts prints 0"
        status: pass
    human_judgment: false
  - id: D3
    description: "Neutral FAIL reason and RERUN_NEXT_STEP with a working remedy per conclusion (IN-18); IN-19 header note"
    requirement: INST-07
    verification:
      - kind: unit
        ref: "scripts/release-ci-gate.test.ts#exports two one-line next steps; job-level and V4 run-level remedy tables"
        status: pass
    human_judgment: false
  - id: D4
    description: "release.yml and CONTRIBUTING.md give the same list, remedies and run-level rule as the header; CONTRIBUTING step 2 names the check before tagging (WR-10, IN-18, IN-20, IN-21)"
    requirement: INST-07
    verification:
      - kind: unit
        ref: "scripts/release-workflow.test.ts#plan 46-19 agreement describe"
        status: pass
    human_judgment: true
    rationale: "The plan's human-check: the maintainer reads CONTRIBUTING.md Each release steps 2 and 5 and confirms the run-level rule, the check before tagging and the four per-conclusion first steps read correctly; the tests hold only the phrases, not the wording"
  - id: D5
    description: "46-REVIEW-DISPOSITION.md marks WR-10 and IN-17 to IN-21 fixed with plan 46-19's commits; open 12"
    verification:
      - kind: other
        ref: "the plan's disposition verify command prints 'disposition OK'"
        status: pass
    human_judgment: false

duration: 10min
completed: 2026-11-30
status: complete
---

# Phase 46 Plan 19: Run-level ci check and one re-run list Summary

**The release gate now reads each ci run's status and conclusion and fails at once on a run that completed without `test (ubuntu-latest)` (red for `failure`, `startup_failure` or no conclusion), replaces the unreachable wait with a fail-closed assertion, and gives one list of re-run conclusions with a working remedy for each in the gate, release.yml and CONTRIBUTING.md.**

## Performance

- **Duration:** about 10 min
- **Started:** 2026-11-30T15:46:46Z
- **Completed:** 2026-11-30T15:56:30Z
- **Tasks:** 3
- **Files modified:** 7

## Accomplishments

- WR-10: `CiRunSeen` gained `status` and `conclusion` (string or null, validated in `pollOnce`). `ciGateVerdict` fails at once on a listed push run that completed without a counted job, naming the run and its conclusion, and red wins across jobs and runs. Only a run that has not completed (null status included) keeps the wait. The real rc.1 runs, which completed `failure` at the run level because of the windows leg, still pass.
- IN-17: the "no counted job at all" wait is gone; one fail-closed assertion before the pass throws, and `main()`'s catch turns it into a FAIL line and RERUN_NEXT_STEP.
- IN-18: a re-run FAIL reason ends with "not red CI by the gate's rule". RERUN_NEXT_STEP now gives: re-run a cancelled or stale ci run first, approve an action_required one first, and for skipped or any other conclusion the fix ships as the next version. The header, release.yml and CONTRIBUTING.md carry one list: `cancelled`, `stale`, `action_required`, `skipped` or any other conclusion that is not red CI.
- IN-19: header note that a branch with the same name as the tag also satisfies the tag-push check (no code change, the maintainer's UAT test 9 choice).
- IN-20: the release.yml cancelled-job test asserts "any other failure staged nothing, including a cancelled ci job".
- IN-21: CONTRIBUTING step 2 says every ci push run on the commit counts, branch runs included, and to check with `gh run list --workflow ci.yml --commit <sha> --event push` before tagging.

## Task Commits

1. **Task 1 (tracer): run-level check (WR-10, IN-17)** - `66a49bfd` (test, RED), `f22395be` (fix, GREEN)
2. **Task 2: one list and remedies (IN-18, IN-19)** - `fbd21923` (test, RED), `270b0dad` (fix, GREEN)
3. **Task 3: docs agreement, IN-20, IN-21, disposition** - `e854ff87` (test, RED), `13d501ff` (docs), `7ab5ef70` (disposition)

### Commits grouped by finding

- **WR-10:** 66a49bfd, f22395be, e854ff87, 13d501ff
- **IN-17:** f22395be
- **IN-18:** fbd21923, 270b0dad, e854ff87, 13d501ff
- **IN-19:** 270b0dad
- **IN-20:** e854ff87
- **IN-21:** e854ff87, 13d501ff

## Red and green runs

### Task 1

- RED (`npx vitest run scripts/release-ci-gate.test.ts` against HEAD's build): **19 failed | 103 passed (122)**. Failing, each on an assertion: V1, V2, V3, all ten V4 rows, V6, V7, L1, L2, and both L3 rows (status, conclusion). The predicted list exactly. V5, V8, V9, L4, L5 and every existing case passed. Sample messages: `expected { verdict: 'wait', ... } to match object { verdict: 'fail', remedy: 'red' }`; L1/L2 `expected [ 30000, 30000, ... (176) ] to deeply equal []` (the 90-minute hold); L3 `expected +0 to be 1` (HEAD ignored the bad field and passed).
- GREEN: `npm run build && npx vitest run scripts/release-ci-gate.test.ts` **122 passed (122)**; `npm run typecheck` exit 0.
- Direct probe: `ciGateVerdict` for a green tag-push run 11 next to run 12 completed `startup_failure` with no job prints **`fail red`** (HEAD printed `wait -`).
- Tracer gate (interactive, end-of-phase, automated-only verify): re-ran verify, all green; expanded to Task 2.

### Task 2

- RED (against Task 1's build): **14 failed | 108 passed (122)**: the constants case (`... to contain 'approve that ci run first'`), the six job-level rerun rows (cancelled, skipped, stale, action_required, neutral, startup_failure) and the seven V4 rerun rows (cancelled, skipped, stale, action_required, neutral, timed_out, success). Red rows passed, as predicted.
- GREEN: `npx vitest run scripts/release-ci-gate.test.ts scripts/release-workflow.test.ts` **177 passed (177)**; typecheck exit 0.
- Probe `RERUN_NEXT_STEP.includes(...)` for the three remedies prints `true true true` (HEAD: `true false false`).

### Task 3

- RED (`npx vitest run scripts/release-workflow.test.ts` against Task 2's tree): **11 failed | 64 passed (75)**. Failing: all six release.yml rows of the new describe; CONTRIBUTING.md's one-list, "not red ci by the gate's rule", startup_failure/at-once, IN-21 and "cancelled or skipped" rows. Passing as predicted: every gate-header row, release.yml's IN-20 row, and CONTRIBUTING.md's "re-run that ci run first", "approve that ci run first" and "a re-run will not change it" rows (through the quoted next-step line).
- GREEN: `npm run build && npx vitest run scripts/release-workflow.test.ts scripts/release-ci-gate.test.ts` **197 passed (197)**.
- Sweep (`grep -rlE "CONTRIBUTING\.md|release\.yml|release-ci-gate" --include='*.test.ts' scripts install`): the same seven files as 46-18: install/mode-census.test.ts, scripts/check-banned-claims.test.ts, scripts/check-foundation-guards.test.ts, scripts/check-public-docs-vocabulary.test.ts, scripts/install-docs.test.ts, scripts/release-ci-gate.test.ts, scripts/release-workflow.test.ts. **7 files, 762 tests passed**, 105 s. No EDQUOT.
- `npm run check:public-docs` and `npm run check:banned-claims`: both `ALL CHECKS PASSED`, exit 0. `npm run typecheck` exit 0. `npm run freshness`: "All build outputs fresh: 103 committed .js file(s) match a rebuild of their sources."

## Live read (read-only GET, token absent from output)

Run after Task 1 and again after Task 2, both times identical:

```text
ci-passed: waiting up to 90 minutes for every test (ubuntu-latest) job of a ci.yml push run on a9de9a47f1cc549653e8ee9807d1e23078415164, including a run from the push of v3.1.0-rc.1
PASS ci-passed: test (ubuntu-latest) on a9de9a47f1cc549653e8ee9807d1e23078415164 concluded success in every counted run: 46276278011, 46271687399; run 46276278011 is from the push of v3.1.0-rc.1 [seen: run 46276278011 (push v3.1.0-rc.1, a9de9a47f1cc) completed/success; run 46271687399 (push main, a9de9a47f1cc) completed/success]
```

The token grep over the output found nothing.

## Disposition rows as written

```text
| WR-10 | warning | fixed | plan 46-19 (66a49bfd, f22395be, e854ff87, 13d501ff) |
| IN-17 | info | fixed | plan 46-19 (f22395be) |
| IN-18 | info | fixed | plan 46-19 (fbd21923, 270b0dad, e854ff87, 13d501ff) |
| IN-19 | info | fixed | plan 46-19 (270b0dad); header note only, the maintainer's UAT test 9 choice |
| IN-20 | info | fixed | plan 46-19 (e854ff87) |
| IN-21 | info | fixed | plan 46-19 (e854ff87, 13d501ff) |
```

Frontmatter: 18 `disposition: fixed`, 12 `disposition: open`, `open: 12`, `total: 31`. The plan's disposition verify printed `disposition OK`.

## Files Created/Modified

- `scripts/release-ci-gate.ts` / `.js` - run status and conclusion, RED_RUN_CONCLUSIONS, at-once fail, assertion, neutral reason, new RERUN_NEXT_STEP, header (exit 1, WHY IT WAITS note, WHAT COUNTS, NEXT STEP)
- `scripts/release-ci-gate.test.ts` - V1-V9, L1-L5, run-level fields in helpers, remedy-reason checks, new fragments
- `scripts/release-workflow.test.ts` - plan 46-19 agreement describe; IN-20 assertion
- `.github/workflows/release.yml` - comments only: at-once fail, one list, remedies, run-level red rule
- `CONTRIBUTING.md` - step 2 run-level rule and check before tagging; step 5 quoted line, Red CI bullet, four per-conclusion sub-bullets
- `46-REVIEW-DISPOSITION.md` - six findings fixed

## Decisions Made

- The run-level reason reads `run <id> completed <conclusion> without a test (ubuntu-latest) job`, under the same `test (ubuntu-latest) on <sha>:` prefix the job-level reason uses, so a combined fail names jobs and runs in one line.
- `seen()` shows a jobless run as `no test (ubuntu-latest) job, run <state>` (for example `run completed/startup_failure` or `run no status`).
- CONTRIBUTING step 2's listing command adds `--event push`, as the plan's step-2 wording gives; the agreement test checks the prefix `gh run list --workflow ci.yml --commit`.

## Deviations from Plan

None - plan executed exactly as written.

## Issues Encountered

None.

## Known Stubs

None.

## Threat Flags

None. The run status and conclusion reads are inside the plan's threat model (T-46-62 to T-46-71). No tag was pushed, no run re-run, no setting changed (D-03); the only network calls were the read-only GETs of the live read.

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

All 19 plans of phase 46 have summaries. The maintainer's end-of-phase human check: read CONTRIBUTING.md "Each release" steps 2 and 5 and confirm the run-level rule, the check before tagging and the four per-conclusion first steps read correctly. /gsd-verify-work records the G-46-9 resolution in 46-UAT.md.

## Self-Check: PASSED

- All seven modified files exist.
- Commits 66a49bfd, f22395be, fbd21923, 270b0dad, e854ff87, 13d501ff and 7ab5ef70 are ancestors of HEAD.
- Measured `git rev-list --count 048d867d..HEAD` = 7.

---
*Phase: 46-one-command-install-and-install-migrate-docs*
*Completed: 2026-11-30*
