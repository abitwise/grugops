---
phase: 49-safe-runs-recovery-and-claim-check
plan: 05
subsystem: recovery
status: complete
tags: [recover, worktree, git, workflow-17, RECOV-03]
requires:
  - 49-04 (recover.js, recover-model.ts, the worktree fixture, Workflow 17 session start of eight steps)
provides:
  - recover.js worktrees [--root <dir>]
  - recover.js worktrees remove <all|none|numbers> --list <fingerprint> [--root <dir>]
  - scripts/recover-model.ts (parseWorktreeListZ, classifyWorktreeRemoval, worktreeListFingerprint, parseRemovalAnswer)
  - Workflow 17 session start step 5 (the worktree offer); session start has nine steps
affects:
  - 49-06 and later plans that pin Workflow 17 session-start step numbers (re-spawn 6, upstream check 7, refill 8, delivery notice 9)
  - 49-07 (installer row for tools/grugops/recover.js)
tech-stack:
  added: []
  patterns:
    - a human's answer is tied to the list it answers by a fingerprint, and each chosen item is read again just before it is removed
    - a safety check names its own git status options, so a repository's config cannot weaken it
key-files:
  created:
    - docs/audit/29-style-dispositions/49-05.md
  modified:
    - scripts/recover-model.ts
    - scripts/recover-model.js
    - scripts/recover-model.test.ts
    - scripts/runnable-ref/recover.ts
    - scripts/runnable-ref/recover.js
    - scripts/runnable-ref/recover.test.ts
    - scripts/runnable-ref/recover-fixture.test-support.ts
    - scripts/runnable-ref/runnable-exit-contract.test.ts
    - scripts/generate-runnable-embeds.ts
    - scripts/generate-runnable-embeds.js
    - scripts/runnable-ref/{claim,note,run-bounded,state-check,state-roll,trace-render,upstream}.{ts,js} (regenerated embed stamp)
    - agent-factory/workflows/17-task-claim.md
    - scripts/flow-guidance-text.test.ts
key-decisions:
  - "The removal check names its own git status options, because git worktree remove trusts status.showUntrackedFiles and would delete a hidden untracked file"
  - "A file on disk under assume-unchanged or skip-worktree refuses its worktree, because git status never reports an edit in it"
  - "One worktree git cannot read is refused by name and never stops the rest of the list"
  - "A linked .claude or .claude/worktrees gives one refused line, exit 1 and no list line, as salvage does"
  - "When no worktree is numbered, session start asks nothing and only reports the refused and gone lines"
requirements-completed: []
coverage:
  - id: D1
    description: "recover.js worktrees lists removable agent worktrees by number in path order, the refused and gone ones apart, and ends with the list's fingerprint"
    requirement: RECOV-03
    verification:
      - kind: integration
        ref: "scripts/runnable-ref/recover.test.ts#the worktree offer: list, choose by number, remove"
        status: pass
      - kind: integration
        ref: "scripts/runnable-ref/recover.test.ts#what the offer leaves out"
        status: pass
    human_judgment: false
  - id: D2
    description: "A worktree with a lock, ignored files, uncommitted or hidden edits, or commits no other ref contains is refused and survives remove all"
    requirement: RECOV-03
    verification:
      - kind: integration
        ref: "scripts/runnable-ref/recover.test.ts#a refused worktree gets a reason, no number, and survives `all`"
        status: pass
      - kind: unit
        ref: "scripts/recover-model.test.ts#classifyWorktreeRemoval"
        status: pass
    human_judgment: false
  - id: D3
    description: "recover.js worktrees remove acts only on all, none or valid numbers against the list the human saw, without a force flag"
    requirement: RECOV-03
    verification:
      - kind: integration
        ref: "scripts/runnable-ref/recover.test.ts#the answer and the list it answers"
        status: pass
      - kind: integration
        ref: "scripts/runnable-ref/runnable-exit-contract.test.ts#worktrees and worktrees remove"
        status: pass
    human_judgment: false
  - id: D4
    description: "Workflow 17 session start step 5 offers the list once, after salvage and before any re-spawn, and removes only on the human's answer"
    requirement: RECOV-03
    verification:
      - kind: unit
        ref: "scripts/flow-guidance-text.test.ts#Workflow 17 sweeps only at session start"
        status: pass
    human_judgment: true
    rationale: "The tests pin the instruction text. Whether a live Orchestrator asks and waits for the answer was not run."
