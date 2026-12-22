---
phase: 50-windows-ci-green
plan: 10
subsystem: testing
tags: [windows, skips, fifo, chmod, symlink, ctx-skip, vitest, triage, runnable-ref, full-ci-run]
status: complete

requires:
  - phase: 50-07
    provides: "the windows-latest facts on links, mode 0444, mode 0555 and mode 000, and the ctx.skip pattern"
  - phase: 50-09
    provides: "the NO_SCRIPT_GIT measurement and the print-with-the-id pattern for partial cases"
provides:
  - "every skip site of the nine runnable-ref files (upstream, trace-render, state-check, uat-spec-integrity, host-protection, note, recover, runnable-exit-contract, claim) that can be true on win32 has a W50 id and an outcome, proven on windows-latest in probes 50948201131 and 50949907111"
  - "the same silent print-and-return skips found in state-roll, read-sites and note-read-sites are now ctx.skip with an id"
  - "a full scratch ci run, 50977787082 at f2fb4844, green on both test legs"
  - "`## Windows-only skips by name` in 50-TRIAGE.md lists the 777 Windows-only skips of that run, each with its id; the reader's --triage check exits 0"
  - "new triage rows W50-T219 to W50-T245"
affects: [50-11, 50-12, windows-ci]

actuals:
  tokens: 107473   # chars/4 over the realized diff 8d9982cf..5724e390 (429890 chars, 18 files)
  tasks: 3
  commits: 5
plan_head_before: 8d9982cf017c1d49ebf40bde3919f7e99bd3654b
plan_head_after: 5724e3907034f5e684d21c4404044d646a43c558

tech-stack:
  added: []
  patterns:
    - "a case whose fixture the host refused takes `(ctx: TestContext)` and calls ctx.skip(`W50-T<id>: <row>`); the explicit type is what lets TypeScript narrow after ctx.skip"
    - "a helper that stages a fixture returns its skip line (string | null) or takes the TestContext, so the caller skips and its counters still count the cell"
    - "trace-render's w50Id(skipEntry) reads the id off the row's shape (chmod 000 T236, control byte T221, link T223, otherwise FIFO T222)"
    - "NO_SH and NO_SCRIPT_GIT are measured at module load, and PATH is split and joined with node:path `delimiter`"
    - "a dead-claim pid is taken fresh for each plant and checked gone with the program's own pidLiveness"
    - "a bound on real Windows work is the slowest windows-latest run plus a half, with the run ids at the site"

key-files:
  created:
    - .planning/phases/50-windows-ci-green/50-10-SUMMARY.md
  modified:
    - scripts/runnable-ref/upstream.test.ts
    - scripts/runnable-ref/trace-render.test.ts
    - scripts/runnable-ref/state-check.test.ts
    - scripts/runnable-ref/host-protection.test.ts
    - scripts/runnable-ref/note.test.ts
    - scripts/runnable-ref/recover.test.ts
    - scripts/runnable-ref/runnable-exit-contract.test.ts
    - scripts/runnable-ref/claim.test.ts
    - scripts/runnable-ref/state-roll.test.ts
    - scripts/runnable-ref/read-sites.test.ts
    - scripts/runnable-ref/note-read-sites.test.ts
    - scripts/runnable-ref/claim-read-sites.test.ts
    - install/path-spelling-census.test.ts
    - hooks/admission-guard.test.ts
    - scripts/check-diff-disposition.test.ts
    - scripts/kit-model.test.ts
    - .planning/phases/50-windows-ci-green/50-TRIAGE.md
    - .planning/phases/50-windows-ci-green/deferred-items.md

key-decisions:
  - "W50-T123 and W50-T124 run on Windows: their condition is now a measured NO_SH, and windows-latest has sh, so both passed there"
  - "W50-T126 and W50-T147 stay Linux-only: run-bounded group handles need /proc start times and process groups (as W50-T130)"
  - "uat-spec-integrity has no vitest skip site: its it.skip matches are corpus text in Playwright spec strings (W50-T241)"
  - "the five reds of full run 50948194116 were harness faults fixed at their cause (W50-T242 to W50-T245, W50-T118); no product bug and no new skip came from them"
  - "the path-spelling census rule (t6) accepts a measured .isCharacterDevice() read as the guard before a /dev/zero link, matching plan 50-07's D-06 conversions"

