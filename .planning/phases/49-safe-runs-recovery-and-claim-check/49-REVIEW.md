---
phase: 49-safe-runs-recovery-and-claim-check
reviewed: 2026-12-19T20:54:48Z
depth: standard
round: 5
diff_base: 859889f10a9f2a2fa42825b9a2c62e70766c82da
files_reviewed: 10
files_reviewed_list:
  - agent-factory/_commit-convention.md
  - agent-factory/roles/architect-design.md
  - agent-factory/workflows/05-pr-quality-gate.md
  - agent-factory/workflows/17-task-claim.md
  - docs/audit/29-style-dispositions/49-22.md
  - docs/audit/29-style-dispositions/49-23.md
  - docs/audit/29-style-dispositions/49-24.md
  - install/install.test.ts
  - scripts/flow-guidance-text.test.ts
  - scripts/runnable-ref/recover.test.ts
findings:
  critical: 1
  warning: 6
  info: 4
  total: 11
  necessity: 0
status: issues_found
---

# Phase 49: Code Review Report (round 5)

**Reviewed:** 2026-12-19T20:54:48Z
**Depth:** standard
**Files Reviewed:** 10
**Status:** issues_found

## Summary

Round 5 covers only the changes since diff base 859889f1. Gap-closure plans 49-22, 49-23 and 49-24 made them, for UAT gap G-49-5 and round-4 CR-01, WR-03 and WR-04, under decision D-34. I read every changed hunk. I also read Workflow 17 in full, Workflow 05 step 8 with its landing branches, Workflow 04 steps 2 to 5 and its `## Commit`, and the orchestrator role's decompose and WIP rules. `node scripts/check-diff-disposition.js` exits 0, so the three style-disposition files satisfy the LANG-03 gate. I ran no vitest suite.

Status of the round-4 findings marked fixed:
- **CR-01** holds for the case D-34 names. That case is a ticket whose branch existed before the salvage and is either `grugops/ticket-to-pr-<id>` or the branch the Architect finds. For it, `<start>`, the `git cherry T <b>` check and the `git diff --quiet B S` check work as written, and the install cases show it. Four gaps remain, each below. A ticket started during the D-32 session cannot land under `flow: pr` (CR-01). Nothing defines "the ticket's task folders" (WR-03). The chain is not handed back when the rule turns off (WR-04). Tasks of no ticket still start every agent from `HEAD` (WR-05).
- **WR-03** holds for ticket tasks whose landing runs through the chain. It does not hold for a ticket started in the session under `flow: pr` (CR-01), for tasks of no ticket (WR-05), or for the Orchestrator's own checkpoint (WR-06).
- **WR-04** holds. The case reads `git rev-parse --abbrev-ref HEAD`, sees protected `main`, commits through the worktree and asserts the branch is not protected.

The SECURITY.md question: no file in scope still carries the old route. A search of `agent-factory/` for "next commit", "commit in the main checkout", "commits those records there" and "main checkout reaches" finds nothing. The flow-guidance test also checks that the three old sentences are gone. T-49-91 and AR-49-18 in 49-SECURITY.md do describe the replaced route: "the landing's own note and release are not part of T", and "Its own landing note and release follow in the Orchestrator's next commit". Their evidence cites `05-pr-quality-gate.md:68` for a sentence that no longer exists. Under 49-23 the landing copies its own records into its worktree before its commit, so the release is part of T. The rows should be rewritten to that route. The one remaining residual is the unclear antecedent in WR-02.

Round-4 WR-01, WR-02, WR-05, WR-06, WR-07 and IN-01 to IN-04 are still open and are not repeated here, except IN-03, which the new text now depends on (WR-03). WR-06 is still open, and the new route does not close it. The Orchestrator's own `decision` notes, the human approval and the risk acceptance, are committed only at the next agent's return. So a landing whose worktree starts from the review agent's branch reads an approval the human already gave as missing.

I read the necessity rubric (`necessity-review.md`). No necessity finding could be proven from the repository.

## Narrative Findings (AI reviewer)

## Critical Issues

### CR-01: Under `flow: pr`, a ticket started during a D-32 session lands against a branch that is not its pull request's, often the literal name `none`

