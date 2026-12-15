---
phase: 47-universal-consultant
plan: 04
subsystem: runnables
tags: [consult, lens-thread, claim, note, runnable-embeds, typescript]

requires:
  - phase: 47-universal-consultant
    provides: "47-01 scripts/consult-model.ts lens vocabulary (CONSULT_LENS_SLOTS, CONSULT_DYNAMIC_SLOT)"
provides:
  - "install/state-layout.ts: CONTEXT_THREADS_SUBDIR, CONTEXT_THREADS_IGNORE_RULE (= **/.grugops/context/*/threads/)"
  - "scripts/consult-model.ts: CONSULT_ROLE_STEM, CONSULT_ADAPTER_PREFIX, CONSULT_THREAD_PREFIX, LENS_NAME_RE, lensThreadFileName, lensThreadNameLens, lensAdapterSlot, renderLensThread, parseLensThread"
  - "scripts/claim.ts: lensThreadSinceClaim (pure completion predicate for lens tasks)"
  - "note.js `thread <folder> --lens <lens> --task TASK (--body | --body-file)`: exclusive-create writer of threads/consultant-<lens>.md"
  - "claim.js `done`: a task whose claim record `agent` is grugops-consultant-<slot> completes on its lens thread, never on a sealed note"
affects: [47-09 installer gitignore rule, 47-13 Workflow 19 text, 47-14 registration and hook manifest]

actuals:
  tokens: 12900
  tasks: 2
  commits: 2
plan_head_before: 4681b54db2d7d66372f70fa23d2f2ad972c70386
plan_head_after: a15adabda9f5793e5db5b7ad35aedaea891e4422

tech-stack:
  added: []
  patterns:
    - "Lens thread format owned once in the import-free consult-model.ts and embedded into claim.js and note.js (earlier-sibling import shape in the claim.ts row)"
    - "Exclusive create (open wx) for a write-once local-tier file; an existing file is read back to name the task it answered"

key-files:
  created: []
  modified:
    - install/state-layout.ts
    - scripts/consult-model.ts
    - scripts/claim.ts
    - scripts/runnable-ref/claim.ts
    - scripts/runnable-ref/note.ts
    - scripts/generate-runnable-embeds.ts
    - scripts/compactor.ts
    - scripts/runnable-ref/claim.test.ts
    - scripts/runnable-ref/note.test.ts
    - scripts/runnable-ref/claim-read-sites.test.ts
    - scripts/runnable-ref/note-read-sites.test.ts
    - scripts/board-readonly.test.ts

key-decisions:
  - "A lens thread counts only when its file name is consultant-<lens>.md for the lens line it carries, for the dynamic adapter too (stricter than the plan's fixed-lens-only name rule; a mismatched file is not one the verb wrote)"
  - "LENS_NAME_RE is lower-kebab, 1 to 40 characters, and must start with a letter"
  - "note.js thread checks --task with the embedded context-io task-name allowlist (assertSafeTask), which a test already binds to claim.ts QUEUE_TASK_NAME_RE; no new authority row was added for it"
  - "note.js thread refuses a thread larger than the note ceiling (NOTE_FILE_MAX_BYTES), because claim.js done reads threads at that ceiling"
  - "claim.js done reads only lens-thread-shaped names in threads/; a link, FIFO or directory under such a name is exit 2 by name"

patterns-established:
  - "The lens rule is keyed on the claim record's `agent` line (written only by claim.js claim --by); a record without it follows the sealed-note rule"

requirements-completed: [CON-06]

coverage:
  - id: D1
    description: "note.js thread writes one exclusive-create lens thread from state-layout and consult-model constants, with refusals for every malformed argument and link"
    requirement: CON-06
    verification:
      - kind: e2e
        ref: "scripts/runnable-ref/note.test.ts#thread verb (47-04)"
        status: pass
      - kind: unit
        ref: "scripts/runnable-ref/note-read-sites.test.ts (thread, thread-exists modes)"
        status: pass
    human_judgment: false
  - id: D2
    description: "claim.js done completes a lens adapter's task only on its own lens thread since the claim; every other agent keeps the sealed-note rule; a sealed note never completes a lens task"
    requirement: CON-06
    verification:
      - kind: e2e
        ref: "scripts/runnable-ref/claim.test.ts#lens thread completion (47-04)"
        status: pass
      - kind: unit
        ref: "scripts/runnable-ref/claim-read-sites.test.ts (done-lens mode)"
        status: pass
    human_judgment: false
  - id: D3
    description: "Embedded copies in note.js and claim.js match their authorities; build outputs fresh; one spelling of the threads tier"
    requirement: CON-06
    verification:
      - kind: other
        ref: "npm run freshness:runnable-embeds; npm run freshness; npm run typecheck; npm run check:state-paths"
        status: pass
    human_judgment: false
  - id: D4
    description: "Lens answers never enter the shared verified context (privacy prohibition, judgment)"
    requirement: CON-06
    verification:
      - kind: unit
        ref: "scripts/runnable-ref/note.test.ts#writes no note and renders no index; claim.test.ts#a lens task does not complete on a sealed note alone"
        status: pass
    human_judgment: true
    rationale: "The prohibition's verification is marked judgment in the plan; the .gitignore rule ships in 47-09, so the not-committed half is not yet enforced by the installer"

