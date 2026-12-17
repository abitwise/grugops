---
phase: 49-safe-runs-recovery-and-claim-check
plan: 04
subsystem: recovery
status: complete
tags: [recover, salvage, git, worktree, workflow-17, RECOV-02]
requires:
  - 49-03 (claim-origin report, `dead` and `reclaimed` lines, Workflow 17 session start of seven steps)
provides:
  - recover.js salvage <task-id> [--by <adapter>] [--root <dir>]
  - scripts/recover-model.ts (recoverGitEnv, SALVAGE_IDENTITY, salvageIdentityEnv, SALVAGE_BRANCH_PREFIX, salvageBranchName, salvageCommitMessage, parsePorcelainZ, onlyFactoryState)
  - local branch namespace grugops/salvage/<task-id>-<yyyymmdd>-<tree7>
  - Workflow 17 session start step 4 (salvage before the re-spawn); session start has eight steps
  - EMBED_SPEC_COUNT 9, RUNNABLE_SET with recover.js
affects:
  - 49-05 (worktree offer inserts after the salvage step and extends recover.js)
  - 49-07 (installer row for tools/grugops/recover.js; empties NOT_YET_INSTALLED)
tech-stack:
  added: []
  patterns:
    - snapshot through a temporary GIT_INDEX_FILE, write-tree, commit-tree and a create-only update-ref
    - every inherited GIT_* variable dropped before git runs
    - temporary directory removed by an exit listener as well as finally, because an exit-2 stop calls process.exit
key-files:
  created:
    - scripts/recover-model.ts
    - scripts/recover-model.js
    - scripts/recover-model.test.ts
    - scripts/runnable-ref/recover.ts
    - scripts/runnable-ref/recover.js
    - scripts/runnable-ref/recover.test.ts
    - scripts/runnable-ref/recover-fixture.test-support.ts
    - docs/audit/29-style-dispositions/49-04.md
  modified:
    - agent-factory/workflows/17-task-claim.md
    - scripts/claim.ts
    - scripts/claim.js
    - scripts/generate-runnable-embeds.ts
    - scripts/generate-runnable-embeds.js
    - scripts/generate-runnable-embeds.test.ts
    - scripts/check-foundation-guards.test.ts
    - scripts/flow-guidance-text.test.ts
    - scripts/runnable-ref/runnable-exit-contract.test.ts
    - scripts/runnable-ref/state-check.test.ts
    - scripts/runnable-ref/{claim,note,run-bounded,state-check,state-roll,trace-render,upstream}.{ts,js} (regenerated embed regions)
key-decisions:
  - "The snapshot of a checkout leaves .claude/worktrees/ out, so it never records an agent worktree as a nested repository; each worktree gets its own branch"
  - "Salvage commits are made with --no-gpg-sign under the fixed salvage identity, so a human's signing key never signs an unverified edit"
  - "Ignored paths are named only after a salvaged or already salvaged line, at most 20 per checkout, then a count"
  - "A salvage branch name that already exists with other content gives a refused line and exit 1; the existing branch is never moved"
  - "An already salvaged line gets a note only when no note in the task's folder names the branch, so a session that stopped between snapshot and note is still recorded"
  - "isSafeQueueName is exported from scripts/claim.ts and reused, rather than copied into the recovery model"
requirements-completed: []
duration: 33min
completed: 2026-12-17
actuals:
  tokens: 43332
  tasks: 3
  commits: 5
plan_head_before: 443c72d2d032f2e60c58fa50fe6e39d1f1071596
plan_head_after: b617180e7bdad2d0e4bdcb131226015ae0169d8f
---

# Phase 49 Plan 04: Salvage of a dead agent's edits Summary

`recover.js salvage <task-id>` snapshots the uncommitted edits of the main checkout and of every agent worktree under `.claude/worktrees/` to local `grugops/salvage/` branches, with every file, index and HEAD unchanged. Workflow 17 now runs it at session start, before any re-spawn, and records each salvage as a low-confidence observation that nobody verified.

## What was built

- **The snapshot (D-14 to D-16).** For each checkout, the tool fills a temporary index from HEAD and the tracked and untracked files, writes a tree and a commit, and creates a branch named `grugops/salvage/<task-id>-<yyyymmdd>-<tree7>`. Ignored files are never copied; they are named on `ignored` lines. Edits only under `.grugops/` print `nothing to salvage`. A second run over the same edits prints `already salvaged`.
- **Which checkouts (D-18, D-20).** The main checkout comes first, followed by `main-checkout may hold a human's own work in progress`. Then come the worktrees whose real path lies under `.claude/worktrees/`, in path order. A worktree elsewhere is neither salvaged nor named. A locked one is snapshotted, and one whose directory is gone is skipped.
- **Refusals.** A symbolic link at `.claude` or `.claude/worktrees` prints one `refused` line and exits 1, after the main checkout is salvaged (T-49-20). An unsafe task name or adapter, or a git failure, exits 2 with one `Error:` line.
- **Workflow 17 step 4 (D-13, D-17, D-19).** The salvage sits between the claim-origin report and the re-spawn. It tells the agent never to push, merge or delete a salvage branch, and never to stash, reset, clean or force anything.

## Tasks

