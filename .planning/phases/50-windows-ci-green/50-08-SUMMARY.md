---
phase: 50-windows-ci-green
plan: 08
subsystem: testing
tags: [windows, skips, symlink, fifo, chmod, ctx-skip, vitest, triage]
status: complete

requires:
  - phase: 50-07
    provides: "the windows-latest facts on links, mode 0444, mode 0555 and mode 000, and the ctx.skip and stillWritable patterns"
provides:
  - "every skip site of the 14 install files that can be true on win32 has a W50 id and an outcome, proven on windows-latest in probes 50936615463 and 50937327361"
  - "no case in the 14 files passes by printing a skip row and returning; partial cases print their gated half with its id"
  - "the doctor names the marker path in the product's one spelling (canonicalPathSpelling)"
  - "new triage rows W50-T203 to W50-T212"
affects: [50-10, 50-12, windows-ci]

actuals:
  tokens: 35214   # chars/4 over the realized diff 7aa926da..9e0b5d22 (140857 chars, 16 files)
  tasks: 3
  commits: 4
plan_head_before: 7aa926daef8ad184fb5bc76829055474ed81c5d6
plan_head_after: 9e0b5d22da968a6634d56c968cf2758b98129016

tech-stack:
  added: []
  patterns:
    - "a capability skip is measured once at module load with hostCapabilityOrSkip and its W50 id sits at the definition (MODE_000_SKIP, MODE_BITS_SKIP, SIGNAL_SKIP, CONTROL_NAME_SKIP, NO_SCRIPT_BINARIES)"
    - "a chmod row asks stillWritable after its own chmod, so the 0444-file rows run on Windows and the 0555-directory rows skip there; no chmod call is added (mode-census holds)"
    - "an expected printed path is spelled with pathText (canonicalPathSpelling); the value under test is never normalized"

key-files:
  created:
    - .planning/phases/50-windows-ci-green/50-08-SUMMARY.md
  modified:
    - install/claude-version-doctor.test.ts
    - install/migrate-v3-hazards.test.ts
    - install/migrate-v3-states.test.ts
    - install/pre-v3-layout.test.ts
    - install/installer-marker-retention.test.ts
    - install/installer-prune.test.ts
    - install/uninstall-removal.test.ts
    - install/agents-record.test.ts
    - install/kit-route.test.ts
    - install/launcher.test.ts
    - install/packed-install.test.ts
    - install/skills-doctor.test.ts
    - install/install.ts
    - install/install.js
    - .planning/phases/50-windows-ci-green/50-TRIAGE.md
    - .planning/phases/50-windows-ci-green/deferred-items.md

key-decisions:
  - "The win32 link guards of migrate-v3-hazards, migrate-v3-states, uninstall-removal and skills-doctor are removed: windows-latest makes links, and the 19 link cases pass there (W50-T092 to T095, T098, T103, T104, T106 to T108)"
  - "A mode-0444 file refuses a write on Windows, so the 0444 rows run there (W50-T052, T084, T086, T087); a mode-0555 directory and a mode-000 file deny nothing, so those rows stay skips, each decided by a measured premise (W50-T049 to T051, T053, T083, T089, T099, T101, T102)"
  - "packed-install keeps describe.skipIf(WIN) with W50-T100: ci.yml's windows-latest packed-install job runs the same scripts/packed-install-check.js on every push"
  - "closing-claims (W50-T064) and installer-cross-version (W50-T081, T082) are not Windows-only: their skips are true as root or in a shallow clone on any OS, and they ran on windows-latest; the sites stay"
  - "A doctor FAIL line spelled the marker path with backslashes beside its forward-slash target line; fixed in the product by spelling markerFile with canonicalPathSpelling (W50-T211)"

requirements-completed: [WIN-01]

