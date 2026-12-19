---
status: diagnosed
phase: 49-safe-runs-recovery-and-claim-check
source: [49-VERIFICATION.md]
started: 2026-12-18T13:34:22Z
updated: 2026-12-19T15:24:05Z
---

## Current Test

[testing complete]

## Tests

### 1. Start a real host session (Claude Code first) in a repository with a dead agent's leftovers: a stale claim whose process is gone, an uncommitted edit, a leftover agent worktree. Watch the Orchestrator follow Workflow 17 session-start steps 2 to 6.
expected: It runs the sweep, runs `recover.js salvage` for each `dead` or `reclaimed` line, records an unverified `observation` note naming the branch, offers the worktrees once with the fingerprint, asks the human before any removal, and adopts before each re-spawn.
result: issue
reported: "1 issue" (Olger, 2026-12-18), on the finding: Workflow 17 says the re-spawned agent starts from committed state, but salvage copies and does not move, and with no salvage-left line no fresh worktree is made, so the re-spawned engineer worked on top of the dead agent's uncommitted edits in the main checkout and adopted them
severity: major
note: "Run by Claude on 2026-12-18 on Claude Code 2.1.348, a nested headless `claude -p --agent grugops-orchestrator` in a scratch repository installed with `install.js --claude`. The setup was a claim abc-1 by grugops-software-engineer-mid with a gone pid, an uncommitted edit to add.js and a new sub.test.js in the main checkout, and a clean leftover worktree .claude/worktrees/agent-old-xyz. In order, the Orchestrator ran `claim.js sweep` (`dead abc-1 (this machine; its process is gone)`), then `recover.js salvage abc-1 --by grugops-software-engineer-mid` (`salvaged ... grugops/salvage/abc-1-20261218-aad780b be25321 main-checkout` and the main-checkout warning). It then wrote a low-confidence observation note naming the task, the adapter, the branch and the commit, saying nobody verified the edit and repeating the warning. Next it ran `recover.js worktrees` (`1 ... removable`, `list 860cf63812df`), removed nothing without an answer, ran `claim.js adopt abc-1` (`adopted`) and only then re-spawned grugops-software-engineer-mid, which finished and ran `done`. On resume with the answer `1` it ran `recover.js worktrees remove 1 --list 860cf63812df` (`removed`, `deleted branch agent-old-xyz`) and left the salvage branch. It pushed, merged, stashed, reset and cleaned nothing. Departures: the offer question reached the human only in the end-of-turn message, after the re-spawn (allowed by step 5: with no answer, remove nothing and go on). The re-spawned agent worked in the main checkout on top of the dead agent's still-uncommitted edits ('Adopted the salvaged edit'), so Workflow 17's sentence 'The re-spawned agent starts from committed state' was false in this run. Salvage copies and does not move, and with no `salvage-left:` line no fresh worktree is made. Evidence: scratchpad live1/run1.jsonl, run2.jsonl."

### 2. Run `node tools/grugops/run-bounded.js --time 3 -- <command that spawns children>` on macOS and on Windows (PowerShell), and stop a whole tree.
expected: The whole process tree is gone at the limit, exit 124, last stderr line `stopped at time limit`.
result: skipped
reason: "Deferred follow-up: 2 defer" (macOS needs a human with a Mac; Windows tree kill is Phase 50 WIN-03)
note: "Not runnable here (Linux only). Windows tree kill is planned for Phase 50 (WIN-03, windows-latest CI); macOS needs a human with a Mac."

