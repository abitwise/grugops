---
phase: 50-windows-ci-green
plan: 17
subsystem: testing
tags: [windows, ci, hidden-pass, census, vacuous-return, ctx-skip, triage]
status: complete

requires:
  - phase: 50-13
    provides: "the silent-skip census in scripts/check-platform-shapes.test.ts and the --log check of 50-probe-report.mjs"
  - phase: 50-16
    provides: "the closing ci run 51307278980, whose Windows report counted the two gap cases passed"
provides:
  - "the two gap cases of 50-VERIFICATION reported skipped on windows-latest (W50-T262, W50-T263), and still run on Linux"
  - "two census rules, vacuous-return and literal-skip-assertion, red on the code of 9bf7e1af with 12 sites and green now"
  - "W50-T264 (canonical-path), W50-T265 (board-read) and W50-T266 (compactor): cases that could return with no assertion are reported skipped"
  - "50-TRIAGE.md rows W50-T262 to W50-T266, two by-name lines and a plan 50-17 decision entry"
affects: [50-18, 50-19, 50-20, 50-verification, windows-ci]

actuals:
  tokens: 14536   # chars/4 over git diff 5ef40a0d..8ebf8b06 (58143 bytes)
  tasks: 3
  commits: 5      # measured: git rev-list --count
plan_head_before: 5ef40a0d4f6754c5d5a9efe72da85d1bf39bf0c4
plan_head_after: 8ebf8b06bf5de2909c6edcb0b54032590087aaa5

tech-stack:
  added: []
  patterns:
    - "a case that cannot make its precondition ends through ctx.skip inside the try whose finally undoes the fixture"
    - "a new census rule is shown red over the old code before any site is fixed, with the site list recorded"

key-files:
  created:
    - .planning/phases/50-windows-ci-green/50-17-SUMMARY.md
  modified:
    - scripts/check-foundation-guards.test.ts
    - scripts/kit-model.test.ts
    - scripts/check-platform-shapes.test.ts
    - install/canonical-path.test.ts
    - install/mode-census.test.ts
    - scripts/board-read.test.ts
    - scripts/compactor.test.ts
    - scripts/context-io.test.ts
    - .planning/phases/50-windows-ci-green/50-TRIAGE.md

key-decisions:
  - "No skip-census tag excuses a vacuous-return or literal-skip-assertion finding, and there is no file, case or helper exemption"
  - "The literal rule also reads a `+` with a computed part, as it reads a template with one, so `\"SKIPPED: \" + reason` is seen"
  - "The five no-op compactor sweep combinations stay registered and are reported skipped on every OS"

patterns-established:
  - "The census decides by the position of the first expect or .skip call in the test body; its LIMITS text says what that misses"

requirements-completed: []  # WIN-01 is this plan's requirement; it stays open until the phase verifier passes (plan 50-20)

coverage:
  - id: D1
    description: "The two gap cases of 50-VERIFICATION are reported skipped, not passed, on windows-latest, and pass on Linux"
    requirement: WIN-01
    verification:
      - kind: integration
        ref: "windows-probe run 51609229793 at 2c015249, read with 50-probe-report.mjs --skips: both cases listed"
        status: pass
      - kind: unit
        ref: "scripts/check-foundation-guards.test.ts#RED: a host role directory that cannot be read fails closed, naming the directory (Linux)"
        status: pass
      - kind: unit
        ref: "scripts/kit-model.test.ts#THROWS naming the directory when a present subpath is permission-denied (Linux)"
        status: pass
    human_judgment: false
  - id: D2
    description: "The census sees a return before any assertion and an assertion on a literal skip text; it named 12 sites on the old code and names none now"
    requirement: WIN-01
    verification:
      - kind: unit
        ref: "scripts/check-platform-shapes.test.ts#every scanned test file is free of an untagged silent-skip site (Linux, and windows-latest in probe 51620927358)"
        status: pass
      - kind: unit
        ref: "scripts/check-platform-shapes.test.ts#B9 to B13"
        status: pass
    human_judgment: false
  - id: D3
    description: "The other swept sites report a skip: canonical-path W50-T264, board-read W50-T265, compactor W50-T266; context-io holds no unreachable return"
    requirement: WIN-01
    verification:
      - kind: unit
        ref: "install/canonical-path.test.ts with GRUGOPS_PLATFORM_SHAPES_FORCE_ABSENT=\"isOwnLink link\": 4 isOwnLink cases skipped"
        status: pass
      - kind: integration
        ref: "windows-probe run 51620927358 at 0114e889: 1378 passed, 0 failed, 44 skipped in 7 files"
        status: pass
    human_judgment: false
  - id: D4
    description: "Every new id has a triage row, and each Windows-only skip in the two probe reports has a by-name line"
    requirement: WIN-01
    verification:
      - kind: other
        ref: "50-probe-report.mjs --skipped-not-in --triage over both reports (exit 0, 40 skips); 50-derive-baseline.mjs --verify-triage (exit 0, 266 rows)"
        status: pass
    human_judgment: false

