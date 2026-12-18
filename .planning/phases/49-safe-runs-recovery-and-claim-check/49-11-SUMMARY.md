---
phase: 49-safe-runs-recovery-and-claim-check
plan: 11
subsystem: queue
tags: [claim.js, adopt, sweep, lock, mkdir, runnable-embeds, gap-closure, CR-02]

requires:
  - phase: 49-safe-runs-recovery-and-claim-check
    provides: "plan 49-03 (the claim's origin lines, classifyClaimOrigin, pidLiveness, sweepStale by origin, releaseClaim), plan 49-10 (the runnable set this plan regenerates)"
provides:
  - "adoptClaim(queueRoot, task, origin, context) in scripts/claim.ts, with AdoptOutcome, ADOPT_LOCK_NAME (`adopting`) and ADOPT_REASONS (seven fixed strings)"
  - "claimRecordText: one record writer for a claim and an adoption, with the CR/LF guard on by, agent, level, at, host, session and pid"
  - "`claim.js adopt TASK [--root <dir>]`: `adopted TASK by ADAPTER` (exit 0) or `not-adopted TASK: REASON` (exit 1); no --by"
  - "sweepStale lists a claim directory holding adopting/ as unknown at any age, takes the same lock before a reclaim, and reads the record again under it"
  - "A reclaim removes every entry but the lock first and the lock last (removeReclaimedClaim)"
  - "Queue layout: the short-lived directory .grugops/queue/claimed/TASK/adopting/"
affects: [49-13, 49-17]

actuals:
  tokens: 25013     # chars/4 over the realized diff of this plan's four task commits (100051 chars of +/- lines)
  tasks: 2
  commits: 4
plan_head_before: 1c46fd4348f76e578ead028e422f7515cfb2c2db
plan_head_after: 309ac03cc2e54d93ca3c30a7c21bc34b39ea2ef7

tech-stack:
  added: []
  patterns:
    - "A lock is a directory made by a non-recursive mkdirSync inside the claim directory; every outcome that leaves the claim standing removes it, and a throw leaves it so the claim reads as unknown"
    - "Read, lock, read again: the sweep and the adoption both judge the record a second time under the lock before they act"

key-files:
  created:
    - .planning/phases/49-safe-runs-recovery-and-claim-check/49-11-SUMMARY.md
  modified:
    - scripts/claim.ts
    - scripts/claim.js
    - scripts/claim.test.ts
    - scripts/runnable-ref/claim.ts
    - scripts/runnable-ref/claim.js
    - scripts/runnable-ref/claim.test.ts
    - scripts/runnable-ref/claim-read-sites.test.ts
    - scripts/runnable-ref/runnable-exit-contract.test.ts
    - scripts/generate-runnable-embeds.ts
    - scripts/generate-runnable-embeds.js
    - "the other seven runnables, .ts and .js (RUNNABLE_SET_STAMP moved twice)"

key-decisions:
  - "adoptClaim checks, in order: a real claim directory, the lock, then under the lock the record and the subtask; a directory with neither a record nor a subtask is `there is no claim` (a done, release or reclaim finishing), every other unreadable origin is `its origin cannot be read`"
  - "A bad `level` or a bad `agent` gives `its record names no adapter to start`, the same reason as a refused owner: the plan names no separate reason, and all three mean the adoption could not start the right adapter"
  - "A reclaim removes the claim directory in order: every entry but adopting/, then adopting/, then rmdir of the directory, tolerating ENOTEMPTY; an adoption that slips in after the lock went finds nothing and removes the empty directory itself (rmdirSync, empty only)"
  - "The render-rename EIO row for adopt is scoped by its caller renderNowRunning, because adoptClaim writes the record through atomicWrite too"
  - "takeClaim now builds its `at` and record text before the mkdir, so a refused value still leaves no claim directory; the record's bytes and key order are unchanged"

patterns-established:
  - "A queue mutation that can race the sweep takes claimed/TASK/adopting/ and reads the record again under it"

requirements-completed: [RECOV-01, RECOV-02]

