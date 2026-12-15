---
phase: 46-one-command-install-and-install-migrate-docs
plan: 26
subsystem: install
tags: [npx, uninstall, home-refusal, packed-install, vitest-timeout, review-disposition, full-suite]

requires:
  - phase: 46-25
    provides: "the review disposition with open: 3 (IN-09, IN-10, IN-12)"
provides:
  - "uninstall reads an unrecorded runnable's kit file from GRUGOPS_SRC under npx and from a checkout alike (review IN-09)"
  - "uninstall's home refusal names the walk-up with install.ts's wording when TARGET_FROM_WALK_UP (review IN-10)"
  - "PACKED_TEST_TIMEOUT_MS = 1_560_000 and a step-budget guard derived from scripts/packed-install-check.ts (review IN-12)"
  - "the round's full-suite run: only the five baseline reds fail, by name"
  - "46-REVIEW-DISPOSITION.md: open: 0, total: 48"
affects: [46 verify-work, G-46-17, release gates]

actuals:
  tokens: 4300
  tasks: 3
  commits: 7
plan_head_before: 7d601344a06e902bcd948985d9a210c240410c64
plan_head_after: c8379f0da7f365b914862d205df4c724e1642c0b

tech-stack:
  added: []
  patterns:
    - "A test timeout that wraps a blocking child-run script is held by a guard that derives the budget from the script's own source text"

key-files:
  created: []
  modified:
    - install/uninstall.ts
    - install/uninstall.js
    - install/npx-mode.test.ts
    - install/target-rules.test.ts
    - install/packed-install.test.ts
    - .planning/phases/46-one-command-install-and-install-migrate-docs/46-REVIEW-DISPOSITION.md

key-decisions:
  - "IN-09: uninstall reads the package's own file (join(GRUGOPS_SRC, ...srcRel.split('/'))) to word the left line, as the sibling callers do; the path is never printed, so INST-05 holds"
  - "IN-10: uninstall's walk-up refusal uses install.ts's opening clause with uninstall's existing tail"
  - "IN-12: the packed test timeout is 1_560_000 (10 x STEP_TIMEOUT_MS + 60 s); STEP_TIMEOUT_MS is unchanged"

patterns-established:
  - "Step-budget guard: read STEP_TIMEOUT_MS and count the child-run call sites from the check script, assert the test timeout covers their product"

requirements-completed: [INST-04, INST-05, INST-06]

coverage:
  - id: D1
    description: "Under npx, uninstall reports an unrecorded byte-identical runnable as byte-identical and prints no source folder (IN-09)"
    requirement: INST-05
    verification:
      - kind: integration
        ref: "install/npx-mode.test.ts#an unrecorded runnable byte-identical to its source is reported byte-identical, as from a checkout, and no line names the source folder (review IN-09)"
        status: pass
      - kind: other
        ref: "scratch run through install/install.js and install/uninstall.js with GRUGOPS_NPX_VERSION set (plan Task 1 verify 2)"
        status: pass
    human_judgment: false
  - id: D2
    description: "Uninstall's home refusal says the git top level found from the current folder is the home directory when the walk-up chose it (IN-10)"
    requirement: INST-04
    verification:
      - kind: integration
        ref: "install/target-rules.test.ts#a dotfiles home: from <home>/Downloads with no target, uninstall is refused and says the top level found is the home directory (review IN-10)"
        status: pass
    human_judgment: false
  - id: D3
    description: "The packed-install test's timeout covers its step budget (IN-12)"
    requirement: INST-06
    verification:
      - kind: unit
        ref: "install/packed-install.test.ts#PACKED_TEST_TIMEOUT_MS is at least the child runs of scripts/packed-install-check.ts times its STEP_TIMEOUT_MS"
        status: pass
      - kind: integration
        ref: "install/packed-install.test.ts#previews, installs twice, checks, updates, migrates, matches a checkout install, and uninstalls from an empty cache"
        status: pass
    human_judgment: false
  - id: D4
    description: "The review disposition records IN-09, IN-10 and IN-12 fixed, open: 0, total: 48"
    verification:
      - kind: other
        ref: "plan Task 3 verify 3 and 4 (disposition OK; plan 46-26 source commits OK)"
        status: pass
    human_judgment: false

duration: 39min
completed: 2026-12-01
status: complete
---

# Phase 46 Plan 26: Uninstall npx comparison, walk-up home refusal and packed-test timeout Summary

**Under npx, uninstall now compares an unrecorded runnable with the package's own file and says "byte-identical" without printing the cache folder; its home refusal names the walk-up as install's does; the packed-install test timeout (1_560_000 ms) is held to ten child runs of STEP_TIMEOUT_MS by a guard. The round's full suite fails only on the five baseline reds.**

