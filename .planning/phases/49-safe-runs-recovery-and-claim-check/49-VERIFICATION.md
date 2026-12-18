---
phase: 49-safe-runs-recovery-and-claim-check
verified: 2026-12-18T22:55:00Z
status: gaps_found
score: 18/19 must-haves verified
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
  - "README.md"
  - "agent-factory/roles/_role-switch-protocol.md"
  - "agent-factory/workflows/16-context-read-write.md"
  - "agent-factory/workflows/17-task-claim.md"
  - "docs/audit/29-style-dispositions/49-18.md"
  - "docs/audit/29-style-dispositions/49-19.md"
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
covered_digest: "v4:sha256:f2e5deea446fb8537f5501c26daa17fa0a2ee2a53d9b4a185bb3374e2fc56ece"
behavior_unverified: 0
overrides_applied: 0
re_verification:
  previous_status: human_needed
  previous_score: 5/5 roadmap truths
  gaps_closed:
    - "G-49-1 core path: after a complete salvage of the main checkout, the re-spawn of a `dead` task starts in a fresh worktree at HEAD, made in step 6 after the step-5 offer (D-31, 49-18)"
    - "G-49-1 reclaimed path: the refill reads a returned subtask's folder and starts its agent in a fresh worktree after the claim (D-31, WR-05 of round 2, 49-19)"
    - "Round-2 WR-01: the new agent's worktree is no longer offered for removal in the same session"
    - "Round-2 WR-05: the reclaimed path has a count-of-three hold and a fresh-worktree rule"
  gaps_remaining:
    - "CR-01 (round 3): a mid-session re-spawn through `## Keep capacity full` (task still in `claimed/`) has no workspace rule and starts in the dirty main checkout"
  regressions: []
gaps:
  - truth: "After a complete salvage of a dirty main checkout, Workflow 17 sends the new agent to a fresh worktree at HEAD, and no new agent starts in a checkout that a `salvaged` or `already salvaged` line for `main-checkout` names (49-18 truth 1 and prohibition 1; D-31)"
    status: partial
    reason: "Closed for the session-start re-spawn of a `dead` task (step 6) and for a `reclaimed` task (refill). Open on the third documented path to a new agent: `## Keep capacity full` line 85 says to re-spawn the same adapter when an agent returned and its task is still in `claimed/`, and step 8 of `## Steps` routes a claimed task there. That bullet, `## Steps` step 4 (\"the task reference and nothing else\") and the refill bullets at lines 78-79 name no workspace. A fresh spawn works in the Orchestrator's checkout, which D-15 leaves holding the dead agent's edits. Round-3 review CR-01; no test covers a second spawn into an existing worktree."
    artifacts:
      - path: "agent-factory/workflows/17-task-claim.md"
        issue: "line 85 (unchanged since commit 983b399d, Phase 41) re-spawns with no workspace rule; lines 78-79 and Steps step 4 dispatch every other ready subtask into the same checkout (round-3 WR-01); step 4 line 96 states 'The new agent starts from committed state' for all cases"
      - path: "scripts/flow-guidance-text.test.ts"
        issue: "pins the step-4, step-6 and reclaimed-refill text only; nothing fails when the re-spawn bullet names no worktree"
      - path: "install/install.test.ts"
        issue: "the two G-49-1 cases (49-18, 49-19) never spawn a second agent into the existing worktree"
    missing:
      - "One sentence in the `## Keep capacity full` re-spawn bullet: a re-spawn works in the folder the task's worktree note names, when one does (review CR-01 fix); pin it in flow-guidance-text.test.ts; extend the 49-18 install case to read the step-6 note back and check it names the folder a second spawn would get"
      - "A human decision recorded for round-3 WR-01: either every new agent of the session starts in a fresh worktree while any salvage note names `main-checkout`, or the residual (other tasks build on the unverified edit) is recorded and accepted by a named human"
