---
phase: 49-safe-runs-recovery-and-claim-check
plan: 23
subsystem: recovery
tags: [workflow-17, workflow-05, commit-convention, git-worktree, branch-guard, install-test]
gap_closure: true
gap_ids: [G-49-5]

requires:
  - phase: 49-safe-runs-recovery-and-claim-check
    provides: "49-22: ticket worktrees start from the ticket's working branch; the Architect route with folder <id>-branch and the working-branch: note"
provides:
  - "Workflow 17 `## Commit` second paragraph: a worktree agent's records are committed through its worktree (git -C <worktree> rm/add/diff --cached --quiet/commit), never in the main checkout"
  - "The Architect task's folder <id>-branch and queue file travel with the waiting task's records; nothing is committed through the Architect's own worktree"
  - "_commit-convention.md section (a): never switch the main checkout's branch under the worktree rule"
  - "Workflow 17 step 7, the Done condition and the Workflow 05 landing-records paragraph name the same route"
  - "The D-32 install case runs the branch guard and the route read from the kit (WR-04)"
affects: [49-24, workflow-17, workflow-05, commit-convention]

actuals:
  tokens: 14300
  tasks: 2
  commits: 3
plan_head_before: f9ffc851cebf4e917726317302f37e7d9ae89a90
plan_head_after: c3a740ca3f8a289b6d4a7a7985bae3c849b8d56b

tech-stack:
  added: []
  patterns:
    - "An install case reads each `git -C <worktree>` span of a kit section, asserts exactly one of each, fills the placeholders and runs it against a real git fixture"

key-files:
  created:
    - docs/audit/29-style-dispositions/49-23.md
  modified:
    - agent-factory/workflows/17-task-claim.md
    - agent-factory/workflows/05-pr-quality-gate.md
    - agent-factory/_commit-convention.md
    - install/install.test.ts
    - scripts/flow-guidance-text.test.ts

key-decisions:
  - "Workflow 17 `## Commit` keeps its frozen first paragraph word for word; the route is a second paragraph, each clause with a filled companion cell"
  - "The two new section (a) sentences sit after the `git switch -c` code block, not between the colon and the block it introduces"
  - "The D-32 case compares the main checkout's `git ls-files --stage` as a whole: claim.js renames queue files on disk and never writes the index, so the `outsideQueue` filter is gone"

patterns-established:
  - "Records of a worktree agent reach target only on the worktree's own branch; the main checkout keeps uncommitted copies and a named human hears about them"

requirements-completed: [RECOV-02, RECOV-03]

coverage:
  - id: D1
    description: "With the main checkout on protected `main`, T2's records (its context folder, its queue file, the stale pending copy removed, ABC-2's Architect folder and done file) are committed through `.claude/worktrees/T2-1` on `grugops/work/T2-1`; the main checkout keeps its HEAD, branch and staged entries; a second run makes no commit"
    requirement: RECOV-02
    verification:
      - kind: integration
        ref: "install/install.test.ts#with no ignore rule planted, the step-6 commands leave the main checkout's status unchanged, and a refill dispatch after a main-checkout salvage starts in a fresh worktree (D-32, WR-04)"
        status: pass
      - kind: unit
        ref: "scripts/flow-guidance-text.test.ts#commits a worktree agent's records through its worktree, never in the main checkout (plan 49-23, WR-03, D-34)"
        status: pass
    human_judgment: false
  - id: D2
    description: "Section (a), Workflow 17 step 7, the Done condition and the Workflow 05 landing-records paragraph name the same worktree route; the old main-checkout sentences are gone and the kept CR-01 and WR-06 sentences stay"
    requirement: RECOV-03
    verification:
      - kind: unit
        ref: "scripts/flow-guidance-text.test.ts#CR-01: Workflow 16 and the commit convention point at the rule"
        status: pass
      - kind: unit
        ref: "scripts/flow-guidance-text.test.ts#a landing from a fresh worktree waits for the Orchestrator's commit of its notes through the agent's worktree (plan 49-20, 49-23; WR-05, WR-03, D-33, D-34)"
        status: pass
      - kind: unit
        ref: "scripts/flow-guidance-text.test.ts#G-47.1-8: Workflow 17 step 7 names the landing exception"
        status: pass
    human_judgment: false
  - id: D3
    description: "Whether a host Orchestrator follows the copy-then-commit route live, and whether naming the uncommitted copies to the human at the session's end reads well"
    verification: []
    human_judgment: true
    rationale: "The install case models the Orchestrator's copies and commits with git; no live host agent ran the route"