coverage:
  - id: D1
    description: "After `claim.js adopt T1`, a sweep from any other session prints `live T1` at any age and never reclaims it; the agent's `done` then succeeds on a note sealed after the adoption"
    requirement: RECOV-01
    verification:
      - kind: integration
        ref: "scripts/runnable-ref/claim.test.ts#a dead claim is adopted, every later sweep reads it live at any age, and the agent's done succeeds (tracer)"
        status: pass
      - kind: unit
        ref: "scripts/claim.test.ts#the next sweep of another session reads the adopted claim as live, also past the TTL"
        status: pass
    human_judgment: false
  - id: D2
    description: "Of two sessions adopting one dead claim at once exactly one prints `adopted`; an adoption racing a sweep past the TTL leaves the subtask in exactly one place (20 rounds each)"
    requirement: RECOV-01
    verification:
      - kind: integration
        ref: "scripts/runnable-ref/claim.test.ts#two adoptions of one dead claim started together give one adopted and one not-adopted, 20 rounds"
        status: pass
      - kind: integration
        ref: "scripts/runnable-ref/claim.test.ts#an adoption and a sweep past the TTL started together leave the subtask in exactly one place, 20 rounds"
        status: pass
    human_judgment: false
  - id: D3
    description: "A foreign, live, unknown, tampered or record-less claim, a claim with no subtask, and a record naming no adapter give `not-adopted` with a fixed reason and leave the queue byte for byte as it was; no reason names a host id, hostname or pid"
    requirement: RECOV-01
    verification:
      - kind: unit
        ref: "scripts/claim.test.ts#claim.js — adoptClaim: only a claim that is dead under the lock is adopted (13 cases and the D-09 reason check)"
        status: pass
      - kind: integration
        ref: "scripts/runnable-ref/claim.test.ts#adopt: what it refuses (plan 49-11, D-11, D-12, T-49-44)"
        status: pass
    human_judgment: false
  - id: D4
    description: "A death inside adopt leaves adopting/: every sweep lists the claim as unknown at any age and `release` clears it; a death after adopt leaves a dead claim timed from the adoption's at, which can be adopted again"
    requirement: RECOV-02
    verification:
      - kind: integration
        ref: "scripts/runnable-ref/claim.test.ts#adopt: a death at any point leaves a claim somebody can act on"
        status: pass
      - kind: unit
        ref: "scripts/claim.test.ts#claim.js — sweepStale takes the adoption lock before it moves anything"
        status: pass
    human_judgment: false
  - id: D5
    description: "READ-1 and EXIT-1 hold for adopt: every derived read pair failed is never a pass (22 sites, 96 pairs), and a stop after the adoption names the change that stands"
    verification:
      - kind: unit
        ref: "scripts/runnable-ref/claim-read-sites.test.ts (107 cases)"
        status: pass
      - kind: unit
        ref: "scripts/runnable-ref/runnable-exit-contract.test.ts#adopt: a throw at its output / an EIO at the render's rename"
        status: pass
    human_judgment: false
  - id: D6
    description: "Workflow 17 calls `adopt` before it re-spawns (plan 49-13); until then a host session does not run it"
    verification: []
    human_judgment: true
    rationale: "The workflow text is plan 49-13's; whether a live host session calls adopt at the right step is judged when that plan lands"

duration: 14min
completed: 2026-12-18
status: complete
---

# Phase 49 Plan 11: claim.js adopt and the shared adoption lock Summary

**`claim.js adopt TASK` rewrites a dead claim's origin lines and `at` for the session that re-spawns it, under a `claimed/TASK/adopting/` mkdir lock the sweep now takes too, so no second session starts or reclaims a second agent on the task (CR-02).**

## Performance

- **Duration:** 14 min
- **Started:** 2026-12-18T09:38:55Z
- **Completed:** 2026-12-18T09:53:02Z
- **Tasks:** 2
- **Files modified:** 24

## Accomplishments

- CR-02's four steps can no longer happen through the programs: after `adopt`, session 3's sweep prints `live T1`, starts nothing and reclaims nothing, and the working agent's `done` succeeds.
- One lock shared by `adopt` and `sweep`. In the RED run the adopt-against-sweep race gave `adopted` and `reclaimed t1` together in round 4. After the change, 20 of 20 rounds pass for both races.
- A death at either point leaves a claim somebody can act on. Inside `adopt`, the claim becomes `unknown` for a named human and `release` clears it. After `adopt`, the claim is `dead` again, timed from the adoption.
- One record writer for a claim and an adoption. The CR/LF guard now covers seven values, and the record bytes are unchanged.

## Task Commits

1. **Task 1: tracer: a dead claim is adopted through the committed claim.js and the next sweep reads it as live**
   - `06238ae9` test(49-11): add failing tracer cases for claim.js adopt (RED)
   - `59c6de7b` feat(49-11): claim.js adopt gives a dead claim a living holder (GREEN)
2. **Task 2: exactly one session wins, and a death at any point leaves a claim somebody can act on**
   - `55510288` test(49-11): add failing cases for the adoption lock the sweep must share (RED)
   - `309ac03c` fix(49-11): the sweep takes the adoption lock, so one task never has two agents (GREEN)

No REFACTOR commit: nothing needed cleaning up after GREEN.

## TDD record

- **Task 1 RED:** 7 runnable cases failed on their assertions (`adopt` was an unknown command, exit 2). The 3 module cases failed with `mod.adoptClaim is not a function`. Assessment: the target behaviour was missing. This is a valid RED for a new command; the module cases fail on a missing export, not an assertion.
- **Task 2 RED:** the adopt-against-sweep race failed on its assertion in round 4 with `adopted t1` and `reclaimed t1` together, which is CR-02 itself. The leftover-lock sweep case printed `reclaimed`/`dead` instead of `unknown`. Four module sweep cases failed on assertions. Assessment: valid RED. The target tests failed for the intended reason.
- The `gsd_run check tdd-red-evidence` classifier was not run, and no evidence record was written. The RED evidence above is from the actual vitest runs. UNKNOWN - verify whether the classifier would accept it.

