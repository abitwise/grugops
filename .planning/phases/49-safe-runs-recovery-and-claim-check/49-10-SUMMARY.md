---
phase: 49-safe-runs-recovery-and-claim-check
plan: 10
subsystem: recovery
tags: [recover.js, salvage, worktree, reflog, gitdir, git-index, runnable-embeds, gap-closure]

requires:
  - phase: 49-safe-runs-recovery-and-claim-check
    provides: "plan 49-09 (the status-driven snapshot, planSnapshot, unheldChanges, the git call options), plan 49-05 (the worktree offer and removal verdict), plan 49-04 (recover.js salvage and the fixture)"
provides:
  - "Per-checkout salvage outcomes: a git failure inside one checkout is its `refused TASK WHERE: REASON` line, the run goes on, exit 1 (WR-01)"
  - "agentWorktrees judges an unresolvable record path as text: outside `.claude/worktrees` it is skipped, below it is refused `its path cannot be read (CODE)` (WR-02)"
  - "ownCheckoutProblem: git must answer the worktree folder itself before any other call, in salvage and in the removal verdict (WR-03)"
  - "Two second tries (D-24): a lost or damaged `.git` file is salvaged through the one record whose `gitdir` names it; an index git cannot read is salvaged from an index built from HEAD; both then refused; no try under a sparse checkout"
  - "A folder right below `.claude/worktrees` with files, no `.git` and no git record is refused and passed over by every snapshot"
  - "worktreeRecordFor and WorktreeAdminRecord in scripts/recover-model.ts, embedded in recover.ts"
  - "WorktreeFacts.reflogOnly and the removal reason `commits only its reflog holds (SHORT)` (WR-05)"
  - "existingSalvage matches on the tree only, so the same edits on a moved HEAD read `already salvaged` (WR-06)"
  - "dropTreeObject in recover-fixture.test-support.ts; addAgentWorktree gains a relativePaths option"
affects: [49-13, 49-17]

actuals:
  tokens: 27534     # chars/4 over the realized diff of this plan's six task commits (110138 chars of +/- lines)
  tasks: 3
  commits: 6
plan_head_before: 2a994453f60150e6cb186473b82c989ad8704aef
plan_head_after: 948a95d010742877030c37c4cd102d47b3a289b0

tech-stack:
  added: []
  patterns:
    - "One Checkout (directory plus extra environment) is threaded through every salvage git call, so a second try changes the environment once and nothing else"
    - "checkoutGit throws a GitFailure with git's own words; salvageCheckout catches every error and returns that checkout's refused line"

key-files:
  created:
    - .planning/phases/49-safe-runs-recovery-and-claim-check/49-10-SUMMARY.md
  modified:
    - scripts/runnable-ref/recover.ts
    - scripts/runnable-ref/recover.js
    - scripts/recover-model.ts
    - scripts/recover-model.js
    - scripts/recover-model.test.ts
    - scripts/runnable-ref/recover.test.ts
    - scripts/runnable-ref/recover-fixture.test-support.ts
    - scripts/runnable-ref/runnable-exit-contract.test.ts
    - scripts/generate-runnable-embeds.ts
    - scripts/generate-runnable-embeds.js
    - "the other seven runnables, .ts and .js (RUNNABLE_SET_STAMP moved twice)"

key-decisions:
  - "The unreadable-index second try runs only when a lookup in the index (`rev-parse --verify -q :0:.git`) also fails, so a status failure for another reason (such as WR-01's bad tree) is never reported as an unreadable index"
  - "A folder right below `.claude/worktrees` that holds files, no `.git` entry and no worktree git lists is treated as a worktree whose record is gone or names another folder: refused with the WR-03 line and passed over by the main snapshot; an empty folder is left alone"
  - "The record match uses git's listed path for the worktree, which git itself derives from the `gitdir` file, and accepts only exactly one matching record"
  - "A `refused` line closes a checkout's lines and follows its snapshot lines when a second try saved its files; a `nothing to salvage` line gives way to it"
  - "Tags do not hold a reflog-only commit (D-21 names branches and remote-tracking refs); amended or rebased commits also refuse removal, the safe direction"

patterns-established:
  - "A second try sets only GIT_DIR and GIT_WORK_TREE, or GIT_INDEX_FILE, over recoverGitEnv; nothing writes a real index, a `.git` file or a worktree record"

requirements-completed: [RECOV-02, RECOV-03]

