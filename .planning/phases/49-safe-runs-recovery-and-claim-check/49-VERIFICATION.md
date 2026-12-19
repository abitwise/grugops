---
phase: 49-safe-runs-recovery-and-claim-check
verified: 2026-12-19T14:30:00Z
status: human_needed
score: 20/21 must-haves verified
covered_files:
  - ".planning/phases/49-safe-runs-recovery-and-claim-check/49-01-PLAN.md"
  - ".planning/phases/49-safe-runs-recovery-and-claim-check/49-01-SUMMARY.md"
  - ".planning/phases/49-safe-runs-recovery-and-claim-check/49-02-PLAN.md"
  - ".planning/phases/49-safe-runs-recovery-and-claim-check/49-02-SUMMARY.md"
  - ".planning/phases/49-safe-runs-recovery-and-claim-check/49-03-PLAN.md"
  - ".planning/phases/49-safe-runs-recovery-and-claim-check/49-03-SUMMARY.md"
  - ".planning/phases/49-safe-runs-recovery-and-claim-check/49-04-PLAN.md"
  - ".planning/phases/49-safe-runs-recovery-and-claim-check/49-04-SUMMARY.md"
  - ".planning/phases/49-safe-runs-recovery-and-claim-check/49-05-PLAN.md"
  - ".planning/phases/49-safe-runs-recovery-and-claim-check/49-05-SUMMARY.md"
  - ".planning/phases/49-safe-runs-recovery-and-claim-check/49-06-PLAN.md"
  - ".planning/phases/49-safe-runs-recovery-and-claim-check/49-06-SUMMARY.md"
  - ".planning/phases/49-safe-runs-recovery-and-claim-check/49-07-PLAN.md"
  - ".planning/phases/49-safe-runs-recovery-and-claim-check/49-07-SUMMARY.md"
  - ".planning/phases/49-safe-runs-recovery-and-claim-check/49-08-PLAN.md"
  - ".planning/phases/49-safe-runs-recovery-and-claim-check/49-08-SUMMARY.md"
  - ".planning/phases/49-safe-runs-recovery-and-claim-check/49-09-PLAN.md"
  - ".planning/phases/49-safe-runs-recovery-and-claim-check/49-09-SUMMARY.md"
  - ".planning/phases/49-safe-runs-recovery-and-claim-check/49-10-PLAN.md"
  - ".planning/phases/49-safe-runs-recovery-and-claim-check/49-10-SUMMARY.md"
  - ".planning/phases/49-safe-runs-recovery-and-claim-check/49-11-PLAN.md"
  - ".planning/phases/49-safe-runs-recovery-and-claim-check/49-11-SUMMARY.md"
  - ".planning/phases/49-safe-runs-recovery-and-claim-check/49-12-PLAN.md"
  - ".planning/phases/49-safe-runs-recovery-and-claim-check/49-12-SUMMARY.md"
  - ".planning/phases/49-safe-runs-recovery-and-claim-check/49-13-PLAN.md"
  - ".planning/phases/49-safe-runs-recovery-and-claim-check/49-13-SUMMARY.md"
  - ".planning/phases/49-safe-runs-recovery-and-claim-check/49-14-PLAN.md"
  - ".planning/phases/49-safe-runs-recovery-and-claim-check/49-14-SUMMARY.md"
  - ".planning/phases/49-safe-runs-recovery-and-claim-check/49-15-PLAN.md"
  - ".planning/phases/49-safe-runs-recovery-and-claim-check/49-15-SUMMARY.md"
  - ".planning/phases/49-safe-runs-recovery-and-claim-check/49-16-PLAN.md"
  - ".planning/phases/49-safe-runs-recovery-and-claim-check/49-16-SUMMARY.md"
  - ".planning/phases/49-safe-runs-recovery-and-claim-check/49-17-PLAN.md"
  - ".planning/phases/49-safe-runs-recovery-and-claim-check/49-17-SUMMARY.md"
  - ".planning/phases/49-safe-runs-recovery-and-claim-check/49-18-PLAN.md"
  - ".planning/phases/49-safe-runs-recovery-and-claim-check/49-18-SUMMARY.md"
  - ".planning/phases/49-safe-runs-recovery-and-claim-check/49-19-PLAN.md"
  - ".planning/phases/49-safe-runs-recovery-and-claim-check/49-19-SUMMARY.md"
  - ".planning/phases/49-safe-runs-recovery-and-claim-check/49-20-PLAN.md"
  - ".planning/phases/49-safe-runs-recovery-and-claim-check/49-20-SUMMARY.md"
  - ".planning/phases/49-safe-runs-recovery-and-claim-check/49-21-PLAN.md"
  - ".planning/phases/49-safe-runs-recovery-and-claim-check/49-21-SUMMARY.md"
  - "README.md"
  - "agent-factory/roles/_role-switch-protocol.md"
  - "agent-factory/workflows/04-ticket-to-pr.md"
  - "agent-factory/workflows/05-pr-quality-gate.md"
  - "agent-factory/workflows/16-context-read-write.md"
  - "agent-factory/workflows/17-task-claim.md"
  - "docs/audit/29-style-dispositions/49-18.md"
  - "docs/audit/29-style-dispositions/49-19.md"
  - "docs/audit/29-style-dispositions/49-20.md"
  - "docs/audit/29-style-dispositions/49-21.md"
  - "docs/usage.md"
  - "install/host-tools.ts"
  - "install/install.test.ts"
  - "install/install.ts"
  - "scripts/bounded-run-model.ts"
  - "scripts/claim.ts"
  - "scripts/flow-guidance-text.test.ts"
  - "scripts/recover-model.ts"
  - "scripts/runnable-ref/claim.ts"
  - "scripts/runnable-ref/recover.test.ts"
  - "scripts/runnable-ref/recover.ts"
  - "scripts/runnable-ref/run-bounded.js"
  - "scripts/runnable-ref/run-bounded.ts"
  - "scripts/runnable-ref/state-check.ts"
  - "scripts/tier-kit-text.test.ts"
