---
phase: 49-safe-runs-recovery-and-claim-check
plan: 12
subsystem: queue
tags: [claim.js, state-check, UNQUEUED, release, returned-mark, runnable-embeds, gap-closure, WR-10, WR-11]

requires:
  - phase: 49-safe-runs-recovery-and-claim-check
    provides: "plan 49-06 (the UNQUEUED report and unqueuedNotes), plan 49-03 (releaseClaim), plan 49-11 (the adoption lock, removeReclaimedClaim, CLAIM_READ_SITES 22)"
provides:
  - "markReturned(text, at) and wasReturned(text) in scripts/claim.ts: one `returned: <ISO-8601 time>` line, the newest"
  - "sweepStale and releaseClaim mark the claimed copy through atomicWrite before the rename that returns it (markReturnedCopy)"
  - "state-check returnedFolders(): a pending subtask with a `returned:` line names its folder, so UNQUEUED no longer reports notes of a returned task"
  - "releaseClaim(queueRoot, task, keep?) with ReleaseKeep = pending | claimed and the outcomes released-kept-pending and released-kept-claimed"
  - "`claim.js release TASK --keep pending|claimed`: `released TASK (kept the pending copy)` or `released TASK (kept the claimed copy)`, exit 0"
  - "Queue record field: `returned: <ISO-8601 time>` in a subtask the sweep or `release` returned"
affects: [49-13, 49-17]

actuals:
  tokens: 18848     # chars/4 over the realized diff of this plan's five commits (75391 chars of +/- lines)
  tasks: 2
  commits: 5
plan_head_before: 9dec050ee7a4b1eaa8ae2eae35cd8867f9ee38fd
plan_head_after: 8cce9ee5d70979c7e4572e99af96958bc70c8324

tech-stack:
  added: []
  patterns:
    - "Mark, then move: a queue file that changes stage gets its new line through atomicWrite before the atomic rename, so a stop leaves a marked copy and never a half-written one"
    - "A report reads every stage in the order work moves (notes, pending/, claimed/, done/), so a move during the run can add one line, not hide one"

key-files:
  created:
    - .planning/phases/49-safe-runs-recovery-and-claim-check/49-12-SUMMARY.md
  modified:
    - scripts/claim.ts
    - scripts/claim.js
    - scripts/claim.test.ts
    - scripts/runnable-ref/state-check.ts
    - scripts/runnable-ref/state-check.js
    - scripts/runnable-ref/state-check.test.ts
    - scripts/runnable-ref/read-sites.test.ts
    - scripts/runnable-ref/claim.ts
    - scripts/runnable-ref/claim.js
    - scripts/runnable-ref/claim.test.ts
    - scripts/runnable-ref/claim-read-sites.test.ts
    - scripts/runnable-ref/runnable-exit-contract.test.ts
    - scripts/generate-runnable-embeds.ts
    - scripts/generate-runnable-embeds.js
    - "the other six runnables, .ts and .js (RUNNABLE_SET_STAMP moved twice)"

key-decisions:
  - "wasReturned checks the ISO-8601 time with a range regex and no Date, because state-check embeds it and the plan 45-04 prohibition bars a clock name in state-check.js"
  - "The `returned:` time is the wall clock at the return, not the sweep's injectable `now`, so the line records when the task actually came back"
  - "A pending subtask that state-check cannot read (a directory, a link, above the ceiling) is an unqueued-not-checked finding, as a claimed or done one is; a pending file that vanished after the listing is passed over, because it moved on to claimed/"
  - "A link at .grugops/queue/pending/ is one unqueued-not-checked finding: QUEUE_PENDING_REL joined LISTED_FOLDERS (8 to 9) and the folder link rows (11 to 12)"
  - "release --keep removes the claim directory through removeReclaimedClaim (entries, then the adoption lock, then rmdir), so a stop at the removal can be injected at its rmdirSync and a lock a dead adoption left is cleared too"
  - "With --keep claimed, a stop after the move leaves the claim directory with no subtask; the same command run again removes it as `released TASK (no subtask to return)`, exit 0"
  - "A --keep value other than pending or claimed exits 2 with `--keep takes pending or claimed; it was given VALUE`; --keep is accepted on `release` only"

patterns-established:
  - "A render-fault row of claim.js is scoped by renderNowRunning's call of atomicWrite (claimRenderRenameFault), because the adoption and the `returned:` mark write through atomicWrite too"

requirements-completed: [RECOV-01, UNQ-01]