duration: 11min
completed: 2026-12-17
actuals:
  tokens: 41220
  tasks: 3
  commits: 5
plan_head_before: ed450eaffe0926e4e4c20c7973ea0734c3bef2dc
plan_head_after: 31a436ccdfbf685028b7c1b319c15eec0fb25d0e
---

# Phase 49 Plan 05: The worktree offer Summary

`recover.js worktrees` lists the leftover agent worktrees under `.claude/worktrees/` as one numbered list, and `recover.js worktrees remove <answer> --list <fingerprint>` removes only the ones a human named, with plain `git worktree remove` and `git branch -d`. Workflow 17 now offers that list once at session start, after the salvage and before any re-spawn.

## What was built

- **The listing (D-20 to D-22).** Each removable worktree prints as `<n> <path> <branch or detached> removable`, in path order. Refused ones print as `refused <path>: <reason>` with no number, so `all` cannot reach them. A worktree whose directory is missing prints a `gone` line. The last line is `list <fingerprint>`. A worktree outside `.claude/worktrees/` is never printed. The listing changes nothing.
- **The refusals (D-21).** In this order: a lock, ignored files, uncommitted changes, files git does not check for changes, and commits no other local branch or remote-tracking ref contains.
- **The removal (D-22, D-23).** The answer is `all`, `none`, or numbers separated by commas or spaces. The program builds the list again first, and refuses the whole answer when the fingerprint differs. It reads each chosen worktree once more just before removing it. A branch git does not see as merged is kept and reported.
- **Workflow 17 step 5 (D-19).** Show the list once, ask, remove only on the answer, and remove nothing without one. It tells the agent never to unlock, force or prune to get past a refusal. Other hosts' worktree folders are `UNKNOWN - verify`.

## Tasks

| Task | Name | Commit | Type |
|------|------|--------|------|
| 1 | List and remove one worktree end to end (tracer) | f9abc2f0 | feat |
| 2 | Every refusal, the answer grammar, the changed list (RED) | ff92db93 | test |
| 2 | Hidden edits and unreadable worktrees (GREEN) | 897d0c23 | fix |
| 3 | Workflow 17 session start offers the list | c2b8e93c | docs |
| - | Do not pin git's translated wording | 31a436cc | test |

The tracer gate ran after Task 1: its verify passed again after the commit (49 tests, embeds fresh), so the expansion went ahead.

## TDD record

- **Task 1:** the tests were written and run before the code. 12 failed: 11 because the model functions did not exist, and 1 because the program refused the verb with its usage line.
- **Task 2 RED:** 88 tests, 5 failed on their planned assertions. `gsd_run check tdd-red-evidence` returned `RED_EVIDENCE_OK` on the JUnit report. Two more model cases failed for the new reason before the RED commit.
- **Task 2 regression cases:** the other Task 2 cases passed at once, because Task 1's action already asked for that code. They are not RED evidence.
- **GREEN:** 115 of 115 passed.

## Verification

