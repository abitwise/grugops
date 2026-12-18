---
phase: 49-safe-runs-recovery-and-claim-check
reviewed: 2026-12-18T22:46:00Z
depth: standard
round: 3
diff_base: f37a63e683020fdf3f91fba2b0b21c8ce2f317ce
files_reviewed: 7
files_reviewed_list:
  - agent-factory/workflows/16-context-read-write.md
  - agent-factory/workflows/17-task-claim.md
  - docs/audit/29-style-dispositions/49-18.md
  - docs/audit/29-style-dispositions/49-19.md
  - install/install.test.ts
  - scripts/flow-guidance-text.test.ts
  - scripts/runnable-ref/recover.test.ts
findings:
  critical: 1
  warning: 6
  info: 6
  total: 13
  necessity: 0
status: issues_found
---

# Phase 49: Code Review Report (round 3)

**Reviewed:** 2026-12-18T22:46:00Z
**Depth:** standard
**Files Reviewed:** 7
**Status:** issues_found

## Summary

Round 3 covers only the changes since f37a63e6, made by gap-closure plans 49-18 and 49-19 (G-49-1, D-31, WR-01, WR-05). I read the changed hunks of all seven files and the whole of Workflow 17. I checked the text against `recover.ts` (its output lines and the WHERE label), `claim.ts` (`adopt` refreshes `at`, and the root is resolved from the working directory), `note.ts` (the store is the working directory's `.grugops/`) and Workflow 05's landing step. One git probe in the scratchpad showed what the main checkout reports once an unignored worktree sits under `.claude/worktrees/`.

What the plans set out to do holds. Step 4 decides and step 6 makes the worktree, so step 5 never offers it (WR-01 is closed). The trigger is pinned to real `recover.js` output for a complete, a repeated, a partial and a clean salvage. The reclaimed path has its own two refill bullets. Both checkers pass at HEAD: `check-diff-disposition` and `check-imperative-lexicon` print `ALL CHECKS PASSED`.

The gaps are on paths that start a new agent but that D-31's text does not cover. The worst is CR-01: a mid-session re-spawn of a worktree agent, through `## Keep capacity full`, has no workspace rule. That agent starts in the main checkout, which still holds the dead agent's edits. This is the G-49-1 failure on a path the workflow documents. Other gaps:

- Every other task the refill dispatches lands in that dirty checkout too.
- A reclaimed task held at the count of three is never asked about again in a later session.
- The `.claude/worktrees/` folder is not ignored on a real host, but both fixtures ignore it.
- An agent working in a worktree records its queue and note state on a different branch than its code. This breaks Workflow 05's rule that the release is part of T.

I ran no tests. The two vitest files and the install describe were reviewed by reading them.

The necessity rubric (`necessity-review.md`) was read. No necessity finding could be proven from the repository.

## Narrative Findings (AI reviewer)

## Critical Issues

### CR-01: A mid-session re-spawn of a worktree agent starts in the dirty main checkout (G-49-1 reopened)

**File:** `agent-factory/workflows/17-task-claim.md:85` (also `:67`, `:108`)
**Issue:** Step 8 of `## Steps` (line 67) sends "a task still in `claimed/`" to `## Keep capacity full`. Line 85 then says: "When an agent returned and its task is still in `claimed/`, leave the claim alone. Resume or re-spawn the same adapter to publish what is missing and run `done`." The text says nothing about where that re-spawned agent works.

The only rule that hands an agent the fresh worktree is step 6's third sub-bullet (line 108), which applies only to the re-spawn after `adopted`. The refill bullets at lines 80-81 key only on a subtask "with a `returned:` line", and a still-claimed task has none.

So take an agent started in `.claude/worktrees/T1-retry-1` that returns without `done`, which line 85 treats as a normal case. A fresh re-spawn of `grugops-qe-e2e` then gets the task reference and nothing else (Steps step 4, line 59). It works in the main checkout, which still holds the dead agent's salvaged edits (D-15 never removes them). This is exactly the G-49-1 behaviour ("Adopted the salvaged edit"). The plan's threat model states that "the Orchestrator does what step 4 and step 6 say, literally". The plan prohibition (RECOV-02, "MUST NOT start a new agent in a checkout that a `salvaged` ... line for `main-checkout` names") is therefore not met on this path. No test covers a second spawn into an existing worktree.
**Fix:** Add a sentence to the line-85 bullet and pin it in `flow-guidance-text.test.ts`, for example:
```markdown
- When an agent returned and its task is still in `claimed/`, leave the claim alone. Resume or re-spawn the same adapter to publish what is missing and run `done`. A re-spawn works in the folder the task's worktree note names, when one does. The slot stays busy until then.
```
Also add an install.test.ts step after the 49-18 case's worktree creation. It should read the step-6 `observation` note back from the main checkout and check that it names the folder a second spawn would be given.

## Warnings

### WR-01: Every other task the refill dispatches works in the checkout that still holds the dead agent's edits

**File:** `agent-factory/workflows/17-task-claim.md:102` (with `:78-79`, `:111`)
**Issue:** The trigger bullet itself says why the rule exists: "Salvage copies the edits and leaves them there, where a new agent works by default." That is true for every agent the Orchestrator starts, not only for the recovered task's agent. After a complete salvage, session start step 8 (line 111) refills per `## Keep capacity full`. Lines 78-79 claim and dispatch other ready subtasks, which have no `returned:` line and no salvage note, into the same main checkout. Those agents build on, run tests against and can commit the dead agent's unverified edits: a tracked `notes.txt` change and an untracked `sub.test.js` in the 49-18 fixture.

D-31 is worded for "the new agent", so the plans stayed in scope. The residual is still neither stated nor recorded. A human reading step 4 ("The new agent starts from committed state") would assume the checkout hazard is handled.
**Fix:** One way is to record it as a residual in 49-SECURITY.md and say it in step 4, for example: "Until a named human clears the main checkout, every new agent of this session starts in a fresh worktree." Another is to have the refill apply the same trigger to every dispatch while any salvage note this session names `main-checkout`. Either way, a named human should choose, and the choice should be recorded as a decision.

### WR-02: A reclaimed task held at the count of three is never asked about again in a later session

**File:** `agent-factory/workflows/17-task-claim.md:80`, `:101`
**Issue:** Line 80 leaves the task in `pending/` "while three notes since the last `decision` note open with the same `salvage-left:` line", and says "`## Session start` step 4 asks a named human then". Step 4 runs only for `dead` or `reclaimed` lines that `sweep` prints (line 96). A task sitting in `pending/` is never on a sweep line again.

So if the human does not answer in the session where the task was reclaimed, no later session asks. Each later refill silently skips the task, and "step 4 asks a named human then" is false from then on. Line 88 ("List the open human questions in the Next action line") only covers questions the Orchestrator still holds in its context, and a fresh session has none. The D-24 gate turns into a task that is stuck and that nobody sees.
**Fix:** Make the refill raise the question itself whenever it holds a task back. For example, replace the last sentence of line 80 with "Name that task and its `salvage-left:` line to a named human each time the refill leaves it there." Pin the new sentence in the 49-19 flow-guidance case.

### WR-03: "while three notes" does not hold the task once a fourth note exists

**File:** `agent-factory/workflows/17-task-claim.md:80`
**Issue:** The refill condition describes a state ("while three notes ... open with the same `salvage-left:` line"), but the count can pass three before the task is reclaimed. At three, step 4 leaves a `dead` claim in place without `adopt`, and `adopt` is what refreshes `at` (claim.ts header, lines 30-42). The claim therefore keeps ageing. The next session within the TTL sees it as `dead` again and salvage adds a fourth note. A session past the TTL reclaims it and salvage adds another.

Read literally, "three notes" is false at four or five, so the refill would claim the task with no human answer, which is the outcome T-49-83 says is mitigated. Step 4's "At three" names a moment, but line 80 tests a state, and the reclaimed path relies on that test alone.
**Fix:** Say "three or more notes" in line 80, and also in step 4's count bullet at line 101, for example "At three or more, start no new agent". Update the pins in `flow-guidance-text.test.ts` (RECLAIMED_BULLETS and STEP4_BULLETS).

### WR-04: The fresh worktree folder is not ignored on a real host, but both fixtures ignore it

**File:** `agent-factory/workflows/17-task-claim.md:106`; `install/install.test.ts:12533`, `:12669`
**Issue:** Step 6 makes the worktree at `.claude/worktrees/<name>` on every host, Codex CLI, OpenCode, Copilot CLI, Antigravity CLI and Pi included. The installer writes no ignore rule for that path: `grep -rn worktrees install/*.ts` finds nothing outside the tests, and the only `.gitignore` block it writes is the context-threads rule. Both new install cases write `.claude/worktrees/\n` into the fixture's `.gitignore` before install, so they never exercise what a real host sees.

A scratch probe (`git worktree add -b r1 .claude/worktrees/r1 HEAD` in a repository with no ignore rule) printed `?? .claude/` in the main checkout. After that, `git add -A` warned `adding embedded git repository: .claude/worktrees/r1` and staged a gitlink. So on an ordinary host, the Orchestrator's checkpoint commits (`## Session compaction` step 4, `## Commit`) run in a main checkout that now shows the new worktree as untracked. Any broad staging commits a gitlink to an agent's private worktree.
**Fix:** One way is to have step 6 check `git check-ignore -q .claude/worktrees/` first and, when the path is not ignored, add it to `.git/info/exclude`, which is local and changes no tracked file. Another is to have the installer add the path to its `.gitignore` block. In either case, add an install case without the planted `.gitignore` line that shows the main checkout's `git status --porcelain` is unchanged after the step-6 command.

### WR-05: A worktree agent's queue and note records land on a different branch from its code, against Workflow 05's landing rule

**File:** `agent-factory/workflows/17-task-claim.md:49`; conflicts with `agent-factory/workflows/05-pr-quality-gate.md:68`
**Issue:** The new `## Steps` sentences send every `claim.js` and `note.js` command of a worktree agent to the main checkout. Step 6 also says "The new agent uses that branch for the rest of the ticket", meaning `grugops/retry/<n>` in the worktree.

Workflow 05's landing step closes the landing subtask with `claim.js done <task>`, says "Commit them on the working branch", and relies on "The release is then part of T, so `target` holds no claim for the landing after the merge." For an agent in a fresh worktree, `done` and the landing note change the main checkout's `.grugops/` working tree, while T is a commit on the retry branch, whose `.grugops/` copy has not changed. The release and the landing note are therefore not part of T, and the Done condition at line 160 ("`target` holds no claim for the landed ticket") does not follow.

The same split applies to every note the agent writes: its code is committed on one branch, and its context sits in another checkout's working tree. Neither plan nor test addresses which branch commits them.
**Fix:** Add a sentence that says which checkout commits the queue and context state of a worktree agent: the Orchestrator, in the main checkout, per `## Commit`. Make Workflow 05's landing step name that case, for example: "An agent in a fresh worktree has the Orchestrator commit the release on the main checkout's branch, and the landing waits for that commit." Ask a named human to choose if neither form is acceptable.

### WR-06: The reclaimed path's hold at three is tested only on an empty case

**File:** `install/install.test.ts:12772-12773`
**Issue:** Plan 49-19's prohibition (RECOV-01, "MUST NOT let the refill claim a reclaimed task while step 4's count of three waits", `verification: test`) and T-49-83 depend on line 80 of Workflow 17. The only behavioural check is `expect(t1Firsts.filter((f) => f.startsWith("salvage-left:"))).toEqual([])`. That asserts there are zero `salvage-left:` notes, so the hold is never reached. No case has three notes in a folder that open with the same `salvage-left:` line, or a `decision` note that restarts the count. The rest is pinned text in `flow-guidance-text.test.ts`, which would also pass on a wrong condition such as WR-03's. A refill rule that ignored the count entirely would pass every test in this round.
**Fix:** Add a case, in `recover.test.ts` or in install.test.ts with the installed programs. Write three `observation` notes whose bodies open with `STAGED_ONLY_LEFT` (or a real `salvage-left:` line from a partial salvage). Assert that a hold predicate derived from line 80's code spans holds the task, that it still holds with a fourth note, and that it releases the task after a `decision` note.

## Info

### IN-01: The dispatch step says "nothing else", but step 6 tells the agent two paths

**File:** `agent-factory/workflows/17-task-claim.md:59`, `:108`, `:49`
**Issue:** Steps step 4 says to spawn the adapter "with the task reference and nothing else". The refill dispatches "per steps 3 and 4" (line 78). Step 6's sub-bullet (line 108) requires the spawn to name the worktree folder and the main checkout's path. An Orchestrator reading step 4 literally drops both. Separately, the line-49 sentence says "An agent started in a fresh worktree per `## Session start`", but the refill (line 81) also starts such agents.
**Fix:** In step 4 write "with the task reference, plus the worktree folder and the main checkout's path when `## Session start` step 6 made one, and nothing else". In line 49 write "per `## Session start` or `## Keep capacity full`".

### IN-02: The line column in 49-18.md does not match HEAD

**File:** `docs/audit/29-style-dispositions/49-18.md` (rows citing lines 94, 100-106)
**Issue:** Plan 49-19 added two lines at 80-81, so the step-4 clauses that 49-18.md cites at 94/100/101 are now at 96/102/103, and the step-5 and step-6 rows are at 104-108. `check-diff-disposition.ts:1250` keys on the clause and not the line, so nothing fails. A reader who follows the line numbers still lands on the wrong text.
**Fix:** Add a note to 49-18.md's header that its lines are as of commit 87551fc4, or update the column.

### IN-03: The two new install cases repeat about 45 lines of fixture setup

**File:** `install/install.test.ts:12523-12560`, `:12659-12696`
**Issue:** The git helper, repository init, install, pending `T1`, the session A and session B environments and the `host` runner are copied word for word in both cases and again in the dead-session neighbour (`:12416-12430`). A fix to one copy, such as the pid issue in IN-04, can miss the others.
**Fix:** Move a `deadSessionFixture()` helper to describe scope, next to `codeSpans` and `step6WorktreeAdd`.

### IN-04: Session A's "ended" pid can be reused

**File:** `install/install.test.ts:12545`, `:12681`
**Issue:** `CLAUDE_PID: String(spawnSync(process.execPath, ["-e", ""]).pid)` takes the pid of a child that has already exited. If the system reuses that pid before `sweep` runs, the claim reads as `live` and the `dead T1` or `reclaimed T1` assertions fail, which is a flaky failure. The pattern comes from the neighbour case.
**Fix:** Before the sweep, assert that the pid is gone, for example with `process.kill(pid, 0)` throwing `ESRCH`. Fail with a PREMISE message so a reused pid shows up as a flaky fixture and not as a product failure.

### IN-05: A fresh worktree at HEAD holds no ignored files

**File:** `agent-factory/workflows/17-task-claim.md:106-108`
**Issue:** A worktree made with `git worktree add` has no `node_modules`, `.env` or build output. The new agent's first test or gate run there fails until it installs dependencies. The workflow does not mention this, so an agent can "fix" it by copying ignored files over from the dirty main checkout.
**Fix:** Add one sentence to the third sub-bullet: "The worktree holds no ignored file; the agent installs what it needs there and copies nothing from the old checkout."

### IN-06: A second death abandons the first retry branch's commits

**File:** `agent-factory/workflows/17-task-claim.md:106-107`
**Issue:** Suppose the agent in `T1-retry-1` commits on `grugops/retry/T1-1` and then dies. The next session's salvage prints `already salvaged ... main-checkout`, so the trigger fires again, and step 6 makes a new worktree at HEAD on a new branch. The first retry branch's commits are kept: `recover.js` refuses to remove a worktree with "commits no other branch contains". But nothing tells the new agent to continue from them, although step 6 says "The new agent uses that branch for the rest of the ticket".
**Fix:** Have step 6 start the new worktree from the previous retry branch when the task's worktree note names one, or tell the agent to read that note and start from that branch.

---

_Reviewed: 2026-12-18T22:46:00Z_
_Reviewer: Claude (gsd-code-reviewer)_
_Depth: standard_
