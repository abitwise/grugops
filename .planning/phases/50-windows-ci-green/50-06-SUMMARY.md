---
phase: 50-windows-ci-green
plan: 06
subsystem: tooling
tags: [windows, homedir, userprofile, fs-watch, board-dashboard, node-path, timeouts, vitest, triage]
status: complete

requires:
  - phase: 50-04
    provides: "the USERPROFILE/C3 pattern and the per-row rules"
  - phase: 50-05
    provides: "the probe loop, 50-probe-report.mjs and the runnable-ref rows"
provides:
  - "every top-level scripts/ and hooks/ file red in re-measure 50865812523 passes on windows-latest: probe 50899742524"
  - "the research Open Question 5 answer, measured on the runner (diag probe 50896881288)"
  - "the board-dashboard test seam fires on the first event after every arming (W50-T029)"
  - "two platform skips with rows: W50-T191 (a root of `/`) and W50-T192 (`|` in a folder name)"
affects: [50-07, 50-08, 50-09, 50-12, windows-ci, board-dashboard]

actuals:
  tokens: 11268   # chars/4 over the realized diff aa6616ab..bf526eba (45072 chars, 13 files)
  tasks: 2
  commits: 4
plan_head_before: aa6616ab14efc105e9d7bb3aeb347ac5fc59d97e
plan_head_after: bf526ebaf07bcb14d8f49df3bb972d560cfb9d47

tech-stack:
  added: []
  patterns:
    - "an undeterminable home on every OS: HOME and USERPROFILE both name a missing path, and a PREMISE reads the child's os.homedir() and USERPROFILE"
    - "a Windows platform question is answered with a scratch diagnostic test on a win/50-* branch that never reaches main"
    - "a timeout over a sync spawn is the slowest measured windows-latest run plus a half, with the numbers and run ids at the site"

key-files:
  created:
    - .planning/phases/50-windows-ci-green/50-06-SUMMARY.md
  modified:
    - scripts/board-dashboard.ts
    - scripts/board-dashboard.js
    - scripts/board-watch.test.ts
    - scripts/board-watch-live.test.ts
    - hooks/admission-guard.test.ts
    - scripts/admission-server.test.ts
    - scripts/context-io.test.ts
    - scripts/upstream-model.test.ts
    - scripts/claim.test.ts
    - scripts/check-role-rules.test.ts
    - scripts/skills-kit-text.test.ts
    - scripts/validate-read-sites.test.ts
    - .planning/phases/50-windows-ci-green/50-TRIAGE.md

key-decisions:
  - "Open Question 5: no undeterminable-home skip. With HOME alone os.homedir() answers the runner profile; with HOME and USERPROFILE both /nonexistent the home is undeterminable on windows-latest (diag probe 50896881288), so the three cases set both"
  - "The board-dashboard FORCE_WATCH_ERROR seam fires on the first event after every arming, not once per process: on Windows arming the child watches gives the parent watch events, which spent the one-shot seam (W50-T029). Production sets no seam"
  - "check-role-rules shared-clone bounds are 460 s and 240 s, the slowest windows-latest run (304 s, 156 s) plus a half; Linux takes 27 s and 14 s, and each Windows run finished, so it is work, not a hang"
  - "Two platform skips: a root of `/` has no win32 meaning (W50-T191), and Windows refuses `|` in a file name with no NTFS-legal character that cell() escapes (W50-T192)"

requirements-completed: [WIN-01]

