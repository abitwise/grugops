---
phase: 49-safe-runs-recovery-and-claim-check
reviewed: 2026-12-19T13:54:03Z
depth: standard
round: 4
diff_base: 212dbf16a6628da24defc66c19f758a58f6349d4
files_reviewed: 9
files_reviewed_list:
  - agent-factory/workflows/04-ticket-to-pr.md
  - agent-factory/workflows/05-pr-quality-gate.md
  - agent-factory/workflows/17-task-claim.md
  - docs/audit/29-style-dispositions/49-20.md
  - docs/audit/29-style-dispositions/49-21.md
  - install/install.test.ts
  - scripts/flow-guidance-text.test.ts
  - scripts/runnable-ref/recover.test.ts
  - scripts/tier-kit-text.test.ts
findings:
  critical: 1
  warning: 7
  info: 4
  total: 12
  necessity: 0
status: issues_found
---

# Phase 49: Code Review Report (round 4)

**Reviewed:** 2026-12-19T13:54:03Z
**Depth:** standard
**Files Reviewed:** 9
**Status:** issues_found

## Summary

Round 4 covers only the changes since the round-3 review commit 212dbf16. Gap-closure plans 49-20 and 49-21 made them, for round-3 CR-01, WR-01 to WR-06 and IN-01, and for decisions D-32 and D-33. I read every changed hunk and all of Workflow 17. I also read the parts of Workflow 04 and Workflow 05 the hunks point at. I checked the text against `_commit-convention.md` (the branch guard), `context-io.ts` and `note.ts` (note path, note order by `at`), and `trace-render.ts` (it reads `.grugops/context` under the root it is given). The two style-disposition files match their stated line convention, which is the line as of the commit that added each row.

Against 49-REVIEW-DISPOSITION.md, these fixes hold as written: CR-01 (a re-spawn goes to the folder its `worktree:` note names), WR-02 (each hold is named to a human), WR-03 ("three or more" in both places), WR-04 (the ignore check runs, and the install case plants no ignore line and checks the status), WR-06 (a behaviour test at two, three and four notes and after a `decision` note) and IN-01. WR-01 holds only for the rest of the session that ran the salvage (WR-01 below). WR-05 is only partly closed. The queue and note records now have an owner and a check, but the commit either lands on a protected branch or on a branch nothing lands (WR-03, WR-04). Also, the "waits" sentence contradicts the missing-check rule it maps to (WR-06).

The main problem is new, and D-32 causes it. Every new agent in the session now gets a new branch at the main checkout's HEAD and "uses that branch for the rest of the ticket". So the gate, review, landing and fix agents of an in-progress ticket all work on a tree without the ticket's change (CR-01). This confirms the security audit's AR-49-19 caveat. The accepted reason, "a gate run on the wrong tree merges nothing", does not cover the local-main case, where the landing records a landing of a change that is not in S. The audit's other observation also holds: no test checks that Workflow 04's old "nothing else." sentence is gone (IN-01).

Round-3 IN-02 to IN-06 are still open and are not repeated here. IN-06, where a second death leaves the first retry branch behind, is one case of CR-01.

I ran no tests. The caller reported the four targeted runs green at HEAD. Every claim below comes from reading the text, and none depends on a test result.

The necessity rubric (`necessity-review.md`) was read. No necessity finding could be proven from the repository.

## Narrative Findings (AI reviewer)

## Critical Issues

### CR-01: After a main-checkout salvage, every later agent of an in-progress ticket works on a new branch without the ticket's change, and the landing can record a change that never landed (confirms AR-49-19)

**File:** `agent-factory/workflows/17-task-claim.md:59`, `:85`, `:108`, `:110`; `agent-factory/workflows/05-pr-quality-gate.md:66`; `agent-factory/workflows/04-ticket-to-pr.md:32`
**Issue:** Before D-32, the worktree rule applied only to the recovered task's own agent. `## Steps` step 4 (line 59) now sends every new agent of the session to a fresh worktree, "per `## Session start` step 6 and its sub-bullets". Those sub-bullets make the worktree with `git worktree add -b <new-branch> .claude/worktrees/<name> HEAD` (line 108) and say "The new agent uses that branch for the rest of the ticket" (line 110). Line 85 repeats this for the refill: "New work gets a fresh worktree per `## Steps` step 4."