coverage:
  - id: D1
    description: "One checkout git cannot snapshot (worktree or main) is refused by name, every other checkout is still salvaged in the same run, exit 1; a second run repeats the refusal and makes no second branch (WR-01)"
    requirement: RECOV-02
    verification:
      - kind: integration
        ref: "scripts/runnable-ref/recover.test.ts#each checkout gets its own outcome (49-REVIEW.md WR-01, WR-02, WR-06; plan 49-10)"
        status: pass
      - kind: integration
        ref: "scripts/runnable-ref/runnable-exit-contract.test.ts#salvage, worktrees and worktrees remove: a worktree list git cannot give is exit 2 with one Error line and nothing on stdout"
        status: pass
    human_judgment: false
  - id: D2
    description: "A worktree path that cannot be resolved never stops salvage, worktrees or worktrees remove outside .claude/worktrees; below it, it is refused by name (WR-02)"
    requirement: RECOV-03
    verification:
      - kind: integration
        ref: "scripts/runnable-ref/recover.test.ts#each checkout gets its own outcome (49-REVIEW.md WR-01, WR-02, WR-06; plan 49-10)"
        status: pass
    human_judgment: false
  - id: D3
    description: "A worktree folder without or with a damaged .git file, unlocked, locked or under relative paths, is never read as the checkout above it; its files are saved through git's record on its own HEAD and at its own paths, and it is still refused; a folder whose record is gone or names another folder is refused with nothing saved (WR-03, D-24)"
    requirement: RECOV-02
    verification:
      - kind: integration
        ref: "scripts/runnable-ref/recover.test.ts#a worktree folder git cannot work in is never read as the checkout above it (49-REVIEW.md WR-03, D-24; plan 49-10)"
        status: pass
      - kind: unit
        ref: "scripts/recover-model.test.ts#worktreeRecordFor: the one admin folder whose `gitdir` names this folder's `.git` (WR-03, D-24, T-49-62; plan 49-10)"
        status: pass
    human_judgment: false
  - id: D4
    description: "A checkout whose index git cannot read has its files on disk saved from HEAD without a force-added ignored file, the index unchanged, and is refused; with nothing changed it prints only the refusal; under a sparse checkout nothing is saved (D-24, D-15)"
    requirement: RECOV-02
    verification:
      - kind: integration
        ref: "scripts/runnable-ref/recover.test.ts#a checkout whose index git cannot read still has its files on disk saved (D-24, D-15; plan 49-10)"
        status: pass
    human_judgment: false
  - id: D5
    description: "A worktree whose reflog names a commit no branch or remote-tracking ref contains is refused and survives `remove all`; held commits, deleted reflog objects and no extra commit stay removable; an unreadable reflog is refused with git's words (WR-05)"
    requirement: RECOV-03
    verification:
      - kind: integration
        ref: "scripts/runnable-ref/recover.test.ts#a refused worktree gets a reason, no number, and survives `all` (D-21, T-49-22, T-49-23; plan 49-05 Task 2)"
        status: pass
      - kind: unit
        ref: "scripts/recover-model.test.ts#classifyWorktreeRemoval: commits only its reflog holds (WR-05; plan 49-10)"
        status: pass
    human_judgment: false
  - id: D6
    description: "The same tree on a moved HEAD prints `already salvaged` with the first branch, exit 0, one branch in all (WR-06)"
    requirement: RECOV-02
    verification:
      - kind: integration
        ref: "scripts/runnable-ref/recover.test.ts#the same tree on a moved HEAD prints `already salvaged` with the first branch, exit 0, and makes no second branch (WR-06)"
        status: pass
    human_judgment: false
  - id: D7
    description: "No recovery path passes a forbidden git verb or flag, and the generated regions of all eight runnables are fresh"
    verification:
      - kind: other
        ref: "! grep -nE '\"(stash|reset|clean|checkout|push|merge|prune|unlock|repair|--force|-D|-f)\"' scripts/runnable-ref/recover.ts scripts/recover-model.ts (guard mutation with \"prune\" caught)"
        status: pass
      - kind: other
        ref: "npm run freshness:runnable-embeds"
        status: pass
    human_judgment: false

duration: 21min
completed: 2026-12-18
status: complete
---

# Phase 49 Plan 10: Each checkout gets its own outcome, and git's own records save a damaged one Summary

**recover.js now refuses one damaged checkout by name and still salvages every other one. A worktree whose `.git` file is lost is saved through git's own record of it and never read as the checkout above. An unreadable index is saved from HEAD. A worktree whose reflog alone holds a commit is never offered for removal, and the same tree on a moved HEAD reads `already salvaged`.**