coverage:
  - id: D1
    description: "After claim, note and a release, or a sweep's reclaim past the TTL, state-check prints no UNQUEUED line for that note (WR-10)"
    requirement: UNQ-01
    verification:
      - kind: integration
        ref: "scripts/runnable-ref/state-check.test.ts#tracer: claim, note and a release leave no UNQUEUED line, because the returned subtask says it was claimed (WR-10)"
        status: pass
      - kind: integration
        ref: "scripts/runnable-ref/state-check.test.ts#claim, note and a sweep's reclaim past the TTL leave no UNQUEUED line (WR-10)"
        status: pass
    human_judgment: false
  - id: D2
    description: "A note in a folder that only a never-claimed pending subtask names still prints its UNQUEUED line, a malformed `returned:` line counts as none, and the exit code does not change (UNQ-01)"
    requirement: UNQ-01
    verification:
      - kind: integration
        ref: "scripts/runnable-ref/state-check.test.ts#a folder that only a pending subtask names is reported: the agent wrote without a claim"
        status: pass
      - kind: integration
        ref: "scripts/runnable-ref/state-check.test.ts#a pending subtask whose `returned:` line holds no time names no folder, so its note is reported"
        status: pass
      - kind: integration
        ref: "scripts/runnable-ref/state-check.test.ts#the OpenCode shape of 47-16 / the Pi shape of 47-16"
        status: pass
    human_judgment: false
  - id: D3
    description: "A subtask returned twice carries one `returned:` line, the newest, with its ref: and consult: lines unchanged; an empty claimed subtask is marked, one that is no regular file is returned without a mark"
    verification:
      - kind: unit
        ref: "scripts/claim.test.ts#claim.js — markReturned and wasReturned (5 cases) and the sweep and `release` mark the subtask they return (6 cases)"
        status: pass
    human_judgment: false
  - id: D4
    description: "A stale subtask the sweep cannot read stops it before anything moves and leaves no adoption lock (T-49-51)"
    verification:
      - kind: integration
        ref: "scripts/runnable-ref/claim.test.ts#a stale subtask that cannot be read stops the sweep before anything moves, and leaves no lock"
        status: pass
    human_judgment: false
  - id: D5
    description: "`claim.js release TASK --keep pending|claimed` settles a kept claim: exactly one copy is left in pending/, marked, and the claim directory is gone; without --keep it still changes no byte and exits 1 (WR-11, D-12)"
    requirement: RECOV-01
    verification:
      - kind: integration
        ref: "scripts/runnable-ref/claim.test.ts#release --keep: a named human settles a kept claim (plan 49-12, WR-11, D-26) (13 cases)"
        status: pass
      - kind: unit
        ref: "scripts/claim.test.ts#claim.js — releaseClaim with keep: a named human's choice settles a kept claim (7 cases)"
        status: pass
    human_judgment: false
  - id: D6
    description: "READ-1 and EXIT-1 hold for release --keep: every derived pair failed is never a pass (22 sites, 98 pairs), and a stop at the removal of the claim directory leaves a copy and a second run finishes"
    verification:
      - kind: unit
        ref: "scripts/runnable-ref/claim-read-sites.test.ts (109 cases, mode release-keep)"
        status: pass
      - kind: unit
        ref: "scripts/runnable-ref/runnable-exit-contract.test.ts#release --keep (four rows)"
        status: pass
    human_judgment: false
  - id: D7
    description: "Workflow 17 tells the human about `release --keep` and the `returned:` line (plan 49-13)"
    verification: []
    human_judgment: true
    rationale: "The workflow text is plan 49-13's; whether a host session offers the choice to a named human is judged when that plan lands"

duration: 30min
completed: 2026-12-18
status: complete
---

# Phase 49 Plan 12: the `returned:` mark and `release --keep` Summary

**A subtask the sweep or `release` returns now carries one `returned: <ISO time>` line, which state-check reads so UNQUEUED stops reporting notes of tasks the queue did hand out (WR-10). `claim.js release TASK --keep pending|claimed` lets a named human settle a `kept` claim (WR-11).**

## Performance

- **Duration:** 30 min
- **Started:** 2026-12-18T09:55:09Z
- **Completed:** 2026-12-18T10:25:48Z
- **Tasks:** 2
- **Files modified:** 26

## Accomplishments

- WR-10 is closed. The reviewer's sequence (claim, note, then a sweep's reclaim or a release) printed `UNQUEUED a-1 ...` in the RED run. Now it prints nothing. A note whose task was never claimed is still reported, and the OpenCode and Pi live-run shapes give the same lines as before.
- WR-11 is closed. A `kept` claim can be settled with one command and one explicit choice. Without `--keep` it still prints `kept`, exits 1 and changes no byte (D-12).
- Marking before moving: a stop leaves a marked copy in claimed/, never a half-written file. A subtask the sweep cannot read stops the sweep before anything moves, and the lock goes with it.
- state-check reads pending/ in the order work moves. A link at pending/, or an unreadable pending subtask, is an `unqueued-not-checked` finding, and no UNQUEUED line is printed on a guess.