| Task | Name | Commit | Type |
|------|------|--------|------|
| 1 | Salvage the main checkout (tracer) | 5ae1bf1a | feat |
| 2 | Agent worktrees, symlink refusal, human-work line (RED) | 51f0d00d | test |
| 2 | Agent worktrees, symlink refusal, human-work line (GREEN) | 33fa2910 | feat |
| 3 | Workflow 17 session start salvages before it re-spawns | 047ca21f | docs |
| - | Remove the temporary index when git stops the run | b617180e | fix |

The tracer gate ran after Task 1: its verify passed again after the commit (685 tests, embeds fresh), so the expansion went ahead.

## TDD record (Task 2)

- **RED:** 58 tests, 6 failed on their planned assertions. `gsd_run check tdd-red-evidence` returned `RED_EVIDENCE_OK` on a JUnit report. It had rejected three earlier tap-flat reports of the same failures as malformed TAP.
- The unborn-HEAD case and the exit-contract cases passed at RED, because Task 1 already carried both paths. They are regression cases, not RED evidence.
- **GREEN:** 58 of 58 passed.
- Task 1 is a tracer, not a tdd task: its tests were written after its code.

## Verification

- Plan-level vitest run, one invocation over the plan's 8 files: 8 files and 1255 tests passed. It ran before the last fix commit (b617180e).
- After that fix: `recover`, `runnable-exit-contract` and `recover-model` tests 75 passed; `generate-runnable-embeds` and `check-foundation-guards` tests 421 passed; `flow-guidance-text`, `checkpoints` and `state-check` tests 760 passed.
- `npm run build` clean; 9 embed targets fresh; 111 committed `.js` files match a rebuild; the test typecheck is clean.
- `check-diff-disposition`, `check-foundation-guards`, `check-imperative-lexicon`, `check-role-rules`, `check-kit-refs`, `check-claim-anchors`, `check-residual-citations` and `VALIDATE_KIT_ROOT=. node scripts/validate-agent-factory.js` passed.
- Every acceptance grep of the three tasks matched as required.
- `check-banned-claims` and `check-public-docs-vocabulary` fail: each counts one document more than its pin. The extra document is the user's untracked `grugops-roadmap-proposal.md`, as the orchestrator named in advance. No other finding was reported.
- The full suite was not run, as the run constraints asked.
- Salvage ran only on throwaway repositories. This repository has no `grugops/salvage/` branch and gained no worktree.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug] A failed snapshot left its temporary index behind**
- **Found during:** plan-level verification, from three leftover `/tmp/grugops-salvage-*` directories made by failing development runs
- **Issue:** An exit-2 stop calls `process.exit`, which skips the `finally` that removed the directory.
- **Fix:** The removal is an exit listener too. A new test failed before the fix and passes after it. The three leftovers were removed by name.
- **Commit:** b617180e

**2. [Rule 1 - Bug] A linked `.claude` stopped the whole run**
- **Found during:** Task 2 GREEN
- **Issue:** git refuses the `.claude/worktrees` exclusion when `.claude` is a symbolic link, so the main checkout was not salvaged.
- **Fix:** The exclusion is used only when `.claude` is a real directory. git does not walk into a link.
- **Commit:** 33fa2910

**3. [Rule 3 - Blocking] Files outside the plan's list**
- `scripts/claim.ts` now exports `isSafeQueueName`, so the recovery model reuses it.
- More counts moved than the plan named, in `check-foundation-guards.test.ts` and `state-check.test.ts`, each with a dated comment.
- **Commit:** 5ae1bf1a

**4. [Rule 1 - Bug] One Workflow 17 sentence broke the imperative-lexicon rules**
- **Issue:** The main-checkout sentence had 23 words and the modal "may" (WP-02, WP-05).
- **Fix:** It was split and reworded before the commit; the step describes the printed line instead of quoting it.
- **Commit:** 047ca21f

### Additions within the plan

- `SALVAGE_BRANCH_PREFIX` and `salvageIdentityEnv` are extra model exports.
- Step 4 also covers an `already salvaged` line and an empty `by`; the plan's text names neither.

## Known limits

- RECOV-02 is not marked complete: `requirements.ready-ids` returned it as blocked, because an unfinished sibling plan of this phase also carries it. This plan's share is done.
- A worktree carries no link to the task that made it. A live agent's worktree from another session can be snapshotted under a dead task's name. The snapshot changes nothing, and the note calls it unverified.
- A nested git repository outside `.claude/worktrees/` is recorded by git as a link to its commit, so uncommitted edits inside it are not salvaged. One with no commit stops the run with exit 2.
- A salvage commit can hold an untracked secret that no ignore rule covers. The branch is local, and Workflow 17 forbids pushing it (T-49-19). That is an instruction, not a mechanical block.
- `recover.js` is not installed on hosts yet. Plan 49-07 adds its installer row, so until then step 4 names a command a host install does not have.
- On hosts other than Claude Code no claim is classed `dead` today (49-03), so the salvage does not start there without a human.

## Known Stubs

None.

## Self-Check: PASSED

- FOUND: scripts/recover-model.ts, scripts/recover-model.js, scripts/recover-model.test.ts, scripts/runnable-ref/recover.ts, scripts/runnable-ref/recover.js, scripts/runnable-ref/recover.test.ts, scripts/runnable-ref/recover-fixture.test-support.ts, docs/audit/29-style-dispositions/49-04.md
- FOUND commits: 5ae1bf1a, 51f0d00d, 33fa2910, 047ca21f, b617180e
