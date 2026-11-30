---
phase: 46-one-command-install-and-install-migrate-docs
reviewed: 2026-11-30T21:50:36Z
depth: standard
files_reviewed: 5
files_reviewed_list:
  - CONTRIBUTING.md
  - scripts/release-ci-gate.js
  - scripts/release-ci-gate.test.ts
  - scripts/release-ci-gate.ts
  - scripts/release-workflow.test.ts
findings:
  critical: 0
  warning: 0
  info: 3
  total: 3
status: issues_found
---

# Phase 46: Code Review Report (incremental re-review after gap closure 46-21)

**Reviewed:** 2026-11-30T21:50:36Z
**Depth:** standard
**Files Reviewed:** 5
**Status:** issues_found

## Narrative Findings (AI reviewer)

## Summary

This is an incremental re-review of `git diff 0a39da70..HEAD` on the five files of plan 46-21, which set out to close the prior review's WR-13, IN-26, IN-27 and IN-28. I read each diff hunk and the code around it: `ciGateVerdict` and `pollOnce` in `scripts/release-ci-gate.ts`, `jobBlock` and `ubuntuTestJobName` in `scripts/release-workflow.test.ts`, the `test` and `packed-install` jobs of `.github/workflows/ci.yml`, and step 2 of "Each release" in CONTRIBUTING.md.

What was run:
- `npm run freshness`: all 103 committed `.js` files match a rebuild of their sources, `scripts/release-ci-gate.js` included. The `.js` diff matches the `.ts` diff.
- `npx vitest run scripts/release-ci-gate.test.ts scripts/release-workflow.test.ts`: 217 tests pass. The full suite was not run.
- The new jq filter in CONTRIBUTING.md step 2 was run with `jq` on four sample `gh run view` objects: a queued jobless run, a run that completed `startup_failure` with no jobs, an in-progress run whose ubuntu job failed, and a run that completed `failure` with a green ubuntu job. It prints `run 1 (main) queued/: test (ubuntu-latest) missing`, `run 2 (v3) completed/startup_failure: test (ubuntu-latest) missing`, `run 3 (main) in_progress/: test (ubuntu-latest) completed/failure` and `run 4 (main) completed/failure: test (ubuntu-latest) completed/success`. The queued and the startup-failure cases now print different lines. `gh run view --help` lists `status` and `conclusion` as valid `--json` fields.

There are no blockers and no warnings. All four prior findings are closed (see below). There are three new info items. The 46-21 test change adds a second copy of the `flatOf` helper that IN-25 had cut down to one. The "fails every run today" claim that IN-28 removed from CONTRIBUTING.md is still in the gate header and in release.yml. The new step-2 test pins only some of the four meanings that WR-13 added.

### Status of the prior findings

- **WR-13, fixed.** The check now asks for `status,conclusion` and prints `\(.status)/\(.conclusion)` for the run before the ubuntu job's state (`CONTRIBUTING.md:161-163`). The four bullets (`:166-174`) cover every combination the output can show: ubuntu job `completed/success` means ready; run not completed with the job unfinished or `missing` means the gate waits; job completed with another conclusion means fail, re-run once the run has completed (so `gh run rerun` is not run on a run still in progress); run completed with the job `missing` means fail, re-run. Each bullet matches what `ciGateVerdict` does (checks 1, 2 and 4). The contradictory "Every run must show ... / A run still queued or in progress is fine" pair is gone, and a test asserts that (`release-workflow.test.ts:699-704`).
- **IN-26, fixed.** `listedJobs` (`release-ci-gate.ts:289`) checks whether any observation has the run's id. `pollOnce` (`:453-467`) records every job of every listed run, from the latest attempt, with no filter on job name, so the check is sound. ci.yml also has a `packed-install` job, so any run that started lists jobs and gets the hint, and a run that listed none does not. V1 to V4 and L-tests for the startup-failure and cancelled runs now assert no hint. V10, V11 and L6 assert the full `it listed other jobs; ...` text, and V12 checks a mixed pair item by item.
- **IN-27, fixed.** `ubuntuTestJobName` returns null when any line of the test job's block matches `^\s*(exclude|include):` (`release-workflow.test.ts:94`). The real ci.yml has neither, so the agreement test still passes. A matching step key also gives null, which fails closed, and the doc comment says so. A planted-input test covers both keys.
- **IN-28, fixed in CONTRIBUTING.md.** Step 2 now gives the lasting reason: "A run's own conclusion includes the `test (windows-latest)` leg, which the gate ignores". The "for every run today" text is gone, and a test asserts both. The same time-bound claim is still in two other files; see IN-30.

