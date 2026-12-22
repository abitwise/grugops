---
phase: 50-windows-ci-green
plan: 14
subsystem: testing
tags: [windows, ci, vitest, skip, census, triage, hidden-pass, ruby, tar]
status: complete

requires:
  - phase: 50-13
    provides: "the silent-skip census with its open list, the --log check of a CI job log, and W50-T246 as the last id used"
  - phase: 50-07
    provides: "the site form: a W50 id, ctx.skip with the observed reason, and a TRIAGE row"
provides:
  - "every T-50-36 site reported skipped on windows-latest with a W50 id (probe 51186856596)"
  - "no untagged silent-skip site under scripts/ or hooks/; the census open list holds only the 13 install/ sites"
  - "13 frontmatter cases that need the Ruby loader are reported skipped on a host without Ruby, where they were counted passed"
  - "nonblocking-reader-parity.test.ts and frontmatter.test.ts pass on their own in a windows-probe run"
affects: [50-15, 50-16, 50-verification, windows-ci]

actuals:
  tokens: 8538   # chars/4 over the changed lines, 8093ce7d..293ac527 (34150 bytes)
  tasks: 3
  commits: 6     # measured: git rev-list --count
plan_head_before: 8093ce7d7f0d61cacff3056ab1403fca561937a0
plan_head_after: 293ac527469f9113e19d99c2cdf7c73fb3c7d81d

tech-stack:
  added: []
  patterns:
    - "return ctx.skip(...) where the code after it needs the narrowed type; ctx.skip(...) alone elsewhere"
    - "an archive is unpacked by a relative name with cwd, so GNU tar does not read a drive letter as a host"

key-files:
  created:
    - .planning/phases/50-windows-ci-green/50-14-SUMMARY.md
  modified:
    - scripts/claim.test.ts
    - scripts/check-platform-shapes.test.ts
    - scripts/check-nul-bytes.test.ts
    - scripts/nonblocking-reader-parity.test.ts
    - scripts/adapters-freshness.test.ts
    - scripts/frontmatter.test.ts
    - scripts/runnable-ref/run-bounded.test.ts
    - scripts/runnable-ref/state-check.test.ts
    - .planning/phases/50-windows-ci-green/50-TRIAGE.md

key-decisions:
  - "Of the 14 frontmatter Ruby-loader sites, 13 are whole cases and skip with W50-T252; an assertion about the generated corpus or the mirror is a premise, not the case's own behaviour"
  - "Three sites are tagged, not skipped: the frontmatter D-52 positive probe arm and the state-check absent-tag arm (partial-arm), and the state-check win32 arm (asserted-arm)"
  - "WIN-01 stays open: the 13 install/ sites belong to plan 50-15 and the closing ci run to 50-16"

patterns-established:
  - "A probe run of a few files is a fresh environment: a test file must make the directories it needs and not rely on which tar PATH gives"

requirements-completed: []   # WIN-01 and WIN-03 are shared with 50-15 and 50-16; this is a gap-closure plan

coverage:
  - id: D1
    description: "The T-50-36 cases in claim, check-platform-shapes, check-nul-bytes and nonblocking-reader-parity are reported skipped on windows-latest, each with a W50 id, a TRIAGE row and a by-name line"
    requirement: WIN-01
    verification:
      - kind: other
        ref: "50-probe-report.mjs --files ... --log --log-not-in --triage over probe 51186856596 at 547ef9fa (exit 0; 0 failed, 0 printed rows without an id)"
        status: pass
    human_judgment: false
  - id: D2
    description: "adapters-freshness, the frontmatter Ruby-loader cases and the run-bounded FIFO stage end through ctx.skip where their premise is missing"
    requirement: WIN-01
    verification:
      - kind: other
        ref: "frontmatter.test.ts on Linux without Ruby: 0 skipped before, 13 after; probe 51185974395: adapters-freshness case skipped, 295 of 295 frontmatter cases passed"
        status: pass
    human_judgment: false
  - id: D3
    description: "The census open list names no scripts/ or hooks/ file"
    requirement: WIN-01
    verification:
      - kind: unit
        ref: "scripts/check-platform-shapes.test.ts#every untagged silent-skip site is within the measured open list, file by file"
        status: pass
    human_judgment: false
  - id: D4
    description: "The run-bounded time-limit and tree-kill cases are unchanged and still pass on windows-latest"
    requirement: WIN-03
    verification:
      - kind: other
        ref: "probe 51185974395: all 64 run-bounded cases have the same status as in the green ci run 51058299991 (45 passed, 19 skipped)"
        status: pass
    human_judgment: false

