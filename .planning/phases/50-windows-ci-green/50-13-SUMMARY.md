---
phase: 50-windows-ci-green
plan: 13
subsystem: testing
tags: [windows, ci, vitest, skip, census, typescript-ast, triage, hidden-pass]
status: complete

requires:
  - phase: 50-12
    provides: "the green ci run 51058299991 at a0718dc7, its two vitest reports, and the open question of printed skips without a W50 id"
  - phase: 50-07
    provides: "the site form: a W50 id, ctx.skip with the observed reason, and a TRIAGE row"
provides:
  - "install/record-truth.test.ts: the three L1 pointer writable-mode cases are reported skipped with W50-T246 on windows-latest, not passed (probe 51145796352)"
  - "50-probe-report.mjs --log and --log-not-in: exit 1 on a Windows-only printed skip row without a W50 id, exit 2 on an unreadable or empty log"
  - "the silent-skip census in scripts/check-platform-shapes.test.ts: 178 files scanned, 37 open sites in 15 files, a new site turns the suite red"
affects: [50-14, 50-15, 50-16, 50-verification, windows-ci]

actuals:
  tokens: 7686   # chars/4 over the changed lines of the four plan files, fde52486..f039a528 (30743 bytes)
  tasks: 2
  commits: 5     # measured; one of the five, cd29ce9a, is the orchestrator's pause commit
plan_head_before: fde52486d76a629014ce7b7bef1846f4da4f34b3
plan_head_after: f039a5286c3b690168c6103cc42569bca2eb9998

tech-stack:
  added: []
  patterns:
    - "a source census over git ls-files with a scanned-set floor, a closed set of tag kinds, and a per-file open list that later plans may only lower"
    - "a CI job log read as evidence next to the JSON report, because the report counts a print-and-return case as passed"

key-files:
  created:
    - .planning/phases/50-windows-ci-green/50-13-SUMMARY.md
  modified:
    - install/record-truth.test.ts
    - scripts/check-platform-shapes.test.ts
    - .planning/phases/50-windows-ci-green/50-probe-report.mjs
    - .planning/phases/50-windows-ci-green/50-TRIAGE.md

key-decisions:
  - "W50-T246 is a platform skip: Windows keeps only the read-only attribute of a file, so the L1 pointer cases cannot store a writable mode change there and call ctx.skip"
  - "The open list is an upper bound per file, so plans 50-14 and 50-15 can fix sites without a red suite in between; plan 50-15 deletes it"
  - "WIN-01 stays open: the 37 open sites belong to plans 50-14 and 50-15, and the closing ci run on main to 50-16"

patterns-established:
  - "A whole case that cannot run on a host ends through ctx.skip with a W50 id, never a printed row and a bare return"

requirements-completed: []   # WIN-01 is shared with 50-14, 50-15 and 50-16 and is not complete here

coverage:
  - id: D1
    description: "On windows-latest the three L1 pointer writable-mode cases of install/record-truth.test.ts are reported skipped, with row W50-T246 and three by-name lines"
    requirement: WIN-01
    verification:
      - kind: other
        ref: "node 50-probe-report.mjs --files install/record-truth.test.ts --log .tmp-build/w50/hidden-1/run.log --triage 50-TRIAGE.md .tmp-build/w50/hidden-1/vitest-report.json (probe 51145796352; exit 0; 239 passed, 0 failed, 3 skipped)"
        status: pass
    human_judgment: false
  - id: D2
    description: "50-probe-report.mjs --log finds every Windows-only printed skip row without a W50 id, and never passes on an unreadable or empty log"
    requirement: WIN-01
    verification:
      - kind: other
        ref: "--log over the run 51058299991 job log (exit 1 as expected, 58 UNLABELED, three from install/record-truth.test.ts); a missing log and an empty log (exit 2 each); the 50-12 by-name command (exit 0, 777 skips)"
        status: pass
    human_judgment: false
  - id: D3
    description: "A new print-and-return or platform-return site in any tracked test file outside scripts/e2e/ turns the suite red"
    requirement: WIN-01
    verification:
      - kind: unit
        ref: "scripts/check-platform-shapes.test.ts#every untagged silent-skip site is within the measured open list, file by file"
        status: pass
      - kind: other
        ref: "throwaway print-and-return in scripts/claim.test.ts: the case failed naming scripts/claim.test.ts:115 (vitest exit 1), then reverted"
        status: pass
    human_judgment: false

