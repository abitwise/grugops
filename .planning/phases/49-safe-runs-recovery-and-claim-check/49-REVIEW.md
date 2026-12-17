---
phase: 49-safe-runs-recovery-and-claim-check
reviewed: 2026-12-17T11:00:24Z
depth: standard
files_reviewed: 63
files_reviewed_list:
  - hooks/hook-entry.ts
  - install/host-tools.ts
  - install/installer-cross-version.test.ts
  - install/installer-never-installed.test.ts
  - install/installer-special-files.test.ts
  - install/installer-user-edit.test.ts
  - install/install.test.ts
  - install/install.ts
  - install/kit-route.test.ts
  - install/ledger-provenance.test.ts
  - install/marker-binding.test.ts
  - install/message-references.test.ts
  - install/path-spelling-census.test.ts
  - install/record-truth.test.ts
  - install/uninstall-removal.test.ts
  - install/uninstall.ts
  - scripts/adapter-byte-baseline.test.ts
  - scripts/bounded-run-model.test.ts
  - scripts/bounded-run-model.ts
  - scripts/check-foundation-guards.test.ts
  - scripts/claim.test.ts
  - scripts/claim.ts
  - scripts/context-io.test.ts
  - scripts/context-io.ts
  - scripts/flow-guidance-text.test.ts
  - scripts/generate-role-adapters.test.ts
  - scripts/generate-role-adapters.ts
  - scripts/generate-runnable-embeds.test.ts
  - scripts/generate-runnable-embeds.ts
  - scripts/host-subagents.test.ts
  - scripts/host-subagents.ts
  - scripts/recover-model.test.ts
  - scripts/recover-model.ts
  - scripts/runnable-ref/claim-read-sites.test.ts
  - scripts/runnable-ref/claim.test.ts
  - scripts/runnable-ref/claim.ts
  - scripts/runnable-ref/note.test.ts
  - scripts/runnable-ref/note.ts
  - scripts/runnable-ref/read-sites.test.ts
  - scripts/runnable-ref/recover-fixture.test-support.ts
  - scripts/runnable-ref/recover.test.ts
  - scripts/runnable-ref/recover.ts
  - scripts/runnable-ref/run-bounded.test.ts
  - scripts/runnable-ref/run-bounded.ts
  - scripts/runnable-ref/runnable-exit-contract.test.ts
  - scripts/runnable-ref/state-check.test.ts
  - scripts/runnable-ref/state-check.ts
  - scripts/runnable-ref/state-roll.ts
  - scripts/runnable-ref/trace-render.test.ts
  - scripts/runnable-ref/trace-render.ts
  - scripts/runnable-ref/upstream.ts
  - scripts/state-rules.ts
  - scripts/validate-agent-factory.ts
  - scripts/validate.test.ts
  - scripts/worktree-dogfood.test.ts
  - agent-factory/config/factory.config.md
  - agent-factory/contracts/upstream.md
  - agent-factory/roles/_role-switch-protocol.md
  - agent-factory/workflows/09-daily-sweep.md
  - agent-factory/workflows/17-task-claim.md
  - docs/usage.md
  - install/README.md
  - README.md
findings:
  critical: 3
  warning: 13
  info: 2
  total: 18
  necessity: 0
status: issues_found
---

# Phase 49: Code Review Report

**Reviewed:** 2026-12-17T11:00:24Z
**Depth:** standard
**Files Reviewed:** 63 (coverage differs by file, see below)
**Status:** issues_found

## Summary

The phase should not ship as it is. Three findings block it:

- `recover.js salvage` stops with exit 2 in every repository that gitignores `.claude/worktrees` (CR-01).
- A recovered claim keeps its dead origin, so a later session start takes it away from the agent now working on it (CR-02).
- Salvage prints `nothing to salvage` over some real uncommitted edits (CR-03).

**What held up in probes:**

- The memory cap stopped a runaway child on 11 of 11 runs and reported 123 each time, also when a wrapper hid the child's death.
- Salvage of a sparse checkout made no false deletions.
- A removal refused a worktree holding an untracked nested repository.