Take ticket B, which the session did not salvage. Its engineer committed on branch `b1` and opened a pull request with `--head b1` (Workflow 04 step 5). The QE/E2E gate subtask, the senior review subtask (Workflow 05 step 6), the fix engineer after `Review: changes` and the landing subtask are each new work. So each one gets a new branch at the main checkout's HEAD. That HEAD is not `b1`, which is checked out in the engineer's worktree or is not checked out anywhere. None of these trees holds the ticket's change. Nothing in Workflow 17 or Workflow 05 points a later agent at the ticket's working branch.

The step 8 checks do not catch this. "Every check names the same commit S" holds when the gate, the review and the landing all name the HEAD commit the gate ran against. Under `delivery.flow: local-main` with `merger: agent`: T is S plus the records commit, B (`git merge-base <target> T`) is S's base, every diff check is empty, and the merge brings in only the records. The landing then writes the move to `Ready for UAT` and an `observation` naming the ticket and S. The board and the trail show the ticket as landed, but its code is not on `target`. Under `flow: pr`, `gh pr view <branch>` for the new branch finds no pull request, so the ticket ends `AWAITING_HUMAN_MERGE` on a branch that is not the PR's. Either way, every in-progress ticket in the session leaves its own branch and PR.

This is the caveat recorded as AR-49-19 (T-49-92): "step 8 does not check that S holds the earlier agent's branch commits". It was accepted at plan time with no human acceptance, on the reason that "a gate run on the wrong tree merges nothing". The local-main path shows that reason is incomplete: the merge changes no code, but the landing records a delivery that did not happen. That breaks the project rule "never fake a passing gate" in spirit. The trace is the proof, and here it claims a landing with no change behind it.
**Fix:** A named human should choose. Two options:
```markdown
- (Workflow 17, step 6 first sub-bullet) Make the worktree from the ticket's working branch when one exists: run
  `git worktree add -b <new-branch> .claude/worktrees/<name> <working-branch>`, and record the new branch as the
  ticket's working branch in the `worktree:` note. Start from HEAD only for a ticket with no working branch yet.
- (Workflow 05 step 8, new check) The working branch named in the ticket's newest `worktree:` note, or the branch its
  pull request names, is an ancestor of S: `git merge-base --is-ancestor <working-branch> S` exits `0`.
```
Add an install case in which ticket B has a commit on `b1` before the salvage. Assert that the gate agent's worktree holds that commit, and that a landing whose S lacks it does not record `Ready for UAT`. Record the human's choice as a decision, and update T-49-92 / AR-49-19.

## Warnings

### WR-01: The D-32 rule ends with the session, but the dead agent's edits stay in the main checkout

**File:** `agent-factory/workflows/17-task-claim.md:104`, `:85`, `:97`
**Issue:** D-32 is worded "While a salvage note of this session names `main-checkout`, every new agent starts in a fresh worktree" (line 104). D-15 never removes the salvaged edits from the main checkout, and nothing asks a human to clear them. Step 4 only repeats the "human's own work in progress" warning.

Suppose session B salvages T1 and T1 finishes. In session C, `sweep` prints no `dead` or `reclaimed` line, so step 4 writes no salvage note and finds none "of this session". The rule is then off, and the refill starts every new agent in the main checkout again. That checkout still holds the dead agent's tracked edit and untracked test file. This is round-3 WR-01 one session later.

The same gap opens within a session after `## Session compaction`. The first act after a compaction is "re-read `now-running.md` and the board, then refill" (line 139). Notes carry no session marker, so a compacted Orchestrator cannot tell which salvage notes are "of this session".
**Fix:** Tie the rule to the checkout's state, not to the session. For example: "While the main checkout holds edits a salvage note names, and no `decision` note says a named human cleared them, every new agent starts in a fresh worktree." Also make session start ask a named human once to clear or keep those edits, and record the answer. Pin the new sentence. Add a second-session step to the D-32 install case, with no `dead` line, that asserts the rule still fires.

### WR-02: Only `claim.js` and `note.js` move to the main checkout, so the board, the ticket file, the trace render and the state check split across worktrees