coverage:
  - id: D1
    description: "the undeterminable-home cases build their premise on every OS (USERPROFILE beside HOME)"
    requirement: WIN-01
    verification:
      - kind: integration
        ref: "hooks/admission-guard.test.ts#deny: a finding under an undeterminable home with no project variable, because no root can be named (plan 41-13)"
        status: pass
      - kind: integration
        ref: "windows-probe 50899742524: admission-guard 85 passed, admission-server 50 passed, context-io 761 passed, 0 failed"
        status: pass
    human_judgment: false
  - id: D2
    description: "a forced board watch stays dead for the whole run on every platform, so the POLL case measures the poll"
    requirement: WIN-01
    verification:
      - kind: unit
        ref: "scripts/board-watch.test.ts#throws on the first event after EVERY arming, so a forced directory never delivers an event (Phase 50, W50-T029)"
        status: pass
      - kind: integration
        ref: "windows-probe 50899742524: scripts/board-watch-live.test.ts 6 passed, 0 failed"
        status: pass
    human_judgment: false
  - id: D3
    description: "every top-level scripts/ and hooks/ file red in the re-measure passes on windows-latest, each remaining skip triaged"
    requirement: WIN-01
    verification:
      - kind: other
        ref: "node 50-probe-report.mjs --files <the eleven probed files> .tmp-build/w50/scripts-1/vitest-report.json (exit 0); --skipped-not-in remeasure-06 --triage 50-TRIAGE.md (exit 0)"
        status: pass
    human_judgment: false

duration: 32min
completed: 2026-12-21
---

# Phase 50 Plan 06: Top-level scripts and hooks reds green on windows-latest Summary

**All 18 top-level scripts/ and hooks/ reds of the re-measure are fixed at their cause, with two platform skips.** The work was:
- the undeterminable-home cases set USERPROFILE beside HOME (C3). A probe on the runner answered research Open Question 5, so no skip was needed;
- the board dashboard's test seam now fires on the first event after every arming. On Windows, arming the child watches spent the old one-shot seam;
- POSIX-literal roots and `/`-typed expected paths are now built with node:path;
- the check-role-rules shared-clone timeouts now come from measured windows-latest durations.

All nine files pass on windows-latest in probe 50899742524.

## Performance

- **Duration:** about 32 min (20:48Z to 21:20Z)
- **Started:** 2026-12-21T20:48:39Z
- **Completed:** 2026-12-21T21:20:15Z
- **Tasks:** 2
- **Files modified:** 13 (11 code or test files, the built board-dashboard.js and 50-TRIAGE.md)

## Accomplishments

- **Re-measure.** The latest ci run on win/50-install is 50865812523 (344f36a6, completed). It shows 18 reds in nine top-level files: admission-guard 1, admission-server 1, board-watch-live 1, check-role-rules 1, claim 1, context-io 4, skills-kit-text 1, upstream-model 5 and validate-read-sites 3. Its run id is on every one of those rows.
- **Diag probe 50896881288** ran a scratch test on win/50-scripts-diag (266b70a7, never on main):
  - Open Question 5: with HOME alone, os.homedir() answers `C:\Users\runneradmin`. With HOME and USERPROFILE both `/nonexistent`, it answers `/nonexistent`, which resolves to `D:\nonexistent` and is missing. With both blank, it throws `ERR_SYSTEM_ERROR`. With both deleted, it falls back to the profile.
  - The board watch: arming the watches on `tickets` and `archive` gave the `memory-bank/plans` watch a `change tickets` and a `change archive` event. Linux reports neither.
- **Task 1, per site:**
  - Undeterminable home (W50-T001, W50-T028, W50-T032): `UNDETERMINABLE_HOME` sets HOME and USERPROFILE. A PREMISE reads the child's os.homedir() and USERPROFILE.
  - Board seam (W50-T029): `board-dashboard.ts` drops `forcedAlreadyFired`, so a forced directory throws on the first event of each armed handle. The re-arm still succeeds and still clears the record (D-14, WR-06).
  - upstream-model (W50-T046): `ROOT = resolve("/", "r", "product")`, and every verdict is kept.
  - context-io (W50-T032): the isWithin case is built with node:path, with the drive root as the root that ends in the separator. The readTaskNoteRefs boundary is `parse(realpathSync(outside)).root`. The root-of-`/` case skips on win32 (W50-T191).
  - claim (W50-T031): `a|b c` skips on win32 (W50-T192). Windows refuses every character cell() escapes, so no second case can run everywhere.
  - skills-kit-text (W50-T042): the expected paths are joined by node:path.
  - validate-read-sites (W50-T047): PATH_ERROR accepts `\` on win32.
  - check-role-rules (W50-T030): the bounds are 460 s and 240 s, with the measured numbers and run ids at the site.
- **Task 2.** Probe 50899742524 (win/50-scripts, 6c656d17) covered the nine red files plus board-watch and board-dashboard, and 0 failed in every file. The shared-clone cases took 188 s and 93 s. The only tests skipped there and not in the re-measure are W50-T191 and W50-T192, both listed under `## Windows-only skips by name`.