**How findings were confirmed.** "Confirmed by running" means the committed `.js` was run in a scratch repository on git 2.53.0 and systemd 259. "By reading" means the code was read and not run. No test suite was run.

**Coverage.**

- Read in full: `bounded-run-model.ts`, `recover-model.ts`, their tests, the recovery test fixture, the run-bounded and recover tests, and the hand-written part of `run-bounded.ts` and `recover.ts`.
- Other source and markdown files: the phase diff was read, with surrounding code where needed. `upstream.ts`, `state-roll.ts` and `contracts/upstream.md` were only skimmed.
- Other existing test files: only the added test titles of six of them were scanned (install, kit-route, marker-binding, claim, state-check and exit contract). The remaining test diffs were not reviewed.

No necessity finding was made. Two known test failures in `deferred-items.md` are left out as asked.

## Narrative Findings (AI reviewer)

## Critical Issues

### CR-01: Salvage fails whenever `.claude/worktrees` is gitignored

**Classification:** BLOCKER
**File:** `scripts/runnable-ref/recover.ts:398-402`
**Confirmed by running.**
**Issue:** `snapshotTree` runs `git add -A -- . :(exclude).claude/worktrees` whenever `.claude` is a directory. When that folder exists and is ignored, git exits 1 with "The following paths are ignored by one of your .gitignore files". `gitOk` turns that into exit 2. The main checkout is salvaged first, so nothing is salvaged at all, in the main checkout or in any worktree.

Every pattern tried failed except `.claude/worktrees/*`: `.claude/worktrees/`, `.claude/worktrees`, `/.claude/worktrees/`, `.claude/`, `.claude`, `.claude/*`, `worktrees/`, and the same rule in `.git/info/exclude`. An empty `.claude/worktrees` folder is enough. Ignoring this folder is the usual setup on Claude Code, which is the only host where a claim can read `dead`, so RECOV-02 fails in its main case.

The tests miss it because the fixture's `.gitignore` holds only `*.env` and `build/` (`recover-fixture.test-support.ts:26`).

**Fix:** Leave the exclusion out when git already ignores the folder. With real git, a plain `add -A -- .` then exited 0 and staged only the real edits for the three patterns tried. Changing the pathspec to a glob form does not help; three forms were tried and all exit 1.

```ts
const ignored = git(dir, ["check-ignore", "-q", "--", AGENT_WORKTREES_REL]).status === 0;
const exclude = claudeDir?.isDirectory() === true && !ignored ? [`:(exclude)${AGENT_WORKTREES_REL}`] : [];
```

Add a test for each pattern above, with a worktree present and with the folder empty.

### CR-02: A re-spawned claim still reads as dead, so another session takes it

**Classification:** BLOCKER
**File:** `agent-factory/workflows/17-task-claim.md:90`, `scripts/claim.ts:683-731`
**Program behaviour confirmed by running; the workflow part by reading.**
**Issue:** Step 6 re-spawns a dead claim "in the slot the claim already holds". Nothing updates the claim's `pid`, `session` or `at`, and no command can: `claim.js claim` on that task prints `lost`.

1. Session 1 dies. Session 2 sweeps, sees `dead T1` and re-spawns the agent.
2. Session 3 starts while that agent works. Its sweep prints `dead T1` again, so it starts a second agent on the same task.
3. Once the original `at` is past the TTL (30 minutes by default), session 3's sweep prints `reclaimed T1`, removes the claim directory and returns the task to `pending/`.
4. The working agent's `claim.js done T1` then exits 2: "no claim directory".

This breaks the rule the sweep states for itself (`scripts/claim.ts:650-652`): a second session "never reclaims a claim whose agent may still be working". The old workflow text named this as an accepted residual. The new text drops it and says only two residuals remain.

**Fix:** Add a command that takes over a dead claim, and call it in step 6 before the re-spawn, for example `claim.js adopt <task> --by <adapter>`. It should succeed only when the claim classes as `dead`, and write a fresh `at`, `host`, `session` and `pid`. It must let only one of two racing sessions win, for example by first renaming `claim.md` to a unique name. The loser does not re-spawn.

