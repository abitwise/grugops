---
phase: 49-safe-runs-recovery-and-claim-check
plan: 09
subsystem: recovery
tags: [recover.js, salvage, git-status, update-index, gitignore, runnable-embeds, gap-closure]

requires:
  - phase: 49-safe-runs-recovery-and-claim-check
    provides: "plan 49-04 (recover.js salvage, recover-model.ts, the fixture), plan 49-05 (the worktree list parser), plan 49-08 (the stamped built-together set the version-skew tests read)"
provides:
  - "planSnapshot, unheldChanges, parseIndexEntriesZ, LEFT_OUT_REASON and the types DiskKind, LeftOut, SnapshotPlan, SnapshotFacts, IndexEntry in scripts/recover-model.ts"
  - "A salvage snapshot built from `git status` through update-index on stdin, never from a pathspec, so no ignore rule on .claude/worktrees can stop it (CR-01)"
  - "`not salvaged WHERE PATH (REASON)` lines and `not salvaged WHERE ... and N more`, both exit 1, capped at NOT_SALVAGED_SHOWN (20) per checkout (CR-03)"
  - "The staged-only reason carries `, object SHORT`, which reads back with git cat-file (D-24)"
  - "SNAPSHOT_TIMEOUT_MS = 10 minutes for every git call a snapshot makes (WR-04)"
  - "commitIgnoreRule in recover-fixture.test-support.ts; worktreeDigest records an unreadable file or folder by its mode"
affects: [49-13, 49-17]

actuals:
  tokens: 25476     # chars/4 over the realized diff of this plan's four task commits (101904 chars of +/- lines)
  tasks: 2
  commits: 4
plan_head_before: 68436284e25e891a6c52573fbd9eee908ad7b7b1
plan_head_after: a3c00db64998ee0318f93bd4917fb07f67a8c187

tech-stack:
  added: []
  patterns:
    - "A salvage snapshot starts from HEAD's tree in a temporary index and applies only what `git status` names (removals first, then reads), with every path NUL-ended on stdin"
    - "After the tree is written, every status entry its diff against HEAD does not name is reported, so `nothing to salvage` cannot hide a change no rule lists"

key-files:
  created:
    - .planning/phases/49-safe-runs-recovery-and-claim-check/49-09-SUMMARY.md
  modified:
    - scripts/recover-model.ts
    - scripts/recover-model.js
    - scripts/recover-model.test.ts
    - scripts/runnable-ref/recover.ts
    - scripts/runnable-ref/recover.js
    - scripts/runnable-ref/recover.test.ts
    - scripts/runnable-ref/recover-fixture.test-support.ts
    - scripts/generate-runnable-embeds.ts
    - scripts/generate-runnable-embeds.js
    - "the other seven runnables, .ts and .js (RUNNABLE_SET_STAMP moved twice)"

key-decisions:
  - "The real index is never copied: the snapshot is HEAD's tree plus what `git status` names, so a force-added ignored file is named and never saved (D-16, D-27), as the plan's flagged assumption says, against the reviewer's copy-the-index suggestion"
  - "A path inside any worktree `git worktree list` names strictly below the checkout is passed over; the checkout itself and its ancestors are excluded, so a linked worktree's own paths are not passed over"
  - "Files an assume-unchanged or skip-worktree mark hides are read when on disk; one that cannot be read is named `this user cannot read it` rather than passed over silently"
  - "A staged-only line gets an object id only when the real index holds an entry for the path; a staged deletion the tree does not hold is named without one"
  - "The `not salvaged` lines come after a checkout's `salvaged` and human-work lines and before its `ignored` lines; when nothing else changed they stand alone, with no `nothing to salvage` line and no `ignored` lines"

patterns-established:
  - "tryGit, git and gitOk take one options object (env, input, timeout); a complaint names the verb past any `-c NAME=VALUE` pairs"

requirements-completed: [RECOV-02]