duration: 42 min
completed: 2026-12-22
---

# Phase 50 Plan 14: The silent-skip sites under scripts/ Summary

**All 24 untagged silent-skip sites under `scripts/` are decided: 21 now end through `ctx.skip` with a W50 id, and 3 are tagged because the case had already asserted its own behaviour. Two windows-latest probes at 547ef9fa show no failure in the eight files and no printed skip row without an id.**

## Performance

- **Duration:** about 42 min
- **Started:** 2026-12-22T21:56:45Z
- **Completed:** 2026-12-22T22:38Z
- **Tasks:** 3 of 3
- **Files modified:** 9, plus this summary

## Accomplishments

### Task 1: the T-50-36 sites

| File | Id | What Windows cannot provide | Now |
|---|---|---|---|
| scripts/claim.test.ts (two cases) | W50-T247 | a FIFO at a path | skipped |
| scripts/claim.test.ts (mixed fixture) | W50-T247 | a FIFO at a path | runs on; prints its row with the id |
| scripts/check-platform-shapes.test.ts (MIRROR signals-itself) | W50-T248 | a self-signal that ends the child with a signal | skipped |
| scripts/check-nul-bytes.test.ts (two arms of one case) | W50-T249 | a control byte in a path component | skipped |
| scripts/nonblocking-reader-parity.test.ts (`FIFO`, `unix socket`) | W50-T250 | a FIFO or a socket at a path | skipped, and still counted by the count case |

**Before and after.** With the FIFO and control-byte capabilities forced absent on Linux, the seam command listed **0** of the three named cases as skipped before the edit and **3** after it. A second forced run (FIFO and `signal-terminated child`) showed the parity `FIFO` case and the MIRROR case skipped, and the parity count case passed.

### Task 2: the other scripts/ sites

- **frontmatter.test.ts (W50-T252, not Windows-only).** On this host, which has no Ruby, **0** of the cases were reported skipped before the edit and **13** after it. Both CI runners have Ruby, so no CI leg reaches these arms. The three `SKIPPED (loader rejects)` lines are printed by both legs of ci 51058299991, so they stay as they are.
- **adapters-freshness.test.ts (W50-T251).** The unreadable-directory case skips where chmod 000 does not stop the listing. The Windows probe confirms this.
- **run-bounded.test.ts.** The FIFO stage skips with W50-T135, and the memory-cap line names its eight ids. The diff against 7b42e75f touches only those two places.

**Sites tagged instead of skipped, and why:**

| Site | Tag | Reading |
|---|---|---|
| frontmatter.test.ts, "D-52 the no-loader skip path is EXERCISED ..." | partial-arm | the case had already driven the absent interpreter and asserted the verdict and the printed reason, which is what its title says |
| state-check.test.ts:996, "an oversized BR-1.md ...", tag v3.0.0 absent | partial-arm | the case had asserted this state-check's exit code and budget line; only the comparison with v3.0.0 is left out. CI has the tag on both legs |
| state-check.test.ts:1015, the win32 arm of the same case (W50-T176) | asserted-arm | it asserts the released v3.0.0 runnable's exit 2 and its could-not-run line |

**Six frontmatter sites are skipped although an `expect` comes before them** (the D-52, D-60 and D-61 differentials, the D-60 and D-61 mirrors, and D-54). Those assertions check the generated corpus or the mirror, not agreement with the loader. They still run first, so a broken corpus still fails the case.

### Task 3: the Windows proof and the open list

- **Open list.** 37 untagged findings in 15 files before, 13 in 7 files after, all under `install/`. The counts were measured with the census's own detector, not only checked as an upper bound.
- **Probes at the last code commit, 547ef9fa:**

| Probe | Files | Result |
|---|---|---|
| 51186856596 | claim, check-platform-shapes, check-nul-bytes, nonblocking-reader-parity | 379 passed, 0 failed, 7 skipped; log check exit 0 |
| 51185974395 | adapters-freshness, frontmatter, run-bounded, state-check | 619 passed, 0 failed, 37 skipped; log check exit 0 |

