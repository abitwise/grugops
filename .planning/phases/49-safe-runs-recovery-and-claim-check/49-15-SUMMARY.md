---
phase: 49-safe-runs-recovery-and-claim-check
plan: 15
subsystem: bounded-runs
tags: [run-bounded.js, left-running, --check-left, --stop-left, process-group, systemd-scope, cgroup.procs, reset-failed, runnable-embeds, gap-closure, WR-09, IN-01, D-25, T-49-03, T-49-05, T-49-07]

requires:
  - phase: 49-safe-runs-recovery-and-claim-check
    provides: "plan 49-01 (bounded-run-model.ts, run-bounded.ts), plan 49-09 (the rebuild path for a stale embed region), plan 49-14 (the refusing config parser, the pid-filtered unit list and the empty PATH folder in the tests)"
provides:
  - "bounded-run-model.ts: parseProcStat, parsePsLine, LEFT_SHOWN, the handle grammar (formatLeftHandle, parseLeftHandle) and leftRunningLine"
  - "run-bounded.js: after a command ends with no limit fired, one `run-bounded: left running: ...; handle H` line before the last line, on both POSIX routes; nothing is stopped and the exit code stays the command's own"
  - "`run-bounded.js --check-left <handle>` and `--stop-left <handle>`, answering on stdout with `nothing left H` (0), `stopped H (N processes)` (0), the `left running:` line (1) or `refused H: REASON` (1); a malformed handle or a mode beside anything else is 125"
  - "A group handle is proved before any signal: not the caller's own group, no running leader, and a witness with the same start time still in the group"
  - "On the scope route, `systemctl --user stop` and `reset-failed` after every kill and after a run that left nothing, until systemd no longer lists the unit (IN-01)"
  - "49-SECURITY.md: T-49-03, T-49-05, T-49-07 and AR-49-02 amended, AR-49-02 accepted by D-25, one audit-trail row"
affects: [49-16, 49-17]

actuals:
  tokens: 30703     # chars/4 over the realized diff of this plan's five commits (122813 chars of +/- lines)
  tasks: 3
  commits: 5
plan_head_before: 753d1acd784f242ae181f43efb80c42ada2351c2
plan_head_after: d2c54202303c34329a009d02681f6cbf247fa1a4

tech-stack:
  added: []
  patterns:
    - "Report, do not stop: a finished command's leftovers get a line and a handle; only the Orchestrator's `--stop-left` signals them (D-25)"
    - "Prove a process group before signalling it: a witness pid with the same start time still in the group shows the group never emptied, so its id was never free for reuse"
    - "A test that could signal a group runs the signalling process inside a throwaway detached group, so a failed refusal can never reach the test runner's own group"

key-files:
  created:
    - .planning/phases/49-safe-runs-recovery-and-claim-check/49-15-SUMMARY.md
  modified:
    - scripts/bounded-run-model.ts
    - scripts/bounded-run-model.js
    - scripts/bounded-run-model.test.ts
    - scripts/runnable-ref/run-bounded.ts
    - scripts/runnable-ref/run-bounded.js
    - scripts/runnable-ref/run-bounded.test.ts
    - scripts/runnable-ref/runnable-exit-contract.test.ts
    - scripts/generate-runnable-embeds.ts
    - scripts/generate-runnable-embeds.js
    - .planning/phases/49-safe-runs-recovery-and-claim-check/49-SECURITY.md
    - "the other seven runnables, .ts and .js (RUNNABLE_SET_STAMP moved)"

key-decisions:
  - "The mode answers on stdout carry no `run-bounded: ` prefix (`nothing left H`, `stopped H (N processes)`, `left running: ...`, `refused H: REASON`); only the stderr line during a run has the prefix"
  - "A group handle's group or witness pid below 2 is refused by the grammar, because a signal to group 1 reaches every process"
  - "parsePsLine (the macOS `ps -A` row parser) lives in the model with a unit case, not in the program; the macOS listing itself stays UNKNOWN - verify"
  - "Names are read from the comm field of /proc/PID/stat, not /proc/PID/comm, so the same read gives the state and zombies are left out"
  - "An active scope with no process in it is `nothing left`, and is stopped when its run is no longer going (the second IN-01 case)"
  - "When systemd cannot be asked about the scope after the command ends, the line says `an unknown number of processes` with the unit as handle, and the unit is kept"

patterns-established:
  - "Left-running line: `run-bounded: left running: N processes (pid P NAME, ... and K more); <systemd ends them at the time limit | no limit applies to them now>; handle H` (or `; no handle`)"
  - "Handle grammar: `grugops-bounded-<pid>-<8 hex>` (scope) or `group-<pgid>-<pid>.<start>[-<pid>.<start>]...` with one to five witnesses, at most 160 characters"

