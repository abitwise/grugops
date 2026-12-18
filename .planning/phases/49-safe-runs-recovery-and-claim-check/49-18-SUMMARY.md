---
phase: 49-safe-runs-recovery-and-claim-check
plan: 18
subsystem: recovery
tags: [workflow-17, workflow-16, recover.js, claim.js, note.js, git-worktree, salvage, vitest]

requires:
  - phase: 49-safe-runs-recovery-and-claim-check
    provides: "plan 49-13's D-29 fresh-worktree rule and step-6 adoption; plan 49-17's installed-program test describe"
provides:
  - "Workflow 17 step 4 trigger: a fresh worktree whenever a `salvaged` or `already salvaged` line names `main-checkout`, or a `salvage-left:` line remains (D-31)"
  - "the one `git worktree add` command and the D-30 rule in session start step 6's sub-bullets, after the adoption and the step-5 offer (WR-01)"
  - "`## Steps` and Workflow 16 step 3 send a worktree agent to the main checkout for `claim.js` and `note.js`"
  - "an end-to-end install.test.ts case of the G-49-1 path through installed programs"
  - "recover.test.ts `triggerFires`, which runs the written trigger against real salvage output"
affects: [49-19, workflow-17-refill, WR-05]

actuals:
  tokens: 11800    # chars/4 over the added lines of the realized diff (47319 chars, 6 files)
  tasks: 2
  commits: 3
plan_head_before: 6ba936e9abda5dfbbafffa5e0998729b8086766b
plan_head_after: 87551fc47228f82c5e0a432cf3dae36e07670b67

tech-stack:
  added: []
  patterns:
    - "A workflow rule read from its own text by a test (code spans of one named bullet) and run against real program output, so rewording the rule fails a case"

key-files:
  created:
    - docs/audit/29-style-dispositions/49-18.md
  modified:
    - agent-factory/workflows/17-task-claim.md
    - agent-factory/workflows/16-context-read-write.md
    - install/install.test.ts
    - scripts/runnable-ref/recover.test.ts
    - scripts/flow-guidance-text.test.ts

key-decisions:
  - "The worktree is recorded in an `observation` note, never a `decision`, so step 4's count of three does not restart"
  - "recover.ts is unchanged: the trigger keys on the existing `salvaged`/`already salvaged` WHERE field and `salvage-left:` lines, so the D-12 contract and RUNNABLE_SET_STAMP do not move"
  - "The main-checkout rule is the working directory for both programs; no `--root` is named and no root flag is invented for note.js (T-41-34)"

patterns-established:
  - "Trigger-from-text: tests read the step-4 bullet that opens `The new agent needs a fresh worktree when a` and use its code spans as the trigger set"

requirements-completed: [RECOV-02, RECOV-03]

coverage:
  - id: D1
    description: "A complete salvage of the main checkout leads, through the installed programs, to a new agent in a fresh worktree at HEAD with none of the dead edits, which finishes its note and claim from the main checkout while the old checkout keeps every planted byte, staged entry, HEAD and branch"
    requirement: RECOV-02
    verification:
      - kind: integration
        ref: "install/install.test.ts#after a complete salvage of the main checkout, the new agent starts in a fresh worktree at HEAD and finishes through the main checkout (G-49-1, D-31)"
        status: pass
    human_judgment: false
  - id: D2
    description: "The written step-4 trigger fires on complete, repeated and partial salvage output and not on a clean checkout; the step-6 command gives a clean worktree at HEAD; recover.js lists it removable until a file changes, then refuses it"
    requirement: RECOV-02
    verification:
      - kind: unit
        ref: "scripts/runnable-ref/recover.test.ts#Workflow 17 never starts a new agent on a salvaged checkout (G-49-1, D-31, WR-01; plan 49-18)"
        status: pass
      - kind: unit
        ref: "scripts/runnable-ref/recover.test.ts#the fresh worktree of Workflow 17 step 6 (D-29, D-30; plan 49-13, moved by plan 49-18, D-31, WR-01)"
        status: pass
    human_judgment: false
  - id: D3
    description: "Workflow 17 and Workflow 16 text pinned: seven step-4 bullets with no git command, four step-6 bullets with the one `git worktree add`, the `## Steps` main-checkout rule, the step-5 WR-01 sentences, the Workflow 16 note.js sentence, and one structural location case"
    requirement: RECOV-03
    verification:
      - kind: unit
        ref: "scripts/flow-guidance-text.test.ts"
        status: pass
      - kind: other
        ref: "node location check prints 0,0,1,0,0,1"
        status: pass
    human_judgment: false
  - id: D4
    description: "Text gates and typecheck green with the plan's disposition rows"
    verification:
      - kind: other
        ref: "node scripts/check-diff-disposition.js; check-imperative-lexicon; check-role-rules; check-foundation-guards; VALIDATE_KIT_ROOT=. validate-agent-factory; npm run typecheck"
        status: pass
    human_judgment: false
  - id: D5
    description: "A live Orchestrator on a real host follows the new step 4 and step 6 after a complete salvage (the G-49-1 UAT re-run)"
    requirement: RECOV-02
    verification: []
    human_judgment: true
    rationale: "Tests prove the text and the programs; whether a live host model reads the rule and starts the agent in the named folder needs the UAT re-run, and whether each host starts a sub-agent in a named folder is UNKNOWN - verify"

duration: 10min
completed: 2026-12-18
status: complete
---

# Phase 49 Plan 18: Fresh worktree after a complete salvage Summary

**Workflow 17 now sends the new agent to a fresh worktree at HEAD whenever a `salvaged` or `already salvaged` line names `main-checkout`. The worktree is made in step 6, after the step-5 offer, and the agent runs `claim.js` and `note.js` from the main checkout. An installed-program test of the G-49-1 path proves it.**