requirements-completed: [WIN-01]

coverage:
  - "WIN-01: full scratch ci run 50977787082 at f2fb4844 has test (windows-latest) success and test (ubuntu-latest) success; every Windows-only skip is named with its id"

metrics:
  duration: 417 min
  completed: 2026-12-22
---

# Phase 50 Plan 10: runnable-ref skip triage and the green full scratch run Summary

**Every runnable-ref skip site that can be true on win32 now has a W50 id. Silent print-and-return passes are now reported skips, and the platform-name conditions are measured. Two windows-latest probes have 0 failed. The full scratch ci run 50977787082 at f2fb4844 is green on both test legs, and its 777 Windows-only skips are listed by name, each with its id.**

## Performance

- **Duration:** about 417 min, most of it waiting on two full ci runs of about 2.5 h each
- **Started:** 2026-12-22T01:27:21Z
- **Completed:** 2026-12-22T08:25Z
- **Tasks:** 3
- **Files modified:** 18

## Accomplishments

- **Group A (upstream, trace-render, state-check, uat-spec-integrity).**
  - The mode-000 conditions now read the measured `chmod 000 enforcement` capability: W50-T148, T149, T151 to T155 and T238.
  - The recording-git and versioned-git cases read NO_SCRIPT_GIT: W50-T156 to T162 and T166.
  - W50-T163 and T165 run on every OS. Only their zero-git-call half is printed with its id on Windows.
  - W50-T164 runs on every OS.
  - The FIFO, link, control-byte and backslash sites now skip visibly: W50-T219 to T226 and T236, T237.
  - uat-spec-integrity has no skip site (W50-T241).
  - Probe 50948201131: 863 passed, 54 skipped, 0 failed.
- **Group B (host-protection, note, recover, runnable-exit-contract, claim).**
  - W50-T120 is the measured mode-000 capability.
  - W50-T121 and T122 are the FIFO and /dev/zero shapes. The /dev/zero shape is now a measured character device.
  - W50-T123 and T124 read a measured NO_SH and passed on windows-latest.
  - W50-T125, T188 and T189 now print their ids.
  - W50-T146 reads NO_SCRIPT_GIT, with `delimiter` PATH joins.
  - W50-T126 and T147 stay Linux-only.
  - The silent FIFO, link and name sites are W50-T227 to T231.
- **The same silent pattern in three more files.**
  - state-roll: W50-T232, T233, and T240 (the mode-0555 directory).
  - read-sites: W50-T234 and T239.
  - note-read-sites: W50-T235.
  - Probe 50949907111 over the five group B files plus these three: 1835 passed, 47 skipped, 0 failed.
- **The full leg.**
  - Full run 50948194116 at 30291fa4 was red on both legs.
  - Two of its reds came from earlier plans and had been red since 4c763717:
    - W50-T243: census rule (t6) did not accept plan 50-07's measured /dev/zero guards.
    - W50-T244: plan 50-06's home-probe spawn had no timeout.
  - Three were Windows only:
    - W50-T242: the check-diff-disposition shared-clone cases took 143 s to 167 s against a 120 s bound.
    - W50-T118: the kit-model DAG walk took up to 43 s against a 30 s wall bound.
    - W50-T245: claim-read-sites took the dead-claim pid at module load, and Windows reused it for a live process.
  - Each was fixed at its cause in f2fb4844.
  - Full run **50977787082** at f2fb4844: `test (windows-latest)` success (15833 passed, 0 failed, 778 skipped) and `test (ubuntu-latest)` success (16610 passed, 0 failed, 1 skipped).