duration: 31min
completed: 2026-12-03
status: complete
---

# Phase 47 Plan 04: Lens thread tier and lens done rule Summary

**A `note.js thread` verb writes each lens answer once, by exclusive create, to `.grugops/context/<folder>/threads/consultant-<lens>.md`, and `claim.js done` accepts that file, and nothing else, as completion for a task a lens adapter claimed.**

## Performance

- **Duration:** 31 min
- **Started:** 2026-12-03T10:35:11Z
- **Completed:** 2026-12-03T11:05:59Z
- **Tasks:** 2
- **Files modified:** 27 (including the compiled .js and the four runnables whose build stamp moved)

## Accomplishments

- `install/state-layout.ts` names the local tier (`CONTEXT_THREADS_SUBDIR`) and its ignore line (`CONTEXT_THREADS_IGNORE_RULE` evaluates to `**/.grugops/context/*/threads/`, the line the repo's own `.gitignore` carries).
- `scripts/consult-model.ts` owns the lens thread format (`task:`, `lens:`, `at:` headers, blank line, body) and the lens adapter predicate (exactly five names: `grugops-consultant-` plus each of CONSULT_LENS_SLOTS). The module stays import-free.
- `scripts/claim.ts` gains `lensThreadSinceClaim`, a pure predicate. `claim.js done` uses it when the claim record's `agent` is a lens adapter, and prints `not-done TASK: no lens thread for this task in <folder>/threads since <at>` otherwise. The header names the lens rule as the one other way a task completes; no flag or environment variable chooses or skips a rule.
- `note.js thread` stamps `at` itself, refuses a second answer for the same lens in the same folder with `refused <folder>: lens <lens> already has a thread for task <task>` (exit 1), and writes no note, index or queue file.
- `scripts/compactor.ts` takes the tier name from `CONTEXT_THREADS_SUBDIR`.

## Task Commits

1. **Task 1: A lens task writes its thread and finishes through claim.js done** - `9aef6861` (feat)
2. **Task 2: Refusals and hardening for the thread verb and the done rule** - `a15adabd` (test)

## Files Created/Modified

- `install/state-layout.ts` / `.js` - threads tier constants
- `scripts/consult-model.ts` / `.js` - lens thread format and lens adapter predicate
- `scripts/claim.ts` / `.js` - `lensThreadSinceClaim`
- `scripts/runnable-ref/claim.ts` / `.js` - lens branch of `runDone`, `lensThreads` reader, header
- `scripts/runnable-ref/note.ts` / `.js` - `thread` verb, `THREAD_FLAGS`, header and D-12 contract
- `scripts/generate-runnable-embeds.ts` / `.js` - consult-model rows and new roots in claim.ts and note.ts rows
- `scripts/runnable-ref/{state-check,state-roll,trace-render,upstream}.ts` / `.js` - build stamp line only (regenerated)
- `scripts/compactor.ts` / `.js` - tier name from state-layout
- `scripts/runnable-ref/claim.test.ts`, `note.test.ts` - the two 47-04 describes
- `scripts/runnable-ref/claim-read-sites.test.ts`, `note-read-sites.test.ts`, `scripts/board-readonly.test.ts` - pins moved by this change

## Decisions Made

See `key-decisions` above. The main one beyond the plan: a thread counts only when its file name matches the lens on its `lens:` line for every adapter, the dynamic one included.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 3 - Blocking] READ-1 read-site harnesses pinned the old site counts and had no mode reaching the new reads**
- **Found during:** Task 2 (wider test run)
- **Issue:** `claim-read-sites.test.ts` and `note-read-sites.test.ts` derive every read site of the committed runnable and require each (site, via) pair to fire in some mode. The new reads (lensThreads, ensureThreadDirs, existingThreadTask, the thread open) fired in none, and the site counts moved (claim 17 to 18, note 19 to 20).
- **Fix:** Added a `done-lens` mode to the claim harness and `thread` / `thread-exists` modes to the note harness, each judged by the existing READ-1 rule; re-pinned the counts with dated notes; added a named-consequence case (a lens thread that cannot be read ends `done` at exit 2 with nothing moved). Thread modes leave EVERY_ADD because `thread` asks no governance root, and the unreached-pair premise now compares to the mode's control (thread-exists ends exit 1 unfaulted).
- **Files modified:** scripts/runnable-ref/claim-read-sites.test.ts, scripts/runnable-ref/note-read-sites.test.ts
- **Commit:** a15adabd