**File:** `agent-factory/workflows/05-pr-quality-gate.md:66`; `agent-factory/workflows/17-task-claim.md:110`, `:111`, `:112`, `:113`; `agent-factory/workflows/04-ticket-to-pr.md:33`, `:82`
**Issue:** Step 8 now says: "Under `delivery.flow: pr` from a fresh worktree, `<branch>` is the ticket's first branch instead. It is `grugops/ticket-to-pr-<ID>` when git has that branch, else the ticket's `working-branch:` note's branch, else its oldest `worktree:` note's." `gh pr view <branch>` and `git push <remote> HEAD:<branch>` both use that `<branch>`.

Take a ticket whose first task is dispatched while D-32 is on, which covers every new ticket in such a session:
1. Its first task has no `worktree:` note, no `grugops/ticket-to-pr-<id>` and no answer folder. So WF17:111 queues the Architect. A new ticket has no commit, so the Architect writes `working-branch: none` (WF17:112), and the task starts from `HEAD` (WF17:110).
2. WF17:113 says "The new agent uses that branch for the rest of the ticket". So the engineer's working branch is its worktree's `<new-branch>`. WF04:33 pushes that branch and opens the pull request with `--head <branch>`.
3. At the landing, `grugops/ticket-to-pr-<ID>` does not exist. The next source is "the ticket's `working-branch:` note's branch", and that note says `none`. Unlike `<start>` (WF17:110, "So does a ticket whose newest `working-branch:` note names `none`"), step 8 does not skip `none` and runs no `rev-parse` check. So `<branch>` is `none`, `gh pr view none` finds no pull request, and the check is missing.
4. If `none` were skipped, the next source is the oldest `worktree:` note. That is the ticket's first task to get a worktree. When the Tech Lead's assessment (WF04 step 2) or any other task ran before the engineer, that branch is not the pull request's head either.

There is a second route to the same failure. WF04:82 says "the implementation already lives on a `grugops/ticket-to-pr-<id>` working branch". An engineer in a worktree that follows WF04 and runs `git switch -c grugops/ticket-to-pr-<id>` commits there. Its `worktree:` note still names `<new-branch>`, and `<start>` prefers the newest `worktree:` note (WF17:110). So the gate agent starts from the stale `<new-branch>`, and the gate and the review run on a tree without the change. This is round-4 CR-01 again. The `git cherry` check catches it at the landing, but only after the gate and the review ran on the wrong tree.

Either way, step 8 ends `AWAITING_HUMAN_MERGE` on a missing check. The landing records are not written, T is not pushed, and the board does not move to `Ready for UAT`. The human, who is the merger under the default `delivery`, then merges a pull request whose head holds the engineer's commits but not the gate's observation, the `Review: pass` note or the landing note. That is the WR-03 symptom this round was meant to remove, on the default flow. No install case covers it: the `flow: pr` case (install.test.ts:13741) plants `grugops/ticket-to-pr-ABC-2` and pushes it before the salvage, so the first source always wins.
**Fix:** Record the pull request's branch when it is made, and read it back. Do not derive it from notes that were never meant for it. For example:
```markdown
- (Workflow 04 step 5) When you open the pull request from a fresh worktree, record an `observation` note in the task's
  folder, its body opening `pr-branch: <ID> <branch>`.
- (Workflow 05 step 8) Under `delivery.flow: pr` from a fresh worktree, `<branch>` is the branch the ticket's newest
  `pr-branch:` note names, else `grugops/ticket-to-pr-<ID>` when git has that branch, else the ticket's `working-branch:`
  note's branch when it is not `none` and `git rev-parse --verify -q refs/heads/<b>` exits `0`.
```
Also say in WF17 step 6 that an agent in a fresh worktree commits only on the branch the `worktree:` note names and never switches branch. Add an install case in which ticket ABC-9 is started after the salvage, gets `working-branch: none`, and has its pull request opened from the engineer's `<new-branch>`. Assert that the landing finds that pull request.

## Warnings

### WR-01: The Orchestrator's records commit takes whatever the returned agent left staged in its worktree