coverage:
  - id: D1
    description: "Salvage keeps the main checkout and every dirty agent worktree under each ignore rule the reviewer tried for .claude/worktrees, with a worktree and with an empty folder, and changes no checkout byte (CR-01)"
    requirement: RECOV-02
    verification:
      - kind: integration
        ref: "scripts/runnable-ref/recover.test.ts#salvage with `.claude/worktrees` ignored (CR-01; plan 49-09)"
        status: pass
    human_judgment: false
  - id: D2
    description: "Every change a salvage cannot hold is named on a `not salvaged` line with exit 1: a force-added ignored file, a staged-only version with its object id, a submodule, a nested repository, an unreadable file, a folder git cannot open; `nothing to salvage` never covers a change (CR-03, D-24, D-27)"
    requirement: RECOV-02
    verification:
      - kind: integration
        ref: "scripts/runnable-ref/recover.test.ts#salvage keeps or names every uncommitted change (CR-03, D-16, D-24, D-27; plan 49-09)"
        status: pass
      - kind: unit
        ref: "scripts/recover-model.test.ts#planSnapshot, unheldChanges, parseIndexEntriesZ"
        status: pass
    human_judgment: false
  - id: D3
    description: "A salvage reads only the files that changed: a clean filter runs over no unchanged tracked file; each snapshot call may take 10 minutes (WR-04)"
    requirement: RECOV-02
    verification:
      - kind: integration
        ref: "scripts/runnable-ref/recover.test.ts#a clean filter runs over no unchanged tracked file, and over each changed file at least once"
        status: pass
      - kind: other
        ref: "grep -q 'SNAPSHOT_TIMEOUT_MS = 10 \\* 60_000' scripts/runnable-ref/recover.ts"
        status: pass
    human_judgment: false
  - id: D4
    description: "No salvage path passes a forbidden git verb or flag, and the generated regions of all eight runnables are fresh"
    verification:
      - kind: other
        ref: "! grep -nE '\"(stash|reset|clean|checkout|push|merge|--force|-D|-f)\"' scripts/runnable-ref/recover.ts scripts/recover-model.ts (guard mutation with --force caught)"
        status: pass
      - kind: other
        ref: "npm run freshness:runnable-embeds"
        status: pass
    human_judgment: false

duration: 19min
completed: 2026-12-18
status: complete
---

# Phase 49 Plan 09: Salvage keeps or names every uncommitted change Summary

**Salvage now builds its snapshot from `git status` with paths on stdin, so an ignored `.claude/worktrees` no longer stops it. Each change it cannot hold is named with a reason and exit 1, and a version only the index holds is named with its object id.**

## Performance

- **Duration:** 19 min of execution after context load
- **Started:** 2026-12-18T08:54:32Z
- **Completed:** 2026-12-18T09:13:52Z
- **Tasks:** 2 (one tracer, one TDD)
- **Files modified:** 23 (16 of them the regenerated runnables)

## Accomplishments

- CR-01 closed: the reviewer's eight `.gitignore` rules and the `.git/info/exclude` rule, each with a dirty worktree and with an empty folder, now salvage both checkouts with exit 0. Before the fix, 16 of those 18 cases stopped with exit 2. The main commit holds no `.claude/worktrees/` path, and the index, files, HEAD and branch of both checkouts are byte-identical before and after.
- CR-03 closed: each row of the review's table now has a case that asserts exit 1 and the exact line. A force-added ignored file gets `git ignores it, so it is never copied`. A staged-then-deleted file (`AD`) and a staged change reverted on disk (`MM`) get `only the staging area holds this version, object SHORT`, and `git cat-file -p SHORT` prints the staged text. A submodule gets `a submodule; only its commit id is kept`, and its moved commit is in the tree. A nested repository gets `a git repository of its own; its files stay in it`. An unreadable file and a folder git cannot open are named too, and the other edits are still salvaged.
- The invariant holds for cases nobody listed: `unheldChanges` names every status entry that the written tree's diff does not hold.
- WR-04 closed: only paths that status names or that an index mark hides are read. The clean-filter test shows no run over an unchanged file. Every snapshot git call may take 10 minutes.
- An edit in an assume-unchanged or skip-worktree file is in the commit. A sparse checkout's missing files stay as HEAD has them, and a new file outside the cone is read.

