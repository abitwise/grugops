---
phase: 49-safe-runs-recovery-and-claim-check
plan: 13
subsystem: recovery
tags: [recover.js, salvage-left, workflow-17, fresh-worktree, claim-adopt, release-keep, returned-mark, runnable-embeds, gap-closure, D-24, D-29, D-30, CR-02, WR-10, WR-11, WR-12]

requires:
  - phase: 49-safe-runs-recovery-and-claim-check
    provides: "plans 49-09 and 49-10 (the snapshot from git status, the `not salvaged` and `refused` lines, the two second tries), plan 49-11 (`claim.js adopt`), plan 49-12 (`release --keep`, the `returned:` line)"
provides:
  - "REFUSED_REASON (frozen) and salvageLeftLines(task, reasons) in scripts/recover-model.ts"
  - "`recover.js salvage` ends each run that leaves something unsaved with one `salvage-left: TASK: REASON` line per distinct fixed reason, sorted, after all other lines; exit code unchanged"
  - "Workflow 17 session start step 4: the D-24 routine in eight sub-bullets, with the D-29 fresh worktree (`git worktree add -b <new-branch> .claude/worktrees/<name> HEAD`) and the D-30 question at once"
  - "Workflow 17 session start step 6: `claim.js adopt` before each re-spawn, re-spawn only on `adopted`, the fresh worktree as the agent's only workspace"
  - "Workflow 17 step 1, step 3 and the sweep paragraph name the `returned:` line and the `--keep pending|claimed` choice; the done condition asks for what the sweep does"
  - "Note convention: an `observation` note whose body opens with a `salvage-left:` line, in the task's context folder; three such notes with the same line ask a named human"
affects: [49-14, 49-15, 49-16, 49-17]

actuals:
  tokens: 17401     # chars/4 over the realized diff of this plan's six commits (69603 chars of +/- lines)
  tasks: 3
  commits: 6
plan_head_before: 244764c7cad812be99d138282cfccbe15ca94b59
plan_head_after: 04d79ffa4e00f483fb6d3f9b915fb60e220515db

tech-stack:
  added: []
  patterns:
    - "A count key holds fixed text only: each report carries the fixed reason of what it left unsaved beside its printed line, so the printed line can keep paths and git's words while the counted line never does"
    - "A workflow command is tested as worded: the test reads the one code span from the workflow file, fills its placeholders and runs it in a fixture, so a reworded command fails the case"

key-files:
  created:
    - docs/audit/29-style-dispositions/49-13.md
    - .planning/phases/49-safe-runs-recovery-and-claim-check/49-13-SUMMARY.md
  modified:
    - scripts/recover-model.ts
    - scripts/recover-model.js
    - scripts/recover-model.test.ts
    - scripts/runnable-ref/recover.ts
    - scripts/runnable-ref/recover.js
    - scripts/runnable-ref/recover.test.ts
    - scripts/generate-runnable-embeds.ts
    - scripts/generate-runnable-embeds.js
    - agent-factory/workflows/17-task-claim.md
    - scripts/flow-guidance-text.test.ts
    - "the other seven runnables, .ts and .js (RUNNABLE_SET_STAMP moved)"

key-decisions:
  - "The refusal record is named REFUSED_REASON, beside LEFT_OUT_REASON, with six texts: unreadableIndex, lostGitFile, pathUnreadable, gitFailed, branchTaken, linkedWorktrees"
  - "A `not salvaged` line for a force-added ignored file (`git ignores it, so it is never copied`, D-27) gives a `salvage-left:` line like every other left-out reason, because the plan gives every left-out reason a fixed form; only the `ignored WHERE PATH` lines give none (D-16). The line names no file, so no ignored file is ever named on it"
  - "The sparse-checkout refusal counts as `git cannot read its index`, through a FixedRefusal error that carries its fixed reason past the catch; every other error inside one checkout's salvage counts as `git could not snapshot it`"
  - "A worktree's `problem` text maps to its fixed reason by exact match on LOST_GIT_FILE and by the new PATH_UNREADABLE prefix constant, which both refusal sites now use"
  - "`salvage-left:` reasons come from every left-out change, also past the 20 shown `not salvaged` lines, so the 21st path's reason still counts"

