---
phase: 50-windows-ci-green
plan: 18
subsystem: tooling
tags: [windows, ci, run-bounded, taskkill, process-tree, systemd-scope, triage]
status: complete

requires:
  - phase: 50-17
    provides: "the silent-skip census with its two new rules, which the new test cases must satisfy"
  - phase: 50-03
    provides: "TASKKILL_EXE, the absolute path run-bounded starts taskkill by"
provides:
  - "run-bounded prints `process tree killed` only when that is known on the Windows, group or scope route; otherwise the last line says the tree may still run and names the pid"
  - "14 cases that stage a failed, refused or half-done kill through a preload file, with no test switch in run-bounded"
  - "50-TRIAGE.md rows W50-T267 and W50-T268 with eight by-name lines"
affects: [50-19, 50-20, 50-verification, run-bounded]

actuals:
  tokens: 14912   # chars/4 over git diff e9c368ac..630d3c39 (59647 bytes)
  tasks: 2
  commits: 4      # measured: git rev-list --count
plan_head_before: e9c368ac5ea61a1e6c727150720d6f9589ba15be
plan_head_after: 630d3c39dcac14fd3a15d36fcfb17e229fbc8892

tech-stack:
  added: []
  patterns:
    - "a stop claims nothing by itself: one function, treeAfterStop, reads what is left and gives the words"
    - "a survivor is checked from inside, as run-bounded exits, because Windows ends it with its parent"

key-files:
  created:
    - .planning/phases/50-windows-ci-green/50-18-SUMMARY.md
  modified:
    - scripts/runnable-ref/run-bounded.ts
    - scripts/runnable-ref/run-bounded.js
    - scripts/runnable-ref/run-bounded.test.ts
    - CHANGELOG.md
    - .planning/phases/50-windows-ci-green/50-TRIAGE.md
    - .planning/phases/50-windows-ci-green/deferred-items.md

key-decisions:
  - "`process tree killed` needs the command itself to have ended on every route, also in a scope systemd no longer lists"
  - "A scope whose process count could not be read is not known to be empty"
  - "The recorded Windows residual of an outside stop is doubtful after this plan's first probe; it is left for a named human"

patterns-established:
  - "Test cases with a process that outlives the run capture output in files and end that process in their own finally"

requirements-completed: [WIN-03]  # already ticked before this plan; WIN-01 stays open until the phase verifier passes (plan 50-20)

coverage:
  - id: D1
    description: "On the Windows route a missing, refused, slow or half-done taskkill no longer reads as a finished kill"
    requirement: WIN-03
    verification:
      - kind: integration
        ref: "scripts/runnable-ref/run-bounded.test.ts#Windows route (5 cases), windows-probe run 51624564042 at f959353b"
        status: pass
      - kind: unit
        ref: "scripts/runnable-ref/run-bounded.test.ts#Windows route (5 cases), on Linux through the platform override"
        status: pass
    human_judgment: false
  - id: D2
    description: "On the group and scope routes a refused, half-done or unreadable stop says what may still run, with the pid"
    requirement: WIN-03
    verification:
      - kind: unit
        ref: "scripts/runnable-ref/run-bounded.test.ts#group route (7 cases) and scope route (1 case), Linux"
        status: pass
    human_judgment: false
  - id: D3
    description: "An ordinary stop still says `process tree killed`, on Linux and on windows-latest, with the same exit codes"
    requirement: WIN-03
    verification:
      - kind: integration
        ref: "windows-probe run 51624564042: the three WIN-03 cases passed by name"
        status: pass
      - kind: unit
        ref: "install/install.test.ts -t run-bounded (2 passed)"
        status: pass
    human_judgment: false
  - id: D4
    description: "The eight new Windows skips have ids, rows and by-name lines"
    requirement: WIN-01
    verification:
      - kind: other
        ref: "50-probe-report.mjs --log --triage and --skipped-not-in --triage over run 51624564042 (exit 0); 50-derive-baseline.mjs --verify-triage (268 rows, exit 0)"
        status: pass
    human_judgment: false

duration: 20min
completed: 2026-12-24
---

# Phase 50 Plan 18: run-bounded's last line says only what is known Summary

**run-bounded now prints `process tree killed` only after it has seen that the tree is gone. Otherwise it says that the tree, or the rest of it, may still run, and names the pid.**

## Performance

- **Duration:** about 20 min
- **Started:** 2026-12-24T16:12:11Z
- **Last task commit:** 2026-12-24, before 16:31:30Z
- **Tasks:** 2 of 2
- **Files modified:** 6, plus this summary

## Accomplishments

### Task 1: the words come from one check

`treeAfterStop()` words the time limit, the memory limit, a forwarded signal and the `Error: ` line. It looks for half a second at most and sends no signal but 0.

| Route | What "known" needs, besides the command having ended |
|---|---|
| Windows | taskkill exited 0 |
| Group | no member left that is not a zombie; with no process list, signal 0 says the group does not exist |
| Scope | systemd shows the scope gone, or with a count of 0 that it could read |

The forms of the last line, as printed in the cases:

```
run-bounded: stopped at time limit 1 s (process tree killed)
run-bounded: stopped at time limit 1 s (the process tree may still run, pid 3010797; taskkill did not run (ENOENT))
run-bounded: stopped at time limit 1 s (pid 3011105 ended, but the rest of its process tree may still run; taskkill exited 128)
```

