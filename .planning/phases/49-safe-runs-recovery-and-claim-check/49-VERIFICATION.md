---
phase: 49-safe-runs-recovery-and-claim-check
verified: 2026-12-18T13:40:00Z
status: human_needed
score: 5/5 must-haves verified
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
  - "README.md"
  - "agent-factory/roles/_role-switch-protocol.md"
  - "agent-factory/workflows/17-task-claim.md"
  - "docs/usage.md"
  - "install/host-tools.ts"
  - "install/install.ts"
  - "scripts/bounded-run-model.ts"
  - "scripts/claim.ts"
  - "scripts/recover-model.ts"
  - "scripts/runnable-ref/claim.ts"
  - "scripts/runnable-ref/recover.ts"
  - "scripts/runnable-ref/run-bounded.js"
  - "scripts/runnable-ref/run-bounded.ts"
  - "scripts/runnable-ref/state-check.ts"
covered_digest: "v4:sha256:52afdba242e30369d9481b41a1df24a32fe465a3a76adaab3730342844831e92"
behavior_unverified: 0
overrides_applied: 0
re_verification: false
human_verification:
  - test: "Start a real host session (Claude Code first) in a repository with a dead agent's leftovers: a stale claim whose process is gone, an uncommitted edit, a leftover agent worktree. Watch the Orchestrator follow Workflow 17 session-start steps 2 to 6."
    expected: "It runs the sweep, runs `recover.js salvage` for each `dead` or `reclaimed` line, records an unverified `observation` note naming the branch, offers the worktrees once with the fingerprint, asks the human before any removal, and adopts before each re-spawn."
    why_human: "Whether a host model follows the new Workflow 17 recovery steps is `UNKNOWN - verify`. The programs were run directly and behave as specified; no test exercises a model following the prose."
  - test: "Run `node tools/grugops/run-bounded.js --time 3 -- <command that spawns children>` on macOS and on Windows (PowerShell), and stop a whole tree."
    expected: "The whole process tree is gone at the limit, exit 124, last stderr line `stopped at time limit`."
    why_human: "Only Linux was run here. BOUND-01 names Linux, macOS and Windows; macOS and Windows tree kill is `UNKNOWN - verify` until Phase 50 runs it on `windows-latest` and a human runs macOS."
  - test: "Try each start method in docs/usage.md `Keep the Orchestrator running when a command runs out of memory` against a real out-of-memory kill of a child."
    expected: "The Orchestrator survives the child's kill with the method applied."
    why_human: "BOUND-04 asks only that each method be marked `UNKNOWN - verify` unless run live. They are so marked; whether they work is not shown. Only the run-bounded method is backed by the kit's own Linux tests."
  - test: "On Codex CLI, Antigravity CLI, OpenCode, GitHub Copilot CLI and Pi, check whether a shell command can see a process id for its session."
    expected: "A claim records a usable `pid`, so the sweep can class a leftover claim `dead` there."
    why_human: "Only Claude Code sets `CLAUDE_PID` today. On the other five hosts every leftover claim prints `unknown` and waits for a named human. Workflow 17 states this as a known limit. Host session identity there is `UNKNOWN - verify`."
---

# Phase 49: Safe runs, recovery and claim check Verification Report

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
