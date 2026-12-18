---
phase: 49-safe-runs-recovery-and-claim-check
plan: 08
subsystem: testing
tags: [vitest, gate-fix, version-skew, census, runnable-stamp]

requires:
  - phase: 49-safe-runs-recovery-and-claim-check
    provides: "plans 49-01 and 49-04 (run-bounded.js and recover.js joined the built-together set); plans 49-02 and 49-03 (the prose with host counts)"
provides:
  - "The five waiting edits committed alone, by path (f6637291)"
  - "stampedPrograms(dir) and builtTogetherRemedy(dir) in scripts/fault-inject.test-support.ts"
  - "upstream.test.ts and state-check.test.ts read the built-together set from the stamped programs on disk"
  - "deferred-items.md with a Status column, both old rows closed and a GATE-01 row"
affects: [49-09, 49-13, 49-16, 49-17]

actuals:
  tokens: 4245      # chars/4 over the realized diff of this plan's three task commits (16978 chars)
  tasks: 2
  commits: 3
plan_head_before: f60a8bd8de98727f713002b17f878b1650248392
plan_head_after: ce859c6f28cf12f6dd4f845c0c02cd65aea9c2c6

tech-stack:
  added: []
  patterns:
    - "A test that expects the built-together program set reads it from the stamped .js files on disk, never from the list constant inside the program under test"

key-files:
  created: []
  modified:
    - install/host-tools.ts
    - install/host-tools.js
    - install/mode-census.test.ts
    - scripts/flow-guidance-text.test.ts
    - scripts/host-subagents.test.ts
    - scripts/fault-inject.test-support.ts
    - scripts/runnable-ref/upstream.test.ts
    - scripts/runnable-ref/state-check.test.ts
    - .planning/phases/49-safe-runs-recovery-and-claim-check/deferred-items.md

key-decisions:
  - "The five waiting edits matched exactly what deferred-items.md names (four rewordings, their compiled copy, the census 94 -> 96 with a dated comment), so they were committed as found, alone, by path"
  - "The version-skew tests read the built-together set from the .js files beside them that carry a RUNNABLE_STAMP_LINE; the one pinned literal list stays in generate-runnable-embeds.test.ts"

patterns-established:
  - "stampedPrograms / builtTogetherRemedy: the expected remedy follows the disk, so a ninth program moves no expectation"

requirements-completed: [BOUND-01, BOUND-03, RECOV-02]

coverage:
  - id: D1
    description: "The two deferred gate tests (mode census, host-count prose) pass on committed files"
    requirement: RECOV-02
    verification:
      - kind: unit
        ref: "npx vitest run install/mode-census.test.ts install/host-tools-prose.test.ts scripts/flow-guidance-text.test.ts scripts/host-subagents.test.ts"
        status: pass
      - kind: other
        ref: "git diff --quiet HEAD -- <the five files> && git status --porcelain -- grugops-roadmap-proposal.md"
        status: pass
    human_judgment: false
  - id: D2
    description: "The eight GATE-01 version-skew cases pass, with the remedy read from the stamped programs on disk"
    requirement: BOUND-01
    verification:
      - kind: unit
        ref: "npx vitest run scripts/runnable-ref/upstream.test.ts scripts/runnable-ref/state-check.test.ts scripts/generate-runnable-embeds.test.ts"
        status: pass
      - kind: unit
        ref: "npx vitest run scripts/check-foundation-guards.test.ts"
        status: pass
      - kind: other
        ref: "npx tsc -p tsconfig.tests.json"
        status: pass
    human_judgment: false
  - id: D3
    description: "deferred-items.md closes both old rows and records GATE-01"
    verification:
      - kind: other
        ref: "grep -c 'closed by plan 49-08' deferred-items.md (prints 3)"
        status: pass
    human_judgment: false

duration: 6min
completed: 2026-12-18
status: complete
---

# Phase 49 Plan 08: Commit the waiting gate fix and repair the version-skew tests Summary

**The five waiting gate edits are committed alone, and the version-skew tests in upstream.test.ts and state-check.test.ts now read the built-together set from the stamped programs on disk, which closes the ten failures of the cfc80661 run.**

## Performance

- **Duration:** 6 min
- **Started:** 2026-12-18T08:46:51Z
- **Completed:** 2026-12-18T08:52:45Z
- **Tasks:** 2
- **Files modified:** 9

## Accomplishments