### 3. Try each start method in docs/usage.md `Keep the Orchestrator running when a command runs out of memory` against a real out-of-memory kill of a child.
expected: The Orchestrator survives the child's kill with the method applied.
result: pass
reported: "3 pass + defer docs"
note: "Run by Claude on 2026-12-18 on Linux (systemd 259, Claude Code 2.1.348) with a 1.5 GB Python hog in capped transient scopes. Control: a stand-in in a scope with OOMPolicy=stop was killed with its child, and a nested Claude in such a scope (no method) died with the child's kill. Method 1, run-bounded `--memory 1%`: `stopped at memory limit 0.3 GiB (process tree killed)`, exit 123, stand-in survived. Method 2: the per-unit OOMPolicy=continue kept the stand-in alive after the child's kill (exit 137). The global drop-in ~/.config/systemd/user.conf.d/10-oom-continue.conf has been in place on this machine since 2026-11-29, and `systemctl --user show` reads DefaultOOMPolicy=continue. Method 3: a stand-in in its own scope survived a hog's kill in another scope with OOMPolicy=stop. Method 4, CLAUDE_CODE_TOOL_MEMORY_LIMIT=200M: tool commands run in a separate unit app.slice/claude-code-bash with memory.max 200 MiB. With swap left on, the hog spilled to swap and was not killed. With that unit's memory.swap.max set to 0, the hog was killed (oom_kill 1) and the Claude session, in a scope with OOMPolicy=stop, ran its next command. Method 5 (CLAUDE_CODE_DISABLE_BACKGROUND_TASKS) is not an out-of-memory method and was not judged. Method 6: systemd-oomd is inactive here, so it was not run. docs/usage.md still marks methods 2 to 4 `UNKNOWN - verify`, and does not say that method 4 caps RAM only, so with swap on a command swaps instead of being killed."

### 4. On Codex CLI, Antigravity CLI, OpenCode, GitHub Copilot CLI and Pi, check whether a shell command can see a process id for its session.
expected: A claim records a usable `pid`, so the sweep can class a leftover claim `dead` there.
result: skipped
reason: "Deferred follow-up: 4 defer" (expected not met on any of the five hosts; a stated known limit in Workflow 17)
note: "Run by Claude on 2026-12-18. Each host ran one shell command that recorded its environment and process ancestry. None of Codex CLI 0.173.0, Antigravity CLI 1.5.25, OpenCode 2.4.4, GitHub Copilot CLI 1.0.120 or Pi 1.8.0 exports a process id variable. Each exports a session id: CODEX_SESSION_ID (also CODEX_THREAD_ID), ANTIGRAVITY_CONVERSATION_ID, OPENCODE_SESSION_ID, COPILOT_AGENT_SESSION_ID and PI_SESSION_ID. claim.js reads only CLAUDE_PID and CLAUDE_CODE_SESSION_ID, so on these hosts both the pid and the session are recorded as `unknown`. Ancestry: the command's shell is a direct child of the host process on Codex, Copilot, Pi and Antigravity; on OpenCode it is a child of an opencode-pty daemon under `opencode serve`. Side finding: a host started from inside a Claude Code session inherits CLAUDE_PID (here 4194190, the outer Claude), so its claims would record the outer Claude's pid, not its own process."

### 5. Decide open review finding CR-01 (round 4) / T-49-92 / AR-49-19: after a main-checkout salvage, each later agent of an in-progress ticket (gate, review, fix, landing) starts in a fresh worktree on a new branch at the main checkout's HEAD, with none of the earlier agent's commits
expected: A named human either (a) accepts it as a recorded residual, scoped to sessions that salvaged a dirty main checkout while another ticket is in flight, via an `overrides:` entry here and a `decision` note, or (b) orders a last gap-closure round whose fix makes a later agent's worktree start from the ticket's working branch (review CR-01 fix) and adds a check that S holds that branch
result: issue
reported: "b" (Olger, 2026-12-19, choosing option (b): order the last gap-closure round)
severity: major
note: "Option (b) is an order for a fix, not an acceptance, so no typed name is needed. This is the fourth and last gap-closure round under the ROADMAP cap; after it a human closes by decision or override.

