---
phase: 50-windows-ci-green
plan: 09
subsystem: testing
tags: [windows, skips, fifo, chmod, symlink, ctx-skip, vitest, triage, upstream-git]
status: complete

requires:
  - phase: 50-07
    provides: "the windows-latest facts on links, mode 0444, mode 0555 and mode 000, and the ctx.skip pattern"
  - phase: 50-08
    provides: "the hostCapabilityOrSkip-at-the-definition pattern and the NO_SCRIPT_BINARIES measurement of a POSIX script on PATH"
provides:
  - "every skip site of the seven top-level scripts files and of hooks/ that can be true on win32 has a W50 id and an outcome, proven on windows-latest in probe 50942473720"
  - "no case in these files passes by printing a skip row and returning; a case with other arms prints the refused arm with its id"
  - "the platform-name mode conditions (W50-T110 to W50-T114, W50-T168) are the measured chmod 000 enforcement capability"
  - "the 45-06 graft case passed by name on windows-latest again (interim WIN-04 evidence)"
  - "new triage rows W50-T213 to W50-T218"
affects: [50-10, 50-12, windows-ci]

actuals:
  tokens: 33873   # chars/4 over the realized diff b7cf8db1..738d2dc6 (135492 chars, 8 files)
  tasks: 2
  commits: 2
plan_head_before: b7cf8db13bdaf2e5bfc6f1238036147c6c1c150d
plan_head_after: 738d2dc6aeffb6ac5772349d3a951dbae9047e19

tech-stack:
  added: []
  patterns:
    - "a whole case whose fixture the host refused calls ctx.skip(`W50-T<id>: <platform-shape row>`); the JSON report drops the note, so the TRIAGE row is the record"
    - "context-io's w50Id(skipEntry) reads the id off the row's shape (FIFO or device T215, link T216, chmod 000 T217), so one helper labels every partial print"
    - "a helper that stages a fixture for many cases takes the TestContext (rootChainLink) or an optional one (in11Link: skip when given, print with the id when not)"
    - "NO_SCRIPT_GIT: a POSIX script named git first on PATH (joined with node:path delimiter) must be what spawnSync(\"git\") runs, measured at module load"

key-files:
  created:
    - .planning/phases/50-windows-ci-green/50-09-SUMMARY.md
  modified:
    - scripts/board-read.test.ts
    - scripts/context-io.test.ts
    - scripts/upstream-git.test.ts
    - scripts/trace-freshness.test.ts
    - scripts/skill-twins-freshness.test.ts
    - scripts/generate-role-adapters.test.ts
    - hooks/admission-guard.test.ts
    - .planning/phases/50-windows-ci-green/50-TRIAGE.md

key-decisions:
  - "W50-T109 (no Ruby) is not Windows-only: windows-latest has Ruby and the case ran there; the site stays"
  - "W50-T169 runs on every OS: windows-latest makes links and Git for Windows commits one; it passed in probe 50942473720"
  - "W50-T172 is a partial case: the grammar answers are asserted on every OS, and only the no-git-call half needs the recording git"
  - "hooks/admission-guard.test.ts had one silent print-and-return FIFO site; it was triaged here (W50-T218) and added to the probe file list"

requirements-completed: [WIN-01, WIN-04]

coverage:
  - "WIN-01: the seven files and hooks/ run on windows-latest with 0 failed and every skip triaged (probe 50942473720)"
  - "WIN-04: the graft case passed by name, interim evidence; the counting evidence is plan 50-12's green ci run on main"

metrics:
  duration: 26 min
  completed: 2026-12-22
---

# Phase 50 Plan 09: Top-level scripts and hooks skip triage Summary

**The silent print-and-return skips in board-read, context-io and the admission hook are now reported skips with a W50 id. The mode conditions that read the platform name now measure chmod 000. The upstream-git committed-link and grammar cases now run on Windows. One windows-latest probe shows 1501 passed, 43 skipped and 0 failed, and the graft case passed by name.**

## Performance

- **Duration:** about 26 min (measured from the plan start in this session)
- **Started:** 2026-12-22T00:58:29Z
- **Completed:** 2026-12-22T01:25Z
- **Tasks:** 2
- **Files modified:** 8

## Accomplishments