## Task Commits

1. **Task 1 RED:** `4aabf00f` (test): the undeterminable-home cases assert USERPROFILE in the child
2. **Task 1 RED:** `6dac0563` (test): a forced board watch throws on the first event after every arming
3. **Task 1 GREEN:** `6c656d17` (fix): every top-level scripts and hooks red at its cause, and the triage rows
4. **Task 2 record:** `bf526eba` (docs): probe ids on every row, the Open Question 5 answer

## TDD Gate Compliance

| Task | RED | GREEN | RED evidence |
|---|---|---|---|
| 1 (home) | 4aabf00f | 6c656d17 | `RED_EVIDENCE_OK` (`.gsd/tdd-evidence/50-06/task1-red-home.json`) |
| 1 (seam) | 6dac0563 | 6c656d17 | `RED_EVIDENCE_OK` (`.gsd/tdd-evidence/50-06/task1-red-seam.json`) |

- **Home:** all three targets ran and failed on their first planned PREMISE assertion: `USERPROFILE ... expected null to be '/nonexistent'`. This is not a load or fixture fault.
- **Seam:** the target ran, and its PREMISE passed: the poll tick re-armed the forced directory. It then failed on the planned assertion: the re-armed watcher was still live (`expected false to be true`).
- These changes have no Linux-reproducible RED: the node:path roots, the expected-path spellings, the timeouts and the two skips. Their RED is the Windows red named by test in re-measure 50865812523, and their GREEN is probe 50899742524.
- No REFACTOR commit.

## Files Created/Modified

- `scripts/board-dashboard.ts` / `.js`: the FORCE_WATCH_ERROR seam fires on every arming's first event, with a dated docblock paragraph
- `scripts/board-watch.test.ts`: the new seam case
- `scripts/board-watch-live.test.ts`: the startLive docblock names the new seam behavior
- `hooks/admission-guard.test.ts`, `scripts/admission-server.test.ts`, `scripts/context-io.test.ts`: `UNDETERMINABLE_HOME`, `childHome` and the PREMISE
- `scripts/context-io.test.ts`: the isWithin and readTaskNoteRefs roots by node:path, and the W50-T191 skip
- `scripts/upstream-model.test.ts`: the host-built ROOT
- `scripts/claim.test.ts`: the W50-T192 skip
- `scripts/check-role-rules.test.ts`: `TIMEOUT_TWO_DISPOSITION_RUNS_MS` and `TIMEOUT_ONE_DISPOSITION_RUN_MS`
- `scripts/skills-kit-text.test.ts`, `scripts/validate-read-sites.test.ts`: the host spelling on the expected side
- `.planning/phases/50-windows-ci-green/50-TRIAGE.md`: kind, cause, outcome, re-measure and probe ids on nine file rows; new rows W50-T191 and W50-T192; two named skips; two research flags

## Decisions Made

See `key-decisions`. No D-07 stop arose. The board seam change is in shipped code, but it changes only a test-only environment seam that production never sets. The two skips are platform skips.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 3 - Blocking] Four red files the plan did not name**
- **Found during:** Task 1 (the re-measure)
- **Issue:** admission-server, board-watch-live, skills-kit-text and validate-read-sites were red too. The plan covered them only as "each other top-level scripts or hooks row".
- **Fix:** each was fixed at its cause under the per-row rules, and each joined the probe.
- **Commit:** 6c656d17

