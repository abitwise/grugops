---
phase: 47-universal-consultant
plan: 03
subsystem: gates
tags: [role-rules, post-baseline-role, role-corpus-budget, foundation-guards, typescript]

requires:
  - phase: 40-plain-language-roles
    provides: "scripts/check-role-rules.ts inventory pinned to PHASE_40_START_COMMIT, and guard_role_corpus_total"
provides:
  - "scripts/check-role-rules.ts: POST_BASELINE_ROLES ({ name, why }, empty), postBaselineFindings (two-sided check), PostBaselineRole type, runCheckForTest (test-only seam)"
  - "scripts/check-foundation-guards.ts: ROLE_CORPUS_FAIL = 71600, ROLE_CORPUS_WARN = 68000 with the D-01 human-decision comment"
affects: [47-13 consultant role, 47-14 registration (writes the consultant's POST_BASELINE_ROLES row and regenerates the hook manifest)]

actuals:
  tokens: 12517
  tasks: 2
  commits: 2
plan_head_before: c0ee498bf07eb5f076bb9710afa88665b1709c35
plan_head_after: 1b9e18ed14054bf77fe35dfe16082ae3a5a2e451

tech-stack:
  added: []
  patterns:
    - "A declared { name, why } admission list checked two-sided against the live corpus and the baseline (same shape as ROLE_DIR_EXEMPT)"
    - "CLI check body runs through runCheck(root, list, io); the CLI and the in-process test seam share it"

key-files:
  created: []
  modified:
    - scripts/check-role-rules.ts
    - scripts/check-role-rules.js
    - scripts/check-role-rules.test.ts
    - scripts/check-foundation-guards.ts
    - scripts/check-foundation-guards.js
    - scripts/check-foundation-guards.test.ts

key-decisions:
  - "A POST_BASELINE_ROLES name the baseline already holds is a FAIL, and such a role is never spared the fact-loss comparison, so the list cannot weaken the inventory for an existing role (T-47-05)"
  - "The hermetic injection seam is an exported in-process function, runCheckForTest(root, list), not an environment variable, so the CLI has no runtime way to widen the list"
  - "Planted-role tests swap factory-coach.md out of the mirror (disk and baseline) because ROLE_COUNT is a pinned 19; the corpus count stays at ROLE_COUNT + 1"

patterns-established:
  - "A role born after PHASE_40_START_COMMIT is admitted by one POST_BASELINE_ROLES row whose why names the plan and decision; 47-14 writes the consultant's row"

requirements-completed: [CON-01]

coverage:
  - id: D1
    description: "A post-baseline role is admitted by a declared, reasoned row; the list is checked two-sided; the end-state checks still cover a listed role"
    requirement: CON-01
    verification:
      - kind: unit
        ref: "scripts/check-role-rules.test.ts#post-baseline roles (47-03)"
        status: pass
      - kind: other
        ref: "npm run check:role-rules"
        status: pass
      - kind: other
        ref: "node scripts/check-diff-disposition.js (961 role clauses admitted by the D-30 stand-in)"
        status: pass
    human_judgment: false
  - id: D2
    description: "Role corpus guard enforces FAIL above 71,600 B and WARN above 68,000 B with the D-01 decision recorded beside the constants"
    requirement: CON-01
    verification:
      - kind: unit
        ref: "scripts/check-foundation-guards.test.ts -t corpus (adjacency at 71,600/71,601 and 68,000/68,001)"
        status: pass
      - kind: other
        ref: "node scripts/check-foundation-guards.js (role corpus 61373 B; FAIL above 71600, WARN above 68000; ALL CHECKS PASSED)"
        status: pass
    human_judgment: false

duration: 5min
completed: 2026-12-03
status: complete
---

# Phase 47 Plan 03: Post-baseline role admission and the D-01 corpus budget Summary

**check-role-rules now admits a role born after the Phase 40 baseline through a two-sided `POST_BASELINE_ROLES` list that spares only the fact-loss comparison, and the role corpus guard enforces the human-set 71,600 B fail / 68,000 B warn lines.**

## Performance

- **Duration:** about 5 min
- **Started:** 2026-12-03T10:11:43Z
- **Completed:** 2026-12-03T10:17:00Z
- **Tasks:** 2
- **Files modified:** 6

## Accomplishments
- `POST_BASELINE_ROLES` (exported, empty) with a dated header comment: why it exists, what a listed role still owes, what it is spared.
- `postBaselineFindings` runs in `--check` before the inventory. It refuses, by name: a listed name with no role file ("remove the row"), a listed name the baseline already holds, a duplicate row, an empty why, and a role file in neither the baseline nor the list ("add a POST_BASELINE_ROLES row with its why").
- The inventory counts a listed role as visited and skips only its fact-loss comparison, so visited equals expected for a tree that holds a listed new role. The end-state checks (D-08 heading order, `unknown-verify` and `no-fabrication`, a `## Stop when` item) still run on it. `--write-baseline` is unchanged.
- `check()` now runs through `runCheck(root, list, io)`. `runCheckForTest` is the test-only seam, and case (f) proves the seam prints the same lines as the CLI.
- `ROLE_CORPUS_FAIL = 71600` and `ROLE_CORPUS_WARN = 68000`, with the 2026-12-02 D-01 decision, the previous values and the "a further raise needs a new human decision" rule recorded beside them. The header and ROLE_CEILINGS comments state the new totals.
- Corpus tests re-pinned: CORPUS_FAIL/CORPUS_WARN, the verdict regex, and the adjacency cases at 71,600/71,601 and 68,000/68,001.

## Task Commits

1. **Task 1: A role born after the Phase 40 baseline can be admitted by a declared, reasoned row** - `036cb34d` (feat)
2. **Task 2: The role corpus cap moves to the values the human set (D-01)** - `1b9e18ed` (feat)

## Files Created/Modified
- `scripts/check-role-rules.ts` / `.js` - POST_BASELINE_ROLES, postBaselineFindings, runCheck refactor, runCheckForTest seam
- `scripts/check-role-rules.test.ts` - `post-baseline roles (47-03)` cases (a) to (f), plus a held-name case, an empty-why/duplicate case, and a live postBaselineFindings check
- `scripts/check-foundation-guards.ts` / `.js` - raised corpus constants and the rewritten comments
- `scripts/check-foundation-guards.test.ts` - re-pinned corpus literals, regex and adjacency cases; a dated note on the ROLE_GROWTH comment

## Verification (plan-level)
- `npm run build && npx vitest run scripts/check-role-rules.test.ts`: 100 passed.
- `npx vitest run scripts/check-foundation-guards.test.ts`: 344 passed (full file; the `-t corpus` filter alone: 14 passed).
- `npm run check:role-rules`: exit 0, ALL CHECKS PASSED. The live output is the same as at HEAD plus one new line, `PASS  post-baseline roles: 0 declared row(s), every role file is in the baseline or declared (47-03)`.
- `node scripts/check-diff-disposition.js`: exit 0, `PASS  961 role clause(s) admitted by the role-rule inventory stand-in (D-30)`.
- `node scripts/check-foundation-guards.js`: exit 0, `PASS  role corpus 61373 B over 20/20 files; FAIL above 71600, WARN above 68000; 10227 B headroom`, ALL CHECKS PASSED.
- `npm run freshness` (104 committed .js fresh) and `npm run typecheck`: exit 0.
- `npm run freshness:hook-manifest`: red, as planned (check-role-rules.js changed; D-27 regenerates the manifest once, in plan 47-14).

## Decisions Made
- A listed name the baseline already holds is refused, and such a role keeps its fact-loss comparison, so the list can never spare an existing role (T-47-05). The plan's two-sided check did not name this case explicitly; it closes the "cannot silently admit an existing role" mitigation.
- The test seam is an exported in-process function, not an environment variable, so the committed CLI cannot have its list widened at run time.
- Planted-role mirrors swap out `factory-coach.md` (disk and the mirror's baseline JSON). ROLE_COUNT is pinned at 19, so a mirror holding a 20th role would fail the corpus count for a reason this plan does not test. factory-coach.md is not a D-13 member, owns no board move and is no column's Exit owner.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 2 - Missing critical] A listed name the baseline already holds is refused**
- **Found during:** Task 1
- **Issue:** Action 3 lists a missing file, an unlisted new file, an empty why and a duplicate. Without one more refusal, listing an existing role such as `qe-e2e.md` would spare it the fact-loss comparison, which is the elevation T-47-05 names.
- **Fix:** `postBaselineFindings` refuses a listed name the baseline holds, and the inventory spares a listed role only when the baseline does not hold it. A test proves the refusal and that the role's fact loss is still named.
- **Files modified:** scripts/check-role-rules.ts, scripts/check-role-rules.test.ts
- **Committed in:** 036cb34d

---

**Total deviations:** 1 auto-fixed (Rule 2)
**Impact on plan:** Makes the planned T-47-05 mitigation hold. No scope creep.

## Issues Encountered
- Case (a) first asserted the inventory's "on disk but not in the baseline" finding. `reportMeasured` reports a short scan set before it prints findings, so the real output is the Pitfall 2 refusal `role-rule inventory: visited 19 of 20 elements — the scan set is short`. The assertion now checks that line.
- Process note: one read-only `git stash list` was run by mistake while capturing output. It changed nothing, but the dispatch prohibits every `git stash` subcommand.

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness
- Plan 47-13 can add `consultant.md`; plan 47-14 writes its `POST_BASELINE_ROLES` row (with a why naming the plan and decision), moves ROLE_COUNT, and regenerates the hook manifest.
- The two count pins at `check-role-rules.test.ts` (`r.files` 20 near line 1056, and `Object.keys(fromTree).length` 20 near line 1246) move to 21 when the role lands, not here.

## Self-Check: PASSED
- Files exist: scripts/check-role-rules.ts, scripts/check-role-rules.js, scripts/check-role-rules.test.ts, scripts/check-foundation-guards.ts, scripts/check-foundation-guards.js, scripts/check-foundation-guards.test.ts.
- Commits on this branch: 036cb34d, 1b9e18ed.
- Acceptance criteria re-run: `export const POST_BASELINE_ROLES` count 1; `post-baseline roles (47-03)` count 1; `const ROLE_CORPUS_FAIL = 71600;` 1; `const ROLE_CORPUS_WARN = 68000;` 1; `2026-12-02` 3; non-comment `67383` in the guard 0; `67383` in the guard test 0; `FAIL above 71600, WARN above 68000` in guard output 1.

---
*Phase: 47-universal-consultant*
*Completed: 2026-12-03*