**2. [Rule 1 - Bug] note-read-sites compared masked trees in real-name order (clock flake)**
- **Found during:** Task 2
- **Issue:** In `gate-finding` mode the run's note id is masked but the gate verdict's id (`§14-gate`) is not, so the two entries swapped order whenever the control and the faulted run fell on different sides of the verdict's second. Four, then three, SECOND_SOURCE rows failed on reruns with no change in behavior.
- **Fix:** Sort the masked tree entries after masking; every entry and byte is still compared.
- **Files modified:** scripts/runnable-ref/note-read-sites.test.ts
- **Commit:** a15adabd

**3. [Rule 3 - Blocking] board-readonly closure pin of scripts/claim.js**
- **Found during:** Task 2
- **Issue:** claim.js now imports consult-model.js, so its import closure gained one module.
- **Fix:** Re-pinned from jsImportClosure with a dated comment; the one mirror (now-running-freshness) copies jsImportClosure's answer and `npm run freshness:queue` passes (vacuously: no claimed/ tree is committed).
- **Files modified:** scripts/board-readonly.test.ts
- **Commit:** a15adabd (the cause landed in 9aef6861)

**4. [Rule 2 - Missing critical] note.js thread refuses a thread above the note ceiling**
- **Found during:** Task 1
- **Issue:** `claim.js done` reads threads at NOTE_FILE_MAX_BYTES; a larger thread would be written and then never complete its task.
- **Fix:** exit 2 before any write when the rendered thread exceeds the ceiling.
- **Commit:** 9aef6861

**5. [Note] Four other runnables changed**
- The build stamp is a hash over every runnable's region, so `state-check`, `state-roll`, `trace-render` and `upstream` changed by their stamp line only. Expected by the generator's design; not listed in the plan's files_modified.

**6. [Note] Generator bootstrap**
- `npm run generate:runnable-embeds` runs `tsc` first, which fails while the runnables reference names the region does not yet hold. The first generation ran as `npx tsc --noEmitOnError false`, then `node scripts/generate-runnable-embeds.js`, then `npm run build`; every later run used the npm script.

**Total deviations:** 4 auto-fixed (2 blocking, 1 bug, 1 missing critical) plus 2 notes. **Impact:** test harness pins and one flake fix; no behavior beyond the plan.

## Issues Encountered

- `npm run freshness:hook-manifest` exits 1, as the plan expects until 47-14 (install/state-layout.js is in the decider closure).

## Known Stubs

None.

## Threat Flags

None. The new file write (`note.js thread`) and read (`claim.js done` lens branch) are T-47-07 to T-47-10 in the plan's threat model, and each listed mitigation is implemented and tested.

## Next Phase Readiness

The `.gitignore` rule for the tier is plan 47-09 (`CONTEXT_THREADS_IGNORE_RULE` is ready for it); WF19's instruction to use `note.js thread` is plan 47-13.

## Self-Check: PASSED

- Files: install/state-layout.ts, scripts/consult-model.ts, scripts/claim.ts, scripts/runnable-ref/note.ts, scripts/runnable-ref/claim.ts exist and carry the plan's `contains` strings.
- Commits 9aef6861 and a15adabd are ancestors of HEAD.
- Verification: `npx vitest run scripts/runnable-ref/note.test.ts scripts/runnable-ref/claim.test.ts scripts/claim.test.ts install/state-layout.test.ts` 442 passed; claim-read-sites 82 passed; note-read-sites 149 passed; other runnable-ref files 1881 passed; `npm run freshness:runnable-embeds`, `npm run freshness`, `npm run typecheck`, `npm run check:state-paths` exit 0.