## Performance

- **Duration:** 21 min
- **Started:** 2026-12-18T09:15:50Z
- **Completed:** 2026-12-18T09:36:24Z
- **Tasks:** 3 (one tracer, two TDD)
- **Files modified:** 24 (16 of them the regenerated runnables)

## Accomplishments

- WR-01 closed: a git failure inside one checkout throws a GitFailure with git's words. salvageCheckout turns that into `refused TASK WHERE: REASON`, the run goes on, and the exit code is 1. With w1's root tree dropped, w2 is still salvaged. With the main checkout's tree dropped, both worktrees are still salvaged. Exit 2 is left for the arguments, the root, the branch-name grammar and a worktree list git cannot give. The temporary index folder is removed in a `finally`, and the exit listener is gone.
- WR-02 closed: a human's worktree outside `.claude/worktrees` on a path that gives ENOTDIR no longer stops `salvage`, `worktrees` or `worktrees remove none`, and is never named. The same damage below `.claude/worktrees` prints `refused ... its path cannot be read (ENOTDIR)` in salvage and in the listing.
- WR-03 closed: ownCheckoutProblem runs before any other git call on a worktree, and in removalVerdict after the lock and prunable checks. Four variants now save w1's edit and new file on w1's own HEAD, at their own paths with nothing under `.claude/worktrees/w1/`: no `.git` file, no `.git` and locked, no `.git` under `worktree.useRelativePaths`, and a garbage `.git` file. Each is then refused with the WR-03 line, and w2 is still salvaged. The folder and its record stay byte-identical.
- D-24, the program's part: in both second tries the program saves what git can still read before it refuses the checkout. A folder whose record is gone or names another folder is refused with nothing saved, and no commit holds its files. A garbage index gives a commit with the edit and the new file but not the force-added ignored file, which appears only on an `ignored` line, and the index stays byte-identical. With nothing changed, only the refusal is printed. Under a sparse checkout the checkout is refused and nothing is saved.
- WR-05 closed: `log -g` in the worktree feeds `rev-list --ignore-missing --stdin --not --branches --remotes`. A detached commit followed by a switch back is refused and survives `remove all`, and so is an amended commit. A local branch or a remote-tracking ref that holds the commit makes the worktree removable. A deleted reflog object is no reason to refuse. A reflog that names a corrupt object is refused with git's words.
- WR-06 closed: existingSalvage matches on the tree alone.

## Task Commits

1. **Task 1 (tracer): WR-01, WR-02, WR-06**
   - RED `192fb031` (test): five cases failed on their assertions (exit 2 where 1 or 0 was due, `already exists with other content`); the new exit-contract row passed already, as a regression pin
   - GREEN `5a7ee1fc` (fix): checkoutGit, per-checkout refusal, per-record problem, tree-only match, header
   - Tracer gate: Task 1's `<verify>` re-run end to end (128 tests, freshness fresh, grep clean, a `"prune"` mutation caught); expansion went ahead
