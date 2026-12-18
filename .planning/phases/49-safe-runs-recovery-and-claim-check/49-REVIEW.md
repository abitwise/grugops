---
phase: 49-safe-runs-recovery-and-claim-check
reviewed: 2026-12-18T13:27:00Z
depth: standard
round: 2
diff_base: 3adfa362157094ab632ede9938489600bf2f754d
files_reviewed: 51
files_reviewed_list:
  - agent-factory/config/factory.config.md
  - agent-factory/roles/_role-switch-protocol.md
  - agent-factory/workflows/17-task-claim.md
  - docs/audit/29-style-dispositions/49-13.md
  - docs/audit/29-style-dispositions/49-16.md
  - docs/usage.md
  - install/host-tools.js
  - install/host-tools.ts
  - install/install.test.ts
  - install/mode-census.test.ts
  - scripts/bounded-run-model.js
  - scripts/bounded-run-model.test.ts
  - scripts/bounded-run-model.ts
  - scripts/claim.js
  - scripts/claim.test.ts
  - scripts/claim.ts
  - scripts/fault-inject.test-support.ts
  - scripts/flow-guidance-text.test.ts
  - scripts/generate-runnable-embeds.js
  - scripts/generate-runnable-embeds.ts
  - scripts/host-subagents.test.ts
  - scripts/recover-model.js
  - scripts/recover-model.test.ts
  - scripts/recover-model.ts
  - scripts/runnable-ref/claim.js
  - scripts/runnable-ref/claim-read-sites.test.ts
  - scripts/runnable-ref/claim.test.ts
  - scripts/runnable-ref/claim.ts
  - scripts/runnable-ref/note.js
  - scripts/runnable-ref/note.test.ts
  - scripts/runnable-ref/note.ts
  - scripts/runnable-ref/read-sites.test.ts
  - scripts/runnable-ref/recover-fixture.test-support.ts
  - scripts/runnable-ref/recover.js
  - scripts/runnable-ref/recover.test.ts
  - scripts/runnable-ref/recover.ts
  - scripts/runnable-ref/run-bounded.js
  - scripts/runnable-ref/run-bounded.test.ts
  - scripts/runnable-ref/run-bounded.ts
  - scripts/runnable-ref/runnable-exit-contract.test.ts
  - scripts/runnable-ref/state-check.js
  - scripts/runnable-ref/state-check.test.ts
  - scripts/runnable-ref/state-check.ts
  - scripts/runnable-ref/state-roll.js
  - scripts/runnable-ref/state-roll.ts
  - scripts/runnable-ref/trace-render.js
  - scripts/runnable-ref/trace-render.ts
  - scripts/runnable-ref/upstream.js
  - scripts/runnable-ref/upstream.test.ts
  - scripts/runnable-ref/upstream.ts
  - scripts/validate.test.ts
findings:
  critical: 0
  warning: 6
  info: 5
  total: 11
  necessity: 0
status: issues_found
---

# Phase 49: Code Review Report (round 2)

**Reviewed:** 2026-12-18T13:27:00Z
**Depth:** standard
**Files Reviewed:** 51
**Status:** issues_found

## Summary

This round reviews the fixes made by gap plans 49-08 to 49-17 for the 18 findings of round 1 (commit 3adfa362, see
49-REVIEW-DISPOSITION.md). It focuses on `git diff 3adfa362..HEAD`. The `.ts` sources were reviewed. The `.js` files
were spot-checked only: each holds the new code paths (`salvage-left`, `left running`, `adoptClaim`, `wasReturned`),
and the CI freshness check covers the rest.

The round-1 fixes hold where I traced them. These all behave as their headers describe: the adoption lock shared by
`adopt` and `sweep`, the re-read under the lock, the `returned:` mark and its reader in state-check, `release --keep`,
the snapshot built from `git status` through `update-index --stdin`, the per-checkout `refused` lines, the reflog check,
the config refusal and the timer ceiling. No critical issue was found.

The fixes did open six new gaps. Four were reproduced in a throwaway repository in the scratchpad, using the committed
`scripts/runnable-ref/recover.js` and `scripts/bounded-run-model.js`. No vitest suite was run. The scratch repositories
were deleted afterwards. The gaps:

- **Workflow 17 contradicts itself.** Step 4 now creates the new agent's fresh worktree, and step 5 then offers that
  same worktree for removal (reproduced).
- **The WR-02 failure is back by another path.** A non-ENOENT `lstat` error on an index-marked path stops the whole
  `worktrees` command (exit 2), and makes salvage refuse an entire checkout (reproduced).
- **The WR-03 stray rule has a gap.** A worktree folder whose record is gone but whose `.git` file is still there is
  saved under the main checkout's name, and `worktrees` never mentions it (reproduced).