## Performance

- **Duration:** 39 min (of which 33.8 min was the full suite)
- **Started:** 2026-12-01T13:43:52Z
- **Completed:** 2026-12-01T14:23:10Z
- **Tasks:** 3
- **Files modified:** 6

## Accomplishments

- IN-09: `reportUnrecordedRunnables` passes `join(GRUGOPS_SRC, ...srcRel.split("/"))` instead of `${SOURCE_NAME}/${srcRel}` (a pseudo-path under `npm:grugops@<v>` that named no file).
- IN-10: the D-15 home refusal in uninstall picks its sentence on `TARGET_FROM_WALK_UP`: "refusing: the git top level found from <cwd> is your home directory (<home>); uninstall acts on a repository, not the home folder. Pass --target <repo>."
- IN-12: `PACKED_TEST_TIMEOUT_MS = 1_560_000`, and a guard (not skipped on any platform) that reads `scripts/packed-install-check.ts`, takes `STEP_TIMEOUT_MS` (150000) and counts 10 child-run call sites.
- The full suite for the round (plans 46-24 to 46-26) shows no new failure. The disposition now has no open finding.

## TDD runs (red, then green)

### IN-09 (Task 1, tracer)

- **RED** (`npx vitest run install/npx-mode.test.ts`, commit 730c58cd): 17 tests, 1 failed, 16 passed. The target case failed on the planned assertion:
  `Received: "  left           tools/grugops/claim.js (it differs from this kit version's file, and nothing this run read shows who wrote it; install has no record of writing it — it is not in the install ledger; left in place)"`.
  Semantic assessment: the target test ran and failed on the byte-identical assertion for the reason the plan names (the wrong "differs" wording). There was no load, syntax or fixture fault.
- **GREEN** (commit 3159ee3c): 17 passed.
- **Scratch run through the real binaries** (plan verify 2):
  ```
    left           tools/grugops/claim.js (it is byte-identical to its source, but install has no record of writing it — it is not in the install ledger; left in place)
  source: npm:grugops@3.1.0-rc.1
  npx-marker uninstall through the real binaries: byte-identical, no source folder printed OK
  ```
- Verify 3: `IN-09 source, typecheck and freshness OK` (103 committed .js files fresh).
- Tracer gate: interactive, end-of-phase, automated-only verify. All three verifies were re-run and passed before expansion.

### IN-10 (Task 2)

- **RED** (`npx vitest run install/target-rules.test.ts -t "review IN-10"`, commit b57cec26): 1 failed, 53 skipped. The output was `expected 'refusing: the target is your home dir…' to contain 'the git top level found from'`, with stderr `refusing: the target is your home directory (<scratch>/home); uninstall acts on a repository, not the home folder. Pass --target <repo>.`
- **GREEN** (commit 5a46ced7): `npx vitest run install/target-rules.test.ts install/message-references.test.ts install/agents-record.test.ts` gave 3 files and 297 tests passed. That run includes the existing `uninstall --target <home>` case, which keeps the plain sentence.

### IN-12 (Task 2)

- **RED** (`npx vitest run install/packed-install.test.ts -t "review IN-12"`, commit 1d6a7994): 1 failed, 1 skipped, with `10 child runs x 150000 ms: expected 170000 to be greater than or equal to 1500000`.
- **GREEN** (commit ba67cc71): the guard passes (1 passed, 1 skipped).
- **Full packed-install file** (`TMPDIR=<scratchpad>/46-26/tmp npx vitest run install/packed-install.test.ts`): 2 passed in 4.49 s. The round trip itself (npm pack, then ten steps) took 3568 ms, as shown by the verbose re-run (4.22 s total).

Task 2 verifies: `IN-10 and IN-12 source, typecheck and freshness OK`. `install.ts, packed-install-check and the workflows untouched by plan 46-26`.

## Full suite (Task 3)

Command: the plan's verify 1. It ran with TMPDIR in the session scratchpad (`.../scratchpad/46-26/suite/tmp`), the e2e lane excluded and a 3600 s bound. It started at 2026-12-01T13:48:36Z and ran for 2027 s (33.8 min). No EDQUOT or quota error appeared in the output.