requirements-completed: [BOUND-01, BOUND-03]

coverage:
  - id: D1
    description: "The model reads /proc stat and ps rows, round-trips and refuses handles (letters, leading zeros, no or six witnesses, group 0 or 1, over 160 characters), and builds the left-running line with control characters removed and names cut to 32"
    requirement: BOUND-03
    verification:
      - kind: unit
        ref: "scripts/bounded-run-model.test.ts#the left-running handle grammar (plan 49-15, D-25); leftRunningLine (plan 49-15, D-25); parseProcStat; parsePsLine"
        status: pass
    human_judgment: false
  - id: D2
    description: "Off the scope route a leftover is named with a handle before `finished with exit N`, still runs after the run, and `--check-left` / `--stop-left` act on it; exit 3 passes through; a child that ends in 200 ms and a run that leaves nothing give no line; six children give `and 1 more`; the reviewer's bash case behaves the same"
    requirement: BOUND-01
    verification:
      - kind: integration
        ref: "scripts/runnable-ref/run-bounded.test.ts#left running off the scope route: reported with a handle, never stopped by the run (plan 49-15, D-25, WR-09)"
        status: pass
      - kind: manual_procedural
        ref: "PATH=<folder with sleep> node scripts/runnable-ref/run-bounded.js --time 3 -- bash -c 'sleep 12 & echo started' (exit 0, the sleep named, alive after 7 s, --check-left exit 1, --stop-left exit 0 and gone)"
        status: pass
    human_judgment: false
  - id: D3
    description: "On the scope route a group leftover and a detached one are named with the unit as handle and stopped by it; a check after systemd's time limit clears the failed unit; no unit of a run is left after an early SIGTERM, the time limit, or a run that leaves nothing"
    requirement: BOUND-01
    verification:
      - kind: integration
        ref: "scripts/runnable-ref/run-bounded.test.ts#left running on the scope route: the unit is the handle (plan 49-15, D-25, IN-01)"
        status: pass
    human_judgment: false
  - id: D4
    description: "A forged or stale handle stops nothing: the caller's own group, a running leader, ended witnesses, a different start time and a scope whose run still goes are refused with every process the test made still running; malformed handles and misused modes are exit 125"
    requirement: BOUND-01
    verification:
      - kind: integration
        ref: "scripts/runnable-ref/run-bounded.test.ts#a forged or stale handle stops nothing (plan 49-15, D-25, T-49-69)"
        status: pass
      - kind: integration
        ref: "scripts/runnable-ref/runnable-exit-contract.test.ts#the modes through the committed run-bounded.js: 125 for a malformed handle, 0 for an empty group, 1 for a refused one"
        status: pass
    human_judgment: false
  - id: D5
    description: "The run-bounded header (LEFT RUNNING, the modes' exit 0, 1 and 125) and the four amended rows of 49-SECURITY.md say what the code now does"
    requirement: BOUND-01
    verification:
      - kind: other
        ref: "grep -c 'Amended by plan 49-15' 49-SECURITY.md prints 4; grep -c 'with every process it started' run-bounded.ts prints 0; threats_open 0 and status verified unchanged; runnable-exit-contract.test.ts header rows pass"
        status: pass
    human_judgment: false

duration: 20min
completed: 2026-12-18
status: complete
---

# Phase 49 Plan 15: a finished command's leftovers are reported with a handle, and only the Orchestrator stops them Summary

**When a bounded command ends and leaves processes running, run-bounded now stops none of them. It prints one `run-bounded: left running: ...; handle H` line just before `finished with exit N`, and the exit code stays the command's own. `run-bounded.js --check-left H` and `--stop-left H` let the Orchestrator check on them or stop them later. A group handle is proved before any signal: it may not be the caller's own group, its leader may not still run, and a witness with the same start time must still be in the group. A scope handle is refused while its run still goes. On the systemd route, every kill and every run that left nothing now ends with `systemctl --user stop` and `reset-failed`, so no unit is left behind (IN-01).**

## Performance

- **Duration:** 20 min
- **Started:** 2026-12-18T11:00:33Z
- **Completed:** 2026-12-18T11:20:52Z
- **Tasks:** 3
- **Files modified:** 24

