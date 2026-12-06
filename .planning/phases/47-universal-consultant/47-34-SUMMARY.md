---
phase: 47-universal-consultant
plan: 34
subsystem: kit-workflows
tags: [workflow-19, workflow-17, consult, panel, synthesis, claim.js, style-dispositions, WR-06, WR-07]

requires:
  - phase: 47-universal-consultant
    provides: "plan 47-31's mark-keyed synthesis gate in claim.js (`consult: synthesis`) and its `<path> cannot be judged (<why>)` clause"
provides:
  - "Workflow 19 Panel step 13 tells the Orchestrator to give the synthesis subtask a third line, `consult: synthesis`, and says that without it claim.js does not hold the claim"
  - "Workflow 19 Panel step 13 explains the cannot-judge clause and its remedy (fix the file, claim again)"
  - "Workflow 17 step 1 names the one exception to `exactly two lines` and points at Workflow 19 Panel step 13"
  - "a pin that reads the mark from the step and asserts scripts/claim.ts compares the same literal"
  - "WR-06 and WR-07 recorded `fixed` in 47-REVIEW-DISPOSITION.md (open 8 -> 6)"
affects: [47-33, phase-47-verification]

actuals:
  tokens: 1720
  tasks: 2
  commits: 2
plan_head_before: e688edb648c80e37fe4f4e9a05c170c1d85c0e0d
plan_head_after: f51fed82a474ed2c9eeabdf9110caf7a03f0b22f

tech-stack:
  added: []
  patterns:
    - "A workflow literal that a runnable reads is pinned by a test that extracts it from the workflow and finds the same literal in the runnable's source"

key-files:
  created:
    - docs/audit/29-style-dispositions/47-34.md
  modified:
    - agent-factory/workflows/19-consult.md
    - agent-factory/workflows/17-task-claim.md
    - scripts/flow-guidance-text.test.ts
    - .planning/phases/47-universal-consultant/47-REVIEW-DISPOSITION.md

key-decisions:
  - "47-34: Panel step 13 says the cannot-judge file gets its own clause in the `refused` line, not its own line, because claim.js joins it with the open-lens clause in one line when both apply"
  - "47-34: the drift pin reads the mark from Panel step 13 and asserts scripts/claim.ts compares that exact literal, so a reworded mark on either side fails a test"

patterns-established:
  - "Text-to-gate literal binding: extract the literal from the prose, then assert the gate's source compares it"

requirements-completed: [CON-06]

coverage:
  - id: D1
    description: "Workflow 19 Panel step 13 tells the Orchestrator to write `consult: synthesis` on the synthesis subtask, and the pin binds that literal to the one claim.ts compares (WR-06)"
    requirement: CON-06
    verification:
      - kind: unit
        ref: "scripts/flow-guidance-text.test.ts#Workflow 19 (47-13) > (o) Panel step 13 gives the synthesis subtask the mark `claim.js` reads, and names the cannot-judge clause (WR-06, WR-07)"
        status: pass
      - kind: integration
        ref: "scripts/runnable-ref/claim.test.ts (same run as the workflow pins, 386 of 386 passed)"
        status: pass
    human_judgment: false
  - id: D2
    description: "Workflow 19 Panel step 13 explains the cannot-judge clause and its remedy (WR-07)"
    requirement: CON-06
    verification:
      - kind: unit
        ref: "scripts/flow-guidance-text.test.ts#Workflow 19 (47-13) > (o) Panel step 13 gives the synthesis subtask the mark `claim.js` reads, and names the cannot-judge clause (WR-06, WR-07)"
        status: pass
    human_judgment: false
  - id: D3
    description: "Workflow 17 step 1 says a consult synthesis subtask takes one more line and still says `exactly two lines` once"
    requirement: CON-06
    verification:
      - kind: unit
        ref: "scripts/flow-guidance-text.test.ts#Workflow 19 (47-13) > (p) Workflow 17 step 1 says a consult synthesis subtask takes one more line, and keeps the two exact lines (WR-06)"
        status: pass
    human_judgment: false
  - id: D4
    description: "Every added clause has a style-disposition row in 47-34.md, and no earlier plan's disposition file changed"
    verification:
      - kind: other
        ref: "npm run check:diff-disposition (0 findings over 37/37 elements, ALL CHECKS PASSED); git diff --name-only e688edb6..HEAD -- docs/audit/29-style-dispositions/ prints only 47-34.md"
        status: pass
    human_judgment: false
  - id: D5
    description: "WR-06 and WR-07 recorded `fixed` with SHAs that resolve"
    verification:
      - kind: other
        ref: "grep of the WR-06/WR-07 rows (count 2), frontmatter disposition grep (count 2), git cat-file -t on 64c83ab4 0992d4a4 d80135fa 7556e14b f78602c3 (all commit)"
        status: pass
    human_judgment: false

