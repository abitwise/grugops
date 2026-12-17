---
phase: 49-safe-runs-recovery-and-claim-check
plan: 06
subsystem: queue
status: complete
tags: [state-check, queue, context-notes, workflow-09, UNQ-01]
requires:
  - 49-05 (nine-step session start, the regenerated runnable set)
provides:
  - state-check.js UNQUEUED report lines and the --json `unqueued` array
  - scripts/claim.ts (isOrchestratorName, unqueuedNotes, UnqueuedNote)
  - the integrity key `unqueued-not-checked` (scripts/state-rules.ts)
  - Workflow 09 step 9 reports the UNQUEUED lines
affects:
  - 49-07 (installer and docs of the runnable set; every runnable's embed stamp moved)
  - Phase 53 (UNQ-02, the live rerun on OpenCode and Pi)
tech-stack:
  added: []
  patterns:
    - a report that depends on a set it could not read in full prints no accusation and names the unread path instead
    - two reports that need the same notes share one read, kept for the run
key-files:
  created:
    - docs/audit/29-style-dispositions/49-06.md
  modified:
    - scripts/claim.ts
    - scripts/claim.js
    - scripts/claim.test.ts
    - scripts/context-io.ts
    - scripts/context-io.js
    - scripts/context-io.test.ts
    - scripts/state-rules.ts
    - scripts/generate-runnable-embeds.ts
    - scripts/generate-runnable-embeds.js
    - scripts/runnable-ref/state-check.ts
    - scripts/runnable-ref/state-check.js
    - scripts/runnable-ref/state-check.test.ts
    - scripts/runnable-ref/read-sites.test.ts
    - scripts/runnable-ref/trace-render.test.ts
    - scripts/runnable-ref/{claim,note,recover,run-bounded,state-roll,trace-render,upstream}.{ts,js} (regenerated embeds and stamp)
    - hooks/hook-entry.ts
    - hooks/hook-entry.js
    - agent-factory/workflows/09-daily-sweep.md
    - scripts/flow-guidance-text.test.ts
key-decisions:
  - "An UNQUEUED line is never a finding, but a folder, subtask or note the report could not read is one unqueued-not-checked finding under the marker's severity"
  - "While a subtask or a queue folder is unread no UNQUEUED line prints, because that subtask may name the folder"
  - "Notes are read before the queue, and claimed before done, so a task that moves during the run is not reported by mistake"
  - "readTaskNoteRefs returns each note's id and author, so the trace compare and the UNQUEUED report share one read"
requirements-completed: [UNQ-01]
coverage:
  - id: D1
    description: "state-check prints UNQUEUED <folder> <note-id> by <by> for each sealed role note in a live folder that no claimed, done or archived subtask names, and --json carries the same records"
    requirement: UNQ-01
    verification:
      - kind: integration
        ref: "scripts/runnable-ref/state-check.test.ts#UNQUEUED: a role note in a folder no claimed or done subtask names"
        status: pass
      - kind: unit
        ref: "scripts/claim.test.ts#unqueuedNotes: role notes whose work took no claim"
        status: pass
    human_judgment: false
  - id: D2
    description: "The OpenCode (demo-1) and Pi (DEMO-1) run shapes of 47-16 each give their line and keep the exit code"
    requirement: UNQ-01
    verification:
      - kind: integration
        ref: "scripts/runnable-ref/state-check.test.ts#the OpenCode shape of 47-16; the Pi shape of 47-16"
        status: pass
    human_judgment: false
  - id: D3
    description: "A failed read in the report is could-not-run or a named finding, never no data"
    requirement: UNQ-01
    verification:
      - kind: integration
        ref: "scripts/runnable-ref/read-sites.test.ts#READ-1 table and READ-1 ENOENT"
        status: pass
    human_judgment: false
  - id: D4
    description: "Workflow 09 step 9 adds the UNQUEUED lines to the sweep report as a report, not a finding"
    requirement: UNQ-01
    verification:
      - kind: unit
        ref: "scripts/flow-guidance-text.test.ts#Workflow 09 step 9 adds each UNQUEUED line"
        status: pass
    human_judgment: true
    rationale: "The test pins the instruction text. Whether a live Orchestrator carries the lines into its report was not run."
duration: 24min
completed: 2026-12-17
actuals:
  tokens: 28177
  tasks: 3
  commits: 5
plan_head_before: 10a3b97660ee353f4f1c4cf9b6002482168526b6
plan_head_after: 5f40e9c8ab33f35e8cec43621cf14934445490c8
---

# Phase 49 Plan 06: The UNQUEUED report Summary

`state-check.js` now prints one `UNQUEUED <folder> <note-id> by <by>` line for each sealed role note whose live context folder no claimed, done or archived subtask names, and the daily sweep report carries those lines. An UNQUEUED line is not a finding and does not move the exit code.

## What was built

- **The rule (scripts/claim.ts).** `unqueuedNotes` is pure: it leaves out a note in a named folder, a note by the Orchestrator under any spelling `isOrchestratorName` accepts, and a note by `§14-gate`. It sorts by folder, then id, in byte order. `claimOwnerRefusal` now calls `isOrchestratorName` too.
- **The report (state-check).** Folder names come from the `ref:` line of each subtask in `claimed/`, `done/` and the done archive, through the existing `subtaskRefFolder`. A pending subtask names no folder, because nobody has claimed it. A folder in the context archive is not reported. `--json` carries `unqueued: [{ folder, id, by }]`.
- **Failed reads.** A folder, subtask or note the report needs and cannot read is one `unqueued-not-checked` finding, unless the trace or move-only report already names that path.
- **Workflow 09 step 9.** Two sentences add the lines to the sweep report. No stop condition or gate changed.

## Tasks

| Task | Name | Commit | Type |
|------|------|--------|------|
| 1 | The rule and the report end to end (tracer) | 3a8332b5 | feat |
| 2 | The 47-16 shapes, exclusions and failed reads (RED) | 719abd01 | test |
| - | Regenerate the hook's manifest hash | f96202a8 | fix |
| 2 | A failed read is a named finding (GREEN) | 17865325 | feat |
| 3 | The daily sweep reports the lines | 5f40e9c8 | docs |

The tracer gate ran after Task 1: its verify passed again on the committed tree (519 tests, embeds fresh), so the expansion went ahead.

## TDD record

- **Task 1:** the tests were written and run before the code. 16 failed: 14 because the functions or the `unqueued` field did not exist, 1 on the JSON shape pin, 1 on the tracer case.
- **Task 2 RED:** 875 tests, 15 failed, all on the missing failed-read handling and its READ-1 rows. `gsd_run check tdd-red-evidence` returned `RED_EVIDENCE_OK` on the JUnit report. Its first answer was `INVALID_RED`, because the record held the console text and a short test name; only the record was corrected, not the run. The RED commit was made before that second answer, and the production code was written after it.
- **Task 2 regression cases:** the 47-16 shapes, exclusions, adjacency, empty and ordering cases passed at once, because Task 1 already held the rule. They are not RED evidence.
- **GREEN:** 875 of 875 passed.

## Verification

- The plan's one vitest invocation over its 5 files: 1566 tests passed at the final commit.
- Earlier, on the Task 2 code: `context-io`, `context-io-writer-set`, both `trace-render` files, `trace-model`, `floor-invariance` and `nonblocking-reader-parity` ran together with `state-check`. One test failed, the `floor-invariance` case that wants `hooks/hook-entry.ts` committed. It passed after the commit.
- `runnable-exit-contract` and `state-rules` tests passed.
- `npm run build`, `npm run typecheck`, and the freshness checks for the build, hook manifest, embeds, guarantees and catalog passed.
- `check-diff-disposition`, `check-foundation-guards`, `check-imperative-lexicon`, `check-role-rules`, `check-kit-refs`, `check-claim-anchors`, `check-residual-citations`, `check-nul-bytes`, `check-platform-shapes`, `check-story-docs`, `check-audit-register` and `VALIDATE_KIT_ROOT=. node scripts/validate-agent-factory.js` passed.
- `check-state-paths`, `check-banned-claims` and `check-public-docs-vocabulary` fail. The last two each count one document more than their pin, and the first reports one site in one file; all three match the known noise from the user's untracked `grugops-roadmap-proposal.md`.
- `check-flip-manifest` fails because it looks for a phase 33 file at a path that no longer exists. This plan touches neither the check nor that file.
- A run by hand with the committed `note.js` and `state-check.js` in a throwaway folder with no queue printed `UNQUEUED DEMO-1 <id> by designer`, exit 0 before and after the note.
- The full suite was not run, as the run constraints asked.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug] Commit 3a8332b5 left the admission hook refusing every call**
- **Found during:** Task 2, when `context-io.test.ts` was run
- **Issue:** Task 1 changed `scripts/context-io.js`, and the hook entry holds a frozen hash of that file. The hook fails closed on a mismatch. It stands broken at commits 3a8332b5 and 719abd01.
- **Fix:** `npm run generate:hook-manifest`, as earlier plans did. One hash changed.
- **Commit:** f96202a8

