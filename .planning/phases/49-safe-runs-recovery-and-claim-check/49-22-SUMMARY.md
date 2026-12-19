---
phase: 49-safe-runs-recovery-and-claim-check
plan: 22
subsystem: recovery
tags: [workflow-17, workflow-05, git-worktree, git-cherry, architect-route, install-test]
gap_closure: true
gap_ids: [G-49-5]

requires:
  - phase: 49-safe-runs-recovery-and-claim-check
    provides: "49-20/49-21: D-32 fresh worktree for every new agent after a main-checkout salvage, the step-6 ignore rule and the worktree: note"
provides:
  - "Workflow 17 session start step 6 starts a ticket's fresh worktree from the ticket's working branch (<start>)"
  - "A ticket with no known working branch waits for the Architect's working-branch: note in folder <id>-branch; no human is asked"
  - "Workflow 05 step 8 checks with git cherry that S holds the ticket's branches, and after a working-branch: note that S changes a file outside the records"
  - "Architect role responsibility 7 points at Workflow 17 for a lost branch"
affects: [49-23, 49-24, workflow-17, workflow-05, architect-design]

actuals:
  tokens: 21400
  tasks: 3
  commits: 5
plan_head_before: b5f1963516bad0419964e3e4da7a50bbf9c7b5e2
plan_head_after: 6575f71b0ba084feda42b9d7d626488ac4d23224

tech-stack:
  added: []
  patterns:
    - "Install cases read every command and note prefix from the kit, run it against real git fixtures, and model the landing from the kit's own checks, so a removed check fails on the landing note"
    - "Question and answer between Orchestrator and Architect are observation notes with fixed first body lines (find-branch:, working-branch:), in a per-ticket folder that is not a ticket task folder"

key-files:
  created:
    - docs/audit/29-style-dispositions/49-22.md
  modified:
    - agent-factory/workflows/17-task-claim.md
    - agent-factory/workflows/05-pr-quality-gate.md
    - agent-factory/roles/architect-design.md
    - install/install.test.ts
    - scripts/runnable-ref/recover.test.ts
    - scripts/flow-guidance-text.test.ts

key-decisions:
  - "Workflow 05 step 8 spells the ticket placeholder <ID>, not <id>: in that step <ID> already names the ticket and <id> names a note in the landing-records paragraph"
  - "Workflow 04's grugops/ticket-to-pr-<id> names the ticket id (Workflow 04 is the ticket-to-PR flow), so step 6 fills it with the ticket id"
  - "The review's git merge-base --is-ancestor check was replaced by git cherry T <b> plus the existing diff check, as the plan settled"

patterns-established:
  - "A diff realignment against the base commit gets kept-word-for-word disposition rows on both sides (precedent 48-03)"

requirements-completed: [RECOV-02, RECOV-03]

coverage:
  - id: D1
    description: "After a main-checkout salvage, the gate agent of a ticket whose engineer committed on grugops/ticket-to-pr-ABC-2 starts in a fresh worktree that holds that commit; a HEAD start (control) does not"
    requirement: RECOV-02
    verification:
      - kind: integration
        ref: "install/install.test.ts#after a main-checkout salvage, the gate agent of a ticket starts from the ticket's working branch, and a landing whose S lacks that branch records no landing (G-49-5, CR-01, D-34)"
        status: pass
      - kind: unit
        ref: "scripts/flow-guidance-text.test.ts#step 6 adopts the claim before each re-spawn and starts the agent in the fresh worktree its sub-bullets make"
        status: pass
    human_judgment: false
  - id: D2
    description: "A ticket with no worktree: note and no conventional branch gets its worktree only after the Architect's working-branch: note (feat/abc-3 for ABC-3, HEAD on none for ABC-4); no human is asked for the branch"
    requirement: RECOV-02
    verification:
      - kind: integration
        ref: "install/install.test.ts#after a main-checkout salvage, a ticket with no worktree note and no conventional branch waits for the Architect's working-branch note before its worktree (G-49-5, D-34)"
        status: pass
      - kind: unit
        ref: "scripts/flow-guidance-text.test.ts#step 6 adopts the claim before each re-spawn and starts the agent in the fresh worktree its sub-bullets make"
        status: pass
    human_judgment: false
  - id: D3
    description: "Workflow 05 step 8: a landing whose S lacks a commit of the ticket's branches, or holds only records after a working-branch: note, records no Ready for UAT"
    requirement: RECOV-03
    verification:
      - kind: integration
        ref: "install/install.test.ts#G-49-5 cases (T3 lands, T4 refused by git cherry; T6 lands, T8 refused by git diff --quiet B S)"
        status: pass
      - kind: unit
        ref: "scripts/flow-guidance-text.test.ts#CR-01, D-34: step 8 checks with `git cherry T` that S holds the ticket's branches"
        status: pass
    human_judgment: false
  - id: D4
    description: "Whether the Architect route reads well to a host agent that runs it live (role fit of a branch search in architect-design)"
    verification: []
    human_judgment: true
    rationale: "The install cases model the Architect's search with git; no live host agent ran the route, and role fit is a judgment the user made in D-34"