- **`## Windows-only skips by name`** is rewritten from run 50977787082: 777 tests, one line each, each with its id.
  - Each id was read at the test's site: its `it(` line from `vitest list --includeTaskLocation` and the ids in its comments, body, condition definitions and same-file helpers.
  - The test title decided between the ids of one helper. Every id named has a skip outcome in its row.
  - `50-probe-report.mjs --skipped-not-in --triage` exits 0.

## Task Commits

1. **Task 1: group A skip sites** - `2a296282` (test)
2. **Task 2: group B skip sites, the extra three files, the probes** - `30291fa4` (test), `b6bb381b` (docs: probe outcomes in the rows)
3. **Task 3: the full leg** - `f2fb4844` (test: the full-run reds), `5724e390` (docs: skips by name from 50977787082)

## Probe and run ids

- windows-probe 50948201131 (group A, 4 files, head 30291fa4): success, 0 failed
- windows-probe 50949907111 (group B, 5 files plus state-roll, read-sites, note-read-sites, head 30291fa4): success, 0 failed
- ci 50948194116 (head 30291fa4): test (windows-latest) failure, test (ubuntu-latest) failure
- ci 50977787082 (head f2fb4844, the last pushed commit): test (windows-latest) success, test (ubuntu-latest) success

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 2 - Missing critical] Silent print-and-return skips converted outside the plan's file list**
- **Found during:** Tasks 1 and 2
- **Issue:** state-roll, read-sites and note-read-sites printed a platform-shape row and returned, which reported a pass on Windows. That is the same pattern the plan removes from its nine files.
- **Fix:** each case now calls ctx.skip with an id (W50-T232 to T235, T239, T240). The files were added to probe B.
- **Commit:** 30291fa4

**2. [Rule 1 - Bug] PATH joined with `:`**
- **Found during:** Tasks 1 and 2
- **Issue:** upstream.test.ts and runnable-exit-contract.test.ts built PATH with `:`, which is not the Windows delimiter.
- **Fix:** node:path `delimiter` for the split and the join.
- **Commits:** 2a296282, 30291fa4

**3. [Rule 1 - Bug] Full-run reds owned by other plans' areas (the plan's "back to the plan that owns its area's rules")**
- **Found during:** Task 3
- **Issue:** five reds in ci 50948194116, recorded as W50-T242 to T245 and W50-T118, two of them on both legs.
- **Fix:**
  - The census guard now accepts a measured device read.
  - The home-probe spawn now has a timeout.
  - Each dead-claim plant now takes a fresh pid and checks it is gone.
  - Two bounds are now the slowest measured run plus a half.
- **Files modified:** install/path-spelling-census.test.ts, hooks/admission-guard.test.ts, scripts/runnable-ref/claim-read-sites.test.ts, scripts/check-diff-disposition.test.ts, scripts/kit-model.test.ts
- **Commit:** f2fb4844

**4. Test names changed.** The two host-protection sh cases are now titled `(through sh)`, where they used to say `(skipped on win32: no sh)`.

**5. Deferred.** deferred-items.md has a plan 50-10 entry: print-and-return candidates in files no 50-0x plan owned. No such case showed up among the Windows-only skips or the reds of the full run. Whether any of them is a silent pass is `UNKNOWN - verify`.

## Known Stubs

None.

## Next Phase Readiness

- Plan 50-11 can make the release gate require the Windows leg. The leg's measured time is in run 50977787082.
- Plan 50-12 needs a ci push run on main with both legs green. The scratch branches win/50-bounded, install, paths, runnables, scripts, scripts-diag and skips are still on origin, for plan 50-12 to clean up.

## Self-Check: PASSED

- The SUMMARY, 50-TRIAGE.md and the modified test files exist.
- The commits 2a296282, 30291fa4, b6bb381b, f2fb4844 and 5724e390 are ancestors of HEAD.
- The four run ids, with their heads and conclusions, match `gh run view`: probes 50948201131 and 50949907111 success at 30291fa4, ci 50948194116 failure at 30291fa4, and ci 50977787082 success at f2fb4844.
