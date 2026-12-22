---
phase: 50-windows-ci-green
plan: 15
subsystem: testing
tags: [windows, ci, vitest, skip, census, triage, hidden-pass, fifo, case-folding, installer]
status: complete

requires:
  - phase: 50-14
    provides: "the census open list down to the 13 install/ sites, SKIP_CENSUS_TAGGED with two scripts/ files, and W50-T254 as the last id used"
  - phase: 50-13
    provides: "the silent-skip census and the --log check of a CI job log"
provides:
  - "the T-50-33 case (B2) reported skipped on windows-latest with W50-T255 (probe 51191052973)"
  - "33 install/ cases that a Windows run counted passed are reported skipped, each with a by-name line"
  - "the silent-skip census with no open list: any untagged print-and-return in any tracked test file outside scripts/e2e/ is red on both legs"
affects: [50-16, 50-verification, windows-ci]

actuals:
  tokens: 6853   # chars/4 over the changed lines, 4093ff56..9e353971 (27413 bytes)
  tasks: 3
  commits: 4     # measured: git rev-list --count
plan_head_before: 4093ff5668298afcae1043834cfbfc9ba6fd9cb9
plan_head_after: 9e353971569075ae6266e26888aa9601c9aff9db

tech-stack:
  added: []
  patterns:
    - "a helper that plants a fixture returns the full skip note with its W50 id, and each caller passes it to ctx.skip"

key-files:
  created:
    - .planning/phases/50-windows-ci-green/50-15-SUMMARY.md
  modified:
    - install/install.test.ts
    - install/host-entries.test.ts
    - install/target-rules.test.ts
    - install/installer-kit-home.test.ts
    - install/packed-install.test.ts
    - install/ledger.test.ts
    - install/installer-special-files.test.ts
    - install/installer-prune.test.ts
    - install/installer-paths.test-support.ts
    - scripts/check-platform-shapes.test.ts
    - .planning/phases/50-windows-ci-green/50-TRIAGE.md

key-decisions:
  - "Of the 13 open install/ sites, 10 are whole cases and end through ctx.skip; three are partial arms and are tagged, two in ledger.test.ts and one in installer-prune.test.ts"
  - "The census open list is deleted, not kept empty, so a new untagged site cannot be admitted by raising a number"
  - "WIN-01 stays open: plan 50-16 closes it on a ci run on main"

patterns-established:
  - "The census has no exception list: a new site ends its case with ctx.skip and a W50 id, and a tag needs a reviewed edit of SKIP_CENSUS_TAGGED"

requirements-completed: []   # WIN-01 is shared with 50-16; this is a gap-closure plan

coverage:
  - id: D1
    description: "B2, host-entries, target-rules and installer-kit-home end through ctx.skip where their fixture cannot be made; the packed-install line carries W50-T100"
    requirement: WIN-01
    verification:
      - kind: other
        ref: "50-probe-report.mjs --files ... --log --log-not-in --triage over probe 51191052973 at c229cc09 (exit 0; 0 failed, 37 printed rows, 0 without an id)"
        status: pass
    human_judgment: false
  - id: D2
    description: "The 29 installer-special-files FIFO cases are reported skipped, and the partial rows of ledger, installer-prune and installer-paths.test-support carry their ids"
    requirement: WIN-01
    verification:
      - kind: other
        ref: "50-probe-report.mjs --files ... --log --log-not-in --triage over probe 51193442606 at c229cc09 (exit 0; 0 failed, 13 printed rows, 0 without an id)"
        status: pass
    human_judgment: false
  - id: D3
    description: "The silent-skip census has no open list and passes on Linux and on windows-latest"
    requirement: WIN-01
    verification:
      - kind: unit
        ref: "scripts/check-platform-shapes.test.ts#every scanned test file is free of an untagged silent-skip site"
        status: pass
      - kind: other
        ref: "throwaway print-and-return in scripts/claim.test.ts: the case failed naming scripts/claim.test.ts:305 (vitest exit 1), then reverted"
        status: pass
    human_judgment: false

duration: 31 min
completed: 2026-12-22
---

# Phase 50 Plan 15: The silent-skip sites under install/ Summary

**The T-50-33 case and 32 other `install/` cases that Windows counted passed are now reported skipped with a W50 id, and the silent-skip census has no open list left. Two windows-latest probes at c229cc09 show no failure in the nine files and no printed skip row without an id.**

## Performance

- **Duration:** 31 min to the last task commit
- **Started:** 2026-12-22T22:39:38Z
- **Last task commit:** 2026-12-22T23:11:06Z
- **Tasks:** 3 of 3
- **Files modified:** 11, plus this summary

## Accomplishments

### The sites