duration: 14min
completed: 2026-12-19
status: complete
---

# Phase 49 Plan 23: Worktree agents' records go through their worktree Summary

**A worktree agent's queue and note records are now committed through its own worktree onto its unprotected working branch (Workflow 17 `## Commit`: copy, `git -C <worktree> rm -q`, `add -- .grugops`, `diff --cached --quiet`, `commit`). The main checkout's branch is never switched and nothing is committed there. The Architect task's `<id>-branch` folder and queue file travel with the waiting task's records. The D-32 install case runs the branch guard and this route, read from the kit.**

## Performance

- **Duration:** 14 min
- **Started:** 2026-12-19T18:11:50Z
- **Completed:** 2026-12-19T18:25:29Z
- **Tasks:** 2
- **Files modified:** 6

## Accomplishments
- WR-03 closed in the kit. The `## Steps` opening and a new second paragraph of the frozen `## Commit` section send a worktree agent's records through its worktree. Section (a), step 7, the Done condition and Workflow 05 say the same.
- WR-04 closed in the test. The D-32 case runs the branch guard (`main` is protected) and commits nothing in the main checkout. It runs the four `git -C <worktree>` spans read from `## Commit`, then asserts: the commit is on `grugops/work/T2-1` on top of `headBefore`, it holds only `.grugops/` paths (ABC-2's Architect folder and `done/ABC-2-branch.md` among them), and T2's queue file is tracked once. A second run makes no commit. The main checkout's HEAD, `symbolic-ref` and whole index stay as before.
- ABC-2's Architect answer (`working-branch: none` in folder `ABC-2-branch`) is planted before T2's claim. The kit's start check refuses `grugops/ticket-to-pr-ABC-2`, so `HEAD` is the start that 49-22's rule gives T2.

## Task Commits

1. **Task 1 (tracer): the records commit goes through the agent's worktree, and the install case runs the branch guard** - `19165a9f` (fix)
2. **Task 2: the commit convention, step 7, the Done condition and Workflow 05 name the same route** - RED `02060028` (test), GREEN `c3a740ca` (fix)

Tracer gate (interactive, `end-of-phase`, automated-only verify): Task 1's verify re-ran green on the committed tree before Task 2.

## TDD Gate Compliance

- **Task 2 RED** (`02060028`): four flow-guidance tests failed on missing kit text: the section (a) worktree guard (`expected -1 to be greater than 1009`), the Workflow 05 landing-records sentences, the step-7 sentence and the Done-condition sentence. The JUnit record for the step-7 target (`-t "Workflow 17 step 7 names the landing exception"`) returned `RED_EVIDENCE_OK` (`target_test_failed`). Semantic assessment: the target test ran and failed on its `toContain` assertion for the new step-7 sentence, which the kit lacked before GREEN. There was no load, syntax or fixture fault.
- **Task 2 GREEN** (`c3a740ca`): the kit text. All 429 flow-guidance tests pass.
- Task 1 is `type="tracer"`, not `tdd="true"`, so it has one commit.
- Evidence: `.gsd/tdd-evidence/49-23/` (ignored, not committed).

## Guard mutations (both red, both restored, `cmp` clean)

| # | Mutation | Red run | Restore |
|---|----------|---------|---------|
| 1 | Delete the `git -C <worktree> rm -q -- <path>` sentence from `## Commit` | D-32 case: "`## Commit` holds exactly one `git -C <worktree> rm -q --` span: expected +0 to be 1" | `cmp` clean |
| 2 | Delete the sentence that opens "Copy folder " | D-32 case: "`## Commit` holds exactly one sentence that opens "Copy folder ": expected +0 to be 1" | `cmp` clean |

No mutation was committed.

## Files Created/Modified
- `agent-factory/workflows/17-task-claim.md`: the `## Steps` opening sentence, the second `## Commit` paragraph (14 sentences), step 7 and the Done condition
- `agent-factory/workflows/05-pr-quality-gate.md`: three landing-records sentences (route, note check in the landing's worktree, the landing's own copy)
- `agent-factory/_commit-convention.md`: section (a), two sentences after the `git switch -c` block and one after the kept CR-01 sentence
- `install/install.test.ts`: the D-32 case gets the Architect plant, the branch guard, the route spans read from the kit, worktree assertions, the second-run check and whole-index D-15 checks
- `scripts/flow-guidance-text.test.ts`: the `## Steps` re-pin, the first `## Commit` paragraph kept word for word, the 14 route sentences, the section (a) pins, and re-pins for step 7, the Done condition and the landing records
- `docs/audit/29-style-dispositions/49-23.md`: 20 disposition rows, 14 of them with a filled `## Commit` companion cell

## Decisions Made
- `## Commit` of Workflow 17 is a frozen section (check-diff-disposition `structuralSections`). Its first paragraph stays word for word. Each new clause carries a companion cell that names the section and the reason.
- The section (a) sentences go after the code block that the protected-branch sentence introduces with its colon, and before "Agents commit to a **working branch only**". The test pins that order.
- `_commit-convention.md` is outside the LANG-03 watched corpus (the gate derived no clause from it), so it needs no rows. The disposition file says so in its prose.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 3 - Blocking] A frozen-section test pinned `## Commit` as one paragraph**
- **Found during:** Task 1
- **Issue:** `scripts/flow-guidance-text.test.ts` "leaves the frozen `## Commit` section word for word" asserted the whole section equal to its one old paragraph. The planned second paragraph broke it.
- **Fix:** The test now pins the first paragraph word for word. A new test pins the 14 route sentences as the second paragraph and counts four `git -C <worktree> ` spans in Workflow 17.
- **Files modified:** scripts/flow-guidance-text.test.ts
- **Committed in:** 19165a9f