### Files outside the plan's list

- **`scripts/context-io.ts`:** `readTaskNoteRefs` returns each note's `id` and `by` beside `refs`. The other choice was a second read of every note, which could see different notes than the trace compare.
- **`scripts/state-rules.ts`:** the new key `unqueued-not-checked`. The plan asks for a named finding on a failed read, and no existing key describes one here.
- **`scripts/runnable-ref/trace-render.test.ts`, `scripts/context-io.test.ts`:** one expected output each, with a dated comment.

### Changed pins

- `LISTED_FOLDERS` 7 to 8 and folder rows 10 to 11, for `.grugops/queue/claimed`.
- A link at `.grugops/queue` is now two findings in a repository that holds a role note: the old one for `done/`, and one for `claimed/`.

## Known limits

- **For the human or the next plan:** 49-CONTEXT.md says Workflow 17 session start reports the UNQUEUED lines. This plan wires Workflow 09 only, and 49-07 does not mention it. I followed the plan, so session start does not report them.
- An `unqueued-not-checked` finding makes a migrated repository exit 1 where it exited 0 before. That happens only when a role note exists and a path could not be read.
- The rule works per folder. A note written without a claim in a folder that some claimed or done subtask names is not reported.
- A done record with no usable `ref:` line names no folder, so older repositories may print lines for sound work. Step 9 says so.
- An agent can edit a done record to hide its note (T-49-28, accepted).
- The live rerun on OpenCode and Pi is UNQ-02, in Phase 53.

## Known Stubs

None.

## Self-Check: PASSED

- FOUND: docs/audit/29-style-dispositions/49-06.md, scripts/claim.ts, scripts/runnable-ref/state-check.ts, scripts/runnable-ref/state-check.js
- FOUND commits: 3a8332b5, 719abd01, f96202a8, 17865325, 5f40e9c8 (all ancestors of HEAD); no file deletions since 10a3b976