- **WR-07 is only partly closed.** A misspelled key in `bounded_run` is silently ignored, so the built-in 3600 s
  ceiling applies with no note (reproduced).
- **Reclaimed tasks bypass the human gate.** The count-of-three gate and the fresh-worktree rule in Workflow 17 step 4
  have no path for a `reclaimed` task, which the step-8 refill claims and dispatches straight away.
- **Two new run-bounded tests depend on timing**, the same class as WR-13.

## Warnings

### WR-01: The fresh worktree that step 4 makes for the new agent is offered for removal at step 5

**File:** `agent-factory/workflows/17-task-claim.md:100-103` (with `scripts/runnable-ref/recover.ts:1229-1295`)
**Issue:** Step 4 now tells the Orchestrator to run `git worktree add -b <new-branch> .claude/worktrees/<name> HEAD` for the new agent, and step 6 tells it to give the agent "that folder as its only workspace". Step 5 runs between them and offers every clean worktree under `.claude/worktrees/` for removal. A worktree just made at HEAD is clean. Its branch is contained in `main`, and its reflog holds only HEAD's commit, so `removalVerdict` classes it `removable`.

Reproduced on a fixture: `git worktree add -q -b fresh .claude/worktrees/n HEAD`, then `node recover.js worktrees`, prints `1 .claude/worktrees/n fresh removable`. A human answering `all`, which the workflow offers as a normal answer, removes the folder, and `git branch -d` deletes the new branch. Step 6 then has no folder to give the agent, and the rule "never the old checkout" leaves the Orchestrator nothing to do but improvise.

Step 5's closing sentence, "The offer runs before the re-spawn, so a worktree a new agent is about to use is never offered", is now false. The same window exists across sessions: session B's fresh worktree, or a newly re-spawned agent's still-clean worktree, is offered by session A's step 5.

**Fix:** Move the worktree creation out of step 4 and into step 6, after the offer. In step 4, keep only the decision ("a fresh worktree is needed") and the note. Step 6 then runs `git worktree add ...` right before the re-spawn. Keep the step-5 sentence true by saying the offer runs before any worktree for a re-spawn is made. For the cross-session case, list it as a residual (or have `recover.js worktrees` refuse a worktree whose branch was created less than N minutes ago; the reflog gives that time).

### WR-02: An lstat error other than ENOENT on one index-marked path stops `worktrees` for all worktrees and makes salvage refuse the whole checkout

**File:** `scripts/runnable-ref/recover.ts:817-824` (`lstatOrNull`), `:716-736` (`snapshotFacts.kindOf` / `readable`), `:974-980` (`checkoutPlan`), `:1267-1269` (`removalVerdict`)
**Issue:** `lstatOrNull` swallows only ENOENT. The new index-mark handling calls it on every assume-unchanged or skip-worktree path: `checkoutPlan` through `facts.kindOf`, and `removalVerdict` through `unchecked`. A path below a folder that was replaced by a file throws ENOTDIR, because `lstat` cannot go through a file. The same happens with a skip-worktree entry `a/b` when `a` is now a file, which a sparse checkout or a human can produce. `git status` handles this case fine (it prints `?? a`).

Reproduced:
- `worktrees` run from the main checkout prints `Error: the recovery tool stopped unexpectedly (ENOTDIR: not a directory, lstat '.../.claude/worktrees/n/a/b'). It removed nothing.` and exits 2. That is the WR-02 failure ("a human's unrelated worktree can stop every recover.js command") reached by another path, and it also stops `worktrees remove` for every other worktree.
- `salvage T1` prints `refused T1 main-checkout: ENOTDIR: ...` and `salvage-left: T1: git could not snapshot it`. A normal tracked edit to `f` in that checkout is not salvaged at all, and the fixed reason blames git for a Node `lstat` error.

**Fix:** In `lstatOrNull`, treat ENOTDIR like ENOENT: nothing can be at a path whose parent is not a folder. In `snapshotFacts` and `removalVerdict`, catch any other per-path error. In a snapshot, turn it into a `not salvaged WHERE PATH (this user cannot read it)` entry. In a verdict, turn it into a `refused WHERE: its path cannot be read (CODE)` verdict. Either way the rest of the checkout and the rest of the list go on. Add a fixture case with a skip-worktree `a/b` under a file `a`.

### WR-03: A worktree folder that keeps a dangling `.git` file but has no record is saved under the main checkout's name and never listed