## Task Commits

1. **Task 1 (tracer): CR-01, an ignored `.claude/worktrees` salvaged end to end**
   - RED `18cbe97b` (test): 16 ignore-rule cases exit 2; the nested-repository case fails; planSnapshot is missing
   - GREEN `a4ff2df0` (fix): status-driven snapshot, planSnapshot, git call options, embed roots, header
   - Tracer gate: Task 1's `<verify>` re-run end to end after the header edits; 394 tests passed, so expansion went ahead
2. **Task 2 (TDD): CR-03 and WR-04, every change kept or named, only what changed is read**
   - RED `bbea367c` (test): 23 failures; the runnable ones fail on assertions (`nothing to salvage` over a change, exit 0 where 1 is due, an unreadable file stopping the run with exit 2); the model ones fail on the missing exports
   - GREEN `a3c00db6` (fix): ignored and readable facts, unheldChanges, parseIndexEntriesZ, index marks, unopened folders, the 20-line cap, SNAPSHOT_TIMEOUT_MS, header
   - REFACTOR: none needed

**Plan metadata:** committed with this summary (docs).

## TDD Gate Compliance

`test(49-09)` commits come before both `fix(49-09)` commits (18cbe97b before a4ff2df0, bbea367c before a3c00db6). `workflow.tdd_mode` is false, so the machine RED-evidence classifier was not run. Semantic check of the RED runs: the CR-01 cases failed with `expected 2 to be +0`, the exact defect, and the `.claude/worktrees/*` control passed as the review reported. The CR-03 cases failed on the assertions for the planned behaviour. The model unit cases failed because the functions did not exist yet. Five new cases already passed at RED: a file staged and edited again, a nested repository with a commit, a sparse checkout, the clean-filter bound and an unchanged marked file. Task 1 had already removed the re-read and passes nested repositories over, which the plan's findings table expects ("Task 1 step 3 removes the re-read"). They stay as regression pins.

## Files Created/Modified

- `scripts/recover-model.ts`: snapshot plan types, LEFT_OUT_REASON (seven reasons), planSnapshot, unheldChanges, IndexEntry and parseIndexEntriesZ
- `scripts/runnable-ref/recover.ts`: statusEntries (LC_ALL=C, unopened folders), indexEntries, ignoredAmong (check-ignore with `./PATH`, literal pathspecs off for that call), snapshotFacts, checkoutPlan (index marks), snapshotTree via update-index, withStagedObjects, notSalvagedLines, SNAPSHOT_TIMEOUT_MS, NOT_SALVAGED_SHOWN, GitOptions and verbOf; header sections WHICH CHECKOUTS, WHAT A SNAPSHOT HOLDS and the exit 1 list
- `scripts/runnable-ref/recover.test.ts`: 18 CR-01 cases, 16 CR-03 and index-mark cases, the cap case, the filter case; the nested-repository case now expects exit 1 (dated comment)
- `scripts/recover-model.test.ts`: unit cases for planSnapshot, unheldChanges and parseIndexEntriesZ
- `scripts/runnable-ref/recover-fixture.test-support.ts`: commitIgnoreRule; worktreeDigest tolerates EACCES
- `scripts/generate-runnable-embeds.ts`: four new roots in the recover.ts row (LEFT_OUT_REASON, planSnapshot, unheldChanges, parseIndexEntriesZ); EMBED_SPEC_COUNT stays 9
- The eight runnables (.ts and .js): regenerated; RUNNABLE_SET_STAMP moved in each

## Decisions Made