coverage:
  - id: D1
    description: "every skip site of the 14 files that can be true on win32 has a W50 id at its site or definition and a TRIAGE row with its outcome"
    requirement: WIN-01
    verification:
      - kind: other
        ref: "50-TRIAGE.md rows W50-T049 to T064, T081 to T087, T089 to T108 and T203 to T212 carry a kind, an outcome and a probe id"
        status: pass
    human_judgment: false
  - id: D2
    description: "the 14 files pass on windows-latest at the plan's last code commit"
    requirement: WIN-01
    verification:
      - kind: integration
        ref: "windows-probe 50936615463 and 50937327361 (both 4c763717): node 50-probe-report.mjs --files <14 files> .tmp-build/w50/skips-2a/vitest-report.json .tmp-build/w50/skips-2b/vitest-report.json (exit 0): 617 passed, 30 skipped, 0 failed"
        status: pass
    human_judgment: false
  - id: D3
    description: "the Linux suites still pass"
    requirement: WIN-01
    verification:
      - kind: integration
        ref: "npx vitest run <group A, 7 files> (145 passed); <agents-record, kit-route, installer-cross-version, packed-install> (405 passed); <launcher, closing-claims, skills-doctor> (97 passed); install/mode-census.test.ts (15 passed); after the fix, installer-prune and uninstall-removal (74 passed); npm run freshness (111 outputs fresh)"
        status: pass
    human_judgment: false

duration: 39min
completed: 2026-12-22
---

# Phase 50 Plan 08: The skip sites of 14 install test files Summary

**All 14 install files pass on windows-latest at 4c763717. Every skip still kept is measured on the runner and carries its W50 id.** The link cases, 19 in all, now run on Windows, and so do the four mode-0444 rows. One product spelling bug surfaced in the doctor and is fixed. Two windows-probe runs at that commit, 50936615463 and 50937327361, show 617 passed, 30 skipped and 0 failed.

## Performance

- **Duration:** about 39 min (00:16Z to 00:55Z)
- **Started:** 2026-12-22T00:16:55Z
- **Completed:** 2026-12-22T00:55:35Z
- **Tasks:** 3
- **Files modified:** 16 (12 test files, install.ts and its compiled install.js, 50-TRIAGE.md, deferred-items.md)

## Accomplishments

- **Group A** (Task 1, c50b3e6e):
  - The link guards are removed in migrate-v3-hazards (H1, H2, H2b, H2c), migrate-v3-states (S4) and the three uninstall-removal link describes.
  - NO_SCRIPT_BINARIES (W50-T054 to T063, T203) and the control-byte name check (W50-T091) are now measured, not read off the platform name.
  - The mode-000 gates (W50-T099, T101, T102) use the `chmod 000 enforcement` capability, and W50-T085 uses `POSIX permission bits beyond read-only`.
  - The 0555 and 0444 cases ask their premise only after their own chmod.
  - H9 runs on Windows (W50-T097).
- **Group B** (Task 2, 290e3463):
  - In agents-record, R12, R22, R23 and R32 ask stillWritable; R32 runs on Windows.
  - R47 and the matrix's mode 000 shape use MODE_000_SKIP (W50-T050, T209), and the FIFO partial rows carry W50-T210.
  - kit-route case 1 asks stillWritable (W50-T089).
  - launcher's SIGTERM case is measured (W50-T090).
  - Both skills-doctor link cases run on Windows; its ESC and BEL case is measured (W50-T105).
  - packed-install keeps its skip under W50-T100.
- **Silent skips the static scan missed**:
  - Five sites printed a row and returned, which counted as a pass. They now call `ctx.skip` with an id: IN-03 (W50-T204), the FIFO link (W50-T206), the device links (W50-T207), and the refused-link cases (W50-T208).
  - Four partial cases now print their gated half with an id: W50-T203, T205, T209 and T210.