**File:** `scripts/runnable-ref/recover.ts:857-879` (`strayFolders`, line 871)
**Issue:** `strayFolders` passes over any folder that has a `.git` entry: `lstatOrNull(join(dir, ".git")) !== null` leads to `continue`. A folder below `.claude/worktrees/` whose git record is gone, but whose `.git` file is still there, is not a stray and not a listed worktree. Such a folder can come from a record deleted by hand, a copy from another clone, or an admin directory lost with a re-cloned `.git`. If its `gitdir:` points nowhere, git does not treat it as a nested repository, so the main checkout's `git status` lists its files one by one.

Reproduced: `.claude/worktrees/ghost/.git` holding `gitdir: /nonexistent/worktrees/ghost`, plus `ghost/agentfile`. `salvage T2` prints `salvaged T2 grugops/salvage/T2-... main-checkout`, and the commit holds `.claude/worktrees/ghost/agentfile`. `worktrees` prints `no agent worktrees under .claude/worktrees`.

The header's own invariant (lines 47-52: "no commit holds its files under another checkout's name") does not hold here. The folder is also neither offered nor refused, so the human never hears of it. No data is lost, since the files are in a commit, but the files are mislabelled as possibly the human's own work in progress.

**Fix:** In `strayFolders`, treat a folder as a stray when no listed worktree lies at or under it, whether or not it has a `.git` entry. Refuse it with LOST_GIT_FILE as now, and the main snapshot then passes over it. If a `.git` directory, meaning a real nested clone, should stay out of this rule, check `isDirectory()` on the `.git` entry rather than mere presence.

### WR-04: A misspelled `bounded_run` key leaves the built-in ceiling in force with no note (WR-07 partly open)

**File:** `scripts/bounded-run-model.ts:118` (`parseBoundedRunConfig`; embedded at `scripts/runnable-ref/run-bounded.ts:184-225`)
**Issue:** The parser reads only the four known keys from `bounded_run` and ignores every other key, with no note and no refusal. Reproduced: `parseBoundedRunConfig('{"bounded_run":{"time_ceiling_secs":60}}')` returns `{kind:"ok", time_ceiling_seconds:3600, notes:[]}`. A human who meant to cap agents at 60 s gets the built-in 3600 s, and run-bounded's first line gives no hint.

WR-07 was "a malformed config raises the human's ceiling". This round fixed the unusable-value and bad-shape cases, but the unknown-key case still raises the ceiling silently. `factory.config.md` says the structure validator refuses an unknown key, but run-bounded itself never applies that rule to the `.grugops/factory.config.json` it reads at run time.

**Fix:** In `parseBoundedRunConfig`, refuse (exit 125) any key of `bounded_run` outside `BOUNDED_RUN_DEFAULTS`, naming it: `bounded_run.time_ceiling_secs is not a bounded_run key; a limit a human set cannot be read, so fix the file first`. At minimum, add a note for each unknown key. Add the case to `bounded-run-model.test.ts`.

### WR-05: The count-of-three human gate and the fresh-worktree rule have no path for a `reclaimed` task

**File:** `agent-factory/workflows/17-task-claim.md:99-104, 106` (with `## Keep capacity full`, lines 74-84)
**Issue:** Step 4 applies to every `dead` and every `reclaimed` line. At the third matching `salvage-left:` note it says "start no new agent: ask a named human first, and leave the claim in place", and it may create a fresh worktree for "the new agent". The rest of the workflow does not support this for a reclaimed task:

- A reclaimed task has no claim. The sweep already moved its subtask back to `pending/` and removed the claim directory, so "leave the claim in place" cannot be followed.
- Step 6 only re-spawns tasks on `dead` lines. Step 8 then runs `## Keep capacity full`, which claims ready work from `pending/` with no reference to the step-4 count, the human's pending answer, or the fresh worktree.

So a task whose salvage keeps leaving something unsaved is dispatched again at session start without the human gate the round added. Its new agent can also start in the old checkout, against the step-4 rule.

**Fix:** Say in step 4 what happens to a `reclaimed` task:
- At the count of three, the Orchestrator does not claim it on refill until the human answers. Record this in the `decision`/`observation` note that the refill reads.
- When a fresh worktree was made, the refill that claims the task gives the agent that worktree.

Add a matching sentence to `## Keep capacity full`, so the refill checks the task's folder for an open `salvage-left:` hold before it claims.

### WR-06: Two new run-bounded tests depend on machine speed (same class as WR-13)

**File:** `scripts/runnable-ref/run-bounded.test.ts:611-623`, `:625-631`
**Issue:**
- The test at 611 ("a child that ends by itself about 200 ms after the command gives no line") passes only if the child ends inside LEFTOVER_GRACE_MS (500 ms). The child is a fresh `node -e` started by a command that exits at once. The time that counts is the child's Node start-up plus its 200 ms timer, so the margin is about 300 ms of Node start-up. A loaded CI runner, or the full 16k-test suite this machine runs, can use that up. The test then fails with a `left running:` line, though the code is right.
- The test at 625 asserts a wall-clock `r.ms < 2000` for two Node start-ups. That is less tight, but it is still a machine-speed assumption.