### CR-03: Salvage reports `nothing to salvage` over real uncommitted edits

**Classification:** BLOCKER
**File:** `scripts/runnable-ref/recover.ts:390-408`, `scripts/runnable-ref/recover.ts:506-512`
**Confirmed by running.**
**Issue:** The snapshot starts from `read-tree HEAD` and never looks at the real index or at `git status`. These cases are missed while `git status` shows them:

| Case | `git status` | Salvage output |
|---|---|---|
| Ignored file added with `git add -f`, not committed | `A  x.ign` | `nothing to salvage`, exit 0 |
| New file staged, then deleted from disk | `AD s.txt` | `nothing to salvage`, exit 0 |
| Edits inside a submodule | ` m sub` | `nothing to salvage`, exit 0 |
| Edits inside a nested repository that has a commit | `?? n/` | `salvaged`, but only a commit pointer is stored |

No `ignored` line names them either. The Orchestrator then re-spawns an agent into that checkout believing it is clean. The tool deletes nothing here, but the next agent can overwrite the edits.

**Fix:** Two parts:

- Start the temporary index from a copy of the real one, then clear the assume-unchanged and skip-worktree marks on files that are on disk. With real git, a copied index kept the force-added file.
- Compare the result with `git status --porcelain -z --ignore-submodules=none`. Print a line such as `not salvaged WHERE PATH (submodule)` for each change the snapshot does not hold, and exit 1. Never print `nothing to salvage` when status is not empty outside `.grugops/`.

## Warnings

### WR-01: One checkout git cannot snapshot stops salvage of all later ones

**Classification:** WARNING
**File:** `scripts/runnable-ref/recover.ts:366-370`, `scripts/runnable-ref/recover.ts:672`
**Confirmed by running.**
**Issue:** A failed `git add` ends the whole run. With an unreadable file in `w1`, the edits in `w2` were not salvaged and no line said so. An untracked nested repository with no commit has the same effect, and in the main checkout it blocks every worktree.
**Fix:** Make `salvageCheckout` return a `refused TASK WHERE: <git's words>` report when a git call fails, go on to the next checkout, and exit 1 at the end.

### WR-02: A human's unrelated worktree can stop every recover.js command

**Classification:** WARNING
**File:** `scripts/runnable-ref/recover.ts:452-459`, `scripts/runnable-ref/recover.ts:468-472`, `scripts/runnable-ref/recover.ts:493-496`
**Confirmed by running** (`salvage`).
**Issue:** `agentWorktrees` resolves the path of every worktree git lists, also those outside `.claude/worktrees/`. An `EACCES`, an `ENOTDIR` or a dangling symbolic link there throws, and the run ends with exit 2 and no salvage. `worktrees` and `worktrees remove` use the same function.
**Fix:** Catch the error per record. Skip a record whose listed path is not below `.claude/worktrees`, and report one that is below it as `refused` with the error.

### WR-03: A worktree that lost its `.git` file is skipped silently or read as the checkout above it

**Classification:** WARNING
**File:** `scripts/runnable-ref/recover.ts:672`
**Confirmed by running.**
**Issue:** The header says a prunable worktree "has no directory". It can have one. With `.git` missing and unsaved work in the folder, salvage printed only `nothing to salvage T1 main-checkout`, with no word about the worktree.

When that worktree is also locked, git does not call it prunable. Salvage then ran git in the parent checkout: the commit had `main` as its parent and stored the files as `.claude/worktrees/w1/a/f` and so on, labelled as the worktree's salvage.

**Fix:** Before salvaging a worktree, check that `git -C <dir> rev-parse --show-toplevel` equals its own real path. If not, print a `refused` line naming it and exit 1. Do the same for a prunable worktree whose directory exists.

### WR-04: The 20-second limit can make salvage impossible in a large repository

**Classification:** WARNING
**File:** `scripts/runnable-ref/recover.ts:303`, `scripts/runnable-ref/recover.ts:397-402`
**Cause confirmed by running; the timeout itself by reading.**
**Issue:** An index built by `read-tree HEAD` holds no file times, so `git add -A` reads every tracked file again. In a clean repository `git status` ran a clean filter 0 times and salvage ran it 6 times, once per tracked file. A large repository or slow filters such as Git LFS can pass 20 seconds, which is exit 2 on every try.
**Fix:** Copying the real index (CR-03) avoids the re-read: the filter then ran 0 times. Also give the snapshot calls a longer limit, as the removal has.

