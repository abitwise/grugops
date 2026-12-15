---
phase: 47-universal-consultant
plan: 29
subsystem: queue-runnables
tags: [claim.js, consult, panel, synthesis, runnable-embeds]

requires:
  - phase: 47-universal-consultant
    provides: "plan 47-21's lensThreadRefusal and claim.ts header (the base this plan builds on)"
provides:
  - "claimPending's `waiting` outcome: a claim by grugops-consultant is refused, moving nothing, while another subtask of the same ref: folder is pending, or claimed under a lens adapter (GAP-47-15-R10)"
  - "claim.js prints `refused TASK: lens tasks of FOLDER are still open: ...; claim it after every lens task is in done/ (Workflow 19 Panel step 13)` at exit 1"
  - "the fail-closed sibling scan: an unreadable sibling, one with no valid ref: line, and a claimed sibling whose claim record cannot be read hold the claim and are named (T-47-65)"
affects: [47-23, 47-26]

actuals:
  tokens: 15030
  tasks: 2
  commits: 3
plan_head_before: 09d08a462e7ee150451a1d2b5b9357b1fa2d2fe9
plan_head_after: fe943e1697ce943b8dbd3b58df3bf1d75528bd0d

tech-stack:
  added: []
  patterns:
    - "A refusal that is an outcome to act on (wait for other work) is its own ClaimOutcome kind and exit 1, not an exit-2 error"

key-files:
  created: []
  modified:
    - scripts/claim.ts
    - scripts/runnable-ref/claim.ts
    - scripts/claim.test.ts
    - scripts/runnable-ref/claim.test.ts
    - scripts/runnable-ref/claim-read-sites.test.ts

key-decisions:
  - "47-29: the synthesis refusal is a new ClaimOutcome kind `waiting`, and claim.js prints it as `refused TASK: <reason>` at exit 1 (an outcome to act on), as the plan states; every other refusal stays exit 2"
  - "47-29: a sibling the scan cannot judge (link, non-regular file, failed read, no valid ref: line, or for a same-folder claimed sibling an unreadable claim record) holds the claim and is named as `<task> (<stage>, <why>)`; a failed listing of pending/ or claimed/ is exit 2"
  - "47-29: a claim directory with no subtask file holds no subtask and is passed over; a claimed sibling counts as a lens task when its claim record's agent, or in an old record its by, is a lens adapter"

patterns-established:
  - "Open siblings are listed in code-unit order as `<task> (<stage>)`, so the refusal line is deterministic"

requirements-completed: [CON-06]

coverage:
  - id: D1
    description: "A base consultant synthesis claim exits 1 naming each open lens task and moves nothing; once every lens task is in done/ the same claim succeeds (R10)"
    requirement: CON-06
    verification:
      - kind: integration
        ref: "scripts/runnable-ref/claim.test.ts#synthesis claim waits for the lens tasks (47-29, R10) > a base consultant claim exits 1 naming each open lens task, and moves nothing"
        status: pass
      - kind: integration
        ref: "scripts/runnable-ref/claim.test.ts#synthesis claim waits for the lens tasks (47-29, R10) > once every lens task is in done/, the same claim succeeds"
        status: pass
      - kind: unit
        ref: "scripts/claim.test.ts#claim.js — claimPending: the synthesis claim waits for the lens tasks (47-29, GAP-47-15-R10)"
        status: pass
    human_judgment: false
  - id: D2
    description: "A ba-pm sibling, another adapter's claim and single mode are unchanged; an unreadable sibling, one with no valid ref: line and a claimed sibling with an unreadable claim record hold the claim and are named (T-47-65)"
    requirement: CON-06
    verification:
      - kind: unit
        ref: "scripts/claim.test.ts#claim.js — claimPending: which siblings hold the synthesis claim (47-29, GAP-47-15-R10, T-47-65)"
        status: pass
      - kind: integration
        ref: "scripts/runnable-ref/claim.test.ts#synthesis claim waits for the lens tasks (47-29, R10) > a sibling subtask file that cannot be read holds it and is named, and nothing moves (fail closed)"
        status: pass
      - kind: integration
        ref: "scripts/runnable-ref/claim-read-sites.test.ts#READ-1 on claim.js (claim-synth mode)"
        status: pass
    human_judgment: false

