---
title: Make the CI `test (windows-latest)` job green, or decide to drop it
created: 2026-12-15
severity: major
area: .github/workflows/ci.yml, install/*.test.ts, scripts/runnable-ref/*
found_during: phase 48 release runs (48-11, 48-12)
audit_acknowledged:
  milestone: v3.1
  at: 2026-12-15
resolves_phase: 50
completed: 2026-12-22
status: completed
---

## What

On `main` at the 3.1.0 commit f35dd658, ci run 49498084134's `test (windows-latest)` failed 1097 of 15885 tests in 46 of 166 test files (log: 48-11 scratch `ci-310-main-windows.log`). The rc.3 run failed 1104. The tag-push run 49508277056 also failed on this job only. Every `ci` push run on `main` listed by `gh run list` since 2026-07-15 ended `failure` except five green runs on 2026-09-24 to 2026-09-28; whether all of those failures were this job is `UNKNOWN - verify`.

The release gate counts only `test (ubuntu-latest)`, and the Windows install jobs (`packed-install / install (windows-latest)`, `windows-npx-cmd`) passed, so 3.1.0 shipped. The sample failure the 48-11 executor read expected a POSIX path and got a Windows path; most failures are in the install suites and `scripts/runnable-ref/*`.

Context: in phase 45 UAT test 5 the maintainer said "currently skipping windows support, i will add it later." Related: `windows-graft-check-45-06.md`.

## Decide, then do

- Fix the path assumptions in the failing suites so the job goes green, or
- record why the job stays red (and consider marking it non-blocking or removing it) so a red `main` stops hiding new failures.

## Closed

Closed by Phase 50 (decided in 50-CONTEXT.md D-01 and D-14: made green and blocking, not dropped). ci push run 51058299991 on `main` (head a0718dc7) concluded success with `test (windows-latest)` (job 157647743100) and `test (ubuntu-latest)` (job 157647742662) both success; Windows 15867 passed, 0 failed, 778 skipped, each Windows-only skip named with its triage id in `.planning/phases/50-windows-ci-green/50-TRIAGE.md`. The release gate requires the Windows leg since plan 50-11.