- **board-read (W50-T213, W50-T214).** The 12 denyModeOrSkip cases now call `ctx.skip` with the id, and so do the two cases that plant a C0 control byte in a name. All of them used to print a row and return, which counted as a pass. On windows-latest all 14 skip, and the C1 cases pass.
- **context-io (W50-T215 to W50-T217).** The whole cases that need a FIFO, a character device, a symbolic link or a mode-000 denial now call `testCtx.skip` with the id. Loops and cases with other arms print the refused arm with its id and run the rest. `admitViaCli`, `rootChainLink` and `in11Link` no longer return a value the caller silently returned on.
- **W50-T110 to W50-T114 (context-io) and W50-T168 (trace-freshness).** These conditions read `win32` or root. They are now the measured `chmod 000 enforcement` capability, with the id at the definition.
- **upstream-git.** W50-T169 (the committed link) is unconditional and passed on Windows. W50-T170 and W50-T171 skip on the measured `NO_SCRIPT_GIT`: on windows-latest `git --version` answered `git version 2.56.1.windows.2`, not the script. W50-T172 runs its answers everywhere, and its no-git-call half prints with the id. The `${bin}:` PATH joins now use `delimiter`. The graft case is unchanged and unconditional (acceptance grep: 1).
- **W50-T115 and W50-T167.** These were already measured; each now carries its id at the definition. W50-T109 is not Windows-only.
- **No skip site found** in scripts/check-foundation-guards.test.ts: its two `platform` matches are comments. No product bug was found behind any skip.

## Task Commits

1. **Task 1: triage every skip site in the seven files** - `678df225` (test)
2. **Task 2: probe on windows-latest, record outcomes and run ids** - `738d2dc6` (docs)

## Windows probes

- **50942473720**: ref `win/50-skips`, head 678df225, 8 files. `50-probe-report.mjs --require-pass` exited 0:
  - admission-guard: 84 passed, 1 skipped
  - board-read: 164 passed, 14 skipped
  - check-foundation-guards: 383 passed, 0 skipped
  - context-io: 744 passed, 23 skipped
  - generate-role-adapters: 80 passed, 1 skipped
  - skill-twins-freshness: 13 passed, 1 skipped
  - trace-freshness: 12 passed, 1 skipped
  - upstream-git: 21 passed, 2 skipped
  - 0 failed in every file.
- The push to `win/50-skips` was a fast-forward from 4c763717. Nothing was pushed to main and nothing was force-pushed. `git ls-remote --heads origin 'win/50-*'` lists only win/50- branches.

## Local verification

- `npm run build` and `npx tsc -p tsconfig.tests.json --noEmit` are clean.
- `npx vitest run` on board-read, generate-role-adapters, skill-twins-freshness, trace-freshness and upstream-git: 309 passed.
- context-io and check-foundation-guards: 1149 passed, 1 skipped (the root `/` case, W50-T191).
- hooks/admission-guard: 85 passed.
- install/mode-census, check-nul-bytes and board-readonly, which read these files: 263 passed.
- Every run used one vitest process at a time.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 2 - Missing coverage] hooks/admission-guard.test.ts silent FIFO skip (W50-T218)**
- **Found during:** Task 1 (the hooks/ scan in the plan's scope)
- **Issue:** The FIFO-at-the-config-path case printed its row and returned, which counted as a pass.
- **Fix:** It now calls `ctx.skip("W50-T218: ...")`. The file was also added to the probe's file list and to the report's `--files`.
- **Files modified:** hooks/admission-guard.test.ts
- **Commit:** 678df225

**2. [Rule 1 - Bug] the upstream-git recording-git PATH joins used `:`**
- **Found during:** Task 1
- **Issue:** `${bin}:${PATH}` is the wrong separator on Windows, where PATH uses `;`.
- **Fix:** The joins now use node:path `delimiter`. The NO_SCRIPT_GIT measurement joins its PATH the same way.
- **Files modified:** scripts/upstream-git.test.ts
- **Commit:** 678df225

The plan's site counts were estimates; the actual counts are in the TRIAGE rows. Otherwise the plan ran as written.

## Issues Encountered

None. The first probe was green, so no condition had to go back to a kept skip.

## Known Stubs

None. Only test files and the TRIAGE file changed.

## Next Phase Readiness

- Plan 50-10 (scripts/runnable-ref/) can reuse `w50Id`, the optional-TestContext helper pattern and NO_SCRIPT_GIT. scripts/runnable-ref/upstream-fixture.test-support.ts was not touched.
- The highest TRIAGE id is now W50-T218.

## Self-Check: PASSED

- FOUND: scripts/board-read.test.ts, scripts/context-io.test.ts, scripts/upstream-git.test.ts, hooks/admission-guard.test.ts, .planning/phases/50-windows-ci-green/50-TRIAGE.md, .tmp-build/w50/skips-3/vitest-report/vitest-report.json
- FOUND: 678df225, 738d2dc6 (ancestors of HEAD)
- The graft-case acceptance grep gives 1.