duration: 2h 10m
completed: 2026-12-24
---

# Phase 50 Plan 17: The two hidden Windows passes, and a census that sees that kind Summary

**The two cases 50-VERIFICATION found are now reported skipped on windows-latest. The silent-skip census has two more rules, which named 12 sites on the old code and name none now.**

## Performance

- **Duration:** about 2h 10m, most of it waiting for other vitest runs on this machine and for the two Windows probes
- **Started:** 2026-12-24T14:00:19Z
- **Last task commit:** 2026-12-24, before 16:10:08Z
- **Tasks:** 3 of 3
- **Files modified:** 9, plus this summary

## Accomplishments

### Task 1: the two gap cases

**Before.** In the Windows report of ci 51307278980, `--skips` listed neither case (0 matching lines), and `--require-pass` found both passed.

**After.** Probe **51609229793** at 2c015249, success. `50-probe-report.mjs --skips` prints:

```
skipped scripts/check-foundation-guards.test.ts > guard_host_spawn (47-10) RED: a host role directory that cannot be read fails closed, naming the directory
skipped scripts/kit-model.test.ts > kit-model listPluginDefaultComponentFiles (the forbidden absence-or-coverage probe) THROWS naming the directory when a present subpath is permission-denied
```

| File | Windows passed | Failed | Skipped |
|---|---|---|---|
| scripts/check-foundation-guards.test.ts | 382 | 0 | 1 |
| scripts/kit-model.test.ts | 107 | 0 | 1 |
| install/mode-census.test.ts | 15 | 0 | 0 |

Both cases run their assertions and pass on Linux as a normal user. Both give the mode back in a `finally` that also runs when `ctx.skip` ends the case.

`SCRIPTS_CHMOD_COUNT` is 50, read from the census's own failure message (`expected 50 to be 51`, kit-model 2).

### Task 2: the two census rules

**Red, synthetic cases.** With the rules absent, B9 to B13 all failed (5 failed, 8 passed). B10 and B11 failed too, because each holds a positive control beside its negatives.

**Red, whole tree.** With the rules in place and the two Task 1 files put back to their text at 9bf7e1af, the case `every scanned test file is free of an untagged silent-skip site` failed with `expected [ …(12) ] to deeply equal []`:

```
install/canonical-path.test.ts:271 vacuous-return
install/canonical-path.test.ts:276 vacuous-return
install/canonical-path.test.ts:282 vacuous-return
install/canonical-path.test.ts:289 vacuous-return
scripts/board-read.test.ts:903 vacuous-return
scripts/check-foundation-guards.test.ts:16254 vacuous-return
scripts/compactor.test.ts:1308 vacuous-return
scripts/context-io.test.ts:19114 vacuous-return
scripts/context-io.test.ts:19125 vacuous-return
scripts/context-io.test.ts:19138 vacuous-return
scripts/context-io.test.ts:19156 vacuous-return
scripts/kit-model.test.ts:1648 literal-skip-assertion
```

That is the count and the list the plan expected. No rule was adjusted to reach it.

**Green.** After the fixes the seven files gave 1416 passed, 0 failed, 6 skipped on Linux. The whole-tree case and B9 to B13 passed by name. The six skips are the five W50-T266 combinations and the Ruby-loader case of context-io, which needs Ruby.

**The no-link run.** With the link shape forced absent on Linux, 0 of the four isOwnLink cases were reported skipped before the edit (88 passed), and 4 after.

### The 15 swept sites

| Site at 9bf7e1af | Reading | Handling |
|---|---|---|
| scripts/check-foundation-guards.test.ts:16254 | returned when the mode-000 folder could be read | ctx.skip, W50-T262 |
| install/canonical-path.test.ts:271 | returned when no link could be made | ctx.skip, W50-T264 |
| install/canonical-path.test.ts:276 | the same | ctx.skip, W50-T264 |
| install/canonical-path.test.ts:282 | the same | ctx.skip, W50-T264 |
| install/canonical-path.test.ts:289 | the same, for the relative link | ctx.skip, W50-T264 |
| scripts/board-read.test.ts:903 | returned for root | `it.skipIf(IS_ROOT)`, W50-T265 |
| scripts/compactor.test.ts:1308 | five combinations changed nothing and returned | ctx.skip on every OS, W50-T266 |
| scripts/context-io.test.ts:19114 | `in11Link` with `testCtx` skips by itself, so the return was never reached | plain call, no return |
| scripts/context-io.test.ts:19125 | the same | plain call, no return |
| scripts/context-io.test.ts:19138 | the same | plain call, no return |
| scripts/context-io.test.ts:19156 | the same | plain call, no return |
| install/closing-claims.test.ts:943 | `ctx.skip()` is right before the return | unchanged, no finding |
| install/installer-cross-version.test.ts:395 | `ctx.skip()` is right before the return | unchanged, no finding |
| install/installer-cross-version.test.ts:415 | `ctx.skip()` is right before the return | unchanged, no finding |
| scripts/runnable-ref/read-sites.test.ts:1278 | a `ctx.skip(` call comes earlier in the body, and `assertReadRule(...)` runs right before the return | unchanged, no finding |