**File:** `agent-factory/workflows/17-task-claim.md:49`; `agent-factory/workflows/05-pr-quality-gate.md:45`, `:68`, `:77`; `agent-factory/workflows/04-ticket-to-pr.md:60`
**Issue:** Line 49 says a worktree agent "changes files only there" and runs only `claim.js` and `note.js` from the main checkout. Since D-32, that covers every agent. But the agents own board moves: "the Software Engineer owns `In Development -> In Review`; QE/E2E owns the `In Review` exit" (Workflow 04 line 60). Workflow 05 says "Step 8 commits the move to `Ready for UAT` on the working branch" (line 77). Each worktree agent therefore edits `memory-bank/plans/board.md` and the ticket file in its own worktree. The Orchestrator reads `memory-bank/plans/board.md` in the main checkout for session start and for "Take ready work by board priority" (line 79). It sees none of those moves until a branch merges and the main checkout picks it up. A `Blocked` move by a worktree engineer does not reach the board the Orchestrator and the human read.

The gate also runs `node tools/grugops/trace-render.js .` and `node tools/grugops/state-check.js .` (Workflow 05 line 45). Both read `.grugops/` under the root given, here the worktree. `trace-render.ts` reads "the published notes of every task under the live context root (.grugops/context)". A worktree's `.grugops/context` is HEAD's copy as of the moment the worktree was made. Every note written since then, from the main checkout per line 49, is missing from it. The gate then renders the trace from stale notes and commits it "on the PR branch". The board and trace files of parallel worktree branches also all change the same `board.md`, so their landings conflict.

WR-05's fix (D-33) covers only the queue and the notes. The same split applies to the other gate records Workflow 05 line 66 lists: `board.md`, `metrics.md`, `traceability.md`, `traceability/` and the ticket file.
**Fix:** Say where each record is written by a worktree agent. One way is to run the board move, the ticket edit, `trace-render.js` and `state-check.js` from the main checkout, as `note.js` is. Then extend the WR-05 commit and landing check to those paths. Another way is to keep them in the worktree and have the Orchestrator read the board through the working branches. Either way, add the paths to the line-49 sentence and pin it. Add an install step that runs `trace-render.js` in a worktree and shows whether a note written from the main checkout appears in the render.

### WR-03: The Orchestrator's main-checkout commit goes either to a protected branch or to a branch that no step ever lands

**File:** `agent-factory/workflows/17-task-claim.md:49`, `:65`, `:163`, `:166`; `agent-factory/workflows/05-pr-quality-gate.md:68`; `agent-factory/_commit-convention.md` §(a)
**Issue:** Line 49 now says "The Orchestrator commits that agent's queue and note records in the main checkout after each return, per `## Commit`." `## Commit` (line 166) applies the branch guard first, and §(a) of the commit convention says: "If the current branch is protected, **do NOT commit.** Create or switch to a working branch first". The default protected set is `{ main, master }` plus `delivery.target`. A solo user's main checkout is usually on `main`.

There are two cases, and neither delivers the records:
- The guard is followed. The Orchestrator runs `git switch -c grugops/<workflow>-<id>` in the main checkout. That moves the checkout that holds a human's possible work in progress to a new branch, and every later worktree "at HEAD" starts from it. The notes then sit on that branch. No workflow step pushes it, opens a pull request for it or merges it.
- The guard is not followed. The commit lands on `main` directly, which the commit convention forbids. This is what the install case does (WR-04).

The Done condition (line 163) says "`target` gets that release when the Orchestrator's commit in the main checkout reaches it", but no step makes that happen. So the gate observation, the `Review: pass` note, the human acceptance notes and the landing note never reach `target` with the change. Without D-32, all of these landed with T through the working branch (§(a): "The gate's records are committed on the working branch before that merge, so they land with it"). The shared verified context on `target`, and any trace rendered from it later, loses the ticket's evidence.
**Fix:** Name the branch and the route. For example: "The Orchestrator commits those records on the ticket's working branch, through its worktree, with `git -C <worktree> add -- .grugops && git -C <worktree> commit`, after copying them in." Another option is a records branch that Workflow 05 step 8 merges together with T. Update §(a) of `_commit-convention.md` so it no longer says the records always land with the merge. Pin the chosen sentence, and have the install case assert that `target` holds the note after the landing.

### WR-04: The install case commits the Orchestrator's records on protected `main` and asserts the branch stays `main`