## Accomplishments
- WR-09 is closed by a report and an Orchestrator decision (D-25), not by an automatic stop. The reviewer's `bash -c 'sleep 12 & echo started'` under `--time 3` without a scope now prints `run-bounded: left running: 1 process (pid P sleep); no limit applies to them now; handle group-<pgid>-<pid>.<start>` before `finished with exit 0`. The sleep was still running 7 seconds later. `--check-left` answered with exit 1 and `--stop-left` with `stopped H (1 process)`, and the sleep was gone after that.
- On the scope route, a leftover that called setsid is seen as well, because the members come from the scope's `cgroup.procs`. The handle is the unit name, the line says `systemd ends them at the time limit`, and the unit is left for the Orchestrator.
- The stop by handle reaches only what the finished command left. A forged or stale handle (the caller's own group, a group whose leader runs, ended witnesses, a different start time, a scope whose run still goes) is refused, and the tests show that every process they made still runs afterwards.
- IN-01 is closed. After a time, memory, signal or unexpected-error kill, and after a run that left nothing, no unit of the run is listed. `--check-left` clears a scope that systemd ended at its time limit.
- The header now has a LEFT RUNNING section and the modes' exit codes. 49-SECURITY.md has T-49-03, T-49-05, T-49-07 and AR-49-02 amended with evidence at the committed lines and one audit-trail row; status stays `verified` and `threats_open` stays 0.

## Task Commits

1. **Task 1: tracer, a leftover off the scope route is reported with a handle and stopped by `--stop-left` (D-25, WR-09)**: `30832be8` (test, RED), `1e478306` (feat, GREEN)
2. **Task 2: the scope route by unit, forged handles, no unit left after a kill (D-25, IN-01)**: `5887cc68` (test, RED), `48d97c91` (feat, GREEN)
3. **Task 3: the header and the security record (D-25, T-49-03, T-49-05, T-49-07)**: `d2c54202` (docs)

**Plan metadata:** recorded in the docs commit that follows this summary.

## TDD record

- **Task 1 RED:** 41 cases failed. The 35 model cases failed with `parseProcStat is not a function` (and the same for the other new exports), because the functions did not exist yet: the cases ran and stopped at the missing behaviour, with no load or syntax fault. The 6 program cases failed on their assertions: the line before the last was the first line (`run-bounded: time 600 s enforced; memory: not enforced`), not a `left running:` line, and the usage did not name the modes. The two no-line cases passed, as they should before the change.
- **Task 1 tracer gate:** after GREEN, the verify ran again (generate, freshness, 194 tests in 3 files, both greps) and passed, and the reviewer's command was also run by hand. Only then did Task 2 start.
- **Task 2 RED:** 6 cases failed on their assertions: the two scope leftover cases (no `left running:` line on the scope route), the scope handle refusal (`a scope handle is not read yet`, Task 1's interim answer) and the three header rows (no `//   exit 0` or `//   exit 1` line). Some Task 2 cases passed before the change, and they now pin that behaviour: the early-SIGTERM and time-limit no-unit cases, the forged group handles (Task 1 built the proof, as its step 5 asks) and the mode refusals.
- **GREEN:** the targeted files passed after each change. No REFACTOR commit was needed.
- No formal `tdd-red-evidence` record was written, because `workflow.tdd_mode` is false and this is an `execute` plan.

## Verification

- `npm run build`, `npm run freshness:runnable-embeds` (9 targets fresh), `npm run freshness` (111 outputs fresh) and `npm run typecheck` all exited 0.
- One vitest call over bounded-run-model, run-bounded, runnable-exit-contract, generate-runnable-embeds and install/mode-census: 5 files, 274 tests passed, and the scope cases ran on this machine. No EDQUOT was seen. check-foundation-guards.test.ts and note.test.ts (498 tests) also passed.
- `node scripts/check-foundation-guards.js`, `node scripts/check-imperative-lexicon.js`, `node scripts/check-diff-disposition.js` and `VALIDATE_KIT_ROOT=. node scripts/validate-agent-factory.js` all ended with ALL CHECKS PASSED.
- No process or unit was left behind. After each run, `ps` found none of the test commands, and `systemctl --user list-units --all 'grugops-bounded-*'` listed nothing. The test file's own `afterAll` lists the units of its scope runs by pid and expects none.
- The acceptance greps passed. `parseLeftHandle` appears once, `left running` 7 times (at least 2 were required), `cgroup.procs` twice, `"stop"` once, `Amended by plan 49-15` 4 times (at least 3 were required) and `with every process it started` 0 times. `run-bounded.ts:458-473` is gone, and `pkill` and `killall` appear in neither the .ts nor the .js.
- The full suite was not run here; plan 49-17 runs it.

## Decisions Made

See `key-decisions` in the frontmatter. In short: the mode answers on stdout have no prefix, and the grammar refuses group 0 and 1. The ps row parser sits in the model with a unit case. Names come from the stat comm field, so zombies drop out in the same read. An empty active scope reads as nothing left.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 2 - Correctness] parsePsLine is in the model, and the model imports stripControlChars**
- **Found during:** Task 1
- **Issue:** the plan placed the `ps` listing in run-bounded.ts. A parser that nothing tests would stay unproven on every machine. leftRunningLine also needs stripControlChars, while the model's header said that it imports nothing.
- **Fix:** parsePsLine became a model export with unit cases and an embed root. The model imports stripControlChars from scripts/state-rules.ts, which is an earlier authority in the same embed row, so the region holds it only once. The model header now says that it imports this one rule.
- **Files modified:** scripts/bounded-run-model.ts, scripts/generate-runnable-embeds.ts
- **Commit:** `1e478306`

**2. [Rule 1 - Robustness] The scope stop is read again until systemd no longer lists the unit**
- **Found during:** Task 2
- **Issue:** a single `stop` followed by `reset-failed` can leave a transient unit loaded for a moment. In that case a check right afterwards still lists it.
- **Fix:** endScope runs `stop` and `reset-failed`, then reads LoadState, up to 20 times, 50 ms apart, until the unit is no longer loaded.
- **Commit:** `48d97c91`

**3. [Rule 3 - Blocking] The new exit rows read the whole header entry**
- **Found during:** Task 3
- **Issue:** the header's `exit 1` entry was wrapped onto continuation lines. contractLine reads only the first line, so the row that looks for `nothing was signalled` failed.
- **Fix:** the plan-49-15 rows now use contractEntry, which reads the `//   exit N ` line together with its indented continuation lines. The one-line-per-code rule and contractLine are unchanged.
- **Files modified:** scripts/runnable-ref/runnable-exit-contract.test.ts
- **Commit:** `d2c54202`

**4. [Rule 2 - Safety] The tests were changed in three ways so that a failure could not reach a process they did not start**
- **Found during:** Tasks 1 and 2
- **Issue:** three things could have let a failing test act on, or lose track of, a process. A test that forges the caller's own group could have signalled the test runner's group if the refusal were missing. A leftover whose line was missing could not be tracked; the first RED run left one `sleep` alive for 12 s until it ended by itself. And a reused pid could be killed in cleanup.
- **Fix:** the caller's-own-group case runs run-bounded inside a throwaway detached group. The reviewer's bash case writes `$!` to a pid file, and its exact text was checked by hand. Every made process is recorded with its start time, and afterEach kills it only while the start time still matches.
- **Files modified:** scripts/runnable-ref/run-bounded.test.ts
- **Commits:** `30832be8`, `5887cc68`

**5. [Rule 1 - Accuracy] AR-49-02's Rationale cell is amended too**
- **Found during:** Task 3
- **Issue:** the plan named only the Accepted By cell of AR-49-02. Its Rationale cell repeated the old T-49-07 text, which says that "run-bounded's time limit is the bound for routed runs", and that is no longer true off the scope route.
- **Fix:** the Rationale cell now opens with the same "Amended by plan 49-15" sentence, and the Accepted By cell names D-25. This is why the count is 4 and not 3.
- **Commit:** `d2c54202`

**Total deviations:** 5 auto-fixed (2 correctness, 1 robustness, 1 blocking, 1 accuracy). **Impact:** none on scope. Each one keeps the code testable, the tests safe, or the record true.

### Plan notes

- `scripts/generate-runnable-embeds.test.ts` is in `files_modified`, but it needed no change: no case there pins the roots of the run-bounded row, and it passed as it was.
- Until Task 2 replaced it, Task 1's interim answer for a scope handle was `refused H: a scope handle is not read yet` (exit 1, nothing signalled).

## Issues Encountered

None beyond the deviations above. The rebuild path from plan 49-09 (`npx tsc --noEmitOnError false`, then `node scripts/generate-runnable-embeds.js`, then `npm run build`) was needed once, when the program first named the new roots.

## Known Stubs

None. The `UNKNOWN - verify` strings in the header (Windows looks for nothing; the macOS `ps` listing) are recorded residuals, not stubs.

## Next Phase Readiness

Ready for 49-16, which writes the agent and Orchestrator text that acts on the line and the handle. The answers that text reads are: the stderr line `run-bounded: left running: ...; handle H`, and on stdout `nothing left H` (0), `stopped H (N processes)` (0), `left running: ...` (1) and `refused H: REASON` (1). Plan 49-17 runs the full suite.

## Self-Check: PASSED

- FOUND: scripts/bounded-run-model.ts (`export function parseLeftHandle`)
- FOUND: scripts/runnable-ref/run-bounded.ts (`--stop-left`, `LEFT RUNNING`, `its run is still going`)
- FOUND: .planning/phases/49-safe-runs-recovery-and-claim-check/49-SECURITY.md (`Amended by plan 49-15`, 4 cells)
- FOUND commits: 30832be8, 1e478306, 5887cc68, 48d97c91, d2c54202 (each an ancestor of HEAD)