duration: 17min
completed: 2026-12-05
status: complete
---

# Phase 47 Plan 29: The synthesis claim waits for the lens tasks Summary

**`claim.js claim <synth> --by grugops-consultant` now exits 1 with `refused <synth>: lens tasks of <folder> are still open: ...` while any same-folder subtask is pending or claimed by a lens adapter, fails closed on siblings it cannot read, and succeeds once every lens task is in done/.**

## Performance

- **Duration:** 17 min
- **Started:** 2026-12-05T22:47:43Z
- **Completed:** 2026-12-05T23:04:11Z
- **Tasks:** 2
- **Files modified:** 17 (16 in the plan's list, plus scripts/runnable-ref/claim-read-sites.test.ts)

## Accomplishments

- GAP-47-15-R10 closed (T-47-74, re-mitigates T-47-09). The refusal line is exactly:
  `refused c-1-synth: lens tasks of c-1 are still open: c-1-finance (claimed), c-1-risk (pending); claim it after every lens task is in done/ (Workflow 19 Panel step 13)`
  at exit 1, nothing on stderr, nothing moved. A sibling the scan cannot judge appears as `<task> (<stage>, <why>)`, where why is `is a symbolic link`, `is not a regular file`, `could not be read (<code>)`, `has no valid ref: line` or `its claim record cannot be read`.
- `claimPending` in scripts/claim.ts returns a new outcome `{ kind: "waiting", reason }` when `by` is `grugops-consultant` (built from CONSULT_ADAPTER_PREFIX and CONSULT_ROLE_STEM) and `openLensSiblings` finds an open sibling. A pending sibling always counts. A claimed one counts when `lensAdapterSlot(agent)` or `lensAdapterSlot(by)` is not null.
- The runnable maps `waiting` to the stdout line above at exit 1. Its header now lists that line under exit 1 and has a new THE SYNTHESIS WAITS paragraph.
- Header paragraph in scripts/claim.ts names Workflow 19 Panel step 13, GAP-47-15-R10 and the fail-closed rule (T-47-65). `grep -c "Workflow 19 Panel step 13"` gives 3 in scripts/claim.ts and 3 in scripts/runnable-ref/claim.ts (0 at HEAD). `grep -c "GAP-47-15-R10" scripts/claim.ts` gives 2.
- The generator needed no new root: the claim row already listed CONSULT_ADAPTER_PREFIX, CONSULT_ROLE_STEM and lensAdapterSlot, and `openLensSiblings` and `siblingFolder` came in through claimPending's closure.

## Task Commits

1. **Task 1: refuse the synthesis claim while a lens task is open (R10)** - `a41754df` (feat; tracer)
2. **Task 2 RED: pin which siblings hold the synthesis claim** - `4e41a2aa` (test)
3. **Task 2 GREEN: a sibling the scan cannot judge holds the claim** - `fe943e16` (feat)

## RED evidence

- **Task 1 (tracer), against the committed claim.js at 09d08a46, before step 2.** Both new tests failed on their planned assertion. The first received `claimed c-1-synth by grugops-consultant` where it expected `refused c-1-synth: lens tasks of c-1 are still open: c-1-finance (claimed), c-1-risk (pending); claim it after every lens task is in done/ (Workflow 19 Panel step 13)`. That is the 47-15 A3 incidental finding, reproduced. Semantic assessment: the target ran and failed on the refusal line, not on setup or fixtures.
- **Task 2, after the RED commit and before GREEN.** 7 tests failed, all assertion mismatches: 6 unit cases received `{ kind: "claimed", at: ... }` where `{ kind: "waiting", reason: ... }` was expected, and the runnable case received `claimed c-1-synth by grugops-consultant`. The ba-pm, other-adapter and single-mode cases passed, as regression guards should. All passed after GREEN.
- **Mutation check (Task 2 acceptance).** With the fail-closed branch removed (every `unjudged` sibling and every unreadable claim record skipped) and the embeds regenerated, the same 7 tests failed: 7 red of 289. Restored with `git checkout --` on the touched files. Freshness passed again afterwards.

## Files Created/Modified

- `scripts/claim.ts` / `.js`: `openLensSiblings`, `siblingFolder`, the `waiting` outcome, header text.
- `scripts/runnable-ref/claim.ts` / `.js`: the embedded copies (regenerated), the `waiting` to exit 1 mapping, header text.
- `scripts/runnable-ref/{note,state-check,state-roll,trace-render,upstream}.{ts,js}`: stamp lines only.
- `scripts/claim.test.ts`: 4 unit cases for the wait and the done-then-accepted path, and 11 for which siblings hold the claim.
- `scripts/runnable-ref/claim.test.ts`: describe `synthesis claim waits for the lens tasks (47-29, R10)`, 4 cases against the committed claim.js.
- `scripts/runnable-ref/claim-read-sites.test.ts`: the `claim-synth` mode, pin 18 to 21 with dated reasons, and exit 1 with `refused t1: ` is allowed in that mode.

## Decisions Made

- Exit 1, not exit 2, because the plan states exit 1 and the claim.js contract puts outcomes to act on there. The word `refused` matches the plan and note.js's own exit-1 lines.
- A per-sibling read failure is named and holds the claim (exit 1). A failed listing of pending/ or claimed/ is thrown and refused (exit 2). Both fail closed.
- A sibling the scan cannot judge holds the claim whatever its folder, because its folder cannot be known.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 3 - Blocking] claim-read-sites gained the claim-synth mode and its pin moved 18 to 21**
- **Found during:** Task 1, and again in Task 2
- **Issue:** The test pins claim.js's derived read sites and requires every (site, via) pair to fire in some mode. The new scan adds two readdirSync sites (Task 1) and siblingFolder's readFileSync (Task 2), plus new calling pairs of queueEntry and readClaimRecord. No existing mode claims as the base consultant.
- **Fix:** A `claim-synth` mode with a pending sibling of another folder and a claimed same-folder sibling under grugops-qe-e2e, so every sibling is read and the claim succeeds when unfaulted. Its allowed statuses are [1, 2]. A failed sibling read gives `refused t1: ...` at exit 1, never a success line.
- **Files modified:** scripts/runnable-ref/claim-read-sites.test.ts (not in the plan's list)
- **Committed in:** a41754df, fe943e16

**2. [Rule 3 - Blocking] The embed generator was run in two builds**
- **Found during:** Task 1
- **Issue:** `noEmitOnError` blocked the first build, because the runnable's hand-written part named the `waiting` kind before the embedded ClaimOutcome had it.
- **Fix:** The waiting branch was removed for one generator run, then put back and built. The final tree is the generator's output, and `freshness:runnable-embeds` passes. No region was hand-edited.
- **Committed in:** a41754df

**Total deviations:** 2 auto-fixed (2 blocking). **Impact:** neither changes behavior. One is a counted pin plus a fixture, and the other is a build-order step.

## Issues Encountered

None.

## Verification

- `npm run build && npx vitest run scripts/claim.test.ts scripts/runnable-ref/claim.test.ts scripts/runnable-ref/claim-read-sites.test.ts`: 380 passed
- `npm run freshness:runnable-embeds`: 7 targets fresh. `npm run typecheck`: exit 0. `npm run freshness`: 105 .js fresh. `node scripts/check-foundation-guards.js`: `ALL CHECKS PASSED`
- `timeout 900 npx vitest run scripts/runnable-ref` (TMPDIR=$HOME/.cache/gsd-47-29-tmp): 17 files, 2811 passed, exit 0

## TDD Gate Compliance

Task 2 (`tdd="true"`): RED `4e41a2aa` test(47-29), then GREEN `fe943e16` feat(47-29). Task 1 is a tracer task, committed as one feat after its RED run was recorded above. The tracer gate re-ran its automated verify, which passed, before Task 2 began.

## User Setup Required

None. No external service configuration is required.

## Next Phase Readiness

- Plan 47-23 can quote the refusal line above in Workflow 19 Panel step 13.
- Plan 47-26 can replay the A3 incidental sequence. The synthesis claim is refused while both lens tasks are open, naming both, and accepted once both are in done/.

## Self-Check: PASSED

- Files exist: scripts/claim.ts, scripts/runnable-ref/claim.ts, scripts/claim.test.ts, scripts/runnable-ref/claim.test.ts, scripts/runnable-ref/claim-read-sites.test.ts
- Commits on HEAD: a41754df, 4e41a2aa, fe943e16