**File:** `install/install.test.ts:12921`, `:13075-13081`, `:13109`
**Issue:** The D-32/WR-04 case runs `git init -q -b main` (line 12921). It then performs "The Orchestrator's commit per Workflow 17 `## Commit`, in the main checkout" as `git add -- .grugops` and `git commit` on `main` (lines 13075-13076). It asserts `HEAD~1` is the kept HEAD (line 13081) and `git symbolic-ref HEAD` is still `refs/heads/main` (line 13109). `## Commit` requires the branch guard, and `main` is in the default protected set. So the test pins as correct a commit the kit forbids. An implementation that obeys the guard and switches to a `grugops/...` branch would fail the `symbolic-ref` assertion. The test therefore protects the wrong behaviour and hides WR-03.
**Fix:** Run the branch guard in the case. Read `git rev-parse --abbrev-ref HEAD`, see `main`, and follow §(a), or whatever WR-03's fix chooses. Then assert the commit is not on a protected branch, for example `expect(git(target, "rev-parse", "--abbrev-ref", "HEAD")).not.toBe("main")` after the commit. Replace the `symbolic-ref` equality with whatever WR-03's fix specifies.

### WR-05: The D-32 behaviour test models the rule per folder, and its control asserts round-3 WR-01's broken behaviour

**File:** `install/install.test.ts:13017-13026`, `:13029-13036`
**Issue:** D-32 is session-wide: while any salvage note of this session names `main-checkout`, every new agent starts in a fresh worktree. The test's `d32Fires(folder)` reads one task folder and returns true only when a note in that folder names `main-checkout` (lines 13017-13021). The "control" then asserts that T9, a folder with no salvage note, does not fire the rule (line 13026). Under D-32, a dispatch of T9 in this session must start in a worktree. So the control encodes exactly what WR-01 called a bug.

The test never applies `d32Fires` to T2. It runs step 6's commands for T2 unconditionally (line 13036). So nothing read from the kit decides whether T2 gets a worktree. If the kit said the refill dispatches into the main checkout, the case would fail only on the pinned sentences, not on behaviour.
**Fix:** Model the rule as the kit states it: `const d32Active = ["T1", "T2", "T9"].some((f) => noteNamesMainCheckout(f))`, computed once for the session. Assert it is true for the T2 and T9 dispatches, and decide T2's worktree from that value. Drop the T9 control, or turn it around: in a session with no `main-checkout` note, the rule is off.

### WR-06: "Such a landing waits for that commit" contradicts the missing-check result it maps to, and nothing orders the commit before the next dispatch

**File:** `agent-factory/workflows/05-pr-quality-gate.md:68`, `:66`; `agent-factory/workflows/17-task-claim.md:49`, `:78`
**Issue:** The landing-records paragraph says "Such a landing waits for that commit." It then says "An empty output counts as a missing check above." Step 8's missing-check rule (line 66) does not wait. It ends `BLOCKED_NEEDS_FIX` under `local-main` and `AWAITING_HUMAN_MERGE` under `pr`, records an `observation`, and makes the board row's owner `named human`.

The order of events makes an empty output likely. Workflow 17 commits "after each return" (line 49). The refill also "runs on every agent return" (line 76) and dispatches at once (line 78). Neither text says the commit comes before the refill. So the landing subtask can be dispatched, and run its `git log -1` check, before the Orchestrator commits the review agent's `Review: pass` note. The ticket then goes to a human as blocked, although nothing is wrong.

The same applies to the notes the Orchestrator writes itself: the human approval for `delivery.review: manual` and the risk acceptance for `merger: agent`. The line-49 sentence covers only "that agent's" records. When those notes are not yet committed, the landing reads them as missing, and the change waits for an approval the human already gave.
**Fix:** In Workflow 17 line 49, say the Orchestrator commits the returned agent's records, and its own `decision` notes, before it refills: "...after each return, per `## Commit`, before the refill dispatches anything." In Workflow 05, replace "Such a landing waits for that commit" with a sentence that matches the result. For example: "An empty output means the Orchestrator has not committed that note yet. Stop the landing without a result, and the Orchestrator re-queues it after its commit." Pin both.

### WR-07: Any `decision` note resets the salvage-left count, not only the human's answer, and the WR-06 test makes that the rule

**File:** `agent-factory/workflows/17-task-claim.md:80`, `:102`; `scripts/runnable-ref/recover.test.ts:1799-1810`, `:1874`
**Issue:** The hold reads "three or more notes since the last `decision` note" (line 80), and step 4 says "count only the notes after it" (line 102). The rule intends the human's answer to restart the count (D-24, D-33: "its release after a `decision` note"). But the folder is shared. A re-queued subtask "keeps the `ref:` of its per-task context" (line 51), and Workflow 04 step 16 points it "at the same per-task context". The roles write `decision` notes there in normal work: the Tech Lead's plan and re-plan (Workflow 04 step 2), the hand-off answer (step 17), the reviewer's `Review: pass` or `Review: changes` (Workflow 05 step 6), and the Orchestrator's left-running decision (Workflow 17 step 8).