## Performance

- **Duration:** 10 min
- **Started:** 2026-12-18T21:31:37Z
- **Completed:** 2026-12-18T21:42:01Z
- **Tasks:** 2
- **Files modified:** 6 (1 created, 5 modified)

## Accomplishments
- Step 4's D-31 trigger replaces the D-29 bullet that fired only on a `salvage-left:` line; the D-13 sentence now names its mechanism ("When its checkout still holds edits, it starts in a fresh worktree."); "Never stash, reset, clean or force anything." kept word for word.
- The one `git worktree add` command and the D-30 rule moved to four sub-bullets of step 6, after the `adopted` line, so step 5 never offers the new agent's worktree (WR-01); step 5 now states the T-49-74 cross-session residual.
- `## Steps` and Workflow 16 step 3 send an agent in a fresh worktree to the main checkout for `claim.js` and `note.js`. The install test shows `claim.js done` from the worktree exits 2 and leaves the claim, while from the main checkout it prints `done T1`.
- `triggerFires` in recover.test.ts reads the rule from the text and runs it on real complete, repeated, partial and clean salvage output.

## Task Commits

1. **Task 1 (tracer): complete salvage -> fresh worktree at HEAD -> finish through the main checkout** - `eeffe9f7` (fix)
2. **Task 2 RED: trigger on real salvage output, step 5 and Workflow 16 pins** - `a16dbc02` (test)
3. **Task 2 GREEN: step 5 wording and Workflow 16 main-checkout sentence** - `87551fc4` (fix)

## Files Created/Modified
- `agent-factory/workflows/17-task-claim.md` - D-31 trigger in step 4, worktree creation in step 6's sub-bullets, main-checkout rule in `## Steps`, step-5 wording
- `agent-factory/workflows/16-context-read-write.md` - step 3 sends a worktree agent to the main checkout for `note.js`
- `install/install.test.ts` - end-to-end G-49-1 case (`T1-retry-1`) through `tools/grugops/` copies only
- `scripts/runnable-ref/recover.test.ts` - span reader moved to step 6; new D-31 describe with `triggerFires`
- `scripts/flow-guidance-text.test.ts` - step 4/5/6, `## Steps` and Workflow 16 pins re-pinned for plan 49-18
- `docs/audit/29-style-dispositions/49-18.md` - 22 disposition rows (18 from Task 1, 4 from Task 2)

## TDD Evidence (Task 2)

- **RED:** `npx vitest run scripts/flow-guidance-text.test.ts -t "step 5 shows the worktree list once|sends an agent in a fresh worktree to the main checkout for \`note.js\`" --reporter=tap-flat` exited 1, with 2 failing tests (the step-5 case and the new Workflow 16 case). Each failed on its `toContain` of the new sentence. `gsd_run check tdd-red-evidence` returned `RED_EVIDENCE_OK` (`target_test_failed`). The semantic check found that the targets ran and failed on the planned assertion, because the Workflow 17 step 5 and Workflow 16 text had not changed yet.
- The new recover.test.ts describe passed at RED (5/5), as expected. Its rule is the step-4 text that Task 1 committed. The mutation run below proves the describe can fail.
- **GREEN:** `87551fc4`; all six named test files pass (834 tests).
- **Mutation runs (not committed):** (1) Task 2: in a backed-up copy of Workflow 17, the trigger's `salvaged` span was removed ("when an `already salvaged` line names"). The case "fires on a complete salvage of the main checkout" then failed (1 failed, 4 passed), and restoring the file brought `cmp` back to identical. (2) Task 1: with "Never stash, reset, clean or force anything." removed, the flow-guidance case "step 4 never pushes, merges or deletes a salvage branch, and never discards an edit" failed. The file was then restored.

## Decisions Made
- The worktree is recorded in an `observation` note, never a `decision`, so the count of three does not restart (per plan).
- recover.ts is unchanged: the workflow keys on lines the program already prints.
- The plan named one `fix(49-18)` commit for Task 2. Task 2 is `tdd="true"`, so it landed as a `test(49-18)` RED commit and then a `fix(49-18)` GREEN commit, per tdd.md.

## Deviations from Plan

None that change behaviour. Small points:
- Task 2 used two commits (RED, then GREEN) rather than the single commit the plan named, to follow the TDD commit-scope contract.
- The install.test.ts case also checks that the old checkout's HEAD and branch stay the same, not only its staged entries and bytes. This follows the truth "keeps ... its index, HEAD and branch".

**Total deviations:** 0 auto-fixed. **Impact:** none.

## Issues Encountered
None.

## Known Stubs
None.

## User Setup Required
None - no external service configuration required.

## Next Phase Readiness
- Plan 49-19 can start: it covers the WR-05 refill and the closing records. The refill can read the fixed opening of the salvage note, which now begins with the `salvaged` or `already salvaged` line.
- STATE.md and ROADMAP.md were not touched, because the plan's executor rules say the orchestrator updates them. STATE.md already had uncommitted changes from the orchestrator before this run.

## Self-Check: PASSED
- FOUND: docs/audit/29-style-dispositions/49-18.md, agent-factory/workflows/17-task-claim.md, agent-factory/workflows/16-context-read-write.md, install/install.test.ts, scripts/runnable-ref/recover.test.ts, scripts/flow-guidance-text.test.ts
- FOUND commits on HEAD: eeffe9f7, a16dbc02, 87551fc4

---
*Phase: 49-safe-runs-recovery-and-claim-check*
*Completed: 2026-12-18*