- **Probe loop** (Task 3): the first group A probe, 50935508390 at c50b3e6e, failed three cases.
  - Two were B3 cases. The doctor printed the marker path with `\`. This was fixed in the product (W50-T211).
  - The third was DI-17. Its expected kit home was in native spelling. The harness now spells it with pathText (W50-T212).
  - The re-run probe A (50936615463) and probe B (50937327361) are green, both at 4c763717. The TRIAGE rows now record these runs, and the passing lines are struck from the skips-by-name list (9e0b5d22).

## Task Commits

1. **Task 1: group A skip sites**: `c50b3e6e` (test)
2. **Task 2: group B skip sites**: `290e3463` (test)
3. **Task 3: windows-latest probe loop**:
   - `4c763717` (fix): the doctor's marker spelling and the DI-17 harness.
   - `9e0b5d22` (docs): the TRIAGE outcomes and probe ids.

## Windows-probe runs (all on win/50-skips, dispatched with windows-probe.yml only)

| Run | Head | Files | Result |
|-----|------|-------|--------|
| 50935508390 | c50b3e6e | group A | failure: 3 cases (W50-T211, W50-T212), fixed |
| 50936615463 | 4c763717 | group A | success: 123 passed, 22 skipped, 0 failed |
| 50937327361 | 4c763717 | group B | success: 494 passed, 8 skipped, 0 failed |

`git ls-remote --heads origin 'win/50-*'` lists only win/50-* branches: bounded, install, paths, runnables, scripts, scripts-diag and skips.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug] The doctor printed the marker path with backslashes on Windows**
- **Found during:** Task 3 (probe 50935508390)
- **Issue:** `install.ts` built the doctor's `markerFile` as `join(TARGET, ".grugops", "install.json")`. On Windows that spells the path with `\`, while the `target:` line of the same report uses `/`. The B3 FAIL line therefore did not name `.grugops/install.json`.
- **Fix:** `markerFile` is now spelled with canonicalPathSpelling. On POSIX the output is byte-identical.
- **Files modified:** install/install.ts, install/install.js
- **Commit:** 4c763717

**2. [Rule 1 - Bug, harness] DI-17 compared the recorded kit home against a native path**
- **Found during:** Task 3 (probe 50935508390)
- **Issue:** install records GRUGOPS_HOME in canonical spelling, but the test expected the native `w.kitHome`.
- **Fix:** the expected value is spelled with pathText. The recorded value is not normalized.
- **Files modified:** install/installer-prune.test.ts
- **Commit:** 4c763717

**3. [Rule 1 - Bug, harness] Expected script words and the cwd premise in installer-prune**
- **Found during:** Task 1
- **Issue:** the T086 and T087 rows now run on Windows. They compared the printed script word with a native join, and they tested the cwd premise with `REPO_ROOT + "/"`.
- **Fix:** the script word is spelled with pathText, and the cwd premise uses `insideCheckout` (the shared helper).
- **Files modified:** install/installer-prune.test.ts
- **Commit:** c50b3e6e

**Total deviations:** 3 auto-fixed (1 product, 2 harness). **Impact:** the product fix only changes how one printed path is spelled. No skip covers a product bug.

## Deferred Issues

- The marker reader's reason text names its component path in native spelling, so on Windows the text in parentheses holds `C:\...\.grugops`. This is cosmetic and is recorded in deferred-items.md under Plan 50-08.

## Issues Encountered

None beyond the three probe failures above.

## Next Phase Readiness

The 14 install files are done for D-04. The remaining skip sites, under scripts/ and the e2e files, belong to later plans of phase 50.

## Self-Check: PASSED

- FOUND: .planning/phases/50-windows-ci-green/50-08-SUMMARY.md
- FOUND: commits c50b3e6e, 290e3463, 4c763717, 9e0b5d22 (all ancestors of HEAD)
- FOUND: .tmp-build/w50/skips-2a/vitest-report.json and .tmp-build/w50/skips-2b/vitest-report.json; 50-probe-report.mjs over both exits 0