**File:** `agent-factory/workflows/17-task-claim.md:171`
**Issue:** The route stages `.grugops` with `git -C <worktree> add -- .grugops`, checks `git -C <worktree> diff --cached --quiet`, and then runs `git -C <worktree> commit` with no pathspec. `git commit` with no pathspec commits the whole index, not just what that `add` staged. An agent that returned with staged edits it never committed leaves them in the index. That includes the "agent returned and its task is still in `claimed/`" case in `## Keep capacity full`, a `problem-report:` return, and a role that ran `git add` and then stopped. Those edits are then committed under a `chore(queue)` message naming the task. Nobody verified them, and the next agent's `<start>` includes them, because "Make that commit before session start step 6 makes the ticket's next worktree".

Two things go wrong. Unverified edits enter the ticket's chain silently, which D-15's salvage rule avoids by never committing such edits onto a working branch. And if the commit lands after S, step 8's `git diff --name-only S T` check fails with no clear cause. The `diff --cached --quiet` check makes this worse, because it reads any staged path as "records to commit".
**Fix:** Limit the commit to the records, and refuse otherwise:
```markdown
Stage the records with `git -C <worktree> add -- .grugops`. When `git -C <worktree> diff --cached --name-only` prints a
path outside `.grugops/`, make no commit and name those paths to the human. Otherwise commit them with
`git -C <worktree> commit -- .grugops`, naming the task in the message.
```
Update the four-span pin in `flow-guidance-text.test.ts` and the route model in `install.test.ts:13178` and `:13849`. Add a case that leaves a staged non-record file in the worktree and asserts that no commit is made.

### WR-02: "Before the commit above" points back to the Orchestrator's later commit, not the landing's own commit

**File:** `agent-factory/workflows/05-pr-quality-gate.md:68`; `agent-factory/workflows/17-task-claim.md:65`
**Issue:** The landing-records paragraph reads, in order: "Commit them on the working branch, naming the ticket and S ... The Orchestrator commits those records through that agent's worktree, per Workflow 17 `## Commit`. Such a landing waits for that commit. For each note ... An empty output counts as a missing check above. Before the commit above, such a landing copies its own landing records into its worktree". The nearest commit before "the commit above" is "that commit", the Orchestrator's, which happens after the agent returns. Read that way, the sentence is trivially true and asks nothing of the landing. The landing then commits its landing records without its note and its `done/` release. T lacks both. Under `local-main` the merge goes through without them. The Orchestrator's after-return copy then commits them on the landing's branch, after the merge, where no step lands them. That is the T-49-91 residual this round removed. WF17:65 has the intended reading ("the landing copies its release into that worktree before that commit", meaning its own commit of the landing records), but WF05 is the text the landing role follows. The install case at `install.test.ts:13943-13945` runs the copy before the push only because the test is written in that order. It reads no sentence for the order.
**Fix:** Name the commit, and move the sentence next to it: "Commit them on the working branch, naming the ticket and S in the message. From a fresh worktree, first copy the landing's note and its `done/` file from the main checkout into the worktree, per Workflow 17 `## Commit`." Pin the order with `indexOf`, the same way `flow-guidance-text.test.ts` pins the cherry sentences.

### WR-03: The new rules read "the ticket's task folders" and "the ticket's `worktree:` notes", but no rule says which folders those are, and the note names no ticket

**File:** `agent-factory/workflows/17-task-claim.md:110`, `:113`, `:171`; `agent-factory/workflows/05-pr-quality-gate.md:66`; `install/install.test.ts:13414`, `:13933`
**Issue:** Three load-bearing rules depend on the set of a ticket's task folders:
- `<start>`, "the branch the newest `worktree:` note in the ticket's task folders names" (WF17:110).
- The step-8 check "For each branch `<b>` the ticket's `worktree:` notes name, `git cherry T <b>` ..." (WF05:66).
- The first-branch rule, "else its oldest `worktree:` note's" (WF05:66).

A subtask's folder is whatever its `ref:` line names (WF17:51-53). The `worktree:` note body is `worktree: .claude/worktrees/<name> <new-branch>` (WF17:113), with no ticket id. No sentence tells the Orchestrator or the landing role how to map a folder to a ticket. Round-4 IN-03 raised the missing id as an info item. It now decides correctness.