### WR-05: A removal can drop commits that only the worktree's reflog still holds

**Classification:** WARNING
**File:** `scripts/runnable-ref/recover.ts:577-587`
**Confirmed by running.**
**Issue:** The verdict checks only the commit at HEAD. An agent that commits on a detached HEAD and then switches back leaves a commit that only the worktree's own reflog names. The worktree was listed `removable`. After the removal, `git fsck --unreachable` listed the commit, and git may later delete it.
**Fix:** Also read `git log -g --format=%H HEAD` in the worktree. Refuse when a listed commit is in no branch or remote-tracking ref, with a reason such as `commits only its reflog holds`.

### WR-06: The same edits on a moved HEAD are refused as "other content"

**Classification:** WARNING
**File:** `scripts/runnable-ref/recover.ts:520-537`
**Confirmed by running.**
**Issue:** The branch name uses the task, day and tree, but the `already salvaged` check also needs the same parent. After a salvage, committing part of the edits gives the same tree on a new parent. The second run then printed `refused ... already exists with other content` and exited 1. The content is identical and already safe, so the message sends a human after a problem that is not there.
**Fix:** When the existing branch holds the same tree, print `already salvaged`. Or put part of the parent id in the name.

### WR-07: A malformed config raises the human's ceiling

**Classification:** WARNING
**File:** `scripts/bounded-run-model.ts:82-105`, `agent-factory/config/factory.config.md:136`
**Confirmed by running.**
**Issue:** With `"time_ceiling_seconds": "60"`, or with a trailing comma in the file, `--time 3600` was accepted and ran. Only a note was printed. Three texts promise otherwise:

- `factory.config.md`: "it never raises a ceiling".
- The model header: a bound a human set "is never loosened".
- The run-bounded header: "a config it cannot read" is exit 125.

**Fix:** Refuse with exit 125 when the JSON is invalid, when `bounded_run` is not an object, or when a ceiling that is present is invalid. Keep the fallback for a missing key and for an invalid default. The tests at `bounded-run-model.test.ts:59-98` pin the present behaviour, so change them too.

### WR-08: A time limit above about 24.8 days stops the command at once

**Classification:** WARNING
**File:** `scripts/runnable-ref/run-bounded.ts:604-609`, `scripts/bounded-run-model.ts:96`, `scripts/bounded-run-model.ts:138`
**Confirmed by running.**
**Issue:** Node cannot hold a timer above 2147483647 ms and uses 1 ms instead. With a ceiling of 99999999 and `--time 3000000`, the command was killed in under 0.1 s, with `stopped at time limit 3000000 s` and exit 124. The validator's rule accepts such a ceiling.
**Fix:** Refuse seconds above 2147483 in `parseTimeArg`, `parseBoundedRunConfig` and `boundedRunFindings`.

### WR-09: A process left in the background outlives the run, with no limit off the scope route

**Classification:** WARNING
**File:** `scripts/runnable-ref/run-bounded.ts:619-635`
**Confirmed by running.**
**Issue:** When the command itself exits, nothing stops what it left running. `bash -c 'sleep 12 & echo started'` under `--time 3` ended with `finished with exit 0`. Off the scope route the `sleep` still ran 5 seconds later, with no limit at all. That is the route on macOS and on Linux without a user systemd. On the scope route systemd ended it at the time limit, after run-bounded had already reported success.

The header says a runaway run ends "with every process it started", and its list of residuals does not include this one.

**Fix:** On the scope route, call `killScope` when the command exits. Off it, wait for the process group to empty until the deadline and then kill it, or at least list the residual and print a line when the group is not empty. Do not signal the group once it is empty, because its id can then be reused.

### WR-10: UNQUEUED accuses agents that did take a claim