duration: 19min
completed: 2026-12-19
status: complete
---

# Phase 49 Plan 22: Ticket worktrees start from the ticket's branch Summary

**After a main-checkout salvage, Workflow 17 step 6 starts a ticket's fresh worktree from the ticket's working branch (newest `worktree:` note, else `grugops/ticket-to-pr-<id>`, else the Architect's `working-branch:` note), a ticket with no known branch waits for the Architect instead of a human, and Workflow 05 step 8 refuses a landing whose S lacks the ticket's commits (`git cherry T <b>`) or holds only records after the Architect route (`git diff --quiet B S`).**

## Performance

- **Duration:** 19 min
- **Started:** 2026-12-19T17:50:14Z
- **Completed:** 2026-12-19T18:09:04Z
- **Tasks:** 3
- **Files modified:** 7

## Accomplishments
- G-49-5 / CR-01 closed in the kit: the step-6 command ends in `<start>`, defined by a new sub-bullet; a task of no ticket still starts from `HEAD`.
- D-34 Architect route: a `find-branch: <id> <task>` question and a `working-branch: <b>` / `working-branch: none` answer in folder `<id>-branch`, dispatched to `grugops-architect-design`; no human is asked, and that folder is not a ticket task folder.
- Workflow 05 step 8 gained five sentences before its missing-check rule: the `git cherry T <b>` check for the ticket's branches and the change check after a `working-branch:` note.
- Two install cases run every one of these commands against real git fixtures, with D-15 snapshots of the main checkout.

## Task Commits

1. **Task 1 (tracer): start a ticket's fresh worktree from the ticket's working branch** - `b0d492ce` (fix)
2. **Task 2: Architect route for a ticket with no known working branch** - RED `6f97643b` (test), GREEN `2ecbc6a7` (fix)
3. **Task 3: Workflow 05 step 8 cherry and change checks** - RED `16cab212` (test), GREEN `6575f71b` (fix)

Tracer gate (interactive, `end-of-phase`, automated-only verify): the Task 1 verify re-ran green on the committed tree; expanded to Tasks 2 and 3.

## TDD Gate Compliance

- **Task 2 RED** (`6f97643b`): install case failed on "step 6 holds exactly one sub-bullet that opens "When a ticket has none of these": expected +0 to be 1"; flow-guidance step-6 test failed on the STEP6_BULLETS equality (6 bullets, 8 expected). Both records returned `RED_EVIDENCE_OK` (`target_test_failed`). Semantic assessment: the target tests ran and failed on the planned assertions for kit text that did not exist yet; no load, syntax or fixture fault. The flow-guidance TAP report was malformed by multi-line diff strings (classifier `invalid_record`), so the rerun used the JUnit reporter.
- **Task 2 GREEN** (`2ecbc6a7`): the kit text, plus one test-reader fix (a span repeated word for word, `<id>-branch`, counts once).
- **Task 3 RED** (`16cab212`): the Architect case failed on "S of T6 carries a change besides the gate's records: expected null to be 1"; the G-49-5 case failed on the missing `grugops/ticket-to-pr-` sentence; the flow-guidance pin failed on the missing cherry sentences. Both JUnit records returned `RED_EVIDENCE_OK`. Semantic assessment: planned assertions on absent Workflow 05 text.
- **Task 3 GREEN** (`6575f71b`): the Workflow 05 text, plus reordering the Architect case so T8's landing note is checked first.
- Evidence: `.gsd/tdd-evidence/49-22/` (ignored, not committed).

## Guard mutations (all red, all restored, `cmp` clean)

| # | Mutation | Red run | Restore |
|---|----------|---------|---------|
| T1 | Workflow 17 step-6 span back to `.claude/worktrees/<name> HEAD` | G-49-5 case: "the gate's worktree lacks the engineer's commit (G-49-5): expected false to be true" | `cmp` clean |
| T2-1 | Delete "Without either, it is the branch the newest `working-branch:` note in folder `<id>-branch` names." | Architect case: "exactly one sentence that opens "Without either, ..." expected +0 to be 1" | `cmp` clean |
| T2-2 | Delete the sub-bullet that opens "When a ticket has none of these" | Architect case: "step 6 holds exactly one sub-bullet that opens ...: expected +0 to be 1" | `cmp` clean |
| T3-1 | Delete the `git cherry T <b>` sentence from Workflow 05 step 8 | G-49-5 case: "S of T4 lacks the engineer's commit, a missing check (CR-01): expected [] to include '+ 7aabb9b...'" | `cmp` clean |
| T3-2 | Delete the `git diff --quiet B S` sentence | Architect case: "T8's records-only landing writes no landing note (D-34): expected [ Array(1) ] to deeply equal []" | `cmp` clean |

No mutation was committed.

## Files Created/Modified
- `agent-factory/workflows/17-task-claim.md` - step 6: `<start>` in the worktree command, the start sub-bullet, the Architect route and answer sub-bullets
- `agent-factory/workflows/05-pr-quality-gate.md` - step 8: the cherry check and the change check
- `agent-factory/roles/architect-design.md` - responsibility 7 "Find a lost branch per Workflow 17." (3186 B to 3225 B)
- `install/install.test.ts` - `step6WorktreeAdd` takes a start; `step6StartCheck`, step-8 readers and `gateRecordsCommit` helpers; the G-49-5 case and the Architect case
- `scripts/runnable-ref/recover.test.ts` - both step-6 fill sites fill `<start>` with `HEAD` (no ticket)
- `scripts/flow-guidance-text.test.ts` - STEP6_BULLETS (eight), git-command list, no-human and Architect-pointer pins, step-8 pins
- `docs/audit/29-style-dispositions/49-22.md` - 29 disposition rows

## Decisions Made
- Workflow 04 `## Commit` names `grugops/ticket-to-pr-<id>` in the ticket-to-PR flow, so `<id>` there is the ticket id; confirmed, no change needed.
- In Workflow 05 the ticket placeholder is `<ID>` (see deviation 1).
- The G-49-5 case models the landings in order: T3's chain lands before T4's records commit, so T4's still `HEAD`-based branch is an ancestor of T3's T. T4's landing then sees `+` lines for the engineer's commit.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug] `<ID>` instead of `<id>` in Workflow 05 step 8**
- **Found during:** Task 3
- **Issue:** The plan's placeholder rule asked for lower case `<id>`. In Workflow 05 step 8, `<ID>` already names the ticket (`memory-bank/plans/tickets/<ID>.md`), and `<id>` names a note in the landing-records paragraph (`notes/<id>.md`). A lower-case ticket placeholder would read as a note id.
- **Fix:** The two new step-8 sentences use `grugops/ticket-to-pr-<ID>` and folder `<ID>-branch`. The plan's acceptance greps still match.
- **Files modified:** agent-factory/workflows/05-pr-quality-gate.md, scripts/flow-guidance-text.test.ts, install/install.test.ts
- **Committed in:** 16cab212, 6575f71b