## Task Commits

1. **Task 1: tracer: claim, note and return leave no UNQUEUED line (WR-10, D-26)**
   - `27e79581` test(49-12): add failing cases for the returned: mark and the UNQUEUED rule that reads it (RED)
   - `30e32292` fix(49-12): a returned subtask says it was claimed, so UNQUEUED stops accusing honest notes (GREEN)
   - `8fd6b7cb` test(49-12): scope the claim.js render-rename fault rows to the render's own write (fixes a regression Task 1 caused, see Deviations)
2. **Task 2: `release --keep` settles a `kept` claim on a named human's choice (WR-11, D-26)**
   - `2baf2afb` test(49-12): add failing cases for release --keep pending|claimed (RED)
   - `8cce9ee5` feat(49-12): release --keep pending|claimed settles a kept claim on a named human's choice (GREEN)

There is no REFACTOR commit. The rename of markClaimedCopy to markReturnedCopy went into the Task 2 GREEN commit, because Task 2 marks the pending copy through the same function.

**Tracer gate:** after Task 1 GREEN, its `<verify>` was run again end to end before Task 2: build and freshness passed, and 8 files and 1518 tests passed. `⚡ Tracer verified end-to-end — expanding`.

## TDD record

- **Task 1 RED:** 17 cases failed. The module cases failed with `mod.markReturned is not a function` (missing export). The pinned-byte cases failed because the returned text had no `returned:` line. The state-check tracer and sweep cases failed because an `UNQUEUED` line printed. The malformed-line case failed because a validly marked T-2 was reported too. The pending-directory case failed because no finding named pending/. The unreadable-subtask sweep case failed because the sweep moved the file. Assessment: valid RED. Each target failed on the planned behaviour, apart from the missing-export module cases, which are a valid RED for a new function.
- **Task 2 RED:** 13 cases failed. `releaseClaim` returned `kept` instead of `released-kept-*`. The runnable printed `unknown option --keep`. The usage line lacked `--keep`. The stop rows failed their `the injected fault fired` premise, because the release path had no rmdirSync yet. Assessment: valid RED. The behaviour was missing, and no syntax or fixture fault occurred.
- The `gsd_run check tdd-red-evidence` classifier was not run, and no evidence record was written. The RED evidence above comes from the actual vitest runs. UNKNOWN - verify whether the classifier would accept it.

## Files Created/Modified

- `scripts/claim.ts`: markReturned, wasReturned, markReturnedCopy; the mark in sweepStale and releaseClaim; releaseClaim's `keep`, ReleaseKeep and the two new outcome kinds; the reworded queue layout comment and the release comments ("The one way out" is gone)
- `scripts/runnable-ref/state-check.ts`: returnedFolders, the `pending` mode of taskFolders, the read order, the UNQUEUED header rule; the SIBLINGS paragraph now says "the programs of RUNNABLE_SET"
- `scripts/runnable-ref/claim.ts`: `--keep` on release, the two output lines, USAGE, header and D-12 contract text
- `scripts/generate-runnable-embeds.ts`: wasReturned and QUEUE_PENDING_REL join the state checker's row; dated notes for both tasks; the corrected release comment
- Tests: claim.test.ts, runnable-ref/claim.test.ts, state-check.test.ts, read-sites.test.ts (listDirectory via returnedFolders#0, a returned pending subtask in the fixture), claim-read-sites.test.ts (mode release-keep; pairs 96 to 97 to 98, sites still 22), runnable-exit-contract.test.ts (claimRenderRenameFault, four release --keep rows)
- The eight runnables' generated regions (stamp)

## Decisions Made

See `key-decisions` in the frontmatter. The main ones:

- wasReturned uses no Date, so state-check.js still names no clock.
- `--keep` removes the claim directory through removeReclaimedClaim. That gives the stop case a fault site, rmdirSync, because rmSync is not in FS_OTHER_FNS, and it clears a leftover adoption lock.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug] The `returned:` mark broke three render-fault rows of the exit-contract test**
- **Found during:** Task 2, reading runnable-exit-contract.test.ts. The file is not in Task 1's verify list.
- **Issue:** markClaimedCopy writes through atomicWrite. `renderRenameFault` fails `atomicWrite:renameSync#0` wherever it is called, so the EIO fired in the mark and not in the render. The sweep, release and adopt rows failed, and the adopt row's premise listed only two atomicWrite callers.
- **Fix:** one helper, claimRenderRenameFault, scopes the fault to renderNowRunning's call (the 49-11 pattern), for sweep, release, adopt and the new release --keep rows.
- **Files modified:** scripts/runnable-ref/runnable-exit-contract.test.ts
- **Committed in:** 8fd6b7cb. A union type error in that helper, which `tsc -p tsconfig.tests.json` reported, was fixed in 8cce9ee5.