**Classification:** WARNING
**File:** `scripts/runnable-ref/state-check.ts:91-95`, `scripts/runnable-ref/state-check.ts:3576`
**Confirmed by running.**
**Issue:** The rule skips pending subtasks "because nobody has claimed it". That is wrong after a reclaim or a `release`: the task was claimed, its agent wrote notes, and it is pending again. After claim, note and release, state-check printed `UNQUEUED F ... by software-engineer`. Workflow 09 then reports that as work that skipped the queue. This phase's own recovery creates the case.
**Fix:** Have `sweep` and `release` record that the task was claimed before, and let state-check count such a pending subtask. A smaller fix is to word the line and Workflow 09 as "no open or finished claim names this folder". The test at `state-check.test.ts:3154` pins the present rule.

### WR-11: `release` cannot resolve a `kept` claim

**Classification:** WARNING
**File:** `scripts/claim.ts:791`, `scripts/claim.ts:813`, `agent-factory/workflows/17-task-claim.md:87`
**Confirmed by running.**
**Issue:** The comment calls `release` "the one way out" of a `foreign`, `live`, `unknown` or `kept` claim, and step 3 sends the human to it. On a `kept` claim it always prints `kept` and exits 1, because the pending file that caused `kept` is still there. The claim holds its queue slot, no command resolves it, and the workflow forbids moving a subtask by hand.
**Fix:** Add an explicit choice, such as `release <task> --keep pending|claimed`. Otherwise correct the comment and tell the human in step 3 which file to remove.

### WR-12: The workflow's done condition contradicts the new sweep rule

**Classification:** WARNING
**File:** `agent-factory/workflows/17-task-claim.md:141`
**By reading.**
**Issue:** It still says "Any stale or tampered claim was reclaimed by the session-start sweep." The sweep no longer reclaims a tampered record, nor a stale one that is foreign, live or unknown. An agent checking its work against this line is pushed to reclaim what step 3 forbids.
**Fix:** Say that each stale claim of this machine whose process is gone was reclaimed, and every other leftover claim was reported to a named human.

### WR-13: Two run-bounded test assumptions depend on the machine

**Classification:** WARNING
**File:** `scripts/runnable-ref/run-bounded.test.ts:314`, `scripts/runnable-ref/run-bounded.test.ts:324`, `scripts/runnable-ref/run-bounded.test.ts:332`, `scripts/runnable-ref/run-bounded.test.ts:341`
**By reading.**
**Issue:**
- `expect(boundedUnits()).toEqual([])` lists every `grugops-bounded-*` unit of the user. Another run-bounded call fails it: an agent's probe, `install.test.ts:12335` in a parallel worker, or a failed unit left by IN-01.
- The no-scope cases set `PATH` to Node's own folder. Where Node is `/usr/bin/node`, `systemd-run` is in that folder too, so the `memory: not enforced` case fails.

**Fix:** Compare the units before and after, or match the pid in the unit name. For the no-scope cases, point `PATH` at an empty scratch folder; the program is already started by its full path.

## Info

### IN-01: Some systemd units are left behind

**File:** `scripts/runnable-ref/run-bounded.ts:571-575`
**Confirmed by running.**
**Issue:** The header says failed units do not pile up. When a background process outlives the command, the scope fails at its own time limit after run-bounded has exited, and the failed unit stays listed. In the WR-08 run, a kill about 1 ms after the start left an active scope with no process in it.
**Fix:** Ending the scope when the command exits (WR-09) covers the first case. For the second, run `systemctl --user stop` on the unit after a kill.

### IN-02: Exit 123 and 124 can be the command's own

**File:** `agent-factory/roles/_role-switch-protocol.md:42`
**Confirmed by running** (123).
**Issue:** The protocol says 124 and 123 are "never the command's own failure". A command's own code passes through: `xargs` exits 123 when a command it runs fails, and GNU `timeout` exits 124. An agent could report a memory stop that never happened.
**Fix:** Tell the agent to read the last `run-bounded:` line, which says either `stopped at ...` or `finished with exit ...`.

---

_Reviewed: 2026-12-17T11:00:24Z_
_Reviewer: Claude (gsd-code-reviewer)_
_Depth: standard_