See `key-decisions` in the frontmatter. In short: build the snapshot from status and never copy the index (D-16, D-27). Pass over only worktrees below the checkout. Name an unreadable marked file instead of skipping it. Attach an object id only where the index holds one.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 3 - Blocking] worktreeDigest could not digest an unreadable file or folder**
- **Found during:** Task 2 RED
- **Issue:** The checkout-state digest that every salvage case brackets the run with read every file and folder, so the chmod 000 cases would throw EACCES inside the fixture before any assertion ran.
- **Fix:** On EACCES, worktreeDigest records the entry's kind, mode and size instead of its bytes; any other error still throws.
- **Files modified:** scripts/runnable-ref/recover-fixture.test-support.ts
- **Verification:** both unreadable cases run (the suite runs as uid 1000) and pass; every other digest is unchanged
- **Committed in:** bbea367c

**2. [Rule 2 - Missing critical] A marked file that cannot be read is named, not read**
- **Found during:** Task 2 GREEN
- **Issue:** The plan reads every assume-unchanged or skip-worktree file on disk. An unreadable one would make `update-index` fail and stop the whole checkout with exit 2, as the unreadable untracked file did at RED.
- **Fix:** checkoutPlan applies the same readable check and names such a file `this user cannot read it`.
- **Files modified:** scripts/runnable-ref/recover.ts
- **Verification:** Task 2 verify passed (589 tests)
- **Committed in:** a3c00db6

**Total deviations:** 2 auto-fixed (1 blocking, 1 missing critical). **Impact on plan:** both keep the plan's behaviour reachable; no scope added.

## Issues Encountered

- Workflow 17 step 4 (`agent-factory/workflows/17-task-claim.md`) does not yet tell the Orchestrator what to do with a `not salvaged` line. The plan leaves that to plan 49-13 (D-24, D-29), so it was not changed here.
- No `/tmp` quota error (EDQUOT, -122) appeared in any run.

## Verification

- `npm run build`: 0 `error TS` lines. `npm run freshness:runnable-embeds`: 9 targets fresh.
- One vitest call over the seven files in the plan's `<verification>` passed 859 of 859 tests in 162 s: recover-model, recover, generate-runnable-embeds, runnable-exit-contract, state-check, check-foundation-guards and install/mode-census.
- `node scripts/check-foundation-guards.js` and `node scripts/check-nul-bytes.js`: ALL CHECKS PASSED.
- Task 1 grep: no `:(exclude)` in recover.ts (count 0); `export function planSnapshot` 1; `info/exclude` in recover.test.ts 3. Task 2 grep: `const SNAPSHOT_TIMEOUT_MS` 1; `export function unheldChanges` 1; `NOT_SALVAGED_SHOWN` 4. The forbidden-argument grep prints nothing, and a mutation that passes `"--force"` to `git worktree remove` is caught.
- The full suite was not run here; plan 49-17 runs it.

## Threat Model

T-49-35 to T-49-38 are mitigated as the register says. check-ignore runs on each staged new path, and a test asserts the commit lacks the file. unheldChanges compares every status entry with the written tree. Paths go NUL-ended on stdin, and the one pathspec-reading call uses `./`. Only the temporary GIT_INDEX_FILE is written, and every case asserts byte-identity. No new surface outside the register.

## User Setup Required

None. No external service configuration required.

## Next Phase Readiness

Ready for 49-10. Plan 49-13 should teach Workflow 17 what to do with `not salvaged` lines (D-24, D-29, D-30). Plan 49-17 runs the full suite.

## Self-Check: PASSED

- FOUND: scripts/recover-model.ts, scripts/runnable-ref/recover.ts, scripts/runnable-ref/recover.test.ts, scripts/runnable-ref/recover-fixture.test-support.ts, scripts/recover-model.test.ts, scripts/generate-runnable-embeds.ts
- FOUND commits: 18cbe97b, a4ff2df0, bbea367c, a3c00db6

---
*Phase: 49-safe-runs-recovery-and-claim-check*
*Completed: 2026-12-18*