WR-13 closed exactly this class of assumption in round 1.

**Fix:**
- For 611, have the child write a ready file once it has started. Have the command wait for that file before it exits, and set the child's timer to about 100 ms. Then only the timer counts against the 500 ms window.
- For 625, either drop the wall-clock assertion or compare against a baseline run of the same command without run-bounded, with a generous factor.

## Info

### IN-01: `listed.includes(r)` compares objects from two separate `git worktree list` calls, so it never matches

**File:** `scripts/runnable-ref/recover.ts:1352-1355`
**Issue:** `agentWorktrees(top)` calls `worktreeRecords(top)` again, so its records are new objects. `listed.includes(r)` is therefore false for every listed record, and each agent worktree's record is added to `records` a second time. Only the strays were meant to be added. This is harmless today, because duplicates in `nested` change nothing, but it works by accident. It also runs `git worktree list` twice, which can give two different answers.
**Fix:** Have `agentWorktrees` take the list it is given (`agentWorktrees(top, listed)`), and add only the stray records, for example by filtering on `w.record` being a `strayRecord`, or by returning strays separately.

### IN-02: After a successful second try, the refusal always reads "its .git file is missing or damaged", whatever made the first check fail

**File:** `scripts/runnable-ref/recover.ts:1093-1100`
**Issue:** Any `problem` from the first `ownCheckoutProblem` starts the GIT_DIR/GIT_WORK_TREE second try. That includes git's own words for a timeout or a refusal that has nothing to do with the `.git` file. When the second try succeeds, the line is always LOST_GIT_FILE, and the `salvage-left:` reason is always `its .git file is missing or damaged`. That can send a human to repair a healthy `.git` file, and it adds to the wrong `salvage-left:` count.

Whether an explicit GIT_DIR also skips git's `safe.directory` ownership check, so that a worktree git refused for ownership would be read anyway, is `UNKNOWN - verify`.

**Fix:** When the first problem is not LOST_GIT_FILE, close the report with the first problem's own words (and REFUSED_REASON.gitFailed) instead of LOST_GIT_FILE. Or start the second try only for LOST_GIT_FILE and for git's gitfile errors (`invalid gitfile format`, `not a git repository`).

### IN-03: The role protocol gives two rules for a process left running

**File:** `agent-factory/roles/_role-switch-protocol.md:43, 46-47`
**Issue:** Line 43 says that on a `left running:` line the role should "stop nothing it names, even before a hand-back". Line 47 still says "Before every hand-back, stop each background command you started", with no exception. A process an agent's own command left running is a background command that agent started, so the two lines conflict. The `left running:` rule is meant to win, but nothing on line 47 says so.
**Fix:** Add "except a process a `left running:` line names" to line 47. Also say what the hand-back reports for such a process, for example "name its handle instead".

### IN-04: The scope route's PATH search differs from execvp for empty or unset PATH

**File:** `scripts/runnable-ref/run-bounded.ts:548-573` (`resolveCommand`)
**Issue:** `resolveCommand` drops empty PATH entries, which execvp reads as the current directory, and it treats an unset PATH as "not found", where execvp uses a default search path. So the same command can exit 127 on the scope route and run on the group route. A directory that cannot be searched (EACCES) is also skipped as missing rather than reported as 126.
**Fix:** Map an empty entry to `.`, and use `/usr/bin:/bin` when PATH is unset. Optionally record EACCES on a candidate so the answer is `not-executable`.

### IN-05: `markReturnedCopy` inherits atomicWrite's Windows fallback, which can leave no copy of the subtask

**File:** `scripts/claim.ts:1288-1311` (`atomicWrite`), used by `markReturnedCopy` (sweep and `release`)
**Issue:** On EPERM, EEXIST or EACCES, `atomicWrite` unlinks the final path and then renames. If the process stops between the two steps, the subtask file is gone and only a `*.tmp-*` file remains. The releaseClaim header claims "a stop between the steps leaves at least one copy on disk", and markReturned's says "never a half-written file". On POSIX the claims hold. On Windows the fallback breaks them. The Windows path is phase 50 (WIN-03).
**Fix:** List it as a Windows residual next to the other phase-50 items. Or, on the fallback path, rename the old file aside first instead of unlinking it, and remove it only after the new file is in place.

---

_Reviewed: 2026-12-18T13:27:00Z_
_Reviewer: Claude (gsd-code-reviewer)_
_Depth: standard_