duration: "UNKNOWN - verify (start not recorded)"
completed: 2026-12-22
---

# Phase 50 Plan 13: Hidden Windows passes, one site closed and both guards in place Summary

**The three `install/record-truth.test.ts` L1 pointer cases are now reported skipped on windows-latest (W50-T246, probe 51145796352) instead of passed. Two guards find the rest: a `--log` check of a CI job log, and a census of every tracked test file that holds 37 open sites in 15 files and fails on any new one.**

## Performance

- **Duration:** total `UNKNOWN - verify`. The start time was not recorded, and the work was paused between the first GREEN run (20:58Z) and this continuation (about 21:52Z).
- **Commits span:** 2026-12-22T19:12:05Z to 2026-12-22T21:54:20Z
- **Tasks:** 2 of 2
- **Files modified:** 4, plus this summary

## Accomplishments

### Task 1: the record-truth tracer and the log check

- **RED to GREEN on Linux.** With the capability forced absent, the seam command counted **0** skipped L1 pointer cases before the edit (`seam-red.json`) and **3** after it (`seam.json`).
- **The old green run.** Over the Windows job log of run 51058299991, with `--log-not-in` the Ubuntu log, the check exits 1. It prints 142 printed skip rows, 139 Windows-only, 58 without a W50 id; three of the 58 are the record-truth rows.
- **Windows proof.** Probe 51145796352 on `win/50-hidden` at e5d692be concluded success: 239 passed, 0 failed, 3 skipped, and the three skips are the L1 pointer cases by name. Its log check exits 0.
- **Records.** 50-TRIAGE.md has the W50-T246 row and three by-name lines.

### Task 2: the silent-skip census

- **RED.** With a detector stub that returned nothing, B1 to B8 failed: 8 failed, 30 skipped by the `-t` filter. `gsd-tools check tdd-red-evidence` on `.gsd/tdd-evidence/50-13/red-junit.json` returns `RED_EVIDENCE_OK`. The recorded target, B1, expected one finding at line 5 and got an empty list, so it failed on the planned assertion.
- **GREEN.** `silentSkipFindings` makes all eight pass, and the three repository cases pass by their exact titles.
- **Throwaway check.** A `console.warn("SKIPPED ...")` and a bare `return` planted in `scripts/claim.test.ts` made the open-list case fail with `scripts/claim.test.ts: 3 untagged, 2 open`, naming line 115. The file is reverted and equals HEAD.

**Open sites, measured with the census's own detector code.** It scanned 178 files and found 37 sites, none tagged. `OPEN_SILENT_SKIPS` equals the measured count in every file:

| File | Sites | Lines |
|---|---|---|
| install/host-entries.test.ts | 1 | 841 |
| install/install.test.ts | 1 | 10690 |
| install/installer-kit-home.test.ts | 1 | 511 |
| install/installer-prune.test.ts | 1 | 494 |
| install/installer-special-files.test.ts | 6 | 324, 404, 438, 483, 500, 521 |
| install/ledger.test.ts | 2 | 645, 759 |
| install/target-rules.test.ts | 1 | 169 |
| scripts/adapters-freshness.test.ts | 1 | 1127 |
| scripts/check-nul-bytes.test.ts | 2 | 289, 300 |
| scripts/check-platform-shapes.test.ts | 1 | 819 |
| scripts/claim.test.ts | 2 | 310, 432 |
| scripts/frontmatter.test.ts | 14 | 7961, 10010, 10363, 10469, 10583, 10848, 11235, 11470, 11668, 11905, 12085, 13434, 15237, 15281 |
| scripts/nonblocking-reader-parity.test.ts | 1 | 841 |
| scripts/runnable-ref/run-bounded.test.ts | 1 | 722 |
| scripts/runnable-ref/state-check.test.ts | 2 | 996, 1015 (platform-return) |

**Against the planning list:** the same 36 print-and-return sites in 15 files and the same one platform-return, which is also in one of those 15 files. The one difference is a line number: planning cites the platform-return at state-check.test.ts:1011, where its `if` starts, and the census reports the `return` at 1015.