## Info

### IN-29: Plan 46-21 adds a second copy of `flatOf`, which IN-25 had cut down to one

**File:** `scripts/release-workflow.test.ts:643`, `:673`
**Issue:** IN-25 moved the shared text helpers (`CONTRIBUTING`, `GATE`, `joined`) to module scope so that only one copy of each was left. The new describe block for WR-13 and IN-28 defines `flatOf` again, word for word the same as the one in the 46-20 describe block at `:643`. At the base commit the file had one `const flatOf`; it now has two. If one copy changes (for example, to also drop `*` or fold quotes), the two blocks will flatten CONTRIBUTING.md differently and their assertions will disagree without either test failing.
**Fix:** Move `flatOf` to module scope next to `joined` (`:39`) and delete both local copies:
```ts
/** The joined text, lower-cased, with every backtick removed. */
const flatOf = (text: string): string => joined(text).toLowerCase().replaceAll("`", "");
```

### IN-30: The "fails every run today" claim that IN-28 removed from CONTRIBUTING.md is still in the gate header and in release.yml

**File:** `scripts/release-ci-gate.ts:36-40`; also `.github/workflows/release.yml:129` (not in this review's file list)
**Issue:** IN-28 said that a claim tied to today's red windows leg becomes false without anything flagging it when CAP-02 or HOST-02 fixes that leg. Plan 46-21 fixed that sentence in CONTRIBUTING.md only. The gate header still says "Every `ci` run on main concludes `failure` today ... A gate on the run's conclusion would refuse every release". release.yml still says the windows leg "fails every run today". Both become false at the same moment as the CONTRIBUTING.md sentence did. The design they explain (gate on the ubuntu job, ignore the windows leg) stays right either way.
**Fix:** Give the lasting reason in both places, as CONTRIBUTING.md now does. For example, in the gate header: "A run's own conclusion includes the `test (windows-latest)` leg, which is outside phase 46's scope (CAP-02, HOST-02) and failed every run when this gate was written; a gate on the run's conclusion would tie every release to that leg." Make release.yml:129 say the same. Optionally extend the IN-28 test to assert that none of the three files contains "every run today".

### IN-31: The step-2 "what each line means" test pins only two of the four meanings

**File:** `scripts/release-workflow.test.ts:689-694`
**Issue:** The test asserts the lead sentence, "check again before you tag if you can" (bullet 2) and "the run is completed and its ubuntu job shows missing" (bullet 4). Bullet 1 ("that run is ready, whatever its own conclusion") and bullet 3 ("Once the run is `completed`, re-run it") are not asserted. Bullet 3 holds the part of the WR-13 fix that stops a maintainer from running `gh run rerun` on a run that is still in progress, and bullet 1 is what tells a maintainer that a run-level `failure` with a green ubuntu job is fine. A later edit could drop either one and every test would still pass.
**Fix:** Add the two phrases to the same test:
```ts
expect(flat).toContain("that run is ready, whatever its own conclusion");
expect(flat).toContain("once the run is completed, re-run it");
```

---

_Reviewed: 2026-11-30T21:50:36Z_
_Reviewer: Claude (gsd-code-reviewer)_
_Depth: standard_