duration: 3min
completed: 2026-12-06
status: complete
---

# Phase 47 Plan 34: The Orchestrator writes the mark the claim gate reads Summary

**Workflow 19 Panel step 13 now tells the Orchestrator to give the synthesis subtask the line `consult: synthesis`, the literal `claim.js` gates on. A test binds the workflow's mark to the literal in `scripts/claim.ts`. WR-06 and WR-07 are recorded `fixed` against plan 47-31's RED and GREEN commits and this plan's workflow commit.**

## Performance

- **Duration:** 3 min
- **Started:** 2026-12-06T23:06:51Z
- **Completed:** 2026-12-06T23:09:45Z
- **Tasks:** 2 of 2
- **Files modified:** 5 (1 created)

## Accomplishments

- **Workflow 19 Panel step 13** (one line, changed in place). Two sentences now follow the first sentence:
  - "Give it a third line, `consult: synthesis`, below the two lines of Workflow 17 step 1."
  - "Without that line, `claim.js` does not hold the claim for the lens tasks."

  Two more sentences are appended at the end of the line:
  - "A subtask file `claim.js` cannot judge gets its own clause in the `refused` line, `<path> cannot be judged (<why>)`."
  - "Fix that file, then claim again."

  Every existing clause is unchanged, including the two from 47-14.md and the two from 47-23.md.
- **Workflow 17 step 1** (one line, changed in place). One sentence is appended: "A consult synthesis subtask takes one more line, per Workflow 19 Panel step 13." `exactly two lines` still occurs once, and 47-32's step 4 line is unchanged.
- **Pins.** Two new cases in the "Workflow 19 (47-13)" describe:
  - (o) pins both new step 13 texts. It also takes the mark out of the step and asserts that `scripts/claim.ts` contains `marks[0] !== "consult: synthesis"`. If either side is reworded, the test fails (T-47-85).
  - (p) pins the Workflow 17 sentence and checks that `exactly two lines` occurs exactly once.
- **Style dispositions.** `docs/audit/29-style-dispositions/47-34.md` has five `added` rows, one per clause the checker named. Each `after` cell is copied from the checker's output. No earlier plan's disposition file changed.
- **Review record.** WR-06 and WR-07 are now `fixed` in the frontmatter and in the fixed group of the table, placed before WR-08. `open` went from 8 to 6 and `recorded` is 2026-12-06T23:09:41Z.

## Task Commits

1. **Task 1 (tracer): Workflow 19 tells the Orchestrator to write the mark the claim gate reads, pinned, with style dispositions**: `f78602c3` (docs)
2. **Task 2: Record WR-06 and WR-07 as fixed**: `f51fed82` (docs)

Tracer gate (interactive, `end-of-phase`, automated-only verify): the verify was re-run after the Task 1 commit and passed, so the plan continued to Task 2 with no checkpoint.

## Verification

- `npx vitest run scripts/flow-guidance-text.test.ts scripts/runnable-ref/claim.test.ts`: 2 files, 386 of 386 passed, in the same run.
- `npm run check:diff-disposition`: `PASS diff disposition — changed watched file(s): 0 findings over 37/37 elements`, `ALL CHECKS PASSED`.
- `npm run check:imperative-lexicon`, `npm run check:role-rules`: `ALL CHECKS PASSED`, exit 0.
- `npm run freshness`: all 106 committed .js files are fresh.
- More checks run, beyond the plan: `node scripts/check-foundation-guards.js` and `node scripts/check-kit-refs.js` both printed `ALL CHECKS PASSED`. Eight prose and claim test files passed, 832 of 832: voice-model, tier-kit-text, skills-kit-text, trace-instructions, host-subagents, claim, check-imperative-lexicon and checkpoints.
- `grep -c "consult: synthesis"` gives 1 in 19-consult.md (0 at base) and 6 in scripts/claim.ts.
- `grep -c "exactly two lines" agent-factory/workflows/17-task-claim.md` gives 1.
- `git diff --numstat e688edb6..HEAD` on the two workflows gives `1 1` for each file.
- `git diff --name-only e688edb6..HEAD -- docs/audit/29-style-dispositions/` lists only `47-34.md`.
- Task 2: the row grep and the frontmatter grep each count 2. `git cat-file -t` prints `commit` for each of 64c83ab4, 0992d4a4, d80135fa, 7556e14b and f78602c3.