## Verification

Run in this continuation, one vitest process at a time:

| Check | Exit |
|---|---|
| `npm run build`; `vitest run install/record-truth.test.ts` (242 passed) | 0; 0 |
| `vitest run scripts/check-platform-shapes.test.ts install/mode-census.test.ts` (53 passed) | 0 |
| `50-probe-report.mjs --require-pass` for the three named census cases | 0 |
| `npm run typecheck` | 0 |
| `node scripts/check-foundation-guards.js` | 0 |
| `git diff --quiet -- scripts/claim.test.ts` | 0 |
| The 50-12 by-name check over the run 51058299991 reports | 0 |
| The log check over the run 51058299991 job log | 1, as required |
| The log check over a missing log, and over an empty log | 2; 2, as required |
| The probe 51145796352 report and log check | 0 |
| `50-derive-baseline.mjs --verify-triage` (246 rows) | 0 |

`git ls-remote --heads origin 'win/50-*'` lists only `win/50-hidden`, at e5d692be. The full suite was not run, as the plan says. The census has not run on windows-latest: the probe ran only record-truth, at a commit before the census.

## Task Commits

1. **Task 1: record-truth tracer and log check** - `e5d692be` (test), `59dc7398` (docs: the Windows proof)
2. **Task 2: silent-skip census** - `5dfe70d0` (test, RED), `f039a528` (test, GREEN)

`cd29ce9a` (docs: pause) is the orchestrator's and falls inside the measured range.

## Files Created/Modified

- `install/record-truth.test.ts` - the L1 pointer cases call `ctx.skip` with W50-T246 where the capability is absent
- `scripts/check-platform-shapes.test.ts` - the census block at the end of the file; no existing line was removed
- `.planning/phases/50-windows-ci-green/50-probe-report.mjs` - `--log`, `--log-not-in`, and `--triage` with `--log`
- `.planning/phases/50-windows-ci-green/50-TRIAGE.md` - the W50-T246 row and three by-name lines

## Decisions Made

As in the frontmatter: W50-T246 is a platform skip, the open list is an upper bound per file, and WIN-01 stays open.

## Deviations from Plan

No code deviation. Three points of order and form:

- **Task 2 RED was committed before Task 1 closed.** `5dfe70d0` (19:14Z) comes before `59dc7398` (19:18Z). The Windows probe had been dispatched at e5d692be, so it did not include the RED commit.
- **GREEN is a `test(...)` commit, not `feat` or `fix`,** as the plan says. The detector is test code in a test file.
- **The plan ran in two sessions.** The first stopped while it waited for vitest processes of other projects.

## Issues Encountered

- **The log check counts one row fewer than planning (142 against 143, and 139 Windows-only against 140).** The Windows log has one row whose label is a range, `W50-T151 to W50-T155: SKIPPED ...`, from trace-render.test.ts. The plan's row pattern accepts one id or a comma list, so that row is not counted. This is the likely cause; the planning parse was not kept. The row carries ids, so no unlabeled row is missed, and the 58 are the same per file as at planning.

## Known Stubs

None. The 37 open sites are listed in `OPEN_SILENT_SKIPS` for plans 50-14 and 50-15.

## User Setup Required

None.

## Next Phase Readiness

- **50-14 and 50-15** lower `OPEN_SILENT_SKIPS` as they fix sites. A tag also needs its count in `SKIP_CENSUS_TAGGED`, or the tag case fails.
- **A printed row should carry one id or a comma list.** With a range label the log check does not count the row, so `--triage` does not check its ids.
- **The `--log` check sees printed rows only.** The `ctx.skip` note does not appear in the default reporter's log: the probe log held 0 printed skip rows while its report held 3 skips. Use the JSON report for skips and the log for printed rows.
- **50-16** closes WINDOWS.md row 321 and deletes `win/50-hidden`.

## Self-Check: PASSED

The four modified files exist, and e5d692be, 59dc7398, 5dfe70d0 and f039a528 are ancestors of HEAD.

---
*Phase: 50-windows-ci-green*
*Completed: 2026-12-22*