**2. [Rule 1 - Bug, test seam in shipped code] board-dashboard FORCE_WATCH_ERROR fired once per process**
- **Found during:** Task 1 (W50-T029, cause measured in diag probe 50896881288)
- **Issue:** on Windows the seam was spent at start-up by events from arming child watches. A case meant to run with every watch dead measured the event path instead (263 ms). It was red in three ci runs.
- **Fix:** the seam fires on the first event after every arming. The new unit case covers it.
- **Files modified:** scripts/board-dashboard.ts, scripts/board-dashboard.js, scripts/board-watch.test.ts
- **Commit:** 6dac0563 (RED), 6c656d17 (GREEN)

**3. [Rule 1 - Bug] The sibling shared-clone case's 120 s bound**
- **Found during:** Task 1 (C7)
- **Issue:** the plan named one timed-out case. The one-run case beside it was red at 156 s in ci 50820554146, and green at 114 s and 88 s in the other runs.
- **Fix:** its bound is 240 s, from its measured runs.
- **Commit:** 6c656d17

**4. [Rule 3 - Blocking] A scratch diag branch**
- **Found during:** Task 1 (Open Question 5 and W50-T029)
- **Issue:** the plan's Task 2 probe could not show the watch events, the blank-env answer or the deleted-env answer.
- **Fix:** one scratch commit 266b70a7 on `win/50-scripts-diag` (D-12: a win/50-* branch, pushed forward only), built with a temporary index so main and the working tree never held it. Its push started one full ci run, the accepted cost of a win/50-* push.

---

**Total deviations:** 4 (2 bugs, 2 blocking).
**Impact on plan:** scope stayed in top-level scripts/ and hooks/. The one change in shipped code is the board-dashboard test seam.

## Issues Encountered

- I wrongly ran `source` on a markdown reference file, and the shell hung. I stopped it, and nothing was written.
- `git diff aa6616ab..HEAD` adds no backslash rewrite of a value under test and no long-TEMP workaround, and it touches no CRLF case (D-15).

## Deferred Issues

- The skip-site rows of top-level scripts/ (W50-T109 to W50-T119, W50-T167 to W50-T174) stay with plans 50-07 to 50-09, as planned.
- `win/50-scripts-diag` is left on the remote for plan 50-12 to delete with the other win/50-* branches.

## Verification

- Local (Linux, TMPDIR on /var/tmp, one vitest at a time):
  - `npm run build`, `npm run freshness` (111 fresh) and `npm run typecheck`: pass.
  - claim, upstream-model, context-io, admission-guard, admission-server, skills-kit-text and validate-read-sites: 1513 passed, 1 skipped (the existing HAS_RUBY site).
  - check-role-rules: 100 passed, with the shared-clone cases at 27 s and 14 s.
  - The four board files: 358 passed.
  - check-platform-shapes, check-foundation-guards and test-skip-integrity: 419 passed.
- Windows:
  - `node 50-probe-report.mjs --files scripts/claim.test.ts,scripts/upstream-model.test.ts,scripts/context-io.test.ts,scripts/check-role-rules.test.ts,hooks/admission-guard.test.ts .tmp-build/w50/scripts-1/vitest-report.json`: exit 0.
  - The same with all eleven probed files: exit 0.
  - `--skipped-not-in` against the re-measure with `--triage`: exit 0.
- `git ls-remote --heads origin 'win/50-*'` lists only win/50-bounded, win/50-install, win/50-paths, win/50-runnables, win/50-scripts and win/50-scripts-diag.

## User Setup Required

None.

## Next Phase Readiness

- Top-level scripts/ and hooks/ pass on windows-latest in a probe run. The skip-site triage of those areas is the work of plans 50-07 to 50-09.
- The proof that counts is still the `ci` push run on `main` (D-11, D-14).

## Self-Check: PASSED

- 50-06-SUMMARY.md and every key file listed exist.
- Commits 4aabf00f, 6dac0563, 6c656d17 and bf526eba are ancestors of HEAD.