When the landing misses a folder, the `git cherry` loop never sees that branch, and the check passes with nothing to compare. That reopens the case CR-01 closed: a landing whose S lacks a commit of the ticket records `Ready for UAT`. When `<start>` misses the newest folder, the next agent starts from an older branch. Both install cases list the folders by hand: `[...worktreeFirsts("T3"), ...worktreeFirsts("T4")]` at :13414, and `["grugops/work/T3-1", "grugops/work/T4-1", prBranch]` at :13933. So no case shows the mapping can be derived from what the kit writes.
**Fix:** Put the ticket id and task in the note, and define the set by it:
```markdown
Record both in an `observation` note in the task's folder, its body opening
`worktree: <ID> <task> .claude/worktrees/<name> <new-branch>`. The ticket's `worktree:` notes are the notes in any folder
under `.grugops/context/` whose body opens `worktree: <ID> `, folder `<ID>-branch` excepted.
```
Make the install cases find the branches by scanning `.grugops/context/*/notes` for that opening, not from a hand-written list.

### WR-04: When the D-32 rule is off, the next agent of a ticket is not pointed at the chain's tip, so the ticket's D-32 commits are stranded and the landing is blocked

**File:** `agent-factory/workflows/17-task-claim.md:59`, `:85`, `:104`, `:110`; `agent-factory/workflows/05-pr-quality-gate.md:66`, `:68`; `agent-factory/workflows/04-ticket-to-pr.md:82`
**Issue:** `<start>` is read only "When step 4 calls for a fresh worktree" (WF17:108-110), and step 4 calls for one only "While a salvage note of this session names `main-checkout`" (WF17:104). In the next session with no such note, a ticket's agents work again on the ticket's working branch, `grugops/ticket-to-pr-<id>` per WF04:82, in the main checkout or a host worktree. But that ticket's commits and records from the D-32 session sit on the `grugops/work/...` chain. Under `flow: pr` the landing pushed T to the remote `grugops/ticket-to-pr-<id>` with `HEAD:<branch>`, and the local branch stayed at the old commit.

Then:
- A fix engineer after a human's pull-request comments commits on the stale local branch. Its `git push <remote> <branch>` (WF04:33) is rejected as non-fast-forward, and the kit forbids a force push.
- Step 8's `git cherry T <b>` check runs in every session, not only under D-32. It finds `+` lines for every chain branch the new T lacks and ends in a missing check.

So the ticket cannot move forward without a human rebuilding the branch by hand. Round-4 WR-01 (the rule ends with the session) is about the dead agent's edits. This is a separate effect of the 49-22 chain.
**Fix:** Make the working-branch rule independent of D-32: "When a ticket has a `worktree:` note, its next agent works on the newest note's branch, in a fresh worktree or after `git switch` to it." Or, when the rule turns off, fast-forward the local ticket branch to the chain tip with `git branch -f`. That moves a branch nobody has checked out and forces nothing on a remote, so a human should choose. Add a second-session step to the 49-22 install case that asserts the next agent's tree holds the chain tip.

### WR-05: Tasks of no ticket still start every agent from `HEAD`, and their records go to a branch no step lands

**File:** `agent-factory/workflows/17-task-claim.md:110`, `:166`, `:171`; `agent-factory/_commit-convention.md:46-47`
**Issue:** WF17:110 says "A task of no ticket starts from `HEAD`". The orchestrator role splits every request into queued subtasks (orchestrator.md:11, :32-33). A Workflow 02 run, for example, writes epics to `memory-bank/plans/epics/` and then promotes them on the board (WF02 steps 4-5). Under D-32 each of those agents gets its own branch at `HEAD`. So a later agent does not see an earlier agent's committed files. Notes are still visible, because `note.js` runs from the main checkout. This is round-4 CR-01's mechanism, and 49-22 closed it for tickets only.

The 49-23 route then commits each such agent's records on its own `<new-branch>` (WF17:171). No workflow pushes, merges or opens a pull request for that branch. That is round-4 WR-03's "branch that no step ever lands", which is still present for these tasks. The new §(a) sentence, "From a fresh worktree, they reach the working branch through that worktree first" (`_commit-convention.md:46-47`), and the Done condition, "its records were committed through that worktree" (WF17:166), are both true but leave out that those records never reach `target`.
**Fix:** Give a request with no ticket a working branch too, the `grugops/<workflow>-<id>` branch that §(a) already names. Let `<start>` read it the way it reads `grugops/ticket-to-pr-<id>`: "A task of no ticket starts from `grugops/<workflow>-<id>` when git has it, else from `HEAD`, and its `worktree:` notes chain the same way." Otherwise say in the Done condition that a task of no ticket leaves its records on its worktree branch, and name that branch to the human at the session's end.