- **Totals:** 163 test files, 13282 tests: 13275 passed, 5 failed, 2 skipped. 4 files had failures. vitest exited 1 because of the 5 failures.
- **Failing tests, each matched by file and name:**
  1. baseline: install/install.test.ts :: readUserFile: a unix socket is `not-regular` (socket)
  2. baseline: install/installer-fs-census.test.ts :: every node:fs export whose name may mark a content read is classified, two-sided, in CONTENT_READER or NOT_CONTENT_READER
  3. baseline: install/skills-doctor.test.ts :: the reader's stderr, naming a role file whose name holds ESC and BEL, is printed without them
  4. baseline: scripts/context-io.test.ts :: BOUND: the ancestor walk is limited, so a configuration far above the cwd is not reached
  5. baseline: scripts/context-io.test.ts :: the published step limit is the one the walk has, driven from the sentence itself
- **Comparison result:** `13282 tests, 5 failed, 0 outside the baseline` (compare exit 0). No OUTSIDE name, so no base-commit worktree run was needed.

## Task Commits

1. **Task 1: IN-09.** `730c58cd` (test, red) and `3159ee3c` (fix, green)
2. **Task 2: IN-10 and IN-12.** `b57cec26` (test, red), `5a46ced7` (fix), `1d6a7994` (test, red) and `ba67cc71` (fix)
3. **Task 3: full suite and disposition.** `c8379f0d` (docs)

### Disposition rows as written

```
| IN-09 | info | fixed | plan 46-26 (730c58cd, 3159ee3c); the kit file is read from the package and never printed (not in the current review) |
| IN-10 | info | fixed | plan 46-26 (b57cec26, 5a46ced7) (not in the current review) |
| IN-12 | info | fixed | plan 46-26 (1d6a7994, ba67cc71) (not in the current review) |
```

The frontmatter sets `disposition: fixed` for all three and has `open: 0` and `total: 48`. Verify output: `disposition OK` and `plan 46-26 source commits OK`. `grep -c "plan 46-26 ("` gives 3, and `disposition: open` gives 0.

## Files Created/Modified

- `install/uninstall.ts` / `install/uninstall.js`: the IN-09 read path and the IN-10 walk-up sentence
- `install/npx-mode.test.ts`: the IN-09 case and a local `dropLedgerEntry` helper
- `install/target-rules.test.ts`: the IN-10 dotfiles-home uninstall case
- `install/packed-install.test.ts`: `PACKED_TEST_TIMEOUT_MS` and the step-budget guard
- `46-REVIEW-DISPOSITION.md`: three rows and entries fixed, `open: 0`

## Decisions Made

All decisions followed the plan's recorded choices (see key-decisions). The IN-09 shape reads the package's file and does not keep a spec-relative pseudo-path. The planner flagged this choice to the maintainer.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug, stale doc] Two uninstall.ts comments still said the unrecorded-file report names the package spec**
- **Found during:** Task 1 (GREEN)
- **Issue:** The NPX_VERSION block comment and the SOURCE_NAME doc comment both said "the report of unrecorded files name[s] npxSourceSpec(NPX_VERSION)". After the fix, that report reads GRUGOPS_SRC and never used SOURCE_NAME for anything printed. The plan said "Change nothing else", but these comments would have described the bug as intended behavior.
- **Fix:** Both comments now say only that the `source:` banner line names the package spec under npx. No code changed beyond the planned argument.
- **Files modified:** install/uninstall.ts, install/uninstall.js (comments only)
- **Verification:** typecheck, freshness, and npx-mode 17/17
- **Committed in:** 3159ee3c (the Task 1 fix commit, so the planned file set for that commit holds)

**Total deviations:** 1 auto-fixed (Rule 1, comment accuracy). **Impact:** none on behavior.

## Issues Encountered

None. The packed-install round trip ran in 3.6 s here, because npm installs from the local tarball. The new ceiling only matters for slow runners.

## TDD Gate Compliance

For each finding, a `test(46-26)` commit comes before its `fix(46-26)` commit. The plan uses `fix` rather than `feat` for GREEN. Each RED was shown to fail on its target assertion, as described above.

## User Setup Required

None.

## Next Phase Readiness

End of phase, for the maintainer: G-46-16 and G-46-17 are ready for /gsd-verify-work. The live checks that plan 46-24 lists stay pending until the next push of main and the next release tag. UAT tests 2, 3 and 7 already wait on that tag. 46-UAT.md and 46-VERIFICATION.md were not edited.

## Self-Check: PASSED

- The 5 modified source/test files exist.
- Commits 730c58cd, 3159ee3c, b57cec26, 5a46ced7, 1d6a7994, ba67cc71 and c8379f0d are ancestors of HEAD.
- No stubs, TODOs or placeholders appear in the plan's diff.

---
*Phase: 46-one-command-install-and-install-migrate-docs*
*Completed: 2026-12-01*