## Files Created/Modified

- `agent-factory/workflows/19-consult.md`: Panel step 13 now has the mark, the reason for it, the cannot-judge clause and the remedy.
- `agent-factory/workflows/17-task-claim.md`: step 1 now has the one-more-line exception.
- `scripts/flow-guidance-text.test.ts`: new cases (o) and (p).
- `docs/audit/29-style-dispositions/47-34.md`: created, with five rows.
- `.planning/phases/47-universal-consultant/47-REVIEW-DISPOSITION.md`: WR-06 and WR-07 are `fixed`, and `open` is 6.

## Decisions Made

See `key-decisions` above.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Accuracy] The cannot-judge sentence says "its own clause", not "its own `refused` line"**
- **Found during:** Task 1
- **Issue:** The plan's must-have and action say a file `claim.js` cannot judge "gets its own `refused` line". Plan 47-31's code (`scripts/claim.ts` lines 328-343) puts the cannot-judge clause and the open-lens clause into one `refused` line when both apply. So "its own line" would be false in that case.
- **Fix:** The sentence reads "gets its own clause in the `refused` line, `<path> cannot be judged (<why>)`". This is true in both cases, and the clause still names the file by its path. The disposition row records the reason.
- **Files modified:** agent-factory/workflows/19-consult.md
- **Verification:** pin (o) passes, and diff-disposition passes.
- **Committed in:** f78602c3

**2. [Rule 2 - Drift guard] Pin (o) binds the workflow's mark to the gate's literal in the same test**
- **Found during:** Task 1
- **Issue:** The plan's pins assert the workflow text only. The tracer verify greps both files, but no test failed if `claim.ts` changed its literal while the workflow kept the old one. The plan's done criterion asks for exactly that failure.
- **Fix:** Pin (o) extracts the backticked mark from Panel step 13 and asserts that `scripts/claim.ts` contains `marks[0] !== "consult: synthesis"`, built from the extracted value.
- **Files modified:** scripts/flow-guidance-text.test.ts
- **Committed in:** f78602c3

---

**Total deviations:** 2 auto-fixed (1 Rule 1, 1 Rule 2). **Impact:** the workflow text is more accurate and the drift guard is stronger. The scope did not change.

## Threat Model Outcome

- **T-47-85 (mitigated):** Pin (o) holds `consult: synthesis` in Panel step 13 and binds it to the literal `claim.ts` compares. The runnable claim tests ran in the same vitest run and passed.
- **T-47-86 (mitigated):** Each SHA in the WR-06 and WR-07 rows was read from `git log` and checked with `git cat-file -t` before and after the edit.
- **T-47-79 (plan 47-31's accepted residual):** the workflow now tells the Orchestrator to write the mark. An Orchestrator that skips the instruction still writes an ungated claim, and a human should rule on that residual, as 47-31 recorded.

## Issues Encountered

None. Tests ran with `TMPDIR=/home/olger/.cache/grugops-test-tmp`. `check:banned-claims`, `check:public-docs` and `check-state-paths` were not run, because the plan does not require them and they fail in the main checkout only because of the user's untracked `grugops-roadmap-proposal.md`.

## User Setup Required

None. No external service configuration is required.

## Next Phase Readiness

- The gate (plan 47-31) and the text that writes its mark (this plan) are both in place, so CON-06 is complete.
- Plan 47-33 has no SUMMARY yet and is the remaining plan in this gap-closure round.

## Self-Check: PASSED

- FOUND: agent-factory/workflows/19-consult.md, agent-factory/workflows/17-task-claim.md, scripts/flow-guidance-text.test.ts, docs/audit/29-style-dispositions/47-34.md, .planning/phases/47-universal-consultant/47-REVIEW-DISPOSITION.md
- FOUND commits on HEAD: f78602c3, f51fed82
- `git rev-list --count e688edb6..HEAD` gives 2 before this SUMMARY commit