patterns-established:
  - "salvage-left line: `salvage-left: TASK: REASON`, fixed text only, printed last, one per distinct reason"
  - "Recovery note: an `observation` note whose body opens with the `salvage-left:` line and copies the lines it stands for below it"

requirements-completed: [RECOV-01, RECOV-02, RECOV-03, UNQ-01]

coverage:
  - id: D1
    description: "recover.js salvage ends with one fixed `salvage-left:` line per distinct reason, the same bytes on each run, with no path, object id or WHERE; none for a clean run or an `ignored` line"
    requirement: RECOV-02
    verification:
      - kind: unit
        ref: "scripts/recover-model.test.ts#salvageLeftLines (D-24; plan 49-13)"
        status: pass
      - kind: integration
        ref: "scripts/runnable-ref/recover.test.ts#salvage-left lines (D-24; plan 49-13)"
        status: pass
    human_judgment: false
  - id: D2
    description: "Three `observation` notes that open with the same `salvage-left:` line read back through the committed note.js"
    requirement: RECOV-02
    verification:
      - kind: integration
        ref: "scripts/runnable-ref/recover.test.ts#(b) three `observation` notes that open with the line read back through the committed note.js"
        status: pass
    human_judgment: false
  - id: D3
    description: "The step 4 command, run as Workflow 17 words it in a fixture whose salvage left a file unsaved, gives a new working tree under .claude/worktrees/ at HEAD on a new branch, leaves the old checkout's index, HEAD, branch and planted files, is listed by `recover.js worktrees`, and is refused the second time (D-29, D-30)"
    requirement: RECOV-02
    verification:
      - kind: integration
        ref: "scripts/runnable-ref/recover.test.ts#the fresh worktree of Workflow 17 step 4 (D-29, D-30; plan 49-13)"
        status: pass
    human_judgment: false
  - id: D4
    description: "Workflow 17 text: step 4's eight recovery bullets, step 6's adoption and workspace sentences, the new done condition, step 1's `returned:` sentences, step 3's `--keep` choice and the sweep paragraph's `returned:` sentence"
    requirement: RECOV-01
    verification:
      - kind: unit
        ref: "scripts/flow-guidance-text.test.ts#Workflow 17 recovery routine (D-24, D-29, D-30, CR-02, WR-12; plan 49-13)"
        status: pass
      - kind: unit
        ref: "scripts/flow-guidance-text.test.ts#Workflow 17 names the `returned:` line and the `--keep` choice (WR-10, WR-11, D-26; plan 49-13)"
        status: pass
      - kind: other
        ref: "node scripts/check-imperative-lexicon.js; node scripts/check-diff-disposition.js"
        status: pass
    human_judgment: false
  - id: D5
    description: "A live host Orchestrator follows step 4 and step 6: counts the notes, makes the fresh worktree, adopts before the re-spawn and starts the agent in that folder"
    requirement: RECOV-01
    verification: []
    human_judgment: true
    rationale: "Text pins prove the words, not that a host session follows them; whether each host starts a sub-agent in a named folder is UNKNOWN - verify (T-49-65 residual)"

duration: 15min
completed: 2026-12-18
status: complete
---

# Phase 49 Plan 13: salvage-left lines and the Workflow 17 recovery routine Summary

**`recover.js salvage` now ends with one fixed `salvage-left: TASK: REASON` line per reason. Workflow 17 counts the notes that open with that line, and asks a named human at the third one. Whenever something stayed unsaved, it starts the new agent in a fresh worktree on a new branch, and it asks a human at once when git cannot make that worktree. It adopts each claim before the re-spawn, and it names the `returned:` line and the `--keep` choice.**

## Performance