- **By-name lines.** 50-TRIAGE.md has seven new ones. The `--skipped-not-in --triage` check exits 0 for both probes.
- The census itself ran on windows-latest for the first time, and passed.

## Verification

| Check | Exit |
|---|---|
| `npm run build`; `npm run typecheck` | 0; 0 |
| `vitest run` over the eight files, one process (1029 passed, 13 skipped) | 0 |
| `50-probe-report.mjs --require-pass` for the open-list case | 0 |
| Report and log check over probe 51186856596 | 0 |
| Report and log check over probe 51185974395 | 0 |
| `50-derive-baseline.mjs --verify-triage` (254 rows) | 0 |
| `node scripts/check-foundation-guards.js` | 0 |

`git ls-remote --heads origin 'win/50-*'` lists only `win/50-hidden`, at 547ef9fa. The full suite was not run, as the plan says.

## Task Commits

1. **Task 1: the T-50-36 sites** - `05789e23` (test)
2. **Task 2: the other scripts/ sites** - `656267d1` (test)
3. **Task 3: open list, probe fixes and Windows proof** - `7f522057` (test), `6171e7e6` (test), `547ef9fa` (test), `293ac527` (docs)

## Decisions Made

As in the frontmatter.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug] nonblocking-reader-parity.test.ts relied on another test file to create `.temp/`**
- **Found during:** Task 3, probe 51181918249 (18 failed)
- **Issue:** the file makes its mirrors under the gitignored `.temp/` and never created it, so it failed when run without the rest of the suite. Linux gave the same 18 failures with `.temp/` removed
- **Fix:** it creates `.temp/` in a `beforeAll`. Recorded as W50-T253, kind harness
- **Files modified:** scripts/nonblocking-reader-parity.test.ts, 50-TRIAGE.md
- **Verification:** 26 passed on Linux from no `.temp/`; probe 51186856596
- **Commit:** `6171e7e6`

**2. [Rule 1 - Bug] Four frontmatter mirror cases depended on which `tar` PATH gives**
- **Found during:** Task 3, probe 51184298422 (4 failed)
- **Issue:** `tar -xf C:\...` failed with `tar: Cannot connect to C: resolve failed`. The probe step runs in bash and finds GNU tar; the ci step runs in PowerShell, and there these cases passed
- **Fix:** the archive is unpacked by its relative name with `cwd`. Recorded as W50-T254, kind harness
- **Files modified:** scripts/frontmatter.test.ts, 50-TRIAGE.md
- **Verification:** probe 51185974395, 295 of 295 passed
- **Commit:** `547ef9fa`

### Points of form

- **`return ctx.skip(...)` at the 13 frontmatter sites.** A bare `ctx.skip(...)` did not narrow the probe's type, and typecheck failed. The return has an expression, so it still ends the case and is not a census finding.
- **Reason text.** The notes said "PRINTED, never silent". They now say "REPORTED", because a `ctx.skip` note does not appear in the default log.
- **No RED commit.** The RED evidence is the two skip counts of 0 taken before any edit, since the change is in the test files themselves and no case fails before it.

**Total deviations:** 2 auto-fixed (both Rule 1). Neither changes product code or what a case asserts.

## Issues Encountered

- Two of the five probe dispatches failed, for the reasons above. Dispatch A was run again after the frontmatter fix, so both final probes are at the same commit.

## Known Stubs

None.

## User Setup Required

None.

## Next Phase Readiness

- **50-15** has the 13 `install/` sites left. `SKIP_CENSUS_TAGGED` now holds entries for two `scripts/` files, so add to it and do not replace it. W50-T254 is the highest id used.
- **A probe is not the full suite.** It runs in bash on a fresh checkout. A file that passes in ci can fail there when it needs a directory another file makes, or a tool that PATH resolves differently.
- **50-16** closes WINDOWS.md row 321 and deletes `win/50-hidden`.

## Self-Check: PASSED

The nine modified files exist, and 05789e23, 656267d1, 7f522057, 6171e7e6, 547ef9fa and 293ac527 are ancestors of HEAD.

---
*Phase: 50-windows-ci-green*
*Completed: 2026-12-22*