covered_digest: "v4:sha256:7fd05d723a20425bd12e8ae08ca1342dc24b5dc1ca5365a2616e5aca22609ac9"
behavior_unverified: 1
overrides_applied: 0
re_verification:
  previous_status: gaps_found
  previous_score: 18/19
  gaps_closed:
    - "Round-3 CR-01: a mid-session re-spawn through `## Keep capacity full` now works in the folder the task's newest `worktree:` note names, when one exists (49-20, line 86 of Workflow 17; pinned in flow-guidance-text.test.ts:496; the 49-18 install case reads the note back)"
    - "Round-3 WR-01 (as chosen in D-32): while a salvage note of this session names `main-checkout`, every new agent of the session starts in a fresh worktree (49-20). See open finding CR-01 (round 4) for the cost of that choice"
    - "Round-3 WR-02, WR-03, WR-04, WR-05, WR-06 (49-20, 49-21): hold named to a human each time, `three or more`, ignore check before `git worktree add`, commit of a worktree agent's records, behaviour test of the hold"
  gaps_remaining: []
  regressions: []
behavior_unverified_items:
  - truth: "A probe run through run-bounded.js is stopped with its whole process tree at the wall-clock limit on macOS and on Windows (ROADMAP success criterion 1; BOUND-01)"
    test: "Run `node tools/grugops/run-bounded.js --time 3 -- <command that spawns children>` on a Mac and in Windows PowerShell"
    expected: "Whole tree gone at 3 s, exit 124, last stderr line `stopped at time limit 3 s (process tree killed)`"
    why_human: "The code has a macOS/POSIX process-group path and a Windows `taskkill /PID <pid> /T /F` path (run-bounded.ts:651, :662), but only Linux was run. UAT test 2 was skipped; Windows tree-kill proof is Phase 50 WIN-03"