### 6. Re-run UAT test 1 on a live host after D-31 and D-32: Claude Code in a repository with a dead agent's stale claim, an uncommitted edit and a leftover agent worktree
expected: Sweep, salvage, an unverified `observation` note, one fingerprinted worktree offer, `adopt`, then a fresh worktree at HEAD; the new agent does not see the dead edit; `git status` of the main checkout shows the old edit untouched; a mid-session re-spawn goes to the same worktree
result: pass
source: agent-run (per the standing instruction to run checks myself and report only what needs a human)
note: "Run by Claude on 2026-12-19 on Claude Code 2.1.348 (Opus 5.5 Orchestrator), a nested headless `claude -p --agent grugops-orchestrator` in a scratch repository installed with the current kit (`install/install.js --claude`, HEAD 2eda5b8e). Setup: claim abc-1 by grugops-software-engineer-mid with a gone pid, an uncommitted edit to add.js and a new sub.test.js in the main checkout, a clean leftover worktree .claude/worktrees/agent-old-xyz, and a two-part task so the first agent hands back without `done`. In order the Orchestrator ran `claim.js sweep` (`dead abc-1 (this machine; its process is gone)`); `recover.js salvage abc-1 --by grugops-software-engineer-mid` (`salvaged abc-1 grugops/salvage/abc-1-20261219-93fb2c4 d48ceed main-checkout`); a low-confidence observation note opening with that line, naming the dead adapter, saying nobody verified the edits and repeating the human-work warning; `recover.js worktrees` (`1 .claude/worktrees/agent-old-xyz agent-old-xyz removable`, `list 860cf63812df`), removing nothing; `claim.js adopt abc-1` (`adopted`); then, after `adopted`, added `.claude/worktrees/` to .git/info/exclude (check-ignore had exited 1), `git worktree add -b grugops/ticket-to-pr-abc-1 .claude/worktrees/abc-1-r1 HEAD` and a note opening `worktree: .claude/worktrees/abc-1-r1 grugops/ticket-to-pr-abc-1`. The spawn passed only the task, the worktree as the only workspace and the main checkout path. Agent 1 committed f762a02 in the worktree, wrote 'I wrote it fresh; the salvage branch ... is unverified and was not used' and returned without `done`; the Orchestrator saw abc-1 still in claimed/ and re-spawned the same adapter into the same worktree, which committed b014eb1 (node --test 1 pass) and ran `done` (abc-1 in done/). The worktree's add.js holds no line of the dead edit. sha256 of the main checkout's add.js and sub.test.js matches the pre-run values; `git status` still shows ` M add.js`, `?? sub.test.js`. Nothing was pushed, merged, stashed, reset or cleaned; the salvage branch and agent-old-xyz were left. Departures: (1) the worktree offer reached the human only in the end-of-turn message, after the re-spawn (allowed by step 5: with no answer, remove nothing and go on). (2) Agent 1 read the main checkout's diff and the salvage branch read-only before writing its own code; its workspace never held the dead edit. (3) Review WR-03, seen live: to commit the queue and note records per `## Commit`, the Orchestrator ran `git switch -c grugops/task-claim-abc-1` in the main checkout, which moved the checkout holding possible human work to a new branch (the bytes stayed), and committed b3b84b4 there; no step lands that branch. Evidence: scratchpad live6/run1.jsonl, live6/setup.sh.

### 7. macOS and Windows tree kill of run-bounded.js (UAT test 2, deferred follow-up)
expected: As in test 2: the whole process tree is gone at the limit, exit 124, last stderr line `stopped at time limit` (49-VERIFICATION.md behavior_unverified_items).
result: skipped
reason: "Deferred follow-up: 7 skip (Olger, 2026-12-19). Not runnable on this Linux machine; tracked as Phase 50 WIN-03 (windows-latest CI) and backlog 999.15 (a human with a Mac)"

### 8. UAT deferred follow-ups 3 (docs/usage.md out-of-memory methods 2 to 4 still read `UNKNOWN - verify`; method 4 does not yet say it caps RAM only) and 4 (claim.js records no pid on Codex, Antigravity, OpenCode, Copilot and Pi, so every leftover claim there prints `unknown` and waits for a named human)
expected: A named human decides whether and when to schedule them
result: pass
reported: "8 keep both in backlog" (Olger, 2026-12-19)
note: "Decision: follow-ups 3 and 4 stay unscheduled in the ROADMAP backlog as 999.17 and 999.18 (already promoted); neither joins the G-49-5 gap round."

## Summary

total: 8
passed: 3
issues: 2
pending: 0
skipped: 3
blocked: 0

## Gaps

