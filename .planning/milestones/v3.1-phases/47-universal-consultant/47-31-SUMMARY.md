---
phase: 47-universal-consultant
plan: 31
subsystem: queue-runnables
tags: [claim.js, consult, panel, synthesis, runnable-embeds, WR-06, WR-07]

requires:
  - phase: 47-universal-consultant
    provides: "plan 47-29's synthesis gate (claimPending `waiting`, openLensSiblings, siblingFolder), the base this plan narrows"
provides:
  - "subtaskConsultMark: a subtask's `consult:` lines read as marked (exactly one `consult: synthesis`), unmarked (none) or refused (any other spelling or a second line)"
  - "claimPending runs the synthesis gate only for a marked file claimed --by grugops-consultant; a bad consult: line is refused for every adapter, naming pending/TASK.md (WR-06)"
  - "the fail-closed scan is scoped: a readable file whose every ref: line names another valid folder is passed over; a file that cannot be judged is named by its path in its own clause `<path> cannot be judged (<why>); fix it/them before the synthesis is claimed` (WR-07)"
affects: [47-33, 47-34]

actuals:
  tokens: 22900
  tasks: 2
  commits: 4
plan_head_before: 2fb41b62f3b4753f576e3433e93846c8a26bd96b
plan_head_after: 7556e14b3578c0a12a2b9069f1c8efa95fc3be6d

tech-stack:
  added: []
  patterns:
    - "The gate is keyed on a mark the task carries in its own file, and the claiming adapter is only a second condition"
    - "A file the scan cannot judge is reported in its own clause under its own path, never folded into the list of open work"

key-files:
  created: []
  modified:
    - scripts/claim.ts
    - scripts/claim.js
    - scripts/runnable-ref/claim.ts
    - scripts/runnable-ref/claim.js
    - scripts/claim.test.ts
    - scripts/runnable-ref/claim.test.ts
    - scripts/runnable-ref/claim-read-sites.test.ts

key-decisions:
  - "47-31: the synthesis gate's key is the subtask's own line `consult: synthesis`; the base consultant adapter is only the second condition, so routing and single-mode claims are never held (WR-06)"
  - "47-31: a `consult:` line other than exactly `consult: synthesis`, or a second one, is refused at claim time for every adapter (exit 2), so a typo never silently turns the gate off"
  - "47-31: a pending same-folder sibling that is itself marked is another synthesis, not a lens task, so two marked subtasks never hold each other"
  - "47-31: the fail-closed scan passes over only a readable regular file with at least one ref: line, every one naming a valid folder other than the synthesis's; every other file it cannot judge holds the gated claim, named `<path> cannot be judged (<why>)` (WR-07, T-47-77)"
  - "47-31: the refusal is the cannot-be-judged clause (`fix it` for one file, `fix them` for two or more), then `; `, then the unchanged open-lens clause; each list is in code-unit order"

patterns-established:
  - "Two refusal lists, each sorted in code-unit order, joined into one deterministic line"

requirements-completed: []

