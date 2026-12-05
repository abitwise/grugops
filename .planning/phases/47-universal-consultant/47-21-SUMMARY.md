---
phase: 47-universal-consultant
plan: 21
subsystem: queue-runnables
tags: [claim.js, note.js, lens-thread, consult, runnable-embeds]

requires:
  - phase: 47-universal-consultant
    provides: "plan 47-04's lens thread completion rule and the note.js thread verb"
provides:
  - "lensThreadRefusal in scripts/claim.ts (embedded into scripts/runnable-ref/claim.ts): the lens completion verdict with a reason, no claim-time bound"
  - "note.js thread: the `kept` line (exit 0, nothing written) for the same lens and task"
  - "note.js thread: the plain `has a thread file that cannot be read: <path> <why>` refusal"
  - "claim.js done: the lens not-done line with the full threads path and the reason"
affects: [47-23, 47-27, 47-29]

actuals:
  tokens: 11554
  tasks: 2
  commits: 3
plan_head_before: 878dd77fe968ab8e9b6db6f10d43c9db20e8335c
plan_head_after: 7a048873a780cd70efcf3fa59d3ec29c63d9a7dc

tech-stack:
  added: []
  patterns:
    - "A completion predicate returns null or a short reason, so the refusal line can say why"

key-files:
  created: []
  modified:
    - scripts/claim.ts
    - scripts/generate-runnable-embeds.ts
    - scripts/runnable-ref/claim.ts
    - scripts/runnable-ref/note.ts
    - scripts/claim.test.ts
    - scripts/runnable-ref/claim.test.ts
    - scripts/runnable-ref/note.test.ts
    - scripts/runnable-ref/note-read-sites.test.ts

key-decisions:
  - "47-21: a lens thread completes the task it names through its own lens file whatever its at; the claim-time bound is dropped because note.js thread writes each lens file once (CR-01)"
  - "47-21: a second note.js thread call for the same lens and task prints a kept line and exits 0 with nothing written; another task keeps the exit 1 refusal and the exclusive create stays"
  - "47-21: for a fixed lens only its own file is judged; when it is absent the reason names the lenses that did answer (`no thread for lens risk, only for lens customer`)"
  - "47-21: note.js thread treats an existing file whose lens line names another lens as a thread file that cannot be read (`carries lens X, which its file name does not name`), matching the claim.js reason"

patterns-established:
  - "Lens refusal reasons share one wording between claim.js done and note.js thread"

requirements-completed: [CON-06]

coverage:
  - id: D1
    description: "A lens task whose claim went stale after its thread was written completes after a sweep and a re-claim (CR-01)"
    requirement: CON-06
    verification:
      - kind: integration
        ref: "scripts/runnable-ref/claim.test.ts#lens task after a stale sweep (47-21, CR-01) > a lens task whose claim went stale after its thread was written completes after a sweep and a new claim"
        status: pass
      - kind: integration
        ref: "scripts/runnable-ref/claim.test.ts#a thread for this task written before the claim's at counts, since a lens writes its file once (47-21, CR-01)"
        status: pass
    human_judgment: false
  - id: D2
    description: "lensThreadRefusal returns null for a completing thread and the right reason for each refusal"
    requirement: CON-06
    verification:
      - kind: unit
        ref: "scripts/claim.test.ts#claim.js — lensThreadRefusal: the lens completion verdict and its reason (47-21, CR-01)"
        status: pass
    human_judgment: false
  - id: D3
    description: "note.js thread kept line for the same lens and task; file bytes unchanged"
    requirement: CON-06
    verification:
      - kind: integration
        ref: "scripts/runnable-ref/note.test.ts#a second write for the same lens and the same task prints the kept line, exits 0 and leaves the file's bytes (47-21, CR-01)"
        status: pass
    human_judgment: false
  - id: D4
    description: "Plain unreadable-thread refusal (link, directory, oversize, not in format, another lens) and the lens not-done line with path and reason (R09, IN-03)"
    requirement: CON-06
    verification:
      - kind: integration
        ref: "scripts/runnable-ref/note.test.ts#thread verb (47-04) > ... has a thread file that cannot be read (5 cases)"
        status: pass
      - kind: integration
        ref: "scripts/runnable-ref/claim.test.ts#lens thread completion (47-04) (noLensThread cases)"
        status: pass
    human_judgment: false

duration: 20min
completed: 2026-12-05
status: complete
---

# Phase 47 Plan 21: Lens task deadlock and plain thread refusals Summary

**A lens task re-claimed after a stale sweep now finishes: `lensThreadRefusal` drops the claim-time bound and returns a reason, `note.js thread` prints `kept` for the same lens and task, and both refusal lines read as one plain sentence with the path and the reason.**