## Files Created/Modified

- `scripts/claim.ts`: claimRecordText, adoptClaim, ADOPT_LOCK_NAME, ADOPT_REASONS, AdoptOutcome; sweepStale with the lock, sweepVerdict and removeReclaimedClaim; header and comments on sweepQueue and releaseClaim
- `scripts/runnable-ref/claim.ts`: the `adopt` command, USAGE, runAdopt, the header contract (WHAT IT IS, the lock, exit 0/1 lines)
- `scripts/generate-runnable-embeds.ts`: adoptClaim joins the claim.ts row's scripts/claim.ts roots, with a dated note
- `scripts/claim.test.ts`: the module cases (record invariant, every refusal class, the ENOENT and throw paths, adjacency, the sweep under the lock)
- `scripts/runnable-ref/claim.test.ts`: tracer, both 20-round races, the two deaths, refusals, usage line
- `scripts/runnable-ref/claim-read-sites.test.ts`: the `adopt` mode; CLAIM_READ_SITES 21 → 22
- `scripts/runnable-ref/runnable-exit-contract.test.ts`: the two `adopt` rows `release` has
- The eight runnables' generated regions (stamp)

## Decisions Made

See `key-decisions` in the frontmatter. The main ones:

- A reclaim removes the claim directory in a fixed order, so an adoption can never take the lock while the record or the subtask is still there.
- The render-rename fault row for `adopt` is scoped to the render's own call.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug] A reclaim's `rmSync` could race an adoption into a wrong reason or a failed sweep**
- **Found during:** Task 2 GREEN, design of the reclaim under the lock
- **Issue:** A recursive `rmSync` of the claim directory removes children in directory order. If `adopting/` went before `claim.md`, an adoption could take the lock and read a half-removed claim (`it holds no subtask`). The sweep's final rmdir could also fail with ENOTEMPTY and stop the sweep.
- **Fix:** removeReclaimedClaim removes every entry but the lock, then the lock, then the directory, and tolerates ENOTEMPTY and ENOENT at the last step. An adoption that finds neither a record nor a subtask says `there is no claim` and removes the empty directory with `rmdirSync`.
- **Files modified:** scripts/claim.ts
- **Verification:** both 20-round races pass; the reclaim and kept module cases pass
- **Committed in:** 309ac03c

**2. [Rule 3 - Blocking] The exit-contract render-rename fault would have hit the adoption's own write**
- **Found during:** Task 2, the `adopt` rows
- **Issue:** `renderRenameFault` targets `atomicWrite:renameSync#0`. adoptClaim writes through atomicWrite too, so the EIO would fire in the adoption, not the render.
- **Fix:** the `adopt` row adds a `via` on renderNowRunning's call of atomicWrite, found by callingSites. A premise checks that exactly adoptClaim and renderNowRunning call it.
- **Files modified:** scripts/runnable-ref/runnable-exit-contract.test.ts
- **Committed in:** 309ac03c

**3. [Rule 1 - Bug] The sweep's TTL fallback after the lock**
- **Found during:** Task 2 GREEN
- **Issue:** Taking the lock (a mkdir inside the claim directory) changes the directory's modified time. WR-04's fallback for an unparseable `at` would then read a fresh time under the lock.
- **Fix:** sweepVerdict takes the directory time read before the lock, for both reads.
- **Files modified:** scripts/claim.ts
- **Committed in:** 309ac03c

---

**Total deviations:** 3 auto-fixed (2 Rule 1, 1 Rule 3)
**Impact on plan:** all three keep the plan's own guarantees (one winner, the subtask in exactly one place, a fault row that tests what it names). No scope creep.

## Issues Encountered

None. No EDQUOT (-122) error was seen. Each vitest run was a single process.

## Verification

- `npm run build && npm run freshness:runnable-embeds` passed: 9 targets match a fresh derivation.
- One vitest call over claim.test.ts, runnable-ref/claim.test.ts, claim-read-sites.test.ts, runnable-exit-contract.test.ts, generate-runnable-embeds.test.ts, worktree-dogfood.test.ts, decompose-spine.test.ts and install/mode-census.test.ts: 8 files, 668 tests passed.
- `node scripts/check-foundation-guards.js`: ALL CHECKS PASSED.
- Acceptance greps: `export function adoptClaim` 1; `ADOPT_LOCK_NAME` in claim.ts 8; `"adopt"` in claim-read-sites.test.ts 4.

## Known Stubs

None.

## User Setup Required

None. No external service configuration is required.

## Next Phase Readiness

Plan 49-13 can write the Workflow 17 step that runs `claim.js adopt TASK` before a re-spawn and re-spawns only on `adopted`. The full suite runs in plan 49-17.

## Self-Check: PASSED

- FOUND: scripts/claim.ts, scripts/runnable-ref/claim.ts, scripts/runnable-ref/claim.js, this SUMMARY
- FOUND commits: 06238ae9, 59c6de7b, 55510288, 309ac03c (each an ancestor of HEAD)