coverage:
  - id: D1
    description: "A routing or single-mode claim by the base adapter is never held; a marked synthesis still waits for its lens tasks; two marked synthesis subtasks never hold each other; a bad consult: line is refused for every adapter (WR-06)"
    requirement: CON-06
    verification:
      - kind: integration
        ref: "scripts/runnable-ref/claim.test.ts#synthesis claim waits for the lens tasks (47-29, R10) > the review's WR-06 probe: a routing claim by the base adapter is not held by an unmarked same-folder subtask"
        status: pass
      - kind: integration
        ref: "scripts/runnable-ref/claim.test.ts#synthesis claim waits for the lens tasks (47-29, R10) > a single-mode claim by the base adapter is not held by a same-folder lens task in claimed/"
        status: pass
      - kind: integration
        ref: "scripts/runnable-ref/claim.test.ts#synthesis claim waits for the lens tasks (47-29, R10) > a subtask whose consult: line is not exactly `consult: synthesis` is refused at exit 2 naming the file"
        status: pass
      - kind: unit
        ref: "scripts/claim.test.ts#claim.js — claimPending: only a marked synthesis claim waits (47-31, WR-06, CON-06)"
        status: pass
    human_judgment: false
  - id: D2
    description: "The fail-closed scan holds only a gated synthesis claim, only on a file that could belong to its folder, and names each such file by its path in its own clause, in code-unit order (WR-07, T-47-77)"
    requirement: CON-06
    verification:
      - kind: integration
        ref: "scripts/runnable-ref/claim.test.ts#synthesis claim waits for the lens tasks (47-29, R10) > the review's WR-07 probe: a ref-less sibling holds the marked synthesis at exit 1 and is named in its own clause"
        status: pass
      - kind: integration
        ref: "scripts/runnable-ref/claim.test.ts#synthesis claim waits for the lens tasks (47-29, R10) > the same broken file does not hold a routing claim by the base adapter"
        status: pass
      - kind: unit
        ref: "scripts/claim.test.ts#claim.js — claimPending: the fail-closed scan is scoped and names the file it cannot judge (47-31, WR-07)"
        status: pass
      - kind: unit
        ref: "scripts/claim.test.ts#claim.js — claimPending: which siblings hold the synthesis claim (47-29, GAP-47-15-R10, T-47-65)"
        status: pass
      - kind: integration
        ref: "scripts/runnable-ref/claim-read-sites.test.ts (claim-synth mode, synthesis fixture now marked)"
        status: pass
    human_judgment: false
  - id: D3
    description: "The installed runnable matches the source: the embedded claimPending carries the mark and the new clause, and every committed .js is fresh"
    verification:
      - kind: other
        ref: "npm run typecheck && npm run freshness (All build outputs fresh: 106 committed .js) && node scripts/check-foundation-guards.js (ALL CHECKS PASSED)"
        status: pass
    human_judgment: false

duration: 18min
completed: 2026-12-06
status: complete
---

# Phase 47 Plan 31: Mark-keyed synthesis gate and scoped fail-closed scan Summary

**`claim.js` now holds a claim `--by grugops-consultant` only when the subtask's own file carries `consult: synthesis`. Its fail-closed scan holds that claim only for files that could belong to the synthesis's folder, and names each one by its path in its own clause. This closes WR-06 and WR-07.**

## Performance

- **Duration:** 18 min
- **Started:** 2026-12-06T22:10:23Z
- **Completed:** 2026-12-06T22:28:44Z
- **Tasks:** 2 of 2
- **Files modified:** 17 (4 hand-edited, plus the runnable-ref/claim.ts header; the rest written by `npm run generate:runnable-embeds` and `npm run build`)

## Accomplishments

- **WR-06 closed.** The synthesis gate runs only for a subtask marked `consult: synthesis` that is claimed `--by grugops-consultant`. Routing and single-mode claims by the base adapter are no longer held. Two marked synthesis subtasks of one folder never hold each other. The review's probe now prints `claimed route by grugops-consultant` at exit 0.
- **The mark cannot be misspelled silently.** If a subtask has a `consult:` line other than exactly `consult: synthesis`, or two `consult:` lines, its claim is refused for every adapter. The reason names `pending/TASK.md`, and nothing moves.
- **WR-07 closed.** The probe now prints `refused synth: pending/broken.md cannot be judged (has no valid ref: line); fix it before the synthesis is claimed`. The same broken file no longer holds a routing claim. A readable file whose every `ref:` line names another valid folder is passed over. Links, non-regular files, unreadable files and files with missing or mixed `ref:` lines still hold the gated claim, so the scan stays fail-closed (T-47-77).
- **Deterministic line.** The cannot-be-judged list and the open-lens list are each in code-unit order. When both exist, the cannot-be-judged clause comes first, then `; `, then the unchanged `lens tasks of <folder> are still open: …` clause.

## Task Commits

1. **Task 1 (tracer): Gate only a marked synthesis claim (WR-06)**
   - RED `64c83ab4`: test(47-31): add failing tests for the mark-keyed synthesis gate (WR-06)
   - GREEN `0992d4a4`: feat(47-31): gate only a synthesis subtask marked consult: synthesis (WR-06)