- Read the diff of the five waiting files before touching them. It held only the four rewordings deferred-items.md names (`every other host`, `each other host`), their compiled copy in host-tools.js, and `SCRIPTS_TEST_FILE_COUNT` 94 -> 96 with a dated comment. Listing `scripts/` shows 96 `.test.ts` files, and neither bounded-run-model.test.ts nor recover-model.test.ts has a chmod call or a `.mode` read. Committed the five files alone, by path.
- Added `stampedPrograms(dir)` and `builtTogetherRemedy(dir)` to `scripts/fault-inject.test-support.ts`. `REMEDY` in upstream.test.ts is now `builtTogetherRemedy(import.meta.dirname)`, with a premise case: the set holds upstream.js and trace-render.js and has more than three names.
- In state-check.test.ts, `SIBLING_NAMES` and the literal remedy come from the same functions. The block comment and the two case titles no longer say "four". A premise checks that the set holds the four copies the cases edit.
- deferred-items.md gained a Status column. Both old rows are closed with f6637291, and a GATE-01 row is closed with 38341b69.

## Task Commits

1. **Task 1: Tracer, the two deferred gate tests pass on committed files** - `f6637291` (fix)
2. **Task 2: The version-skew tests read the built-together set from the stamped programs (GATE-01)** - `38341b69` (test), then `ce859c6f` (docs, deferred-items.md)

**Plan metadata:** recorded in the docs(49-08) completion commit.

## Files Created/Modified

- `install/host-tools.ts`, `install/host-tools.js` - one host count in a doc comment reworded without a number
- `install/mode-census.test.ts` - `SCRIPTS_TEST_FILE_COUNT` 94 -> 96, re-derived by listing
- `scripts/flow-guidance-text.test.ts`, `scripts/host-subagents.test.ts` - case titles and one message reworded without a host count
- `scripts/fault-inject.test-support.ts` - `stampedPrograms`, `builtTogetherRemedy`, and an import of `RUNNABLE_STAMP_LINE`
- `scripts/runnable-ref/upstream.test.ts` - `REMEDY` read from disk, and a premise case
- `scripts/runnable-ref/state-check.test.ts` - `SIBLING_NAMES` and the remedy read from disk; "four" wording removed; a premise added
- `.planning/phases/49-safe-runs-recovery-and-claim-check/deferred-items.md` - Status column, a GATE-01 row

## Verification

- Plan-level: one vitest call over the seven named files: 7 files, 946 tests passed.
- `scripts/check-foundation-guards.test.ts`, which pins facts about both fault-inject.test-support.ts and runnable-stamp.ts: 383 passed.
- `npx tsc -p tsconfig.tests.json`: exit 0.
- `git status --porcelain -- grugops-roadmap-proposal.md` prints `?? grugops-roadmap-proposal.md`. The file was never staged, moved or changed.
- No EDQUOT (-122) error was seen in any run.

## Decisions Made

- The waiting edits held nothing beyond the plan's list, so the stop-and-report branch of Task 1 did not trigger.
- The case `version skew` filter in upstream.test.ts ran 12 cases, the premise included, and all passed. The eight that failed at cfc80661 are among them; their earlier failure was not re-run here, because reproducing it would need the old test text.

## Deviations from Plan

### Additions

**1. [Rule 2 - Missing check] A premise in state-check.test.ts that the read set holds the four copies the cases edit**
- **Found during:** Task 2
- **Issue:** With `SIBLING_NAMES` read from disk, a case that edits claim.js, state-roll.js or trace-render.js relies on that name being in the set
- **Fix:** The existing PREMISE case first checks that the set holds state-check.js, trace-render.js, state-roll.js and claim.js
- **Files modified:** scripts/runnable-ref/state-check.test.ts
- **Committed in:** 38341b69

**Precondition note:** the plan's precondition names 49-CONTEXT.md as the orchestrator's modified file. At start the orchestrator's modified file was `.planning/STATE.md` instead, as the dispatch prompt said it would be, and no other tracked file was modified. Treated as met.

**Total deviations:** 1 small addition (Rule 2).
**Impact on plan:** None on scope. The addition only guards the new disk-read set.

## Issues Encountered

None.

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

The tree holds no waiting edits but STATE.md, so plans 49-13 and 49-16 can edit `scripts/flow-guidance-text.test.ts` without mixing in someone else's change. Ready for 49-09.

## Self-Check: PASSED

- FOUND: scripts/fault-inject.test-support.ts
- FOUND: .planning/phases/49-safe-runs-recovery-and-claim-check/deferred-items.md
- FOUND: f6637291, 38341b69, ce859c6f (each an ancestor of HEAD)
