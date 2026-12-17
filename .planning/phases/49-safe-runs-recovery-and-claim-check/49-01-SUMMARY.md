---
phase: 49-safe-runs-recovery-and-claim-check
plan: 01
subsystem: host-runnables
status: complete
tags: [run-bounded, bounded_run, systemd-scope, exit-contract, validator, BOUND-01, BOUND-02]
requires:
  - scripts/generate-runnable-embeds.ts (the embed generator, extended with an 8th spec)
  - scripts/fault-inject.test-support.ts (runFaulted, deriveReadSites)
provides:
  - scripts/runnable-ref/run-bounded.js (built, not yet installed; NOT_YET_INSTALLED in the embed test until the installer plan)
  - scripts/bounded-run-model.ts (the one bounded_run grammar, RUN_BOUNDED_EXIT 124/123/125)
  - the bounded_run validator arm and its config reference
affects:
  - scripts/runnable-ref/*.ts (regenerated RUNNABLE_SET region, seven names)
  - scripts/validate-agent-factory.ts
  - agent-factory/config/factory.config.md
tech-stack:
  added: []
  patterns:
    - systemd user scope probed with the run's own properties, then the command run in its own transient scope
    - the command resolved through PATH before the scope starts, so 126/127 survive systemd-run's own exit 1
    - SIGINT/SIGTERM/SIGHUP forwarded to the whole tree, exit 128 plus the signal number
key-files:
  created:
    - scripts/bounded-run-model.ts
    - scripts/bounded-run-model.js
    - scripts/bounded-run-model.test.ts
    - scripts/runnable-ref/run-bounded.ts
    - scripts/runnable-ref/run-bounded.js
    - scripts/runnable-ref/run-bounded.test.ts
  modified:
    - scripts/generate-runnable-embeds.ts
    - scripts/generate-runnable-embeds.js
    - scripts/generate-runnable-embeds.test.ts
    - scripts/runnable-ref/runnable-exit-contract.test.ts
    - scripts/validate-agent-factory.ts
    - scripts/validate-agent-factory.js
    - scripts/validate.test.ts
    - scripts/check-foundation-guards.test.ts
    - scripts/context-io.test.ts
    - scripts/runnable-ref/state-check.test.ts
    - agent-factory/config/factory.config.md
    - scripts/runnable-ref/{claim,note,state-check,state-roll,trace-render,upstream}.{ts,js} (regenerated region only)
decisions:
  - "bounded_run: a default above its ceiling is lowered to the ceiling at run time (with a note), never reset to the built-in pair, so a ceiling a human set is never loosened; the validator still refuses that config"
  - "bounded_run: a missing key gives its default with no note, so run-bounded's first stderr line is always the limits line"
  - "run-bounded passes --expand-environment=no to systemd-run, so $NAME in a command's arguments reaches it verbatim; a systemd without the flag fails the probe and gets no scope"
  - "run-bounded resolves the command through PATH before starting a scope, because systemd-run exits 1 for both a missing and a non-executable command"
requirements-completed: [BOUND-01, BOUND-02]
metrics:
  duration: 30m
  completed: 2026-12-17
  tasks: 3
  files: 35
actuals:
  tokens: 37060
  tasks: 3
  commits: 5
plan_head_before: 4b4f2d0d6cf8e8d650364aaad7f9fc9b90b1f330
plan_head_after: 84f6438c6c333ef87361bf8ca5f15e6794dead3f
coverage:
  BOUND-01: [scripts/runnable-ref/run-bounded.test.ts, scripts/bounded-run-model.test.ts, scripts/validate.test.ts]
  BOUND-02: [scripts/runnable-ref/run-bounded.test.ts, scripts/bounded-run-model.test.ts, scripts/validate.test.ts]
---

# Phase 49 Plan 01: run-bounded, the bounded runner Summary

run-bounded.js runs one command under a wall-clock limit (default 600 s, ceiling 3600 s) and, where a systemd user scope exists, a memory cap (default 25% of RAM, ceiling 50%). It kills the whole process tree at a limit (124 time, 123 memory), refuses a limit above its ceiling (125), passes the command's own code through, and forwards termination signals. The `bounded_run` config grammar lives once in scripts/bounded-run-model.ts: the validator imports it and run-bounded.js embeds it.

## What was built

- **Task 1 (tracer), `edffcde8`.** scripts/bounded-run-model.ts holds the defaults, the exit codes, the config parser, the validator findings and the `--time`/`--memory` parsers; it is pure and never throws (53 cases). run-bounded.ts is a host runnable with an EXIT-1 handler before argv, the config read walking up to the first `.grugops`, the time limit and the group SIGKILL. The embed generator gained an 8th spec, so run-bounded carries GRUGOPS_DIR_REL, stripControlChars and the model closure as a generated region. The tracer gate re-ran the verify end to end, which passed, before the expansion tasks.
- **Task 2, `bdcad495` (RED) then `f7b87d9d` (GREEN).** On Linux run-bounded probes `systemd-run --user --scope --expand-environment=no` with MemoryMax, MemorySwapMax=0, RuntimeMaxSec and OOMPolicy=stop, then runs the command in `grugops-bounded-<pid>-<hex>.scope`. It reads the scope's Result (oom-kill gives 123, timeout gives 124) and always calls reset-failed. A probe failure keeps the time limit and prints `memory: not enforced`. A stop also sends `systemctl --user kill` to the scope. SIGINT, SIGTERM and SIGHUP stop the tree and exit 128 plus the signal number. The Windows branch uses windowsHide, `taskkill /PID /T /F` and refuses a bare `.cmd`/`.bat`. The runnable exit contract gained run-bounded: an EIO at its top-level realpath exits 125 with one `Error: ` line, rows hold the header's 124/123/125 equal to RUN_BOUNDED_EXIT, and the census covers it. run-bounded stays out of the exit-2 STOPPED map (D-07).
- **Task 3, `fcdfedd3` (RED) then `84f6438c` (GREEN).** The `bounded_run` arm in checkConfigForm reports boundedRunFindings at every config position. factory.config.md has a top-table row, a `bounded_run sub-fields` section and the read-at-use sentence. agent-factory/config/factory.config.json is unchanged (`grep -c bounded_run` prints 0).

## Verification

- Plan-level: one vitest run over bounded-run-model, run-bounded, runnable-exit-contract, generate-runnable-embeds, state-check, check-foundation-guards, context-io and validate tests: 8 files, 1849 passed, 1 skipped. The skip is a case that was already skipped before this plan, not in this plan's files. The run-bounded memory cases ran here and were not skipped; the systemd probe exits 0 on this machine.
- `npm run freshness:runnable-embeds`: 8 targets match. `VALIDATE_KIT_ROOT=. node scripts/validate-agent-factory.js`: ALL CHECKS PASSED. `node scripts/check-foundation-guards.js`: ALL CHECKS PASSED.
- Tests reading factory.config.md (check-kit-refs, config-governance-consistency, config-queue-consistency, floor-invariance, flow-guidance-text, generate-catalog, model-dial-consistency, tier-kit-text): 948 passed.
- After each run-bounded test run, no `grugops-bounded-*` unit was left in `systemctl --user list-units --all`, and no test child process was still running.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug] A default above its ceiling is lowered, not reset to both built-ins**
- **Found during:** Task 1
- **Issue:** The plan said a default above its ceiling resets both values to the built-in pair, but the plan's own case (`time_ceiling_seconds: 5` refuses `--time 6`) needs the set ceiling kept. A reset would also loosen a ceiling a named human set.
- **Fix:** At run time the default is lowered to the ceiling, with a note. The validator still refuses such a config.
- **Files modified:** scripts/bounded-run-model.ts
- **Commit:** edffcde8

**2. [Rule 1 - Bug] systemd-run expanded `$NAME` inside the command's arguments**
- **Found during:** Task 2 (the "arguments reach the command as an array" case failed on the scope route: `$(id)` was dropped)
- **Issue:** systemd-run expands environment references in the command line by default, so an argument such as `$(id)` or `${HOME}` did not reach the command verbatim.
- **Fix:** The probe and the run both pass `--expand-environment=no`. A systemd that does not know the flag fails the probe and takes the no-scope route.
- **Files modified:** scripts/runnable-ref/run-bounded.ts, scripts/runnable-ref/run-bounded.test.ts (the expected probe argv)
- **Commit:** f7b87d9d

**3. [Rule 1 - Bug] systemd-run returns its own exit 1 for a missing or non-executable command**
- **Found during:** Task 2 (measured by hand)
- **Fix:** On the scope route the command is resolved through PATH before the scope starts, so it still exits 127 or 126.
- **Files modified:** scripts/runnable-ref/run-bounded.ts
- **Commit:** f7b87d9d

**4. [Rule 3 - Blocking] Count pins the new modules moved**
- **Found during:** Task 1
- **Issue:** Adding two modules and one runnable moved pins beyond those the plan listed: NON_TEST_MODULE_COUNT 132 -> 134, TRIPWIRE_MODULES 94 -> 95, CONFIG_PATH_SITE_COUNT 16 -> 17, the embed stamp case (now seven runnable targets), and the seven-name skew message in state-check.test.ts.
- **Fix:** Each pin was re-derived and moved with a dated `(plan 49-01, BOUND-01)` comment.
- **Commit:** edffcde8

**5. [Rule 2 - Missing] The embedded region also carries GRUGOPS_DIR_REL and stripControlChars**
- **Found during:** Task 1
- **Issue:** run-bounded needs the `.grugops` directory name and control-character stripping for printed lines. Restating either would duplicate a single-source rule.
- **Fix:** Both are embedded from install/state-layout.ts and scripts/state-rules.ts through the generator spec.
- **Commit:** edffcde8

**6. [Decision] A missing bounded_run key gives no note**
- A note for every missing key would fill each probe's stderr with four lines and push the limits line off the first line. Invalid values still get a note.

**7. [Style] The heading is `### bounded_run sub-fields` without backticks**
- This matches the `delivery sub-fields` heading and the plan's acceptance grep.

### Out of scope (not fixed)

- `npm run check:banned-claims` and `npm run check:public-docs` each count one more document than their pin (307/306 and 48/47). The extra document is the untracked `grugops-roadmap-proposal.md` at the repository root, which this plan does not own and left untouched. This plan added no tracked markdown file.

## Known Stubs

None.

## Residuals (recorded in run-bounded.ts's header, not hidden)

- Off the scope route, a process that calls setsid leaves the process group and escapes the group kill (T-49-02).
- A SIGKILL of run-bounded itself cannot be forwarded, so it leaves the command unbounded off the scope route. On the scope route RuntimeMaxSec still ends it.
- A systemd-run that fails after the probe passed exits 1, which passes through as the command's own 1.
- The Windows branch (taskkill, the `.cmd`/`.bat` refusal) is not run by any test here. Windows CI is phase 50 (WIN-03), so its behaviour is `UNKNOWN - verify` until then. On Windows, a grandchild whose parent already exited is not in the `/T` tree.

## Threat Flags

None. run-bounded starts one command in exec form with the shell option off. Every systemd and taskkill call is exec form with a timeout. It reads one config file with a size ceiling and refuses a symbolic link. All of this is covered by the plan's threat model (T-49-01 to T-49-05).

## Self-Check: PASSED

- All six created files exist on disk.
- Commits edffcde8, bdcad495, f7b87d9d, fcdfedd3 and 84f6438c are all ancestors of HEAD.