2. **Task 2: Scope the fail-closed scan and name the file it cannot judge (WR-07)**
   - RED `d80135fa`: test(47-31): add failing tests for the scoped, truthfully named fail-closed scan (WR-07)
   - GREEN `7556e14b`: fix(47-31): scope the fail-closed synthesis scan and name the file it cannot judge (WR-07)

Plan 47-34 cites these four SHAs in 47-REVIEW-DISPOSITION.md.

## TDD Evidence

**Task 1 RED** (against the committed claim.js at 2fb41b62, after the test commit 64c83ab4). 19 tests failed and 384 passed. The review probe through the runnable failed on its planned stdout assertion:

```
expected: "claimed route by grugops-consultant\n"
actual:   "refused route: lens tasks of t1-consult-1 are still open: synth (pending); claim it after every lens task is in done/ (Workflow 19 Panel step 13)\n"
```

The pure single-mode and two-marked cases received `waiting` where they expected `claimed`. The bad-`consult:` cases received `claimed` where they expected `refused`. Semantic assessment: every target test ran and failed on its behaviour assertion. None failed on setup, import or fixture errors, and the 47-29 cases with marked fixtures stayed green.

**Task 2 RED** (against the Task 1 code at 0992d4a4, after the test commit d80135fa). 20 tests failed. The review probe through the runnable failed on its planned stdout assertion:

```
expected: "refused synth: pending/broken.md cannot be judged (has no valid ref: line); fix it before the synthesis is claimed\n"
actual:   "refused synth: lens tasks of t1-consult-1 are still open: broken (pending, has no valid ref: line); claim it after every lens task is in done/ (Workflow 19 Panel step 13)\n"
```

Semantic assessment: the target ran and failed on the refusal text. The new "same broken file does not hold a routing claim" case was already green, because Task 1 had fixed it. It is kept as a regression pin.

**GREEN.** The four plan-named test files pass: 447 of 447. The 18 files under `scripts/runnable-ref/`, plus `generate-runnable-embeds.test.ts` and `consult-model.test.ts`, pass: 2868 of 2868. Typecheck passes. `npm run freshness` reports all 106 committed .js files fresh. `node scripts/check-foundation-guards.js` ends with `ALL CHECKS PASSED`.

**Acceptance greps:**
- `grep -c "consult:" scripts/runnable-ref/claim.ts` gives 6 (0 at the plan base).
- `grep -c "fix it before the synthesis is claimed" scripts/runnable-ref/claim.ts` gives 2 (0 at the plan base).
- `grep -c "is still open\|are still open" scripts/claim.ts` gives 1 after both Task 1 and Task 2.
- Both RED commits contain only test files.

## Files Created/Modified

- `scripts/claim.ts`:
  - new exported `subtaskConsultMark` and private `refLineFolder`;
  - `claimPending` refuses a bad mark and gates only a marked base-consultant claim;
  - `openLensSiblings` returns `{ open, unjudged }`;
  - `siblingFolder` gains the `elsewhere` outcome and the mark;
  - the header paragraph is rewritten for WR-06, WR-07, T-47-65 and T-47-77.
- `scripts/runnable-ref/claim.ts`:
  - the embedded region is regenerated;
  - the hand-written header now states the new gate key, the exit-1 cannot-be-judged line and the exit-2 bad-`consult:` refusal.
- `scripts/runnable-ref/{note,state-check,state-roll,trace-render,upstream}.ts` and all compiled `.js`: only the regenerated embed stamp changed.
- `scripts/claim.test.ts`:
  - new describes for WR-06 and WR-07;
  - the 47-29 synthesis fixtures now carry the mark;
  - the 47-29 unjudged-string cases now use the new path form, a deliberate WR-07 contract change named in the RED commit.
- `scripts/runnable-ref/claim.test.ts`:
  - the WR-06 and WR-07 probes, a single-mode case, a bad-mark case and a route-with-broken-file case;
  - the synthesis fixtures carry the mark.
- `scripts/runnable-ref/claim-read-sites.test.ts`: the `claim-synth` mode's `t1` carries the mark, so the gate still reaches every read site. `CLAIM_READ_SITES` stays 21, because the change adds no read site.