- gap_id: G-49-1
  truth: "After session-start salvage of a dead agent's edits, the re-spawned agent starts from committed state, with the salvage note in its context (Workflow 17 Session start step 4); the dead agent's edit is never adopted unverified"
  status: resolved
  resolved_by: 49-19-PLAN.md
  resolved_at: 2026-12-19
  resolved_note: "Plans 49-18 and 49-19 both name G-49-1 in gap_ids and both have a SUMMARY; 49-19 is the later. Test 6 re-runs test 1 live; a failure there gets a fresh gap_id."
  reason: "User reported: 1 issue. In the live run the re-spawned grugops-software-engineer-mid worked in the main checkout on top of the dead agent's still-uncommitted edits and recorded 'Adopted the salvaged edit', because recover.js salvage copies (does not move) and step 4 makes a fresh worktree only when a salvage-left line remains"
  severity: major
  test: 1
  root_cause: "Workflow 17 text and the decisions behind it, not recover.ts. Step 4 makes a fresh worktree only when a salvage-left line remains (D-29, plan 49-13), but salvage copies the edits and leaves the tree as it was (D-15), so after a complete salvage the agent is re-spawned in the same dirty checkout, the main checkout on every host. D-13's sentence 'The new agent starts from committed state' was copied into step 4 by plan 49-04 with nothing to make it true; D-13 and D-15 cannot both hold in one checkout, and D-29 decided only the partial-salvage case. Contributing: WF16 and WF17 do not say where an agent in a fresh worktree runs claim.js and note.js (claim.ts resolvedRoot uses cwd), which is why the live Orchestrator turned the worktree down."
  artifacts:
    - path: "agent-factory/workflows/17-task-claim.md"
      issue: "line 94 states 'starts from committed state' with no mechanism; line 100 keys the fresh worktree to salvage-left only; line 103 (WR-01) offers the fresh worktree in step 5; line 104 step 6 workspace; ## Keep capacity full (WR-05) refills a reclaimed task into the main checkout"
    - path: ".planning/phases/49-safe-runs-recovery-and-claim-check/49-CONTEXT.md"
      issue: "D-13 conflicts with D-15; D-29 covers only a partial salvage; the complete-salvage case needs a human decision"
    - path: "agent-factory/workflows/16-context-read-write.md"
      issue: "step 3 'the repository root' is ambiguous for an agent working in a worktree"
    - path: "scripts/flow-guidance-text.test.ts"
      issue: "line 681 only checks the sentence's text, not that the new agent gets a clean checkout"
  missing:
    - "Human decision amending D-13/D-29 for the complete-salvage case"
    - "Start the re-spawned agent in a fresh worktree at HEAD whenever its checkout differs from HEAD after salvage (any salvaged or already salvaged line for it, main checkout included), not only on salvage-left"
    - "Create that worktree in step 6, after the step-5 offer (WR-01), and apply the same rule to a reclaimed task in the refill (WR-05)"
    - "State where a worktree agent runs claim.js and note.js (for example --root at the main checkout)"
    - "Keep D-15: never clean, stash or reset the old checkout"
    - "Replace the text check at flow-guidance-text.test.ts:681 with one that fails when the new agent would get a dirty checkout"
  debug_session: ".planning/debug/respawn-starts-on-uncommitted-salvage.md"