| File | Id | What Windows cannot provide | Now |
|---|---|---|---|
| install/install.test.ts, B2 (T-50-33) | W50-T255 | two names that differ only by case | 1 case skipped |
| install/host-entries.test.ts, install/target-rules.test.ts | W50-T256 | a FIFO at a path | 1 case skipped in each |
| install/installer-kit-home.test.ts | W50-T257 | a FIFO at a path | 1 case skipped; the other four record damages run |
| install/installer-special-files.test.ts | W50-T258 | a FIFO at a path | 29 cases skipped; the directory cases run |
| install/ledger.test.ts | W50-T259 | a FIFO at a path | 4 cases run on; each prints its row with the id |
| install/installer-paths.test-support.ts, printed by installer-prune | W50-T260 | a FIFO made by mkfifo | 4 cases run on; 8 rows with the id |
| install/installer-prune.test.ts | W50-T205 | a mode-000 file that refuses a read | the case runs its first half; the row starts with the id |
| install/packed-install.test.ts | W50-T100 | not a capability: another job runs this check | the printed line starts with the id |

**Before and after on Linux, with FIFO forced absent:**

| Run | Skipped before | Skipped after |
|---|---|---|
| host-entries and target-rules | 0 | 2 |
| installer-kit-home | 0 | 1 |
| installer-special-files (55 cases, 29 of them FIFO cases) | 0 | 29 |

B2 passed on Linux, where the temporary filesystem keeps case. Its probe and its assertions are unchanged. The one skip in install/install.test.ts on Linux is the older D-08 parity case.

### Sites tagged instead of skipped

All three are `partial-arm`, pinned in `SKIP_CENSUS_TAGGED`:

| Site | Asserted before the return |
|---|---|
| ledger.test.ts:646, readKitHomeRecord | absent, ok, unbound, four malformed records, a link and a directory |
| ledger.test.ts:760, backupContentRecord | a file, a tree, a link, a hard link, nothing there, and a link on the way |
| installer-prune.test.ts:494, the null-record case | the hand-made null record is left, named and keeps its entry |

### The census

- `OPEN_SILENT_SKIPS` is deleted. The case is now `every scanned test file is free of an untagged silent-skip site`, and it names each finding as `file:line rule`.
- **Watched failing:** a throwaway print-and-return in scripts/claim.test.ts made it fail and name `scripts/claim.test.ts:305 print-and-return`. The file is reverted.

### The Windows proof

| Probe | Files | Result |
|---|---|---|
| 51191052973 | install, host-entries, target-rules, installer-kit-home, packed-install | 640 passed, 0 failed, 68 skipped; log check exit 0 |
| 51193442606 | ledger, installer-special-files, installer-prune, check-platform-shapes | 147 passed, 0 failed, 32 skipped; log check exit 0 |

Both ran at c229cc09, the last code commit. 50-TRIAGE.md has 33 new by-name lines, and the `--skipped-not-in --triage` check exits 0 for both probes.

## Verification

| Check | Exit |
|---|---|
| `npm run build`; `npm run typecheck` | 0; 0 |
| `vitest run install/install.test.ts` (532 passed, 1 skipped) | 0 |
| `vitest run` over the other eight files and uat-gate-exit-contract, one process (390 passed) | 0 |
| `50-probe-report.mjs --require-pass` for the two census cases | 0 |
| Report and log check over probe 51191052973 | 0 |
| Report and log check over probe 51193442606 | 0 |
| `50-derive-baseline.mjs --verify-triage` (260 rows) | 0 |
| `node scripts/check-foundation-guards.js` | 0 |

`git ls-remote --heads origin 'win/50-*'` lists only `win/50-hidden`, at c229cc09. The full suite was not run, as the plan says.

## Task Commits

1. **Task 1: B2, host-entries, target-rules, installer-kit-home, packed-install** - `bd4af0fc` (test)
2. **Task 2: ledger, installer-special-files, installer-prune, the shared FIFO row** - `95a626b7` (test)
3. **Task 3: the census and the Windows proof** - `c229cc09` (test), `9e353971` (docs)

## Decisions Made

As in the frontmatter.

## Deviations from Plan

None in scope or behaviour. Two points of form:

- **No RED commit.** The RED evidence is the skip counts of 0 taken before any edit, since the change is in the test files themselves and no case fails before it.
- **One printed reason was reworded.** The backupContentRecord row said the predicate is pinned by "the FIFO case of backupContentRecord", which is the arm being left out. It now says "the other shapes in this case".

## Issues Encountered

None. No product defect turned up, so there was no D-07 stop.

## Known Stubs

None.

## User Setup Required

None.

## Next Phase Readiness

- **W50-T260 is the highest id used.** The table has 260 rows.
- **50-16 needs a ci run on `main` at a commit that holds c229cc09.** The human pushes `main`. On that run the `--log` check should find no unlabeled Windows-only row; the 58 of run 51058299991 were fixed in plans 50-13 to 50-15, but only the probes have shown that so far, file by file.
- **The push of c229cc09 started ci run 51191056305 on `win/50-hidden`.** No record here reads it.
- **One quiet partial fixture is left as it was.** In ledger.test.ts, "owns(backup)" stages the same tree and prints no row when the FIFO is missing. Its title and assertions do not depend on the FIFO.
- **50-16** also closes WINDOWS.md row 321 and deletes `win/50-hidden`.

## Self-Check: PASSED

The eleven modified files exist, and bd4af0fc, 95a626b7, c229cc09 and 9e353971 are ancestors of HEAD.

---
*Phase: 50-windows-ci-green*
*Completed: 2026-12-22*