## Decisions Made

See `key-decisions` above. In short:
- The mark is the key and the adapter is only the second condition.
- A bad mark is refused, never read as unmarked.
- A marked pending sibling is never an open lens task.
- Only a readable file whose every `ref:` line names another valid folder is passed over.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 2 - Correctness of a stated contract] Updated the runnable header in scripts/runnable-ref/claim.ts**
- **Found during:** Task 1 and Task 2
- **Issue:** The hand-written header above the generated region would have become false after the change. Its THE SYNTHESIS WAITS paragraph said every `--by grugops-consultant` claim is held. Its exit-1 and exit-2 contract lists lacked the cannot-be-judged line and the bad-`consult:` refusal. The plan lists this file as generated-only, but the header is outside the generated region. Plan 47-29 edited it the same way, and no later plan (47-32 to 47-34) touches it.
- **Fix:** Rewrote that paragraph. Added the new exit-1 line and the exit-2 bad-`consult:` case. The embedded region was not edited by hand.
- **Files modified:** scripts/runnable-ref/claim.ts (and its .js via build)
- **Verification:** freshness reports all build outputs fresh; the runnable tests pass.
- **Committed in:** 0992d4a4, 7556e14b

**2. [Rule 1 - Acceptance wording] Kept the open-lens phrase count at 1 and the fix literal greppable**
- **Found during:** Task 2
- **Issue:** The first header draft quoted `lens tasks of <folder> are still open`, which raised the `grep -c "is still open\|are still open" scripts/claim.ts` count from 1 to 2. The first code draft also built the `fix it` / `fix them` text from a template, so the literal `fix it before the synthesis is claimed` was not in the embedded copy.
- **Fix:** Reworded the header to "the clause that names the open lens tasks". Wrote both `fix it …` and `fix them …` as whole string literals.
- **Committed in:** 7556e14b

**Total deviations:** 2 auto-fixed (1 Rule 2, 1 Rule 1). **Impact:** documentation truthfulness and acceptance-check fidelity only; no scope change.

## Threat Model Outcome

- **T-47-77 (mitigated):**
  - A sibling that could belong to the folder and cannot be judged still holds the gated claim and is named by its path.
  - Tests cover a symbolic link (whose target names another folder), a non-regular file, a ref-less file, mixed `ref:` lines (this folder beside a bad line, another folder beside a bad line, this folder twice, this folder beside another) and a claimed sibling with an unreadable claim record.
- **T-47-78 (mitigated):** The gate and its scan run only for a marked synthesis claim. The WR-06 and WR-07 probes are regression tests through the runnable.
- **T-47-79 (accepted residual, for the human):** If the Orchestrator writes a synthesis subtask without `consult: synthesis`, that claim is not gated, like any plain claim. Plan 47-34 puts the mark in Workflow 19 Panel step 13 and pins it with a test. A malformed `consult:` line is refused rather than read as unmarked. This residual was accepted at plan time, and a human should rule on it.
- No flag, environment variable or claim-time switch skips the gate. The mark is read only from the subtask file.

## Issues Encountered

None. Tests ran with TMPDIR on the home filesystem because /tmp is near its inode limit.

## User Setup Required

None. No external service configuration is required.

## Next Phase Readiness

- **CON-06 is not yet complete.** Plan 47-34 must land the Workflow 19 Panel step 13 and Workflow 17 step 1 text that tells the Orchestrator to write `consult: synthesis`, and record WR-06 and WR-07 as fixed with the four SHAs above.
- **Plan 47-33** compares the installed `tools/grugops/claim.js` with `scripts/runnable-ref/claim.js`. That file now includes this plan's gate.

## Self-Check: PASSED

- FOUND: scripts/claim.ts, scripts/claim.js, scripts/runnable-ref/claim.ts, scripts/runnable-ref/claim.js
- FOUND commits on HEAD: 64c83ab4, 0992d4a4, d80135fa, 7556e14b
- RED commits 64c83ab4 and d80135fa list only test files
- `git rev-list --count 2fb41b62..HEAD` = 4 before this SUMMARY commit