human_verification:
  - test: "Re-run UAT test 1 (G-49-1) on a live host after CR-01 is closed: Claude Code in a repository with a dead agent's stale claim, an uncommitted edit and a leftover agent worktree. Make the first re-spawned agent return without `done`, so the refill re-spawns it."
    expected: "Sweep, salvage, an unverified `observation` note, one fingerprinted worktree offer, `adopt`, then a fresh worktree at HEAD for the re-spawn; the re-spawned agent does not see the dead edit, runs `claim.js` and `note.js` from the main checkout, and `git status` of the main checkout shows the old edit untouched. The mid-session re-spawn goes to the same worktree."
    why_human: "Whether a live host model reads and follows the new Workflow 17 text is `UNKNOWN - verify` (49-19 summary coverage D5). Tests prove the text and the programs only. Whether each host can start a sub-agent in a named folder is also `UNKNOWN - verify`."
  - test: "Run `node tools/grugops/run-bounded.js --time 3 -- <command that spawns children>` on macOS and on Windows (PowerShell), and stop a whole tree."
    expected: "The whole process tree is gone at the limit, exit 124, last stderr line `stopped at time limit`."
    why_human: "Only Linux was run. UAT test 2 was skipped as a deferred follow-up (macOS needs a human with a Mac; Windows tree kill is Phase 50 WIN-03)."
  - test: "docs/usage.md out-of-memory methods 2 to 4: record the live Linux results of UAT test 3 and say that `CLAUDE_CODE_TOOL_MEMORY_LIMIT` caps RAM only."
    expected: "The three methods read as run live on Linux on 2026-12-18; method 4 states that with swap on a command spills to swap instead of being killed."
    why_human: "UAT test 3 passed on Linux, but the doc edit is a recorded deferred follow-up, not yet made. BOUND-04 as worded is satisfied either way."
  - test: "Host session identity on Codex CLI, Antigravity CLI, OpenCode, GitHub Copilot CLI and Pi."
    expected: "A claim records a usable `pid` so the sweep classes a leftover claim `dead` there."
    why_human: "UAT test 4 ran: none of the five hosts exports a process id, so every leftover claim there prints `unknown` and waits for a named human. This is a stated known limit in Workflow 17, deferred to a follow-up; a human decides whether to schedule it."
---

# Phase 49: Safe runs, recovery and claim check Verification Report

**Phase Goal:** An agent's probe or stress run cannot take down the Orchestrator, what a dead agent leaves behind is reported and salvaged and never silently deleted or adopted, and a role note that skipped the queue shows up in a report
**Verified:** 2026-12-18T22:55:00Z
**Status:** gaps_found
**Re-verification:** Yes, after gap-closure plans 49-18 and 49-19 (UAT gap G-49-1, decision D-31). The first-round report is kept below as "Initial verification (round 1)", unchanged except for its heading.

## Re-verification summary

Plans 49-18 and 49-19 do what they set out to do on the two paths the UAT run and the round-2 review named: the re-spawn of a `dead` task at session start, and a `reclaimed` task started by the refill. Both now go to a fresh worktree at HEAD, made after the step-5 offer and after the claim, and the agent runs `claim.js` and `note.js` from the main checkout. I checked the committed text and ran the new tests. The 11 requirement IDs stay satisfied. The ROADMAP's five success criteria still hold.

One path is left open, and I rate it a gap, not a warning: the round-3 review's CR-01 is real. `## Keep capacity full` line 85 re-spawns the same adapter for a task that is still in `claimed/`, and nothing in Workflow 17 tells that agent where to work. The main checkout still holds the dead agent's edits (D-15 keeps them there), so the G-49-1 behaviour comes back on a path the workflow documents.

### CR-01 judged against the code

- **Is it real?** Yes. I read lines 59, 67, 78-88 and 102-109 of `agent-factory/workflows/17-task-claim.md`. The word "worktree" appears only at lines 49, 81, 96 and 102-109. Line 85 (re-spawn of a still-claimed task) is unchanged since Phase 41 (`git log -S` finds commit 983b399d), and `## Steps` step 4 says to spawn "with the task reference and nothing else". Step 6's third sub-bullet (line 108) hands an agent the folder only for the re-spawn that follows `adopted`. A first worktree agent that returns without `done` is a normal case line 85 handles. Its re-spawn gets no folder.
- **Does it defeat a requirement?** No. RECOV-02 says a dead agent's edit is recorded as an unverified `observation` note and moved to a salvage branch, never discarded and never adopted as verified. The programs and the note rule do that, and the main checkout's edits are never marked verified. ROADMAP success criterion 3 reads the same way. Both stay SATISFIED.
- **Does it defeat a must-have of 49-18?** Yes, in part. 49-18's first truth sends "the new agent" to a fresh worktree after a complete salvage, and its first prohibition says MUST NOT start a new agent in a checkout that a `salvaged ... main-checkout` line names. D-31 uses the same word for the same reason ("D-13's 'starts from committed state' is true only through this rule"). A fresh spawn from line 85 is a new agent, and the workflow starts it in that checkout. That truth is therefore PARTIAL, and I count it as the one failed must-have (18 of 19). The 49-19 truths, which are scoped to the reclaimed path, hold.
- **How big is it?** Small to fix (one sentence, one pin, one extra step in an existing install case) but it matters: the plan's own threat model says "the Orchestrator does what step 4 and step 6 say, literally", and T-49-77 (high) is recorded as mitigated in 49-SECURITY.md with `threats_open: 0`. For this path that is not yet true. The same gap, in wider form, is round-3 WR-01: every other ready subtask the refill dispatches also works in the dirty checkout. D-31 as worded ("the new agent") can be read either way, so I list the choice as a human decision, not as a separate failed truth.
- **Gap-closure cap:** the ROADMAP allows at most four rounds. Round 1 was plans 49-08 to 49-17, and 49-18 and 49-19 are the round for G-49-1. One more small plan fits within the cap.