human_verification:
  - test: "Decide open review finding CR-01 (round 4) / T-49-92 / AR-49-19: after a main-checkout salvage, each later agent of an in-progress ticket (gate, review, fix, landing) starts in a fresh worktree on a new branch at the main checkout's HEAD, with none of the earlier agent's commits"
    expected: "A named human either (a) accepts it as a recorded residual, scoped to sessions that salvaged a dirty main checkout while another ticket is in flight, via an `overrides:` entry here and a `decision` note, or (b) orders a last gap-closure round whose fix makes a later agent's worktree start from the ticket's working branch (review CR-01 fix) and adds a check that S holds that branch"
    why_human: "No human acceptance of T-49-92 is recorded (49-SECURITY.md AR-49-19: `plan-time disposition accept; no separate human acceptance recorded`). The choice trades D-32 (the human's own pick, `Worktree for all`) against ticket continuity, so it is a decision, not a defect an agent may close alone. Gap-closure cap: rounds 1, 2 and 3 are spent (49-08 to 49-17, 49-18 to 49-19, 49-20 to 49-21); one round is left, after which a human closes by decision or override"
  - test: "Re-run UAT test 1 on a live host after D-31 and D-32: Claude Code in a repository with a dead agent's stale claim, an uncommitted edit and a leftover agent worktree"
    expected: "Sweep, salvage, an unverified `observation` note, one fingerprinted worktree offer, `adopt`, then a fresh worktree at HEAD; the new agent does not see the dead edit; `git status` of the main checkout shows the old edit untouched; a mid-session re-spawn goes to the same worktree"
    why_human: "Whether a live host model reads and follows the new Workflow 17 text is `UNKNOWN - verify`. Tests and my own scratch run prove the programs and the text only. 49-UAT.md is untouched; its test 1 result (issue, G-49-1) stands as the human's record"
  - test: "macOS and Windows tree kill of run-bounded.js (UAT test 2, deferred follow-up)"
    expected: "See behavior_unverified_items"
    why_human: "Needs a Mac and a Windows host"
  - test: "UAT deferred follow-ups 3 (docs/usage.md out-of-memory methods 2 to 4 still read `UNKNOWN - verify`; method 4 does not yet say it caps RAM only) and 4 (claim.js records no pid on Codex, Antigravity, OpenCode, Copilot and Pi, so every leftover claim there prints `unknown` and waits for a named human)"
    expected: "A named human decides whether and when to schedule them"
    why_human: "Recorded deferrals in 49-UAT.md; BOUND-04 and RECOV-01 hold as worded either way (docs mark each method `UNKNOWN - verify`; an unknown claim is reported to a human and never reclaimed)"
---

# Phase 49: Safe runs, recovery and claim check Verification Report

**Phase Goal:** An agent's probe or stress run cannot take down the Orchestrator, what a dead agent leaves behind is reported and salvaged and never silently deleted or adopted, and a role note that skipped the queue shows up in a report
**Verified:** 2026-12-19T14:30:00Z
**Status:** human_needed
**Re-verification:** Yes, after gap-closure plans 49-20 and 49-21 (round-3 review, D-32, D-33). The earlier 2026-12-18 report (`gaps_found`, 18/19) is superseded; it is in git history.

## Summary

All 11 requirement IDs are met in the code and kit text, and no must-have of any plan is failed. The one gap the last report named (round-3 CR-01, the mid-session re-spawn with no workspace) is closed.

The fresh round-4 code review (`49-REVIEW.md`, `issues_found`: 1 critical, 7 warnings, 4 info, all 12 open in `49-REVIEW-DISPOSITION.md`) is not green, and I did not absorb it. I judged its critical finding against the text.

### Judgment on review CR-01 (round 4)

**Is it real? Yes.** I read all of `17-task-claim.md`, Workflow 04 steps 4, 5 and 16 and Workflow 05 steps 6 to 8.

- `## Steps` step 4 (line 59) sends every new agent to a fresh worktree "per `## Session start` step 6 and its sub-bullets" while step 4 of session start is in force. Step 6's first sub-bullet makes it with `git worktree add -b <new-branch> .claude/worktrees/<name> HEAD`, "with a branch and a folder that do not exist yet".
- The engineer's commits therefore sit on its own new branch, in its own worktree. The gate, review, fix and landing subtasks each get another new branch at the main checkout's HEAD, which does not hold those commits. Git itself would refuse to check the engineer's branch out a second time while its worktree exists.
- The only text that points a later agent at an earlier agent's branch is line 86, and that covers the re-spawn of the same task. Line 110's "The new agent uses that branch for the rest of the ticket" is ambiguous and, read with line 108's rule of a branch that does not exist yet, does not carry the branch to a different subtask.
- Workflow 05 step 8 checks that every check names one commit S, not that S holds the ticket's branch. So the reviewer's chain (gate and review run on a tree without the change; under `delivery.flow: local-main` with `merger: agent` the landing merges only records and writes `Ready for UAT`) follows from the text. I did not run it; it needs a live model.

**Does it block RECOV-02 or RECOV-03, or the phase goal as written? No.**

- RECOV-02 asks that a dead agent's edit be recorded as an unverified `observation` note, moved to a salvage branch, never discarded and never adopted as verified. CR-01 does not touch that. It makes adoption of the dead edit less likely, not more. I ran `claim.js sweep` and `recover.js salvage` on a scratch repository (below): the salvage branch was made, `git status` kept the edit and the untracked file, nothing was deleted.
- RECOV-03 (listing, refusing, deleting nothing unasked) is untouched.
- The goal says what a dead agent *leaves behind* is reported, salvaged, never silently deleted or adopted. CR-01 is about what happens to *other, live* tickets once the Orchestrator has adopted the D-32 safeguard. No must-have of 49-18, 49-19, 49-20 or 49-21 says a later agent of a ticket sees the ticket's change, so no truth is falsified.
- Reach is narrow: only a session that salvaged a dirty main checkout (the rule is keyed to a salvage note naming `main-checkout`) while another ticket is in flight. Under the default `delivery` (`flow: pr`, `merger: human`) the worst result is wrong evidence on a pull request a human still merges; the false `Ready for UAT` record needs an opt-in `local-main` plus `merger: agent`.