### WR-06: Session compaction's checkpoint commit has no allowed route while the rule is on

**File:** `agent-factory/workflows/17-task-claim.md:140`, `:118`, `:171`; `agent-factory/_commit-convention.md:36-38`
**Issue:** Session compaction step 4 says: "checkpoint: commit queue and context state on the work branch per `## Commit` ... Run the branch guard first, and never commit to a protected branch." Under D-32 the main checkout of a solo user is on `main`, which is protected. §(a) forbids a commit there. The new sentence at `_commit-convention.md:36-38` says "never switch the main checkout's branch to meet this guard", and WF17:171 adds "Never switch the main checkout's branch while that rule is on." So the checkpoint can neither commit nor switch, and the text does not say to skip it.

The same holds for the Orchestrator's own writes outside any worktree agent's task folder, such as the `delivery-notice: shown` line in `memory-bank/60-progress.md` (WF17:118). An Orchestrator following step 4 literally has to break one of the two rules. The likely choice, `git switch -c` in the main checkout, is the one 49-23 forbids, and it moves a human's possible work in progress.
**Fix:** In Session compaction step 4, add: "While session start step 4 calls for a fresh worktree, make no checkpoint commit. The records stay on disk, and the main checkout's uncommitted copies are named to the human at the session's end, per `## Commit`." Pin the sentence.

## Info

### IN-01: Two assertion messages say "lacks" where the assertion checks that the commit is present

**File:** `install/install.test.ts:13385`, `:13659`
**Issue:** `expect(existsSync(join(t3Tree, "feature.txt")), "the gate's worktree lacks the engineer's commit (G-49-5)").toBe(true)`, and the same for T6. A failure would print a message that says the opposite of what failed.
**Fix:** Reword to "the gate's worktree holds the engineer's commit (G-49-5)".

### IN-02: No case derives `<start>` from the kit's order; each passes the start ref by hand

**File:** `install/install.test.ts:13382`, `:13886`, `:13898`
**Issue:** The 49-22 and 49-24 cases fill `<start>` with a literal (`"grugops/ticket-to-pr-ABC-2"`, `prBranch`). The pr case reads only T3's folder to find the "newest" note. The order (newest `worktree:` note, then the conventional branch, then the Architect's note) is pinned only as text in `flow-guidance-text.test.ts`. A case that applied the order would have exposed CR-01's second route, where the newest note's branch is stale.
**Fix:** Add a helper that applies the start sub-bullet's three sources in order to the fixture's notes and refs, and use its result as `startRef`.

### IN-03: The local-main case writes a `worktree:` note that does not match the kit's span

**File:** `install/install.test.ts:14029`
**Issue:** The body is the hand-written `"worktree: T5-1 grugops/work/T5-1"`. The kit's span is `worktree: .claude/worktrees/<name> <new-branch>`, and the other cases fill it through `worktreeLine`. The case does not depend on the body, but it spreads a second note format.
**Fix:** Use the same `worktreeSpans` filling as the other cases.

### IN-04: The route can commit a still-claimed queue file without its `claim.md`, and never copies `now-running.md`

**File:** `agent-factory/workflows/17-task-claim.md:171`; `install/install.test.ts:13237`
**Issue:** "Copy the task's queue file" copies `claimed/<task>/<task>.md` when the agent returned without `done`. The WR-04 case pins exactly that (`[".grugops/queue/claimed/T2/T2.md"]`), but `claim.md` is never copied. If such a commit reaches `target`, the sweep finds a claim directory with no recorded origin. `.grugops/queue/now-running.md` (claim.ts:1458) is never copied, so a landed branch carries the start branch's copy, which is stale. That contradicts the Done condition's "`now-running.md` shows only running work" on `target`.
**Fix:** Copy only `done/` queue files, and leave a still-claimed task's records for the next return. Also say whether `now-running.md` is copied or excluded from the route.

---

_Reviewed: 2026-12-19T20:54:48Z_
_Reviewer: Claude (gsd-code-reviewer)_
_Depth: standard_