**2. [Rule 3 - Blocking] Companion cells for the frozen `## Commit` section**
- **Found during:** Task 1
- **Issue:** `check-diff-disposition.js` reports each added `## Commit` clause as FROZEN, and a row needs a filled `companion` cell. The plan's format note (49-22.md) has empty companion cells.
- **Fix:** Each of the 14 `## Commit` rows has a companion cell. It names the section and says the first paragraph stays word for word.
- **Committed in:** 19165a9f

**3. [Rule 3 - Blocking] TDD split for Task 2**
- **Found during:** Task 2 (`tdd="true"`)
- **Issue:** The plan asked for one commit of five files. tdd.md requires a RED `test(...)` commit before the `fix(...)` commit.
- **Fix:** The flow-guidance pins were committed as RED (`02060028`). The four kit files and the disposition rows were committed as GREEN (`c3a740ca`). Plans 49-20 and 49-22 split their TDD tasks the same way.
- **Committed in:** 02060028, c3a740ca

**4. [Rule 1 - Bug] The section (a) line wrap hid the acceptance phrase**
- **Found during:** Task 2 acceptance check
- **Issue:** A line break fell inside "never switch the main / checkout", so `grep -c 'never switch the main checkout'` read 0.
- **Fix:** The text is rewrapped so the phrase sits on one line. No word changed.
- **Committed in:** c3a740ca

---

**Total deviations:** 4 auto-fixed (1 bug, 3 blocking). **Impact on plan:** No scope change. Each must-have truth and prohibition is covered.

## Issues Encountered
None.

## Verification run
- `npx vitest run install/install.test.ts --maxWorkers 1 -t "D-32, WR-04|G-49-5"`: 3 passed
- `npx vitest run scripts/flow-guidance-text.test.ts --maxWorkers 1`: 429 passed
- `npx vitest run scripts/check-foundation-guards.test.ts --maxWorkers 1`: 383 passed
- admission-protocol-docs, check-diff-disposition, check-imperative-lexicon, checkpoints, context-io-writer-set, context-io, tier-kit-text, trace-instructions, uat-gate-exit-contract and voice-model tests (one process): 1745 passed, 1 skipped
- `check-diff-disposition.js`, `check-imperative-lexicon.js`, `check-foundation-guards.js`, `check-role-rules.js --check`: ALL CHECKS PASSED; `adapters-freshness.js` exit 0; `tsc -p tsconfig.tests.json --noEmit` clean
- No `.ts` source that compiles to committed `.js` changed, so no rebuild was needed
- Acceptance greps of both tasks: all at their expected counts
- `git status --porcelain` after the commits: only `grugops-roadmap-proposal.md` untracked

## User Setup Required
None. No external service needs configuring.

## Next Phase Readiness
- Ready for 49-24.
- Round-4 WR-01, WR-02, WR-05, WR-06, WR-07 and IN-01 to IN-04 stay open, as the plan says. The D-32 case's per-folder `d32Fires` model and its T9 control are unchanged (WR-05).

## Self-Check: PASSED
- All 6 key files exist. Commits 19165a9f, 02060028 and c3a740ca are ancestors of HEAD.

---
*Phase: 49-safe-runs-recovery-and-claim-check*
*Completed: 2026-12-19*