**Red on the old code.** With the committed `run-bounded.js` of e9c368ac, 11 of the 14 new cases failed on the last line and 3 passed. The three are controls whose kill does work.

| Case | What the old code printed |
|---|---|
| Windows: taskkill cannot start | `stopped at time limit 1 s (process tree killed)` |
| Windows: taskkill exits 0, the command does not end | the same |
| Windows: taskkill exits 128, the command had just ended | the same |
| Windows: taskkill does not finish in 10 s | the same |
| Group: the kill is refused (EPERM) | the same |
| Group: a member still runs | the same |
| Group: no process list, a member still runs | the same |
| Scope: the scope cannot be read after the stop | the same |
| Group: a forwarded SIGTERM | `stopped by SIGTERM (process tree killed)` |
| Group: an unexpected error, kill refused | `The command's process tree was killed.` |
| Group: an unexpected error after the command had ended | `No command was started.` |

**Green on Linux:** 602 passed, 0 failed in the four files of the plan, and `install/install.test.ts -t "run-bounded"` 2 passed. No process of a new case was left running. No existing assertion on `(process tree killed)` was edited.

### Task 2: windows-latest, triage and changelog

| Probe | Head | Result |
|---|---|---|
| 51623453604 | b3c3e8bc | failure: 4 new Windows-route cases failed on their premise, not on the last line |
| 51624564042 | f959353b | success: 572 passed, 0 failed, 30 skipped in 4 files |

In probe 51624564042 the five Windows-route cases passed without the platform override, and the three WIN-03 cases passed by name in 2135 to 2167 ms.

**The taskkill answer in an ordinary stop is exit 0.** The WIN-03 cases expect exactly `(process tree killed)`, and on Windows that is printed only for exit 0. So no second source of truth was needed.

W50-T267 (seven group cases) and W50-T268 (the scope case) have rows and eight by-name lines, and CHANGELOG.md has its Fixed entry. The by-name list now holds 830 lines.

## Verification

| Check | Exit |
|---|---|
| reader over probe 51624564042 with `--files`, four `--require-pass`, `--log --log-not-in --triage` | 0 |
| `--skipped-not-in` the Ubuntu report, `--triage` | 0 |
| `npm run typecheck`, `freshness`, `check:build-parity`, `freshness:runnable-embeds` | 0 |
| `npm run check:public-docs`, in a clean clone of 630d3c39 | 0 |
| package, lockfile and role diff since 9bf7e1af | 0 |
| `50-derive-baseline.mjs --verify-triage` | 0 |

In the working tree `check:public-docs` exits 1, because it counts the user's untracked `grugops-roadmap-proposal.md` as a 48th document.

I also ran `read-sites`, `note`, `bounded-run-model` and `generate-runnable-embeds` tests: 885 passed. The full local suite was not run, as the plan says.

## Task Commits

1. **Task 1: the last line, its cases and the rebuilt .js** - `b3a86036` (fix), and `f959353b` (test) after the first probe
2. **Task 2: rows and changelog** - `b3c3e8bc` (docs), probe record `630d3c39` (docs)

## Decisions Made

As in the frontmatter.

## Deviations from Plan

**1. [Rule 1 - Bug] `No command was started` after the command had ended**
- **Found during:** Task 1
- **Issue:** an unexpected error after the reap printed `No command was started.`, although one had run and could have left processes.
- **Fix:** the `Error: ` line now uses the same check, and says `had already ended` when nothing is left. One case covers the "may still run" half.
- **Committed in:** b3a86036

**2. [Rule 1 - Bug] The survivor check did not hold on Windows**
- **Found during:** Task 2, probe 51623453604
- **Issue:** the plan expected the command to run on after run-bounded. On Windows, Node ends a child that is not detached when its parent exits.
- **Fix:** the preload records which pids run as run-bounded exits, and the group member is detached on Windows.
- **Committed in:** f959353b

**3. More cases than planned.** The plan lists seven behaviors. There are 14 cases, which add the taskkill timeout, a forwarded SIGTERM, a missing process list (two) and the `Error: ` line (three).

**4. RED and the fix share one commit,** as the plan names one `fix(50-18)` commit. The red run is quoted above.

**Total deviations:** 2 auto-fixed (bugs), 2 of form. **Impact:** none on scope.

## Issues Encountered

- **A recorded residual is doubtful.** The kit says that stopping run-bounded from outside on Windows leaves its command running. The first probe and the libuv source suggest that the command itself ends, and only what it started may stay. That exact case was not measured: `UNKNOWN - verify`. A named human decided the residual, so nothing was changed. The entry is in deferred-items.md.
- **macOS** reads the group through `ps -A`; no CI leg runs it, so that half stays `UNKNOWN - verify`.
- **What the check does not see:** a process that called setsid off the scope route, and a Windows grandchild whose parent had already ended. The header says so.

## User Setup Required

None.

## Next Phase Readiness

Ready for 50-19. WIN-01 stays open for plan 50-20, and 50-REVIEW-DISPOSITION.md is unchanged, because 50-20 records the fix. `win/50-gaps` is on origin at f959353b. The next `main` run will report eight more skips on Windows. None is expected on Ubuntu, where the other scope cases ran in run 51307278980.

---
*Phase: 50-windows-ci-green*
*Completed: 2026-12-24*

## Self-Check: PASSED

The files named above exist, and the four task commits are ancestors of HEAD.