**2. [Rule 3 - Blocking] TDD split for Tasks 2 and 3**
- **Found during:** Tasks 2 and 3 (`tdd="true"`)
- **Issue:** The plan asked for one commit per task. tdd.md requires a RED `test(...)` commit before the `fix(...)` commit.
- **Fix:** Each TDD task has a RED test commit and a GREEN fix commit, as plan 49-20 did.
- **Committed in:** 6f97643b / 2ecbc6a7, 16cab212 / 6575f71b

**3. [Rule 3 - Blocking] Disposition rows for a diff realignment**
- **Found during:** Task 2
- **Issue:** `check-diff-disposition.js` paired two unchanged `## The claim/note seam` sentences with new base lines after step 6 grew.
- **Fix:** Four kept-word-for-word rows, following the 48-03 precedent, plus a paragraph that explains them.
- **Committed in:** 2ecbc6a7

---

**Total deviations:** 3 auto-fixed (1 bug, 2 blocking). **Impact on plan:** No scope change. Each must-have truth and prohibition is covered.

## Issues Encountered
- The `step6WorktreeAdd` parameter first clashed with a local `start` (vitest transform error). Renamed to `startRef`.
- The vitest TAP reporter writes multi-line diff strings that the RED classifier rejects as malformed. The JUnit reporter was used for those records.

## Verification run
- `npx vitest run install/install.test.ts --maxWorkers 1 -t "G-49-5|G-49-1|D-32, WR-04|reclaimed"`: 5 passed
- `npx vitest run scripts/runnable-ref/recover.test.ts --maxWorkers 1`: 120 passed
- `npx vitest run scripts/flow-guidance-text.test.ts --maxWorkers 1`: 428 passed
- `npx vitest run scripts/check-foundation-guards.test.ts --maxWorkers 1`: 383 passed (corpus-total cases included)
- tier-kit-text, voice-model, uat-gate-exit-contract, trace-instructions, checkpoints, admission-protocol-docs, check-imperative-lexicon and context-io tests (one process): 1396 passed, 1 skipped
- `check-diff-disposition.js`, `check-imperative-lexicon.js`, `check-foundation-guards.js`, `check-role-rules.js --check`, `adapters-freshness.js`: all pass; `tsc --noEmit` and the test tsconfig are clean
- `git status --porcelain` after the commits: only `grugops-roadmap-proposal.md` untracked, plus the orchestrator's `.planning/STATE.md` edit

## User Setup Required
None - no external service configuration required.

## Next Phase Readiness
- Ready for 49-23: it plants the Architect's `none` answer in the D-32 case, which makes `HEAD` the kit's start for T2.
- Round-4 WR-01, WR-02, WR-05, WR-06, WR-07 and IN-01 to IN-04 remain open, as the plan says.

## Self-Check: PASSED
- All 7 key files exist; commits b0d492ce, 6f97643b, 2ecbc6a7, 16cab212 and 6575f71b are ancestors of HEAD.

---
*Phase: 49-safe-runs-recovery-and-claim-check*
*Completed: 2026-12-19*