**But it is not noise either.** It is a defect that Phase 49's own D-32 introduced, it touches the project's "never fake a gate, the trace is the proof" rule on one path, no test covers a multi-agent ticket across the salvage rule, and the security record carries it as an unaccepted residual (T-49-92, AR-49-19, `no separate human acceptance recorded`). It must not be buried in a `passed` verdict, so I raise it as the first human decision below and set `status: human_needed`. If the named human treats trace honesty on that path as part of the goal, the status becomes `gaps_found` and one last gap round (the review's two-line fix plus one install case) fits the cap. That is a human call; I do not make it by stretching RECOV-02.

Review WR-01 to WR-07 and IN-01 to IN-04 are real kit-text weaknesses in the D-32 and D-33 additions (the rule ends with the session; board, ticket file and trace render split across worktrees; the Orchestrator's commit goes to a protected or unlanded branch; the install case commits on protected `main` and asserts it; the D-32 test models the rule per folder; the "waits" sentence contradicts the missing-check rule; any `decision` note resets the hold count). None is a requirement failure. They are warnings and stay open in the disposition. WR-03 and WR-04 together mean the records of a worktree agent have no route to `target`; that should be settled before Phase 51 relies on landing.

## Goal Achievement

### Observable Truths

| #  | Truth | Status | Evidence |
| -- | ----- | ------ | -------- |
| 1a | A probe run through `run-bounded.js` is stopped with its whole tree at the wall-clock limit on Linux; memory is capped where a systemd user scope exists and the run prints which limits applied, `memory: not enforced` otherwise (SC 1; BOUND-01, BOUND-02) | VERIFIED | I ran `run-bounded.js --time 3 -- sh -c 'sleep 60 & sleep 60 & wait'`: first line `time 3 s enforced; memory 7.4 GiB enforced (systemd scope)`, last line `stopped at time limit 3 s (process tree killed)`, exit 124 after 3.1 s. A second run showed `finished with exit 0`. The `memory: not enforced` line is covered by `run-bounded.test.ts` (not re-run by me; the file was run green in earlier rounds, no change since). |
| 1b | The same stop works on macOS and Windows (SC 1; BOUND-01) | PRESENT_BEHAVIOR_UNVERIFIED | `run-bounded.ts:651` runs `taskkill /PID <pid> /T /F` on Windows; `:662` and `:831` send SIGKILL to the process group on POSIX, which includes macOS. Never run on either OS (UAT test 2 skipped; Windows is Phase 50 WIN-03). Routed to human verification. |
| 2  | Every role adapter on all six hosts carries one pointer to the probe rule in `_role-switch-protocol.md`, which says to stop every background command before hand-back and say so; the run docs list start methods for the Orchestrator each marked `UNKNOWN - verify` unless run live (SC 2; BOUND-03, BOUND-04) | VERIFIED | `_role-switch-protocol.md:39-46` holds the rule and the left-running exception. I installed `--claude --codex --antigravity --opencode --copilot` into a scratch home: the pointer sentence ("follow `## Bounded runs and hand-back` in `agent-factory/roles/_role-switch-protocol.md`") sits in 27/27 Claude, 26/26 Codex and 26 of 27 each of the Antigravity, OpenCode and Copilot agent files (the one without it is the Orchestrator launch file in each). Pi was not installed in my run: its sub-agent set needs the third-party `pi-subagents` package, which the installer refuses to install; the host-tools test covers the Pi text. `docs/usage.md:38-43` marks methods 2 to 6 `UNKNOWN - verify` (two read as run live in UAT test 3 but the doc edit is a recorded deferral). |
| 3  | Session start reports claims whose agent is gone and leaves a foreign/live one for a named human; a dead agent's uncommitted edit becomes an unverified `observation` note on a salvage branch, never discarded or adopted; leftover worktrees are listed and offered, one holding ignored files, unmerged commits or a lock is refused, nothing deleted unasked (SC 3; RECOV-01 to RECOV-03) | VERIFIED | Scratch repository, claim by a gone pid: `claim.js sweep` printed `dead abc-1 (this machine; its process is gone)`; `recover.js salvage` printed `salvaged abc-1 grugops/salvage/abc-1-20261219-35094c2 3e2d649b... main-checkout` plus the human-work warning; `git status` still showed ` M a.txt`, `?? b.txt`; the salvage branch exists; `recover.js worktrees` listed nothing and removed nothing. `recover.test.ts` 120 passed (I ran it), covering refusals, the trigger on real output, and the hold rule. The note rule (unverified `observation`) is Workflow 17 step 4 text, pinned in `flow-guidance-text.test.ts` (427 passed, I ran it). |
| 4  | An agent on an unattended run can report a problem as a problem-report `observation`; `state-check.js` prints one `UNQUEUED` line per role note no claimed or done subtask refers to, without changing the exit code, tested with OpenCode- and Pi-shaped fixtures (SC 4; RECOV-05, UNQ-01) | VERIFIED | Scratch repository: after `note.js add zz --kind observation ...`, `state-check.js .` printed `UNQUEUED zz 20261219T135940Z-software-engineer-observation-c9947667 by software-engineer` and `No findings.`, exit 0. `state-check.test.ts` passed (380 tests with recover.test.ts, run by me). `problem-report:` rule is in Workflow 17 step 8 (`17-task-claim.md`, step 8) and `_role-switch-protocol.md`. |
| 5  | `install --check` reports a recorded `kitRoot` that does not exist on this machine and a re-install replaces it; the installer's closing notes name `.grugops/factory.config.json` and print the resolved field-reference path; README step 1 says the same (SC 5; RECOV-04, TIDY-01) | VERIFIED | Scratch: I set `kitRoot` in `.grugops/install.json` to a missing path; `install.js --check` printed `FAIL kit route: the kitRoot field ... names /nonexistent/other-machine/.grugops/agent-factory, which does not exist on this machine; a re-install replaces it`, exit 1. A re-install restored the real path. The install output ended `Settings: edit .grugops/factory.config.json; every field is described in <home>/.grugops/agent-factory/config/factory.config.md (replaced on each update, so do not edit it).` README.md:29 carries the same. |
| 6  | 49-20: a re-spawn of a still-claimed returned agent works in the folder the task's newest `worktree:` note names (round-3 CR-01) | VERIFIED | `17-task-claim.md:86`: "A re-spawn works in the folder the task's newest `worktree:` note names, when one exists." Pinned at `flow-guidance-text.test.ts:496-498`. |
| 7  | 49-20: step 6 records each new worktree in an `observation` note opening `worktree: .claude/worktrees/<name> <new-branch>`, readable through `note.js read` | VERIFIED | `17-task-claim.md:110`; the 49-18 install case "G-49-1, D-31" reads it back (6 install cases passed, run by me). |
| 8  | 49-20: while a salvage note of this session names `main-checkout`, every new agent, ordinary refill dispatches included, starts in a fresh worktree at HEAD on a new branch made after its claim (D-32) | VERIFIED as written (see CR-01 for its cost) | `17-task-claim.md:59`, `:85`, `:104`. Install case "D-32" present at `install.test.ts` around `:12900-13110`; review WR-05 notes the case models the rule per folder, a warning. |
| 9  | 49-20: step 4 says each new agent of this session starts from committed state and its sub-bullets make that true on every path | VERIFIED as written; the rule ends with the session (review WR-01, warning) | `17-task-claim.md:97, :102-104`. |
| 10 | 49-20: before `git worktree add`, step 6 runs `git check-ignore -q .claude/worktrees/` and on exit 1 adds the folder to `.git/info/exclude`; no tracked file, `.gitignore` or staged entry changes (WR-04) | VERIFIED | `17-task-claim.md:109`; install case at `install.test.ts:12903-12960` plants no ignore line and checks `git status --porcelain`, `.gitignore` and the index (case passed). Review IN-02 (`.git` as a file) is a stated edge, safe outcome. |
| 11 | 49-20: the Orchestrator commits a worktree agent's queue and note records in the main checkout; a landing from a fresh worktree waits until each note its checks read is committed there (WR-05, D-33) | VERIFIED as written; the commit has no route to `target` (review WR-03, WR-04, WR-06: warnings) | `17-task-claim.md:49`; `05-pr-quality-gate.md:68`. |
| 12 | 49-20: Steps step 4 passes the worktree folder and main checkout path with the task reference, and nothing else (IN-01) | VERIFIED | `17-task-claim.md:59`; pinned. |
| 13 | 49-20: the old checkout keeps its bytes, untracked files, staged entries, HEAD and branch on every path (D-15) | VERIFIED | My scratch salvage left the edit, the untracked file and HEAD as they were; install cases compare planted bytes and `git ls-files --stage`. |
| 14 | 49-20: the 49-18 case reads the step-6 note back (CR-01) and a new D-32 case covers WR-04 and WR-05 through installed programs | VERIFIED | Cases present and green (6 passed with `-t "G-49-1, D-31\|bounded runner and recovery tool on a host"`). |
| 15 | 49-21: while three or more notes since the last `decision` note open with the same `salvage-left:` line, the refill leaves a returned task in `pending/`; four or five still hold it (WR-03) | VERIFIED | `17-task-claim.md:80` and `:101`; `recover.test.ts` `refillHoldRule()` (line 1776) reads the rule from the workflow and runs it on real notes at 2, 3, 4 and after a `decision` note (cases at `:1843`, `:1852`). Review WR-07 says any `decision` note releases, not only the human's answer: a warning. |
| 16 | 49-21: each hold is named to a named human with the task and its `salvage-left:` line (WR-02) | VERIFIED | `17-task-claim.md:80`: "Name that task and its `salvage-left:` line to a named human each time the refill leaves it there." Pinned. |
| 17 | 49-21: a behaviour test writes real partial-salvage notes through the committed `note.js` and reads the hold rule from Workflow 17 (WR-06) | VERIFIED | `recover.test.ts` (120 passed). |
| 18 | 49-21: step 4's count bullet reads `At three or more` and the test fails when it and the refill bullet disagree | VERIFIED | `17-task-claim.md:101`; pinned. |
| 19 | 49-21: Workflow 04's dispatch steps give the agent the worktree Workflow 17 step 4 calls for | VERIFIED as written; review IN-01 says no test checks the old sentence is gone (info) | `04-ticket-to-pr.md` steps 4 and 16; `tier-kit-text.test.ts` pins (235 passed, run by me). |
| 20 | 49-21: `49-REVIEW-DISPOSITION.md` records the round-3 findings fixed with real commits and `49-SECURITY.md` T-49-77, T-49-83 carry the fix evidence | VERIFIED | Both files read; `49-SECURITY.md` is `status: verified`, `threats_open: 0`, T-49-77 closed by the 2026-12-19 audit. No "accepted by" text was written in a human's name. |
| 21 | 49-21: the full suite on a clean copy of the last commit has 0 failed and at least 16562 tests | VERIFIED from the executor's record, not by me | 49-21-SUMMARY: 16570 tests, 0 failed on fee1f29d. `git diff --name-only fee1f29d HEAD -- install scripts agent-factory` prints nothing: later commits touch `.planning/` only. I did not run the full suite, by instruction. |

**Score:** 20/21 truths verified; 1 present and wired but behavior-unverified (truth 1b).

### Prohibitions

| Prohibition (plan) | Tier | Status |
| ------------------ | ---- | ------ |
| MUST NOT start any new agent in the main checkout while a salvage note of this session names `main-checkout` (49-20, RECOV-02) | test | Held by pinned text and the D-32 install case; flagged by review WR-05 (the case models it per folder) and WR-01 (rule ends with the session). Not silently green: the caveat is a warning above. |
| MUST NOT re-spawn a returned worktree agent anywhere but the folder its `worktree:` note names (49-20) | test | Held, truth 6. |
| MUST NOT change a tracked file to keep `.claude/worktrees/` out of `git status` (49-20, RECOV-03) | test | Held, truth 10. |
| MUST NOT let a landing from a fresh worktree merge while a note its checks read is uncommitted (49-20, RECOV-02) | test | Held by text; contradicted in wording by review WR-06 (warning). |
| MUST NOT tell anyone to stash, reset, clean, force or delete in the old checkout (49-20 D-15) | test | Held: step 4 line 97 "Never stash, reset, clean or force anything."; my scratch run changed nothing. |
| MUST NOT let the refill claim a returned task while three or more notes since the last `decision` note open with the same `salvage-left:` line; MUST NOT hold a task without naming it (49-21) | test | Held, truths 15 and 16 (behaviour test now covers the hold). |
| MUST NOT let a Workflow 04 spawn drop the worktree folder and main path (49-21) | test | Held, truth 19. |
| MUST NOT run the GSD disposition script or write an acceptance in a human's name (49-21, RECOV-03) | judgment | Held per 49-SECURITY T-49-98 evidence (a 17-line hand edit, real hashes, no "accepted by" text). NON-AUTHORITATIVE judge verdict: `unverified-prohibition - human review recommended`. |

### Required Artifacts and Key Links

| Artifact | Status | Details |
| -------- | ------ | ------- |
| `scripts/runnable-ref/run-bounded.js` (+ `.ts`) | VERIFIED, WIRED | Ran it; installed to `tools/grugops/run-bounded.js` by the installer. |
| `scripts/runnable-ref/recover.js` (+ `.ts`) | VERIFIED, WIRED | Ran `salvage` and `worktrees` live; installed to `tools/grugops/`. |
| `scripts/runnable-ref/state-check.js` (`UNQUEUED`) | VERIFIED, WIRED | Ran; exit 0. |
| `scripts/runnable-ref/claim.js` (`sweep`, `adopt`, `release`) | VERIFIED | `sweep` ran live. |
| `agent-factory/workflows/17-task-claim.md`, `04-ticket-to-pr.md`, `05-pr-quality-gate.md`, `_role-switch-protocol.md` | VERIFIED, with the open findings above | Read in full where cited. |
| `install/install.ts` (kit-route check, closing notes), `install/host-tools.ts` (adapter pointer) | VERIFIED, WIRED | Ran install and `--check` in a scratch home. |
| `docs/usage.md`, `README.md` | VERIFIED | Lines cited above. |
| Compiled `.js` of changed `.ts` | VERIFIED | `node --check recover.js` ok; the freshness test is part of the suite the executor ran green on fee1f29d. |

Key links: Workflow 17 -> `claim.js sweep`/`adopt`, `recover.js salvage`/`worktrees`, `note.js add`: each program ran from the installed copy; the programs' output matches the line formats the workflow quotes. Workflow 17 `## Steps` -> Workflow 05 step 8 landing: wired by text; the cross-path defect is CR-01.

### Requirements Coverage

| Requirement | Source plans (frontmatter) | Status | Evidence |
| ----------- | -------------------------- | ------ | -------- |
| BOUND-01 | 49-01, 49-07, 49-08, 49-14 to 49-17 | SATISFIED on Linux; macOS/Windows clause PRESENT_BEHAVIOR_UNVERIFIED | Truth 1a, 1b |
| BOUND-02 | 49-01, 49-14, 49-17 | SATISFIED | Truth 1a |
| BOUND-03 | 49-02, 49-08, 49-15 to 49-17 | SATISFIED | Truth 2 |
| BOUND-04 | 49-02, 49-16 | SATISFIED as worded | Truth 2 |
| RECOV-01 | 49-03, 49-11, 49-12, 49-13, 49-17, 49-19, 49-21 | SATISFIED | Truth 3, 15, 16 |
| RECOV-02 | 49-04, 49-07 to 49-11, 49-13, 49-17 to 49-21 | SATISFIED; CR-01 and WR-01 caveat the D-32 safeguard, not the requirement | Truth 3, 6 to 14 |
| RECOV-03 | 49-05, 49-07, 49-10, 49-13, 49-17 to 49-21 | SATISFIED | Truth 3, 10 |
| RECOV-04 | 49-07 | SATISFIED | Truth 5 |
| RECOV-05 | 49-02 | SATISFIED | Truth 4 |
| UNQ-01 | 49-06, 49-12, 49-13, 49-17 | SATISFIED | Truth 4 |
| TIDY-01 | 49-07 | SATISFIED | Truth 5 |

All 11 IDs appear in plan frontmatter and in ROADMAP Phase 49. `REQUIREMENTS.md` still lists all 11 as `[ ]` with traceability `Gaps Found`; those cells are stale and are the orchestrator's to update once a verdict is accepted. No requirement mapped to Phase 49 lacks a claiming plan, so none is orphaned.

### Behavioral Spot-Checks (I ran them)

| Behavior | Command | Result | Status |
| -------- | ------- | ------ | ------ |
| Tree kill at limit | `run-bounded.js --time 3 -- sh -c 'sleep 60 & sleep 60 & wait'` | exit 124 in 3.1 s, `stopped at time limit 3 s (process tree killed)`, no `sleep 60` left | PASS |
| Limits printed | `run-bounded.js --time 2 --memory 50% -- true` | `time 2 s enforced; memory 14.7 GiB enforced (systemd scope)`, `finished with exit 0` | PASS |
| Salvage keeps the edit | scratch repo, `claim.js sweep`, `recover.js salvage` | `dead`, `salvaged ... main-checkout`, edit and untracked file intact | PASS |
| UNQUEUED report | `note.js add` then `state-check.js .` | `UNQUEUED ...`, `No findings.`, exit 0 | PASS |
| Stale `kitRoot` | `install.js --check` with a bad `kitRoot` | `FAIL kit route ... does not exist on this machine`, exit 1; re-install fixes | PASS |
| Installer closing notes | `install.js --claude --codex --antigravity --opencode --copilot --yes` | names `.grugops/factory.config.json` and the resolved `factory.config.md` path | PASS |
| Targeted suites, one process at a time with `--maxWorkers 1` | `recover.test.ts` + `state-check.test.ts`: 380 passed. `flow-guidance-text.test.ts` + `tier-kit-text.test.ts`: 662 passed. `install.test.ts -t "G-49-1, D-31\|bounded runner and recovery tool on a host"`: 6 passed, 523 skipped | all green | PASS |

All scratch work was in the session scratchpad (`.../scratchpad/r`, `r2`, `h`); no program of the kit was run against this repository, and `git status` shows only the pre-existing untracked `grugops-roadmap-proposal.md`.

### Probe Execution

No `probe-*.sh` is declared by any Phase 49 plan and `scripts/*/tests/probe-*.sh` does not apply to this phase. SKIPPED.

### Data-Flow Trace (Level 4)

Not applicable: no UI rendering of dynamic data. The note, claim and salvage data flow was traced by running the programs end to end (above).

### Anti-Patterns Found

No `TBD`, `FIXME` or `XXX` in the kit text and runnables this phase changed (grep over Workflows 04, 05, 17, `recover.ts`, `run-bounded.ts`, `state-check.ts`: none). The review's findings are the only open items; none is a stub.

| File | Line | Pattern | Severity | Impact |
| ---- | ---- | ------- | -------- | ------ |
| `agent-factory/workflows/17-task-claim.md` | 59, 85, 108-110 | Later agents of a ticket start at HEAD without the ticket's branch (review CR-01) | Blocker candidate, routed to human decision | Wrong tree for gate, review, landing after a main-checkout salvage |
| `agent-factory/workflows/17-task-claim.md` | 104 | D-32 rule keyed to "this session" (review WR-01) | Warning | The dirty checkout outlives the rule |
| `agent-factory/workflows/17-task-claim.md`, `05-pr-quality-gate.md` | 49, 68 | Only `claim.js`/`note.js` move to the main checkout; board, ticket, trace render stay in the worktree; commit has no landing route (WR-02, WR-03, WR-06) | Warning | Split records, stale trace in a worktree |
| `install/install.test.ts` | 12921, 13075-13109 | Case commits on protected `main` and asserts it (WR-04); models D-32 per folder (WR-05) | Warning | Test pins a behavior the commit convention forbids |
| `agent-factory/workflows/17-task-claim.md`, `recover.test.ts` | 80, 102; 1808 | Any `decision` note resets the hold count (WR-07) | Warning | Count of three can be reset by an unrelated decision |

## Human Verification Required

### 1. Decide review CR-01 (round 4) / T-49-92

**Test:** A named human reads the CR-01 judgment above and chooses: accept as a recorded residual (add an `overrides:` entry to this file and record a `decision` note; update AR-49-19), or order the last gap-closure round.
**Expected:** The choice is recorded by name; I wrote no acceptance in anyone's name.
**Why human:** The security record says no human accepted T-49-92. The fix trades against D-32, which a human chose. The ROADMAP cap leaves one gap round; after it a human closes by decision or override.

### 2. Re-run UAT test 1 on a live host

**Test:** Claude Code, a dead agent's stale claim, an uncommitted edit, a leftover agent worktree; make the first re-spawned agent return without `done`.
**Expected:** Sweep, salvage, unverified `observation` note, one worktree offer, `adopt`, fresh worktree at HEAD, old edit untouched in the main checkout, mid-session re-spawn in the same worktree.
**Why human:** Live host model behavior is `UNKNOWN - verify`; each host's ability to start a sub-agent in a named folder is too. `49-UAT.md` not edited.

### 3. macOS and Windows tree kill

**Test:** `node tools/grugops/run-bounded.js --time 3 -- <command that spawns children>`.
**Expected:** Whole tree gone, exit 124.
**Why human:** Needs those hosts; Windows proof is Phase 50.

### 4. UAT follow-ups 3 and 4

Docs edit for out-of-memory methods 2 to 4; host session identity on five hosts. A named human decides whether to schedule them.

## Gaps Summary

No requirement or plan must-have fails. One review finding (CR-01, round 4) is a real, unaccepted defect in the D-32 safeguard that touches ticket continuity and trace honesty on one path; I judge that it does not defeat RECOV-02, RECOV-03 or the phase goal as written, and I have routed it to a named human, not absorbed it. Seven warnings and four info items stay open in `49-REVIEW-DISPOSITION.md`. One truth (macOS/Windows tree kill) is wired but has never been run on those systems.

---

_Verified: 2026-12-19T14:30:00Z_
_Verifier: Claude (gsd-verifier)_