**2. [Rule 1 - Bug] wasReturned first used Date.parse, which state-check.js must not name**
- **Found during:** Task 1 GREEN
- **Issue:** the plan 45-04 prohibition test failed with `state-check.js names Date`.
- **Fix:** a range-checked ISO-8601 regex with no Date.
- **Files modified:** scripts/claim.ts (and the regenerated embeds)
- **Committed in:** 30e32292

**3. [Rule 2 - Missing coverage] A link at pending/ and an unreadable pending subtask**
- **Found during:** Task 1 GREEN
- **Issue:** the flagged test "a link at .grugops/queue" now also gets an unqueued-not-checked finding for pending/. Nothing yet proved that a link at pending/ itself is refused (T-49-52).
- **Fix:** QUEUE_PENDING_REL joined LISTED_FOLDERS (8 to 9) and the folder link rows (11 to 12). The queue-link test expects three findings, with a dated note. A pending directory joined the unreadable table.
- **Files modified:** scripts/runnable-ref/state-check.test.ts
- **Committed in:** 27e79581, 30e32292

**4. [Rule 3 - Blocking] A stop "at the removal of the claim directory" could not be injected through rmSync**
- **Found during:** Task 2 RED
- **Issue:** the fault preload fails only FS_READ_FNS and FS_OTHER_FNS, and rmSync is in neither.
- **Fix:** the keep path removes the claim directory through removeReclaimedClaim. The stop rows fail its `rmdirSync#0` with EIO, for both values. The rows check that a copy stands and that the same command run again exits 0 with the claim gone.
- **Files modified:** scripts/claim.ts, scripts/runnable-ref/runnable-exit-contract.test.ts
- **Committed in:** 2baf2afb, 8cce9ee5

---

**Total deviations:** 4 auto-fixed (2 Rule 1, 1 Rule 2, 1 Rule 3)
**Impact on plan:** each one keeps a guarantee the plan or an earlier plan states (render rows fail the render, no clock in state-check, links refused, a stop row that really stops). No scope creep.

## Issues Encountered

- worktree-dogfood.test.ts pins no returned bytes, so it needed no change; it passes.
- No EDQUOT (-122) error was seen. Each vitest run was a single process.

## Verification

- `npm run build && npm run freshness:runnable-embeds`: passed, 9 targets match a fresh derivation.
- One vitest call over claim.test.ts, worktree-dogfood.test.ts, decompose-spine.test.ts, runnable-ref/claim.test.ts, claim-read-sites.test.ts, state-check.test.ts, read-sites.test.ts, runnable-exit-contract.test.ts, generate-runnable-embeds.test.ts and install/mode-census.test.ts: 10 files, 1588 tests passed. After that run, a comment reflow and the helper's type narrowing were made. runnable-exit-contract.test.ts was re-run on its own (46 passed), and the build and freshness checks passed again.
- `npx tsc --noEmit` and `npx tsc -p tsconfig.tests.json --noEmit`: clean.
- `node scripts/check-foundation-guards.js`: ALL CHECKS PASSED.
- Acceptance greps: `export function wasReturned` 1; `because nobody has claimed it` 0; `the two-line subtask file` 0; `--keep` in runnable-ref/claim.ts 9; `The one way out` in claim.ts 0.

## Known Stubs

None.

## User Setup Required

None. No external service configuration is required.

## Next Phase Readiness

Plan 49-13 can write the Workflow 17 text. Step 3 shows a named human both copies of a `kept` claim and runs `claim.js release TASK --keep pending|claimed` on that human's word. The text also describes the `returned:` line. A subtask returned by a 3.1.0 or older program has no line, so its notes are still reported until the task is claimed again. The full suite runs in plan 49-17.

## Self-Check: PASSED

- FOUND: scripts/claim.ts, scripts/runnable-ref/state-check.ts, scripts/runnable-ref/claim.ts, this SUMMARY
- FOUND commits: 27e79581, 30e32292, 8fd6b7cb, 2baf2afb, 8cce9ee5 (each in 9dec050e..HEAD)
