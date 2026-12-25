---
phase: 50-windows-ci-green
plan: 23
subsystem: tooling
tags: [windows, run-bounded, process-group, setsid, job-object, pid-reuse, outside-stop, gap-closure]
status: complete

requires:
  - phase: 50-21
    provides: "the open gate line"
  - phase: 50-18
    provides: "treeAfterStop and the staged stops that the new cases build on"
provides:
  - "run-bounded's last line names the process group where only the group was checked"
  - "a test cleanup that never signals a pid it has seen gone"
  - "a measurement on windows-latest of what an outside stop of run-bounded leaves running, and three texts that say it"
  - "50-TRIAGE row and by-name line W50-T270"
affects: [50-24, 50-verification, run-bounded, windows-ci]

actuals:
  tokens: 18621   # chars/4 over git diff a206b92a..61c6ac81
  tasks: 3
  commits: 4      # measured: git rev-list --count
plan_head_before: a206b92aa36188cab7cd3d8f2e8426dc44795acb
plan_head_after: 61c6ac810b95b54e13b3b8d6b35d8d1460bd4601

tech-stack:
  added: []
  patterns:
    - "a test signals a pid only while it is known to be the process the case made, and forgets it once it was seen gone"
    - "whether a process still runs after its parent died is read from a heartbeat file, not from its pid"

key-files:
  created:
    - .planning/phases/50-windows-ci-green/50-23-SUMMARY.md
  modified:
    - scripts/runnable-ref/run-bounded.ts
    - scripts/runnable-ref/run-bounded.js
    - scripts/runnable-ref/run-bounded.test.ts
    - install/install.test.ts
    - CHANGELOG.md
    - docs/usage.md
    - .planning/phases/50-windows-ci-green/50-TRIAGE.md
    - .planning/phases/50-windows-ci-green/50-SECURITY.md
    - .planning/phases/50-windows-ci-green/deferred-items.md
    - .planning/todos/pending/windows-run-bounded-external-stop.md

key-decisions:
  - "On the POSIX route with no systemd scope a known stop reads `process group killed`; in a scope and on Windows it still reads `process tree killed` (WR-06)"
  - "The plan 50-03 decision (option-a) stays word for word; dated notes tell the named human that the behaviour behind it is different"

patterns-established:
  - "A skipped or measured Windows behaviour is written into a shipped text only as the probe showed it"

requirements-completed: [WIN-03]  # already ticked before this plan; WIN-01 is this plan's too and stays open until the phase verifier passes

coverage:
  - id: D1
    description: "On the group route a known stop names only the group, and a process that called setsid is shown to outlive it"
    requirement: WIN-03
    verification:
      - kind: integration
        ref: "scripts/runnable-ref/run-bounded.test.ts#group route: a process that called setsid outlives the stop, and the line names only the group (review WR-06)"
        status: pass
    human_judgment: false
  - id: D2
    description: "On windows-latest the time limit and the tree kill work, and the last line there still names the process tree"
    requirement: WIN-03
    verification:
      - kind: integration
        ref: "windows-probe 51716637629: the two time-limit cases, the Windows-route cases and the installed run-bounded.js passed by name"
        status: pass
    human_judgment: false
  - id: D3
    description: "The test cleanup never signals a pid that was seen gone"
    requirement: WIN-01
    verification:
      - kind: unit
        ref: "scripts/runnable-ref/run-bounded.test.ts#the cleanup of this file signals only what this file still has running (review WR-07)"
        status: pass
    human_judgment: false
  - id: D4
    description: "What an outside stop of run-bounded leaves running is measured on Linux and on windows-latest, and the header, the changelog and docs/usage.md say it"
    requirement: WIN-03
    verification:
      - kind: integration
        ref: "scripts/runnable-ref/run-bounded.test.ts#an outside SIGKILL of run-bounded: what keeps running is what the header says (review WR-08)"
        status: pass
    human_judgment: false
  - id: D5
    description: "The named human can see that the behaviour behind their plan 50-03 decision is different from what they read then"
    verification: []
    human_judgment: true
    rationale: "Only the named human can confirm or change that decision; it is part of human item 4 of 50-VERIFICATION.md"

duration: 57 min
completed: 2026-12-25
---

# Phase 50 Plan 23: run-bounded says what it checked Summary

**run-bounded now says `process group killed` where it checked only the process group. A run on windows-latest showed that an outside stop ends the command itself but leaves a detached process it started. The test file no longer signals pids it has seen gone.**

## Performance

- **Duration:** 57 min, part of it spent waiting for other test suites on this machine
- **Started:** 2026-12-25T02:49Z
- **Completed:** 2026-12-25T03:46Z
- **Tasks:** 3 of 3
- **Files modified:** 10, plus this summary

## Accomplishments

### Task 1: the cleanup signals only what still runs (WR-07)

There is one list, `made`. `goneWithin` forgets a pid it saw gone. `stopMade` and `endPid` signal an entry only while it is known to be the same process: by its start time on Linux, by being alive elsewhere. `withStagedStop` reads `alive.json` first and never tracks a pid that had ended.

**Red on the old hook bodies** (a local clone, `13 failed | 69 passed (82)`). The first new case:

```
a tracked child that goneWithin saw gone: the cleanup signals nothing
AssertionError: expected [ Array(5) ] to deeply equal []
```

The five numbers were pids of processes that had already ended. The expectation in `withStagedStop` failed in ten staged stops, for example:

```
AssertionError: a pid that had ended as run-bounded exited is not tracked: expected [ 530218 ] to deeply equal []
```

A small chance stays off Linux, where no start time can be read: a process that ended unseen, its pid already reused. The comment in the file says so.