- **Duration:** 15 min
- **Started:** 2026-12-18T10:28:08Z
- **Completed:** 2026-12-18T10:43:29Z
- **Tasks:** 3
- **Files modified:** 25

## Accomplishments
- recover-model.ts gains REFUSED_REASON (six fixed refusal texts) and salvageLeftLines. recover.ts gives each checkout report the fixed reasons of what it left unsaved and prints the sorted, de-duplicated `salvage-left:` lines after all other lines. The exit code does not change.
- Workflow 17 session start step 4 now names the `not salvaged` lines. It carries the D-24 routine as eight sub-bullets: look and change nothing, `--root` for a nested repository, one more run for a passing cause, one note per line, a named human at three, the D-29 fresh worktree, the D-30 question at once, then the start-over.
- Step 6 runs `claim.js adopt` before each re-spawn and gives the agent the fresh worktree as its only workspace. The done condition says what the sweep reclaims, what is adopted and what is reported.
- Step 1, step 3 and the sweep paragraph name the `returned:` line and the `--keep pending|claimed` choice. The release command and "exactly two lines" are each still named once.
- A recover.test.ts case reads the one `git worktree add` code span from the workflow and runs it in a fixture. It fails when the command would leave the new agent in the old checkout. The guard mutation (`git switch -c <new-branch>`) made it fail at the code-span assertion.

## Task Commits

1. **Task 1: the `salvage-left:` line (tracer)**: `a2576583` (test, RED), `b1158a14` (feat, GREEN)
2. **Task 2: step 4, step 6 and the done condition**: `6fc927bf` (test, RED), `8cefdfd3` (feat, GREEN)
3. **Task 3: the `returned:` line and the `--keep` choice**: `be924614` (test, RED), `04d79ffa` (feat, GREEN)

**Plan metadata:** recorded in the docs commit that follows this summary.

## TDD record

- **Task 1 RED:** 8 cases failed. The 4 recover-model cases failed with `salvageLeftLines is not a function` and `Cannot read properties of undefined` (the exports did not exist). The 4 recover.js cases failed on their assertions (`expected [] to deeply equal [ Array(1) ]`: no `salvage-left:` line). Cases (c) and (e) passed, as expected, because they assert that a line is absent. The run never reached a fixture or load fault.
- **Task 2 RED:** the D-29 case failed on `session start step 4 holds exactly one git worktree add command: expected [] to have a length of 1`. The 3 new flow-guidance pins and the moved step 4 pin failed on their `toContain` assertions.
- **Task 3 RED:** the 3 pins failed on their `toContain` assertions.
- **GREEN:** each task's targeted files passed after the change. No REFACTOR commit was needed.
- The formal `tdd-red-evidence` record was not written: `workflow.tdd_mode` is false and this is an `execute` plan.

## Files Created/Modified
- `scripts/recover-model.ts` / `.js`: REFUSED_REASON, salvageLeftLines
- `scripts/runnable-ref/recover.ts` / `.js`: reasons on each CheckoutReport, FixedRefusal, problemReason, PATH_UNREADABLE, the `salvage-left:` output and its header text
- `scripts/generate-runnable-embeds.ts` / `.js`: two new roots in the recover.ts row
- the other seven runnables (.ts and .js): new RUNNABLE_SET_STAMP only
- `scripts/recover-model.test.ts`, `scripts/runnable-ref/recover.test.ts`, `scripts/flow-guidance-text.test.ts`: the new cases and pins
- `agent-factory/workflows/17-task-claim.md`: steps 1, 3, 4 and 6, the sweep paragraph, the done condition
- `docs/audit/29-style-dispositions/49-13.md`: 33 rows, one per clause the checker printed