### Open round-3 warnings, none blocking a requirement

| Finding | Blocks a must-have? | Reading |
| ------- | ------------------- | ------- |
| WR-01 (every other refill dispatch uses the dirty checkout) | Part of the decision under CR-01 | Needs a named human to choose scope; the residual is not recorded anywhere yet. |
| WR-02 (a reclaimed task held at three is not asked about in a later session) | No | D-24's gate stays true inside the session; across sessions the task waits silently. Edge of an added safeguard. |
| WR-03 ("while three notes" is false at four) | No | Same added safeguard; fix is the words "three or more". |
| WR-04 (`.claude/worktrees/` not ignored on a real host; both fixtures ignore it) | No | Workflow 17's own command makes a folder the main checkout then shows as untracked; broad staging commits a gitlink. Real, not a requirement. |
| WR-05 (worktree agent's queue and note state sit on another branch than its code, against Workflow 05's landing rule) | No | Records are not lost; the landing rule is not met for that case. Fix before Phase 51 relies on landing. |
| WR-06 (the hold at three is tested only on an empty case) | No, but it weakens the 49-19 test-tier prohibition | I read the install case: it asserts zero `salvage-left:` notes, so the hold branch is never reached by a behavioural test; only pinned text covers it. The prohibition is held by text, not by a failing-first test. |

## Re-verification evidence (plans 49-18 and 49-19)

### Plan-level must-haves

| # | Plan | Truth | Status | Evidence |
| - | ---- | ----- | ------ | -------- |
| 1 | 49-18 | A complete salvage of the main checkout sends the new agent to a fresh worktree at HEAD with none of the dead edits | PARTIAL, see CR-01 | Step 4 line 102 holds the trigger ("The new agent needs a fresh worktree when a `salvaged` or `already salvaged` line names `main-checkout`"). Step 6 lines 105-108 start the re-spawn there. The mid-session re-spawn of line 85 has no such rule. |
| 2 | 49-18 | Step 4 decides only; the one `git worktree add` sits in step 6 after adoption and after the step-5 offer | VERIFIED | The plan's own node location check printed `0,0,1,0,0,1` (step 4, step 5, step 6, Keep capacity full, Steps, whole file). Step 5 line 104: "The offer runs before step 6 makes any worktree for a new agent, so this session never offers one." |
| 3 | 49-18 | A worktree agent runs every `claim.js` and `note.js` command from the main checkout | VERIFIED | `## Steps` line 49 holds the three sentences; WF16 holds "runs `note.js` from the main checkout" (grep 1). The install case ran green and asserts `claim.js done` from the worktree exits 2 and leaves the claim. |
| 4 | 49-18 | The old checkout keeps its bytes, untracked files, index, HEAD and branch (D-15) | VERIFIED | Step 4 line 96 keeps "Never stash, reset, clean or force anything." (grep 1). I ran `npx vitest run install/install.test.ts -t "G-49-1, D-31" --maxWorkers 1`: 2 passed (the 49-18 and the 49-19 cases), which compare planted bytes and `git ls-files --stage`. |
| 5 | 49-18 | When git cannot make the worktree, no agent starts and a named human is asked at once | VERIFIED (text) | Line 109, pinned in `flow-guidance-text.test.ts` (424 tests passed, run by me). Not run against a failing `git`; text only. |
| 6 | 49-18 | A test fails when the trigger no longer fires on `recover.js` output for a complete, a repeated or a partial salvage, or fires on a clean checkout | VERIFIED | `recover.test.ts` describe "Workflow 17 never starts a new agent on a salvaged checkout": ran with `-t`, 5 passed, 111 skipped. |
| 7 | 49-18 | Step 4 says the new agent starts from committed state and how | VERIFIED as written; the claim is wider than the paths it covers (CR-01) | Line 96 closes with "The new agent starts from committed state, with the salvage note in its context. When its checkout still holds edits, it starts in a fresh worktree." The old sentence "The re-spawned agent starts from committed state" is gone (grep 0). |
| 8 | 49-18 | Step 5 says what is still open across sessions (T-49-74) | VERIFIED | Line 104: a second session lists such a worktree as removable until its agent changes a file; nothing in it is lost. |
| 9 | 49-19 | A `reclaimed` task whose salvage named `main-checkout` is started by the refill in a fresh worktree made after the claim | VERIFIED | Line 81, "Start such a subtask's agent in a fresh worktree when a note opens with a `salvaged` or `already salvaged` line for `main-checkout`... Make the worktree after the claim, per `## Session start` step 6". The install case "reclaimed T1" passed in my run. |
| 10 | 49-19 | Before claiming a subtask with a `returned:` line, the refill reads its folder | VERIFIED | Line 80 (grep 1). |
| 11 | 49-19 | The refill leaves the reclaimed task in `pending/` while three notes since the last `decision` note open with the same `salvage-left:` line | VERIFIED as text; the hold is not behaviour-tested (WR-06); wording false at four notes (WR-03) | Line 80 and the step-4 bullet at line 101 ("A `reclaimed` task has no claim, so it waits in `pending/` until that answer."). |
| 12 | 49-19 | The old checkout keeps every planted byte through the reclaimed path | VERIFIED | Same install run. |
| 13 | 49-19 | The review disposition records round-2 WR-01 and WR-05 fixed and 49-SECURITY.md amends T-49-65 and T-49-74 | VERIFIED | The summary records the five-line diff; 49-SECURITY.md carries the amendments. The disposition file has since been rebuilt by hand for round 3 (13 open); round-2 records sit in lower sections. |
| 14 | 49-19 | Full suite on a clean copy of the last commit has 0 failed tests | VERIFIED from the executor's record, not by me | The summary records 16562 tests, 16560 passed, 2 skipped, 0 failed on 3c13a041. `git diff --name-only 3c13a041 HEAD -- install scripts agent-factory` is empty: the later commits change `.planning/` files only. I did not run the full suite, as instructed. |