The second gap case, scripts/kit-model.test.ts:1648, is not among the 15 because it had an `expect` before its return. It is ctx.skip now (W50-T263).

`SKIP_CENSUS_TAGGED` and `SKIP_CENSUS_TAG_KINDS` are unchanged.

### Task 3: the records and the second probe

Probe **51620927358** at 0114e889, success:

| File | Passed | Failed | Skipped |
|---|---|---|---|
| install/canonical-path.test.ts | 88 | 0 | 0 |
| install/mode-census.test.ts | 15 | 0 | 0 |
| scripts/board-read.test.ts | 164 | 0 | 14 |
| scripts/check-platform-shapes.test.ts | 42 | 0 | 1 |
| scripts/compactor.test.ts | 218 | 0 | 5 |
| scripts/context-io.test.ts | 744 | 0 | 23 |
| scripts/kit-model.test.ts | 107 | 0 | 1 |

The census case passed by name. The four isOwnLink cases passed. The five no-op combinations were skipped, and the other 19 of the sweep passed.

## Verification

| Check | Exit | Result |
|---|---|---|
| reader over probe 51609229793 with `--log --log-not-in --triage` | 0 | 0 printed skip rows |
| both gap cases in its `--skips` list | 0 | 2 lines |
| reader over probe 51620927358 with `--require-pass`, `--log --log-not-in --triage` | 0 | 18 printed Windows-only rows, 0 without a W50 id |
| `--skipped-not-in` the Linux report, `--triage`, over both probe reports | 0 | 40 skips, each with a by-name line |
| `50-derive-baseline.mjs --verify-triage` | 0 | 266 triage rows; 48 union files checked |
| `npm run build` and `npm run typecheck` | 0 | no error |
| package, lockfile, role and product diff since 9bf7e1af | 0 | only `*.test.ts` files changed |
| `git ls-remote --heads origin 'win/50-*'` | 0 | only `refs/heads/win/50-gaps` |

The full local suite was not run, as the plan says.

## Task Commits

1. **Task 1: the two gap cases** - `2c015249` (fix), probe record `2859aecf` (docs)
2. **Task 2: the census rules and the ten other sites** - `a53ce361` (test)
3. **Task 3: triage rows and the second probe** - `0114e889` (docs), probe record `8ebf8b06` (docs)

## Decisions Made

As in the frontmatter.

## Deviations from Plan

**1. [Rule 2 - Missing critical] The literal rule also reads a `+` with a computed part**
- **Found during:** Task 2
- **Issue:** the plan's rule arms on a `+` of string literals and templates only. `expect("SKIPPED: " + reason)` would have passed unseen, although the same text as a template is a finding.
- **Fix:** the literal parts of a `+` are read, and a computed part adds no text. B12 covers it. The count on the old code stayed 12.
- **Committed in:** a53ce361

**2. Order of the by-name lines.** The two lines went in with the probe record (2859aecf), not with the first commit, because their intro names the probe that reported the cases skipped.

**3. RED and the fix share one commit in Task 2.** The plan names one `test(50-17)` commit, so no separate commit holds the failing state. The two red runs are quoted above.

**Total deviations:** 1 auto-fixed (missing critical), 2 of order. **Impact:** none on scope.

## Issues Encountered

- **What the census still does not see** is in its LIMITS text. The main ones are a return after an `expect` on a premise only, a return reached without passing the `expect` written above it, and a return in a nested function, a helper or a hook.
- **Other projects' vitest runs** were active on this machine. Each local run waited until none was found.

## User Setup Required

None.

## Next Phase Readiness

Ready for 50-18. WIN-01 and T-50-36 stay open until the phase verifier passes. The scratch branch `win/50-gaps` stays on origin at 0114e889; plan 50-20 deletes it. The next `main` run will report five more skips on both legs (W50-T266) and two more on Windows (W50-T262, W50-T263).

---
*Phase: 50-windows-ci-green*
*Completed: 2026-12-24*

## Self-Check: PASSED

The files named above exist, and the five task commits are ancestors of HEAD.