## Decisions Made
See `key-decisions` in the frontmatter. The workflow text is the plan's text word for word. Both checkers passed it unchanged.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 3 - Blocking] Seven existing recover.test.ts assertions expected the old exact output**
- **Found during:** Task 1 (GREEN)
- **Issue:** Seven cases from plans 49-09 and 49-10 checked a run's whole stdout with `toBe`/`toHaveLength`: the staged-only, reverted staged change, force-added ignored, submodule, 20/21 paths, unreadable index and sparse checkout cases. The new last line broke them.
- **Fix:** Each now also expects its `salvage-left:` line, with a dated comment. The 21-path case also shows that the reason of a path past the 20 shown lines still counts.
- **Files modified:** scripts/runnable-ref/recover.test.ts
- **Committed in:** b1158a14

**2. [Rule 3 - Blocking] One existing step 4 pin named the sentence the plan replaces**
- **Found during:** Task 2 (RED)
- **Issue:** The plan replaces "Name each `ignored` and `refused` line to the human.". A plan 49-04 pin asserted that sentence. The plan also says to change no existing assertion, which could not hold for this one pin.
- **Fix:** The pin now asserts the new sentence, and that the old one is gone, with a dated comment. No other existing assertion changed.
- **Files modified:** scripts/flow-guidance-text.test.ts
- **Committed in:** 6fc927bf

**3. [Rule 3 - Blocking] `npm run generate:runnable-embeds` could not run first**
- **Found during:** Task 1 (GREEN)
- **Issue:** recover.ts called the two new roots before they were embedded, so tsc's noEmitOnError stopped the build.
- **Fix:** Used plan 49-09's three-step form: `npx tsc --noEmitOnError false`, then `node scripts/generate-runnable-embeds.js`, then `npm run build`. The plan's executor notes allow this.
- **Committed in:** b1158a14

---

**Total deviations:** 3 auto-fixed (3 blocking)
**Impact on plan:** All three follow from the contract change the plan asks for. No scope creep.

## Issues Encountered
- In note.js `read`, each body line is indented by four spaces. Case (b) therefore reads the first line after each `  body:` line.
- No `/tmp` quota error (EDQUOT, -122) appeared in any run.

## Verification
- `npm run build`: exit 0. `npm run freshness:runnable-embeds`: 9 targets fresh.
- One vitest call over the seven files in the plan's `<verification>` passed 836 of 836 tests in 131 s. The files were recover-model, recover, runnable-exit-contract, generate-runnable-embeds, flow-guidance-text, check-diff-disposition and install/mode-census.
- `node scripts/check-foundation-guards.js`, `node scripts/check-imperative-lexicon.js` and `node scripts/check-diff-disposition.js`: ALL CHECKS PASSED.
- Guard mutations: the step 4 command written as `git switch -c <new-branch>` failed the D-29 case at its code-span assertion. Step 1 written as "after its exactly two lines, ..." failed the step 1 pin. The release command named in full in step 3 failed the plan 49-03 release-count pin. The file was restored each time.
- WORKFLOW_STOP_BULLET_COUNT is unchanged (the flow-guidance suite passed). No file under `agent-factory/roles/` changed.
- install/install.test.ts, claim.test.ts and state-check tests were not run here. In those runnables only the stamp line moved. The full suite runs in plan 49-17.

## Threat Flags
None. The one new command, `git worktree add`, is the T-49-65 mitigation in the plan's threat model. The D-29 case runs it only in a mkdtempSync fixture, as an argument list with no shell.

## User Setup Required
None. No external service configuration is required.

## Next Phase Readiness
Ready for plan 49-14. D5 needs a human: whether a host session follows step 4 and step 6 is judged at UAT. Whether each host starts a sub-agent in a named folder is `UNKNOWN - verify`. Plan 49-17 runs the full suite.

## Self-Check: PASSED

- FOUND: scripts/recover-model.ts, scripts/runnable-ref/recover.ts, scripts/runnable-ref/recover.test.ts, agent-factory/workflows/17-task-claim.md, scripts/flow-guidance-text.test.ts, docs/audit/29-style-dispositions/49-13.md
- FOUND commits: a2576583, b1158a14, 6fc927bf, 8cefdfd3, be924614, 04d79ffa (each in 244764c7..HEAD)