2. **Task 2 (TDD): WR-03, D-24**
   - RED `8976bae3` (test): 16 failures; the runnable cases fail on their assertions (main reads the worktree's files, `nothing to salvage` over a lost `.git`, `git status failed` instead of a second try); the model rows fail on the missing export
   - GREEN `19f953cc` (fix): Checkout context, GitFailure, ownCheckoutProblem, adminRecords with bounded reads, worktreeRecordFor, both second tries, stray folders, header; eight runnables regenerated
3. **Task 3 (TDD): WR-05**
   - RED `c95e7114` (test): six failures on their assertions (kept listed removable); the deleted-object case passed already, as a pin
   - GREEN `948a95d0` (fix): reflogOnly, the reason, the two reads in removalVerdict, header; eight runnables regenerated
   - REFACTOR: none needed

**Plan metadata:** committed with this summary (docs).

## TDD Gate Compliance

Each `test(49-10)` commit comes before its `fix(49-10)` commit: 192fb031 before 5a7ee1fc, 8976bae3 before 19f953cc, c95e7114 before 948a95d0. `workflow.tdd_mode` is false, so the machine RED-evidence classifier was not run. Semantic check of the RED runs: every runnable case failed on the assertion for its planned behaviour, and the model rows failed because the export or the field did not exist yet. Two cases passed at RED and stay as regression pins: the exit-contract row (a worktree list git cannot give was already exit 2), and a deleted reflog object (the old code never read the reflog). One Task 3 RED case first failed for the wrong reason. A branch on the corrupt commit broke `for-each-ref --contains` for every worktree. The setup was fixed before the RED commit, and the case then failed as planned.

## Files Created/Modified

- `scripts/runnable-ref/recover.ts`: Checkout, GitFailure, checkoutGit, ownCheckoutProblem, readBounded, adminRecords, withRefusal, indexReadable, snapshotCheckout and snapshotFrom (the two second tries), strayFolders and strayRecord, the AgentWorktree `problem`, the reflog reads in removalVerdict, and the header sections GIT MUST WORK IN THE WORKTREE ITSELF, TWO SECOND TRIES, ONE CHECKOUT, ONE OUTCOME, plus the exit 1 and exit 2 lists
- `scripts/recover-model.ts`: WorktreeAdminRecord, worktreeRecordFor with two pure path helpers, WorktreeFacts.reflogOnly, the sixth removal reason, header
- `scripts/generate-runnable-embeds.ts`: worktreeRecordFor added to the recover.ts row; EMBED_SPEC_COUNT stays 9
- `scripts/runnable-ref/recover.test.ts`: 5 WR-01/02/06 cases, 7 WR-03 cases, 3 unreadable-index cases, 6 WR-05 cases; expectRefused takes a reason computed after the plant
- `scripts/recover-model.test.ts`: worktreeRecordFor rows, reflog order rows; the plan 49-05 classifier fixture gains `reflogOnly: null` (dated comment)
- `scripts/runnable-ref/recover-fixture.test-support.ts`: dropTreeObject; addAgentWorktree option relativePaths
- `scripts/runnable-ref/runnable-exit-contract.test.ts`: the worktree-list row (skipped on win32)
- The eight runnables (.ts and .js): regenerated; RUNNABLE_SET_STAMP moved in each, twice

## Decisions Made

See `key-decisions` in the frontmatter. In short, the index second try runs only when git cannot read the index either. A stray worktree folder is refused and kept out of every commit. The record match must be unique. A refusal closes a checkout's lines. Tags never hold a reflog commit.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 2 - Missing critical] The unreadable-index second try checks that the index is in fact unreadable**
- **Found during:** Task 2 GREEN
- **Issue:** The plan starts the second try whenever the first status call fails and HEAD names a commit. A status call can also fail for other reasons, such as WR-01's missing tree, a timeout or a damaged object. The checkout would then be reported as `git cannot read its index`, which is false.
- **Fix:** First a lookup in the index (`rev-parse --verify -q :0:.git`). Exit 0 or 1 means git can read the index, and the original failure is the refusal. Exit 128 on a corrupt index was measured.
- **Files modified:** scripts/runnable-ref/recover.ts
- **Verification:** the WR-01 cases still refuse with git's status words; the garbage-index cases take the second try
- **Committed in:** 19f953cc

**2. [Rule 2 - Missing critical] A worktree folder git keeps no record of is found and refused**
- **Found during:** Task 2 GREEN, case (e3)
- **Issue:** Git does not list a folder whose record is gone or names another folder. The worktree loop never saw it, and the main snapshot read its files as ordinary untracked files and stored them under `main-checkout`. That breaks the plan's integrity rule: one checkout's files must not go into a commit labelled as another's.
- **Fix:** strayFolders returns each folder right below `.claude/worktrees` that holds files, has no `.git` entry and has no listed worktree in or below it. Each is refused with the WR-03 line, in salvage and in the listing, and every snapshot passes over it. An empty folder is left alone. This narrows plan 49-09's rule that any file under `.claude/worktrees/` is read, and the header says so.
- **Files modified:** scripts/runnable-ref/recover.ts
- **Verification:** both (e3) variants pass; the 18 CR-01 cases, the empty-folder ones included, still pass
- **Committed in:** 19f953cc

**3. [Rule 3 - Blocking] The exit-contract row needs a git that fails one verb**
- **Found during:** Task 1 RED
- **Issue:** git 2.53 still gives a worktree list when an admin folder is empty, when its `gitdir` holds garbage, when `gitdir` or HEAD cannot be read, and when `.git/worktrees` is closed. No portable fixture makes the list fail.
- **Fix:** The row puts a `git` first on PATH that exits 128 for the `worktree` verb and runs the real git for every other call. The row is skipped on win32.
- **Files modified:** scripts/runnable-ref/runnable-exit-contract.test.ts
- **Committed in:** 192fb031

**4. [Rule 3 - Blocking] "A reflog git cannot read" needed a fixture git really fails on**
- **Found during:** Task 3 RED
- **Issue:** On git 2.53, `log -g` still exits 0 when the reflog file is closed (chmod 000), garbled or replaced by a folder. It falls back to HEAD.
- **Fix:** The case corrupts the object of a commit only the reflog names, so `log -g` exits 128 and no branch walk reaches it.
- **Files modified:** scripts/runnable-ref/recover.test.ts
- **Committed in:** c95e7114

**5. [Rule 3 - Blocking] The plan 49-05 classifier fixture lacked the new field**
- **Found during:** Task 3 GREEN
- **Issue:** `CLEAN` had no `reflogOnly`, so `undefined` read as a reflog-only commit and one row failed.
- **Fix:** `reflogOnly: null` added to both fixtures, with a dated comment.
- **Files modified:** scripts/recover-model.test.ts
- **Committed in:** 948a95d0

---

**Total deviations:** 5 auto-fixed (2 missing critical, 3 blocking). **Impact on plan:** two of them keep a refusal truthful and keep files out of another checkout's commit, and three make a planned case reachable. Two extra cases go beyond the plan's list: a garbage `.git` file in salvage and in the listing. No scope was added.

## Issues Encountered

- `npm run generate:runnable-embeds` cannot run once the hand-written part of recover.ts calls an export that is not embedded yet, because tsc's noEmitOnError stops the build. Tasks 2 and 3 used plan 49-09's three-step form instead: `npx tsc --noEmitOnError false`, then `node scripts/generate-runnable-embeds.js`, then `npm run build`.
- No `/tmp` quota error (EDQUOT, -122) appeared in any run.

## Verification

- `npm run build`: 0 `error TS` lines. `npm run typecheck` (sources, tests, fixtures): exit 0. `npm run freshness:runnable-embeds`: 9 targets fresh.
- One vitest call over the six files in the plan's `<verification>` passed 506 of 506 tests in 68 s: recover-model, recover, runnable-exit-contract, generate-runnable-embeds, state-check and install/mode-census.
- `node scripts/check-foundation-guards.js` and `node scripts/check-nul-bytes.js`: ALL CHECKS PASSED.
- Acceptance greps: `function dropTreeObject` 1, `function ownCheckoutProblem` 1, `export function worktreeRecordFor` 1, `git cannot read its index` 4, `reflogOnly` in the model 2, `ignore-missing` in recover.ts 2. The forbidden-argument grep prints nothing, and a mutation that passes `"prune"` to `git worktree remove` is caught.
- The full suite was not run here; plan 49-17 runs it.

## Threat Model

T-49-40, T-49-41, T-49-42, T-49-62, T-49-63 and T-49-64 are mitigated as the register says. Errors are handled per record and per checkout. ownCheckoutProblem runs before any git call, also under a second try's environment. A record is used only when it is a folder under the common directory's `worktrees/`, reached with lstat, whose `gitdir` (at most 4096 bytes, read with O_NOFOLLOW) names exactly this folder's `.git`, and only when one record matches. The index second try builds its index from HEAD, so no ignored file is read. A sparse checkout gets no second try. reflogOnly refuses the removal. The one new read outside the register is the listing of the folders right below `.claude/worktrees` in strayFolders. It reads with lstat and readdir only, follows no link, and only refuses.

## User Setup Required

None. No external service configuration required.

## Next Phase Readiness

Ready for the next plan. Plan 49-13 should tell the Orchestrator in Workflow 17 what to do with the new lines: a `refused` line after a `salvaged` line, `its .git file is missing or damaged`, `git cannot read its index` and `commits only its reflog holds`. Plan 49-17 runs the full suite.

## Self-Check: PASSED

- FOUND: scripts/runnable-ref/recover.ts, scripts/recover-model.ts, scripts/runnable-ref/recover-fixture.test-support.ts, scripts/runnable-ref/recover.test.ts, scripts/recover-model.test.ts, scripts/runnable-ref/runnable-exit-contract.test.ts, scripts/generate-runnable-embeds.ts
- FOUND commits: 192fb031, 5a7ee1fc, 8976bae3, 19f953cc, c95e7114, 948a95d0

---
*Phase: 49-safe-runs-recovery-and-claim-check*
*Completed: 2026-12-18*