Take an agent that dies twice with the same `salvage-left:` line. Between the deaths, the re-spawned agent records a `Review: changes` decision. The count restarts, so the third death never reaches three, and no human is asked. `heldCount` in the test resets on any note whose kind is `decision` (line 1808) and never reads its body. The release case writes a decision with the body `human:Fixture said go on` (line 1874), but a decision with any body would pass. So the test makes "any decision" the rule.
**Fix:** Give the answer a fixed opening, as `salvage-left:` and `worktree:` have, and count only from it. For example, at line 80: "Record the human's answer in a `decision` note whose body opens `salvage-answer:` and that line." Count "since the last `decision` note opening `salvage-answer:`". Make `heldCount` reset only on that opening, and add a case where an unrelated `decision` note between the notes does not release the task.

## Info

### IN-01: No test checks that Workflow 04's old "nothing else." sentence is gone (confirms the security audit's observation)

**File:** `scripts/tier-kit-text.test.ts:1119`, `:2116`
**Issue:** Both pins use `toContain` with the new sentence "The spawn prompt carries the task reference and nothing else, except what Workflow 17 step 4 adds." The old sentence "The spawn prompt carries the task reference and nothing else." is not a substring of the new one, because the period follows "else" directly. So the old sentence could come back anywhere in Workflow 04 and both pins would still pass. T-49-97's evidence says "the old 'nothing else.' sentence has 0 copies", but no test checks that. The Workflow 17 pin in `flow-guidance-text.test.ts:165` does check the absence.
**Fix:** Add `expect(WF04).not.toContain("carries the task reference and nothing else.")`, or the step-16 equivalent, next to line 1119.

### IN-02: Step 6 writes the literal path `.git/info/exclude`, which does not exist when `.git` is a file

**File:** `agent-factory/workflows/17-task-claim.md:109`
**Issue:** When the main checkout is a linked worktree or a submodule, `.git` is a file, so writing `.git/info/exclude` fails. The text treats a failed write as git not making the worktree. The Orchestrator then asks a named human and starts no agent. That outcome is safe, but it stops recovery that git could have done.
**Fix:** Use the path git reports: "add the line to the file `git rev-parse --git-path info/exclude` prints". Pin the span as the install case does with the current one.

### IN-03: The `worktree:` note names no task, and the re-spawn rule says nothing about a folder that is gone

**File:** `agent-factory/workflows/17-task-claim.md:86`, `:110`, `:106`
**Issue:** The note body opens `worktree: .claude/worktrees/<name> <new-branch>` with no task id. Since D-32, every dispatched subtask writes one, and subtasks of a ticket share a folder (line 51, Workflow 04 step 16). So "the task's newest `worktree:` note" (line 86) can be another subtask's note, for example the reviewer's.

A later session's step 5 can also remove the worktree an unchanged returned agent left behind, because `recover.js` lists it as removable. The note then names a folder that no longer exists. "When one exists" refers to the note, not to the folder.
**Fix:** Write the note as `worktree: <task> .claude/worktrees/<name> <new-branch>`, and match on the task. Add a sentence for a missing folder: "When that folder is gone, make a fresh worktree from the note's branch."

### IN-04: An ordinary dispatch imports step 6's re-spawn wording: "after the `adopted` line" and a notice to the human for every agent

**File:** `agent-factory/workflows/17-task-claim.md:59`, `:108`, `:110`
**Issue:** `## Steps` step 4 says to make the worktree "after the claim, per `## Session start` step 6 and its sub-bullets". The first sub-bullet times it "after the `adopted` line and before the re-spawn", and an ordinary dispatch has neither. The sub-bullets also say "Name both to the human" for every worktree. Under D-32, that is every dispatch in the session, so the human gets a notice for each agent, and the real salvage notices are lost among them.
**Fix:** In step 6's first sub-bullet, write "after the `adopted` line, or after the claim for a dispatch per `## Steps` step 4". Limit "Name both to the human" to the recovered task's worktree. The note alone is enough for the others.

---

_Reviewed: 2026-12-19T13:54:03Z_
_Reviewer: Claude (gsd-code-reviewer)_
_Depth: standard_