### Task 2: the words follow the route (WR-06)

| Route | A stop that worked reads |
|---|---|
| systemd scope | `process tree killed` |
| Windows | `process tree killed` |
| POSIX with no scope | `process group killed` |

The `Error: ` line follows the same rule. A stop that is not known keeps its words. The diff changes no `process.kill`, no `spawnSync` call and no exit code.

**Red on the unchanged program** (a local clone, `5 failed | 78 passed (83)`):

| Case | Received on the old form |
|---|---|
| no scope, `--time 2` | `stopped at time limit 2 s (process tree killed)` |
| no scope, SIGTERM | `stopped by SIGTERM (process tree killed)` |
| group gone, no process list | `stopped at time limit 1 s (process tree killed)` |
| **a process that called setsid still runs** | `stopped at time limit 1 s (process tree killed)` |
| unexpected error whose stop works | `The command's process tree was killed.` |

### Task 3: an outside stop, measured (WR-08)

One case with no skip ends run-bounded with `child.kill("SIGKILL")` and reads two heartbeat files more than two seconds later.

| System | The command | A detached process it started |
|---|---|---|
| windows-latest, probe 51716637629 | has ended | still runs |
| Linux, this machine | still runs | still runs |

This is what the libuv source led the plan to expect, so the texts did not have to change after the probe. The run-bounded header, CHANGELOG.md and docs/usage.md now say it. The header's sentence on a SIGKILL of run-bounded speaks of POSIX only.

**For the named human:** option-a of plan 50-03 was chosen after reading that the command keeps running. It does not, but what it started can. The decision stands as recorded and nobody has confirmed it again. It is part of human item 4 of 50-VERIFICATION.md. The notes are in 50-TRIAGE.md (`## Decisions`) and in the TR-50-01 rationale of 50-SECURITY.md, where nothing else changed.

## Verify results

| Command | Result |
|---|---|
| Task 1, run-bounded.test.ts with check-platform-shapes.test.ts | exit 0, `Test Files  2 passed (2)`, `Tests  125 passed (125)` |
| Task 1, the second list is gone | count 0 |
| Task 2, four files with vitest | exit 0, `Test Files  4 passed (4)`, `Tests  602 passed (602)` |
| Task 2, the installed runnables | exit 0, `Tests  1 passed \| 535 skipped (536)` |
| Task 2, typecheck, freshness, build parity, embeds, hook manifest, at 98795585 and again at e649bb1e | exit 0, `Hook manifest fresh: 1 decider(s), 15 module hash(es) match a fresh derivation.` |
| Task 3, two files with vitest, at e649bb1e | exit 0, `Test Files  2 passed (2)`, `Tests  134 passed (134)` |
| Task 3, silent-skip census, at e649bb1e | exit 0, `Tests  16 passed \| 27 skipped (43)` |
| Task 3, probe report with five `--require-pass` | exit 0 |
| Task 3, skips against the Ubuntu report, and the triage check | exit 0, `94 test(s) skipped here and not in ...`, `270 triage rows; 48 union files checked` |
| Task 3, public texts, dependencies, roles, at e649bb1e | exit 0, `ALL CHECKS PASSED` four times |

**Windows-latest probe:** run 51716637629, head e649bb1e, job 159873177851: 672 passed, 0 failed, 95 skipped in 6 files. In run-bounded.test.ts 56 passed, 0 failed, 28 skipped. The setsid case is reported skipped there, as W50-T270.

After the local runs no process of this test file was left running.

## Task Commits

1. **Task 1** - `b6cf510e` (test)
2. **Task 2** - `98795585` (fix)
3. **Task 3** - `e649bb1e` (fix), `61c6ac81` (docs)

## Decisions Made

As in the frontmatter.

## Deviations from Plan

**1. No stamp line changed.** The plan expected new `RUNNABLE_SET_STAMP` values in the eight runnables. The stamp covers only the generated regions, and these changes are outside them. The generator reported 0 changed targets and the freshness check passes, so the 14 generated files the plan lists were not touched.

**2. One case more than the plan names:** a tracked entry whose start time is not that of the process with its pid gets no signal. The plan's own truth asks for a case that fails there.

**3. Two files more in the probe:** `scripts/check-platform-shapes.test.ts` and `install/path-spelling-census.test.ts`, because they are censuses. Both also ran locally before the commits.

**4. Local runs in clones.** The green runs before each commit ran in clones that held exactly the files of that commit, so the next task could be drafted during the waits. Task 3's two vitest commands were run again in the working tree after its commit.

**5. One check read after its commit.** Build parity was red in the first try for Task 2, because it compares with the committed file and that clone held uncommitted changes. The commit was made in the same step, before that result was read. A clean clone of the commit then passed.

**Total deviations:** 5, none of them a fix of the product. **Impact:** none on scope.

## Issues Encountered

None beyond deviation 5.

## User Setup Required

None.

## Next Phase Readiness

Plan 50-24 can start. WIN-01 and ledger row 340 stay open for the `ci` push run on `main` and the phase verifier.

- **Not measured:** macOS. That a stop there reads `process group killed` follows from the route: `UNKNOWN - verify`.
- **Not measured:** an outside stop of run-bounded by other means on Windows, such as Task Manager. The case uses Node's `child.kill`.
- **Still pending:** the todo for a Windows watchdog, which would now have to stop only what the command started.
- `win/50-gaps` on origin is at e649bb1e and is deleted by plan 50-24.

---
*Phase: 50-windows-ci-green*
*Completed: 2026-12-25*

## Self-Check: PASSED

The files named above exist, and the four task commits are ancestors of HEAD.