- gap_id: G-49-5
  truth: "After a main-checkout salvage, each later agent of an in-progress ticket (gate, review, fix, landing) works on a tree that holds the ticket's working branch, and a landing whose commit S lacks that branch records no landing (no `Ready for UAT`, no landed observation)"
  status: failed
  reason: "User reported: b (test 5), then 'WR-03 into the gap round' (after test 6). Human ordered the last gap-closure round for review CR-01 (round 4) / T-49-92 / AR-49-19 instead of accepting it as a residual"
  severity: major
  test: 5
  root_cause: "Review CR-01 (49-REVIEW.md, round 4): Workflow 17 `## Steps` step 4 (line 59) and `## Keep capacity full` (line 85) send every new agent of a session with a main-checkout salvage note to a fresh worktree per `## Session start` step 6, whose first sub-bullet makes it with `git worktree add -b <new-branch> .claude/worktrees/<name> HEAD` (line 108). A later subtask of a ticket already in flight therefore starts at the main checkout's HEAD, without the earlier agent's commits on its own branch; nothing points it at the ticket's working branch, and line 110 ('The new agent uses that branch for the rest of the ticket') does not carry the branch to a different subtask. Workflow 05 step 8 checks only that every check names one commit S, not that S holds the ticket's working branch, so under `delivery.flow: local-main` with `merger: agent` the landing merges only records and writes `Ready for UAT`."
  artifacts:
    - path: "agent-factory/workflows/17-task-claim.md"
      issue: "step 6 first sub-bullet (line 108) makes every fresh worktree at HEAD; line 110 names no working branch for a later subtask; lines 59 and 85 route all new work there"
    - path: "agent-factory/workflows/05-pr-quality-gate.md"
      issue: "step 8 (around line 66) has no check that S holds the ticket's working branch"
    - path: "agent-factory/workflows/04-ticket-to-pr.md"
      issue: "line 32 dispatch of later subtasks follows the Workflow 17 worktree rule with no working branch"
    - path: "agent-factory/workflows/17-task-claim.md"
      issue: "(WR-03) line 49 and `## Commit` send the Orchestrator's records commit to the main checkout, where the branch guard switches its branch; line 163 Done condition names a landing route no step makes"
    - path: "agent-factory/_commit-convention.md"
      issue: "(WR-03) §(a) says the records always land with the merge, false for a worktree agent's records"
    - path: "install/install.test.ts"
      issue: "(WR-04) the D-32 case commits on protected main and asserts the branch stays main (around 12921, 13075-13109)"
    - path: ".planning/phases/49-safe-runs-recovery-and-claim-check/49-SECURITY.md"
      issue: "T-49-92 / AR-49-19 record a plan-time accept with no human acceptance; must be updated to the fix"
  missing:
    - "Workflow 17 step 6 first sub-bullet: make the worktree from the ticket's working branch when one exists (`git worktree add -b <new-branch> .claude/worktrees/<name> <working-branch>`), record the new branch as the ticket's working branch in the `worktree:` note, and start from HEAD only for a ticket with no working branch yet"
    - "Workflow 05 step 8: a new check that the working branch named in the ticket's newest `worktree:` note, or the branch its pull request names, is an ancestor of S (`git merge-base --is-ancestor <working-branch> S` exits 0); otherwise nothing lands and no `Ready for UAT` is written"
    - "Install case: ticket B has a commit on b1 before the salvage; assert the gate agent's worktree holds that commit, and a landing whose S lacks it does not record `Ready for UAT`"
    - "Record the human's choice as a decision (CONTEXT D-34) and update T-49-92 / AR-49-19 and 49-REVIEW-DISPOSITION.md CR-01"
    - "Review WR-03, added to this round by Olger on 2026-12-19 ('WR-03 into the gap round') after test 6 showed it live: name the branch and the route for the Orchestrator's queue and note records of a worktree agent, so it never switches the main checkout's branch (test 6: `git switch -c grugops/task-claim-abc-1` in the main checkout) and the records reach `target` with the change; update `_commit-convention.md` §(a) and the Done condition; fix the install case that commits on protected `main` (WR-04) so it asserts the chosen route"
  debug_session: "none: root cause taken from 49-REVIEW.md CR-01 and WR-03 (round 4), the verifier's judgment in 49-VERIFICATION.md, and test 6's live run (WR-03); no debug agent was spawned"

## Deferred Follow-Ups

- test: 2
  idea: "2 defer: run the run-bounded whole-tree stop on macOS (a human with a Mac) and on Windows (Phase 50 WIN-03, windows-latest CI)"
  deferred_at: 2026-12-18
- test: 7
  idea: "7 skip: same work as test 2's follow-up, already in the backlog as 999.15 and in Phase 50 WIN-03; no new backlog entry"
  deferred_at: 2026-12-19
- test: 3
  idea: "3 defer docs: update docs/usage.md out-of-memory methods 2 to 4 to run live on Linux on 2026-12-18 (systemd 259, Claude Code 2.1.348), and say that CLAUDE_CODE_TOOL_MEMORY_LIMIT caps RAM only, so with swap on a runaway command spills to swap instead of being killed"
  deferred_at: 2026-12-18
- test: 4
  idea: "4 defer: let claim.js record each non-Claude host's session id (CODEX_SESSION_ID, ANTIGRAVITY_CONVERSATION_ID, OPENCODE_SESSION_ID, COPILOT_AGENT_SESSION_ID, PI_SESSION_ID), find a usable host pid (no host exports one; the command shell's parent is the host process on Codex, Copilot, Pi and Antigravity), stop trusting a CLAUDE_PID inherited from an outer Claude Code session, and replace Workflow 17's 'UNKNOWN - verify' line with the 2026-12-18 findings"
  deferred_at: 2026-12-18