- One vitest invocation over the plan's 6 files plus `state-check.test.ts` and `check-foundation-guards.test.ts`: 8 files, 1299 tests passed. After the last commit, which changes only `recover.test.ts`, that file passed again (49 tests).
- `npm run build` and `npm run typecheck` are clean; 9 embed targets are fresh; 111 committed `.js` files match a rebuild.
- `check-diff-disposition`, `check-foundation-guards`, `check-imperative-lexicon`, `check-role-rules`, `check-kit-refs`, `check-claim-anchors`, `check-residual-citations`, `check-nul-bytes`, `check-platform-shapes` and `VALIDATE_KIT_ROOT=. node scripts/validate-agent-factory.js` passed.
- Every acceptance grep matched as required, and `WORKFLOW_STOP_BULLET_COUNT` is still 69.
- `check-banned-claims`, `check-public-docs-vocabulary` and `check-state-paths` fail on the user's untracked `grugops-roadmap-proposal.md` only. The first two count one document more than their pin. The third names line 37 of that file; the orchestrator had not listed this one.
- A run by hand on a throwaway repository with 65 worktrees, one locked: the listing took 0.4 s, and `all` removed 64 in 1.4 s and left the locked one.
- The full suite was not run, as the run constraints asked. No new verb ran against this repository; its worktree list and branches are unchanged.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug] A repository setting could hide an untracked file from the check, and the removal then deleted it**
- **Found during:** Task 2 RED
- **Issue:** The plan's `status --porcelain=v1 -z --ignored` follows `status.showUntrackedFiles=no`. The worktree was offered as removable, and git's own check trusts the same setting.
- **Fix:** The call names `--untracked-files=normal` and `--ignore-submodules=none`.
- **Commit:** 897d0c23

**2. [Rule 2 - Missing critical] An edit under `assume-unchanged` or `skip-worktree` was invisible**
- **Issue:** `git status` never reports such an edit, so its worktree was offered for removal.
- **Fix:** A fifth fact, `unchecked`, in `classifyWorktreeRemoval`. Only a file that is on disk counts, so a sparse checkout is not refused for the files it leaves out.
- **Commit:** 897d0c23

**3. [Rule 1 - Bug] One unreadable worktree stopped the whole listing**
- **Fix:** It is refused with git's words, and the rest is listed.
- **Commit:** 897d0c23

**4. [Rule 1 - Bug] A directory that had lost its `.git` file was called missing**
- **Issue:** git calls it prunable, and the plan prints every prunable record as `gone ... its directory is missing`.
- **Fix:** It is refused as prunable with its directory there. No git call runs inside it, because git would read the main checkout instead.
- **Commit:** 897d0c23

### Additions within the plan

- A removal may run 10 minutes instead of 20 s, because a stop halfway would leave half a worktree.
- `salvage` now uses `parseWorktreeListZ` too; its own list parser is gone and its tests pass unchanged.
- Step 5 also says what to do when only refused or gone lines are printed, and when the list changed.

## Known limits

- RECOV-03 is not marked complete: `requirements.ready-ids` returned it as blocked, because an unfinished sibling plan of this phase also carries it. This plan's share is done.
- Many real agent worktrees hold ignored files such as `node_modules/`, so they will be refused. That is D-21's safe direction; a human removes those by hand.
- "Contained by another local branch" follows D-21 as written, so a salvage branch counts. No commit is lost by it: the salvage branch still holds the commits, and `git branch -d` keeps an unmerged branch.
- A commit that only a detached worktree's reflog holds is not looked for. `git worktree remove` deletes that reflog.
- A file written in the moment between the last check and git's own removal is caught by git only when it is neither ignored nor hidden by config.
- `recover.js` is not installed on hosts yet. Plan 49-07 adds its installer row, so until then step 5 names a command a host install does not have.
- The live behaviour of step 5, an Orchestrator asking and waiting for the answer, was not run.

## Known Stubs

None.

## Self-Check: PASSED

- FOUND: docs/audit/29-style-dispositions/49-05.md, scripts/recover-model.ts, scripts/recover-model.js, scripts/runnable-ref/recover.ts, scripts/runnable-ref/recover.js, scripts/runnable-ref/recover.test.ts
- FOUND commits: f9abc2f0, ff92db93, 897d0c23, c2b8e93c, 31a436cc (all ancestors of HEAD); no file deletions since ed450eaf