Prohibitions of 49-18 and 49-19: RECOV-02 "MUST NOT start a new agent in a checkout that a `salvaged ... main-checkout` line names" is PARTIAL for the same reason as truth 1 (flagged, not silently green). "MUST NOT tell anyone to stash, reset, clean, force or delete in the old checkout" holds (step 4 and step 6 text; banned-word loops pinned). "MUST NOT make the worktree before the step-5 offer, nor remove it anywhere but in the offer" holds (location check). "MUST NOT invent a root flag for `note.js`" holds (judgment tier: no flag named in the workflow). 49-19: "MUST NOT let the refill claim a reclaimed task while the count of three waits" holds in text only, see WR-06; "MUST NOT start a reclaimed task's new agent in `main-checkout`" holds by the install case; "MUST NOT run the disposition script or write acceptance in a human's name" holds (the disposition file says findings are open; nothing records Olger's acceptance).

### Checks I ran

| Check | Result |
| ----- | ------ |
| `npx vitest run scripts/flow-guidance-text.test.ts --maxWorkers 1` | 424 passed |
| `npx vitest run install/install.test.ts --maxWorkers 1 -t "G-49-1, D-31"` | 2 passed, 526 skipped |
| `npx vitest run scripts/runnable-ref/recover.test.ts --maxWorkers 1 -t "Workflow 17 never starts"` | 5 passed, 111 skipped |
| `node scripts/check-imperative-lexicon.js`, `node scripts/check-diff-disposition.js` | ALL CHECKS PASSED, both |
| Plan 49-18 location check, and the plan greps (trigger bullet 1, old sentence 0, main-checkout rule 1, refill bullets 1, reclaimed sentence 1, step-5 sentence 1, WF16 sentence 1, `T1-retry-1` 4, `reclaimed T1` 1, `triggerFires` 5, both disposition files present) | all as the plans expect |
| Full suite | not run, by instruction; the executor's run on 3c13a041 is the evidence, with only `.planning/` commits since |

One vitest process ran at a time with `--maxWorkers 1`. No program of the kit was run against this repository. `git status` shows only the untracked `grugops-roadmap-proposal.md`, which I did not touch. `~/.grugops` exists with a modification time of 21:35 UTC, before this run; I did not create it and left it.

### Requirements coverage (re-checked)

All 11 IDs (BOUND-01 to BOUND-04, RECOV-01 to RECOV-05, UNQ-01, TIDY-01) appear in the plan frontmatter, are `[x]` in REQUIREMENTS.md and `Complete` in its traceability table, and none is orphaned. 49-18 claims RECOV-02 and RECOV-03; 49-19 claims RECOV-01 to RECOV-03. Statuses are unchanged from round 1 (table below in the initial report), with RECOV-02's G-49-1 residual recorded as the gap above, not as a failed requirement.

### UAT record

`49-UAT.md` was not edited: its human-recorded results stand (test 1 issue and G-49-1, test 2 skipped, test 3 pass, test 4 skipped). Its status stays `diagnosed`. Test 1 needs a re-run after CR-01 is closed (first item under human verification). Tests 2 and 4 stay deferred follow-ups; test 3's docs edit is also a recorded follow-up.

### Anti-patterns in the files changed by 49-18 and 49-19

No `TBD`, `FIXME` or `XXX` in the changed kit text or tests. No stub: the changes are workflow text and tests, and the tests run real installed programs.

---

# Initial verification (round 1), kept as evidence

The text below is the first report (2026-12-18T13:40:00Z), unchanged except for its heading; its `status: human_needed` and `score: 5/5` are superseded by the frontmatter above.

## Round 1 report: Phase 49 Verification

**Phase Goal:** An agent's probe or stress run cannot take down the Orchestrator, what a dead agent leaves behind is reported and salvaged and never silently deleted or adopted, and a role note that skipped the queue shows up in a report
**Verified:** 2026-12-18T13:40:00Z
**Status:** human_needed
**Re-verification:** No, initial verification of the phase after gap-closure rounds 49-08 to 49-17

All checks that code and the shell can answer pass. The phase is not `passed` only because four items need a human or a host this machine does not have (see Human Verification Required). The round-2 code review warnings do not defeat any requirement or ROADMAP success criterion (see the warning-by-warning table below). One of them (WR-05) leaves one plan-level safeguard open on the `reclaimed` path, and WR-01 leaves a self-contradiction in Workflow 17. Both should be fixed in a follow-up.

## Goal Achievement

### Observable Truths (ROADMAP success criteria)

| #   | Truth | Status | Evidence |
| --- | ----- | ------ | -------- |
| 1 | A probe run through `tools/grugops/run-bounded.js` is stopped with its whole process tree at the wall-clock limit; memory is capped where a systemd user scope exists and the limits that applied are printed, `memory: not enforced` otherwise (BOUND-01, BOUND-02) | VERIFIED on Linux; macOS and Windows `UNKNOWN - verify` | Ran the committed `scripts/runnable-ref/run-bounded.js`: `--time 2 -- sh -c 'sleep 300 & sleep 300 & wait'` stopped at 2.09 s, exit 124, first line `time 2 s enforced; memory 7.4 GiB enforced (systemd scope)`, last line `stopped at time limit 2 s (process tree killed)`, no `sleep 300` left. `--time 1.5` refused, exit 125; `--time 3601` refused naming `bounded_run.time_ceiling_seconds`; `--memory 51%` refused naming `bounded_run.memory_ceiling_percent`; `sh -c 'exit 7'` gives exit 7 and `finished with exit 7`. A command that leaves a process behind gets `left running: 1 process (...) handle grugops-bounded-...`; `--check-left` on that handle later printed `nothing left`. The `memory: not enforced` branch was not run, because this machine has a systemd user scope. It is covered by the kit's tests (not re-run, see below). |
| 2 | Every role adapter on all six hosts carries one pointer to the probe rule in `_role-switch-protocol.md`, which says to stop every background command started before hand-back and to say so in the hand-back; the run docs list the Orchestrator start methods, each marked `UNKNOWN - verify` unless run live (BOUND-03, BOUND-04) | VERIFIED | `PROBE_POINTER` is a single constant in `install/host-tools.ts` (line 328). Counting the sentence in the generated adapters: `.claude/agents` 27 of 27, `.codex/agents` 26 of 26, `.pi/agents` 26 of 26, `.opencode/agents` 26 of 27, `.github/agents` 26 of 27, `.agents/agents` 26 of 27. The one file each of the last three lacks is `grugops-orchestrator`, the launch entry, which the doctor checks byte for byte by design (host-tools header) and which is not a role adapter. `_role-switch-protocol.md` `## Bounded runs and hand-back` holds the probe rule, "Before every hand-back, stop each background command you started. Say in the hand-back which you stopped, or that you started none", and the problem-report rule. `docs/usage.md` lists six methods; every one except the run-bounded method is `Status: UNKNOWN - verify`, and the run-bounded method is marked "run by the kit's own tests on Linux; on macOS and Windows `UNKNOWN - verify`". ROADMAP SC 2 does not carry the BOUND-03 exception (below). |
| 3 | At session start the Orchestrator reports claims whose agent is gone and leaves a claim from another machine or session for a named human; a dead agent's uncommitted edit becomes an unverified `observation` note on a salvage branch, never discarded or adopted as verified; leftover agent worktrees are listed and offered for removal, refused when they hold ignored files, unmerged commits or a lock, and nothing is deleted unasked (RECOV-01, RECOV-02, RECOV-03) | VERIFIED for the programs; the Orchestrator following the prose is `UNKNOWN - verify` (Human item 1) | In a scratch repository with the installed `tools/grugops/` programs: a claim from a live process printed `live abc-1 (this machine; its process is still running; a named human decides)`; after editing the claim record to a foreign host, `foreign abc-2 (another machine; a named human decides)` and the claim stayed in `claimed/` through two more sweeps; a stale claim with a dead pid was `reclaimed abc-1`, returned to `pending/` with a `returned:` line. `recover.js salvage abc-1 --by software-engineer` with a tracked edit and a new file made branch `grugops/salvage/abc-1-20261218-f960002` whose commit holds both files, named the commit "unverified", left the working tree and `main` untouched, and printed `main-checkout may hold a human's own work in progress`. The observation note itself is written by the Orchestrator per Workflow 17 step 4 (the program does not write it), so that part is prose only. Worktree refusals, the fingerprinted numbered offer and removal only on an answer are in `recover.ts` and its 1625-line test file; I read the header and did not re-run the worktree cases by hand (see Behavioral Spot-Checks). |
| 4 | An agent on an unattended run can report a task or environment problem as a problem-report `observation` note, and `state-check.js` prints an `UNQUEUED` line for each role note that no claimed or done subtask refers to, without changing its exit code, tested with fixtures shaped like the OpenCode and Pi 47-16 runs (RECOV-05, UNQ-01) | VERIFIED | The problem-report rule is in `_role-switch-protocol.md` lines 49-53 (`problem-report: task:` or `problem-report: environment:`), and Workflow 17 step 8 holds the task and does not re-spawn it until a human answers. Ran the installed `state-check.js` in the scratch repository: a note in `abc-3` (no queue entry) printed `UNQUEUED abc-3 <id> by software-engineer`, exit 0; a note in claimed `abc-2` and a note in `abc-1` (pending with a `returned:` line) were not reported; `--json` carries `"unqueued":[{...abc-3...}]`. `state-check.test.ts` has the cases `the OpenCode shape of 47-16 prints UNQUEUED demo-1 <id> by designer and keeps its exit code` and the Pi twin (lines 3118 and 3128). |
| 5 | `install --check` reports a recorded `kitRoot` that does not exist on this machine and a re-install replaces it; the installer's closing notes name `.grugops/factory.config.json` and print the resolved path of the field reference; README step 1 says the same (RECOV-04, TIDY-01) | VERIFIED | Installed into a scratch repository. After setting `kitRoot` in `.grugops/install.json` to `/nonexistent/other-machine/agent-factory`, `install.js --check` printed `FAIL kit route: the kitRoot field of ... names /nonexistent/..., which does not exist on this machine; a re-install replaces it` and the `kit-root sources DISAGREE` line. Re-running the install rewrote `kitRoot` to `/home/olger/.grugops/agent-factory`. The closing notes printed `Settings: edit .grugops/factory.config.json; every field is described in /home/olger/.grugops/agent-factory/config/factory.config.md (replaced on each update, so do not edit it).` README line 29 says the same with `<kit>/config/factory.config.md`. |

**Score:** 5/5 roadmap truths verified (macOS, Windows and live-host parts held as human items; 0 truths left present-but-behavior-unverified, because each behavior was exercised by running the committed programs).

### Plan-level must-haves (49-01 to 49-17)

`verify.artifacts` and `verify.key-links` were run on all 17 plans. Result: every plan's key links verified (all 17 plans), and every artifact passed except one pattern check in 49-01: `scripts/generate-runnable-embeds.ts` was required to contain `EMBED_SPEC_COUNT = 8;`. It holds `export const EMBED_SPEC_COUNT = 9;` (line 795). That is a stale expectation, not a defect: 49-04 added `recover.js` as a ninth embedded runnable after 49-01 wrote the count, and the file lists both `run-bounded.ts` and `recover.ts` rows. I treat it as passed.

### Requirements Coverage

Requirement IDs from the PLAN frontmatter, matched with REQUIREMENTS.md (all 11 are `[x]` and `Complete` in the traceability table, and no ID mapped to Phase 49 is missing from every plan, so there are no orphans):

| Requirement | Source plans | Status | Evidence |
| ----------- | ------------ | ------ | -------- |
| BOUND-01 | 49-01, 49-07, 49-08, 49-14, 49-15 | SATISFIED on Linux; macOS, Windows `UNKNOWN - verify` | Truth 1 |
| BOUND-02 | 49-01, 49-14 | SATISFIED | Truth 1; both limit lines printed |
| BOUND-03 | 49-02, 49-08, 49-15 | SATISFIED against the REQUIREMENTS.md wording | Truth 2. The requirement carries the D-28 exception for processes a bounded command left running (handed to the Orchestrator, who decides). ROADMAP SC 2 has no such exception (see Discrepancy). |
| BOUND-04 | 49-02 | SATISFIED as worded (methods listed, marked `UNKNOWN - verify`); whether they work is Human item 3 | `docs/usage.md` section |
| RECOV-01 | 49-03, 49-11, 49-12, 49-13 | SATISFIED | Truth 3 |
| RECOV-02 | 49-04, 49-07, 49-08, 49-09, 49-10, 49-11, 49-13 | SATISFIED | Truth 3. The edit is kept as a snapshot on a salvage branch and the working tree is left as it was; it is copied, not moved. This is stricter than "moved" and never discards. |
| RECOV-03 | 49-05, 49-07, 49-10, 49-13 | SATISFIED for the programs and by test; WR-01 and WR-02 are edge defects (below) | `recover.ts`, `recover.test.ts` |
| RECOV-04 | 49-07 | SATISFIED | Truth 5 |
| RECOV-05 | 49-02 | SATISFIED | Truth 4 |
| UNQ-01 | 49-06, 49-12, 49-13 | SATISFIED | Truth 4 |
| TIDY-01 | 49-07 | SATISFIED | Truth 5 |

### Key Link Verification and wiring

All 17 plans: key links verified by `verify.key-links` (for example `run-bounded.ts` to `bounded-run-model.ts`, `generate-role-adapters.ts` to `host-tools.ts`, `17-task-claim.md` to `claim.js` and `recover.js`, `state-check.ts` to `claim.ts`, `install.ts` to `uninstall.ts`). The programs are installed by the installer: `tools/grugops/` in the scratch install held `run-bounded.js`, `recover.js`, `claim.js`, `state-check.js`, `note.js` and the rest, and the installed copies ran. The committed `.js` was run directly, and the orchestrator reports that `npm run build` and the freshness check pass at HEAD; I did not re-run the build.

### Data-Flow Trace (Level 4)

| Artifact | Data | Source | Real data | Status |
| -------- | ---- | ------ | --------- | ------ |
| `state-check.js` `UNQUEUED` | role notes vs queue entries | reads `.grugops/context/*` and `.grugops/queue/{pending,claimed,done}` from disk | Yes (a note I wrote surfaced; claimed and returned notes did not) | FLOWING |
| `claim.js sweep` | claim record `host`, `pid`, `at` | `claimed/<task>/claim.md` written by `claim.js claim` | Yes (editing the record changed the sweep's class from `live` to `foreign` to `reclaimed`) | FLOWING |
| `recover.js salvage` | `git status` | live git state, snapshot built through a temporary index | Yes (salvage commit held the tracked edit and the new file) | FLOWING |
| installer closing note | kit config path | resolved `GRUGOPS_HOME` | Yes | FLOWING |

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
| -------- | ------- | ------ | ------ |
| Tree kill at limit | `run-bounded.js --time 2 -- sh -c 'sleep 300 & sleep 300 & wait'` | exit 124 at 2.09 s, no leftover | PASS |
| Limit refusals | `--time 1.5`, `--time 3601`, `--memory 51%` | each exit 125, naming the config key | PASS |
| Own exit code kept | `-- sh -c 'exit 7'` | exit 7 | PASS |
| Leftover report and check | command leaving `sleep 40`; then `--check-left <handle>` | `left running:` line with handle; later `nothing left` | PASS |
| Sweep origin classes | live pid, foreign host, dead stale pid | `live`, `foreign`, `reclaimed` | PASS |
| Salvage | `recover.js salvage abc-1` in a dirty checkout | salvage branch with both files, working tree unchanged | PASS |
| UNQUEUED | `state-check.js . ` and `--json` | line and JSON field, exit 0 | PASS |
| kitRoot check and replace | `install.js --check`, then re-install | FAIL line, then replaced | PASS |
| Structure validator | `VALIDATE_KIT_ROOT=. node scripts/validate-agent-factory.js` | `ALL CHECKS PASSED` | PASS |
| Worktree offer and refusals, `memory: not enforced` branch, macOS and Windows kill | not run by hand | the kit's test files (`recover.test.ts`, `run-bounded.test.ts`) cover them; the orchestrator reports the full suite green on b9d50f3e (16551 tests, 0 failed). I did not run vitest, as instructed. | SKIPPED, `UNKNOWN - verify` by me |

I did not take the suite result as my own evidence; I list it as the orchestrator's. Side effect to disclose: my install check wrote a kit copy to `~/.grugops`, which did not exist before. I removed it (every file was less than 30 minutes old) and the scratch repository. Nothing in the repository was changed (`git status` shows only the untracked `grugops-roadmap-proposal.md`, which I did not read or touch).

### Probe Execution

None declared by the phase plans, and no `scripts/*/tests/probe-*.sh` exists. Step 7c: not applicable.

### Anti-Patterns Found

Debt markers (`TBD`, `FIXME`, `XXX`) in lines added by the phase outside test files: none. No placeholder or stub implementation found in the run-bounded, claim, recover or state-check programs; each ran and produced real output.

### Round-2 code review warnings (49-REVIEW.md, 6 warnings, 5 info, all recorded `open`)

None is a critical finding. I read each against the 11 requirements, the 5 success criteria and the plan truths. None blocks a requirement or a roadmap criterion. WR-01 and WR-05 should be fixed before Phase 51 builds on Workflow 17.

| Finding | Blocks a must-have? | Reasoning |
| ------- | ------------------- | --------- |
| WR-01: step 4 makes a fresh worktree for the new agent, step 5 then offers it for removal | No. Real defect, workflow self-contradiction. | I confirmed the order in `17-task-claim.md`: step 4 creates the worktree, step 5 offers every clean worktree, and step 5's sentence "a worktree a new agent is about to use is never offered" is false. RECOV-03 is "deletes nothing unasked" and the offer is removed only on a human's answer, so nothing is deleted silently and nothing is lost (a fresh worktree at HEAD holds no work). Plan 49-13's own truth says a later session lists the fresh worktree in the offer, which holds. The harm is that a human answering `all` removes the folder step 6 then has to hand the agent. Fix: create the worktree in step 6, after the offer. |
| WR-02: lstat ENOTDIR on an index-marked path stops `worktrees` (exit 2) and makes salvage refuse that checkout | No. Edge case, fails safe. | It needs an assume-unchanged or skip-worktree path under a replaced folder. The command says it removed nothing; salvage prints `salvage-left:` and nothing is discarded. RECOV-02 and RECOV-03 hold in the normal and common refusal cases; the edge hides the offer and the salvage of that one checkout. |
| WR-03: a worktree folder with a dangling `.git` file and no record is saved under the main checkout's name and never listed | No. | The files are in a commit (not lost, not discarded, not adopted as verified); they are mislabelled as possibly the human's own work and the folder is not offered. |
| WR-04: a misspelled `bounded_run` key is ignored, so the built-in 3600 s ceiling applies silently | No. | Limits are still enforced at the documented defaults (BOUND-01, BOUND-02 hold). It is the unfinished corner of round-1 WR-07 (a human who meant to lower the ceiling does not get that). |
| WR-05: the count-of-three human gate and the fresh-worktree rule have no path for a `reclaimed` task | No for the requirements and the 5 criteria; it leaves one 49-13 plan truth only half true. | The 49-13 truth "a named human is asked before any new agent starts when the folder holds three `salvage-left:` notes; the claim stays" holds for `dead` tasks. A `reclaimed` task has no claim, step 6 re-spawns only `dead` lines, and step 8's refill (`## Keep capacity full`) claims it from `pending/` with no reference to the count, to a pending human answer, or to the fresh worktree (I read the refill text and confirmed this). Salvage itself still runs for it in step 4, so nothing is deleted or adopted, but the new agent can start in the old checkout after repeated incomplete salvages without the human being asked. This is the one place I would call the guard incomplete. It is an added safeguard (D-24) beyond the requirement text. I rate it a WARNING, not a gap against the roadmap contract. If you want the plan truth strictly satisfied, close it with a gap plan before Phase 51 edits the same workflow. |
| WR-06: two new `run-bounded` tests depend on machine speed | No. | Test reliability only; the behaviors they check passed when I ran them by hand. A flake is likely under load. |

Info items IN-01 to IN-05 are code quality or text precision notes (IN-03: the protocol's line 47 "stop each background command you started" conflicts with line 43's "stop nothing a `left running:` line names"; read together the leftover rule is meant to win, but line 47 gives no exception). None defeats a must-have. IN-03 adds to the BOUND-03 discrepancy below.

### Discrepancy to settle by decision

REQUIREMENTS.md BOUND-03 (reworded by D-28 on 2026-12-18) carries an exception for a process a bounded command left running, which the agent hands to the Orchestrator and stops none of. ROADMAP success criterion 2 still reads "tells the agent to stop every background command it started before hand-back". Plan 49-16 left that line alone on purpose. The code follows the requirement (protocol lines 43 and 47). The two documents therefore disagree. I verified against the stricter reading for the commands an agent starts itself, and the exception holds for leftovers. Not a gap, but a human should either update the roadmap line or accept the difference, so a later verifier does not flag it.

### Human Verification Required

1. **Host session follows Workflow 17 recovery.** Test: start Claude Code in a repository with a stale dead claim, an uncommitted edit and a leftover agent worktree. Expected: sweep, salvage, `observation` note, one fingerprinted worktree offer, adopt before re-spawn. Why human: model adherence to the prose is `UNKNOWN - verify`.
2. **Whole-tree stop on macOS and Windows.** Expected: tree gone at the limit, exit 124. Why human: Linux only here; Windows is covered by Phase 50 (WIN-03).
3. **Start methods that survive a child's out-of-memory kill (BOUND-04).** Expected: the Orchestrator survives. Why human: every method except the run-bounded one is `UNKNOWN - verify` and unrun.
4. **Non-Claude host session identity.** Expected: a usable process id for a claim, so leftover claims classify as `dead`. Why human: only Claude Code sets `CLAUDE_PID`; on the other five hosts a recorded `pid: unknown` waits for a named human, a stated known limit.

### Gaps Summary

No failed truth, no missing or stub artifact, no unwired key link, no blocker anti-pattern. Goal achieved at the level programs can show: a probe run through `run-bounded.js` cannot outlive its limit on Linux, a dead agent's claim, edits and worktrees are reported and salvaged by programs that delete and adopt nothing unasked, and a role note that skipped the queue prints an `UNQUEUED` line. The remaining risk sits in the Workflow 17 prose (WR-01, WR-05) and in four things only a human or another host can settle.

---

_Verified: 2026-12-18T13:40:00Z_
_Verifier: Claude (gsd-verifier)_