## Performance

- **Duration:** 20 min
- **Started:** 2026-12-05T21:07:22Z
- **Completed:** 2026-12-05T21:27:01Z
- **Tasks:** 2
- **Files modified:** 20 (19 in the plan's list, plus scripts/runnable-ref/note-read-sites.test.ts)

## Accomplishments

- CR-01 closed. Sequence claim, thread, age past TTL, sweep, re-claim, thread, done: the second `thread` prints `kept c-1 risk: a thread for task t-1 is already there and was not replaced; claim.js done accepts it` (exit 0, file bytes unchanged), and `done` exits 0.
- `lensThreadRefusal({ task, slot, threads })` in scripts/claim.ts replaces the old predicate (it is named nowhere in claim.ts, runnable-ref/claim.ts or generate-runnable-embeds.ts: `grep -c` gives 0, 0, 0). Its reasons, in precedence order: the claiming lens's file names another task; a file cannot be read as a lens thread; a file's name disagrees with its lens line; no thread for the lens (for `dynamic`, `no lens thread` or `no thread names task T`).
- IN-03: the lens not-done line reads `not-done t-1: no lens thread completes it in .grugops/context/c-1/threads (<reason>)`, and the `else` branch of `runDone` is indented correctly with its logic unchanged.
- GAP-47-15-R09: `note.js thread` on a file that is not this lens's thread prints `refused <folder>: lens <lens> has a thread file that cannot be read: <path> <why>`, where why is `is a symbolic link`, `is not a regular file`, `could not be read (<code>)`, `is larger than 8388608 bytes`, `is not in the lens thread format (<parse reason>)` or `carries lens X, which its file name does not name`. A link is judged by lstat and never opened. `already has a thread for an unreadable` now appears 0 times in note.ts and note.js. `has a thread file that cannot be read` appears 6 times in note.test.ts.
- The embeds were regenerated through `npm run generate:runnable-embeds`. state-check, state-roll, trace-render and upstream changed only by their stamp lines.

## Task Commits

1. **Task 1: a lens task completes after a sweep and a re-claim (CR-01)** - `facd6630` (fix; tracer)
2. **Task 2 RED: pin the plain thread refusal lines** - `3f9e83be` (test)
3. **Task 2 GREEN: plain refusal lines for an unreadable thread and a lens not-done** - `7a048873` (feat)

## RED evidence

- **Task 1 (tracer), against the HEAD runnables (878dd77f), before the fix.** The new sweep test failed on its planned assertion: `expected 'refused c-1: lens risk already has a …' to be 'kept c-1 risk: a thread for task t-1 …'`. Received `refused c-1: lens risk already has a thread for task t-1`, which is step 5 of CR-01's deadlock. Semantic assessment: the target test ran and failed on the planned behavior, not on setup, import or fixture faults.
- **Task 2, after the RED commit and before the implementation.** 12 target tests failed, all with assertion mismatches. In claim.test.ts the received line was `not-done t-1: no lens thread for this task in c-1/threads since …` against the expected `… completes it in .grugops/context/c-1/threads (consultant-risk.md names task t-9)`. In note.test.ts the received line was `refused c-1: lens finance already has a thread for an unreadable thread` against the expected `… has a thread file that cannot be read: .grugops/context/c-1/threads/consultant-finance.md is a symbolic link`. The oversize, directory, parse and lens-mismatch cases failed the same way. Semantic assessment: each target ran and failed on the planned line. Nothing crashed. All passed after the GREEN commit.

## Files Created/Modified

- `scripts/claim.ts` / `.js`: `lensThreadRefusal`, plus header text giving the reason for dropping the bound (CR-01, AR-47-08).
- `scripts/generate-runnable-embeds.ts` / `.js`: the claim row's scripts/claim.ts roots name `lensThreadRefusal`. The history comment no longer names the old function.
- `scripts/runnable-ref/claim.ts` / `.js`: the embedded `lensThreadRefusal`, the new not-done line, the re-indented else branch and the header's lens rule.
- `scripts/runnable-ref/note.ts` / `.js`: `existingThreadTask` returns the thread or a reason. `runThread` prints the `kept` line, the `cannot be read` line or the another-task line. The exit contract header is updated.
- `scripts/runnable-ref/{state-check,state-roll,trace-render,upstream}.{ts,js}`: stamp lines only.
- `scripts/claim.test.ts`: 9 unit cases for `lensThreadRefusal`.
- `scripts/runnable-ref/claim.test.ts`: the sweep regression and the inverted before-the-claim case. The `noLensThread(reason)` helper now takes the expected reason in each case, and a new parse-failure case was added.
- `scripts/runnable-ref/note.test.ts`: the kept case, plus 5 `cannot be read` cases pinned by full line.
- `scripts/runnable-ref/note-read-sites.test.ts`: `NOTE_READ_SITES` 20 → 21, with a dated reason.

## Decisions Made

- For a fixed lens only its own file is judged. A broken file belonging to another lens is not that lens task's business. When the lens's own file is absent, the reason names the lenses that did answer, which covers "a thread for another lens".
- An existing file at the lens's path whose lens line names another lens is reported by `note.js thread` as a thread file that cannot be read, with the same wording `claim.js done` uses. The plan named five reasons for that sentence and left this case open.
- In Task 1, `done` kept its old not-done text, as the plan asked. Task 2 replaced it.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 3 - Blocking] The note.js read-site pin moved from 20 to 21**
- **Found during:** Task 2 (GREEN)
- **Issue:** `note-read-sites.test.ts` pins the derived read-site count of note.js. The new `lstatSync` in `existingThreadTask` (the link is judged before anything is opened) is one new site, so the pin failed at 21 against 20.
- **Fix:** The pin is now 21, with a dated comment. The fault-injection modes pass: a fault at the site gives the `cannot be read` refusal and never prints `threaded`.
- **Files modified:** scripts/runnable-ref/note-read-sites.test.ts (not in the plan's file list)
- **Verification:** `npx vitest run scripts/runnable-ref/note-read-sites.test.ts`: 150 passed.
- **Committed in:** 7a048873

**2. [Rule 3 - Blocking] The embed generator was bootstrapped in two builds**
- **Found during:** Task 1
- **Issue:** `npm run generate:runnable-embeds` runs the committed generator .js after `tsc`. `noEmitOnError` blocked the first build, because the runnable already called the new name.
- **Fix:** The runnable call was briefly pointed back at its still-embedded old copy so the build could run. The generator .js was rebuilt with the new roots, the embeds were regenerated, and then the call was switched to `lensThreadRefusal`. The final tree is exactly the generator's output, and `freshness:runnable-embeds` passes.
- **Committed in:** facd6630

---

**Total deviations:** 2 auto-fixed (2 blocking). **Impact:** neither changes behavior. The first is a counted pin, and the second is a build-order step.

## Issues Encountered

- `scripts/board-readonly.test.ts:3279` still mentions the old predicate name in a dated 47-04 comment. It is outside this plan's files and was left as history.
- `agent-factory/workflows/19-consult.md:119` still describes only the another-task refusal. Plan 47-23 owns that text.

## Verification

- `npm run build`: exit 0
- `npx vitest run scripts/runnable-ref/claim.test.ts scripts/runnable-ref/note.test.ts scripts/claim.test.ts`: 379 passed (Task 1)
- `npm run freshness:runnable-embeds`: 7 targets fresh
- `npx vitest run scripts/runnable-ref/runnable-exit-contract.test.ts scripts/runnable-ref/note-read-sites.test.ts scripts/runnable-ref/claim-read-sites.test.ts`: 260 passed (Task 1)
- `npx vitest run scripts/runnable-ref/note.test.ts scripts/runnable-ref/claim.test.ts scripts/runnable-ref/note-read-sites.test.ts`: all passed after the pin
- `npm run typecheck`, `npm run freshness` (105 .js fresh), `node scripts/check-foundation-guards.js`: `ALL CHECKS PASSED`
- `timeout 900 npx vitest run scripts/runnable-ref` (TMPDIR off /tmp): 17 files, 2798 passed, exit 0

## TDD Gate Compliance

Task 2 (`tdd="true"`): RED `3f9e83be` test(47-21), then GREEN `7a048873` feat(47-21). Task 1 is a tracer task, committed as a single fix after its RED run was recorded above.

## User Setup Required

None. No external service configuration is required.

## Next Phase Readiness

- Plan 47-29 can build on `lensThreadRefusal` for the synthesis-claim gate (R10).
- Plan 47-23 should update Workflow 19's stop conditions for the `kept` line and the new refusal sentences.

## Self-Check: PASSED

- Files exist: scripts/claim.ts, scripts/runnable-ref/claim.ts, scripts/runnable-ref/note.ts, scripts/runnable-ref/claim.test.ts, scripts/runnable-ref/note.test.ts, scripts/claim.test.ts
- Commits on HEAD: facd6630, 3f9e83be, 7a048873

---
*Phase: 47-universal-consultant*
*Completed: 2026-12-05*
