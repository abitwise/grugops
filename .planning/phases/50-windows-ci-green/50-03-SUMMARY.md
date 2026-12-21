---
phase: 50-windows-ci-green
plan: 03
subsystem: tooling
tags: [windows, run-bounded, taskkill, path-hijack, vitest, triage, d-07]

requires:
  - phase: 50-02
    provides: "the probe loop on win/50-* branches, 50-probe-report.mjs and the seeded 50-TRIAGE.md run-bounded rows"
provides:
  - "run-bounded.ts TASKKILL_EXE: taskkill started by its absolute path under the Windows system folder, never by a PATH lookup (WIN-03, T-50-10)"
  - "the empty-PATH --time 2 case asserts the command's pid is gone and, on win32, that the run ends before the reap grace (T-50-11)"
  - "option-a applied: the two SIGTERM cases skip on win32 (W50-T184, W50-T185); the Windows outside-stop residual recorded in the header, docs/usage.md and a pending todo"
  - "every it.skipIf site in run-bounded.test.ts carries its W50-T id; two cases that can run on Windows now do"
  - "probe 50817852127 on windows-latest: run-bounded.test.ts 45 passed, 0 failed, 19 skipped"
affects: [50-12, windows-ci, run-bounded]

actuals:
  tokens: 14880   # chars/4 over the realized diff 10d0bd09..2b0f1b93 (59522 chars, 7 files)
  tasks: 3
  commits: 5
plan_head_before: 10d0bd0925b62e8c994dc650dbd62918320274f1
plan_head_after: 2b0f1b93b474291403b0bd668281fdc2588520e4

tech-stack:
  added: []
  patterns:
    - "A Windows system program is started by an absolute path built from SystemRoot, then windir, then C:\\Windows, never by bare name"
    - "A per-case Windows skip that needs a visible reason uses ctx.skip(process.platform === \"win32\", \"W50-T<id>: <reason>\")"
    - "An it.skipIf site carries `// W50-T<id>: <kind>: <reason>` on the line above it"

key-files:
  created:
    - .planning/todos/pending/windows-run-bounded-external-stop.md
    - .planning/phases/50-windows-ci-green/50-03-SUMMARY.md
  modified:
    - scripts/runnable-ref/run-bounded.ts
    - scripts/runnable-ref/run-bounded.js
    - scripts/runnable-ref/run-bounded.test.ts
    - docs/usage.md
    - .planning/phases/50-windows-ci-green/50-TRIAGE.md

key-decisions:
  - "The Windows stop program is TASKKILL_EXE = nodePath.win32.join(SystemRoot || windir || C:\\Windows, System32, taskkill.exe); `||` so an empty variable also falls back"
  - "D-07, run-bounded SIGTERM on Windows: the two cases skip on win32 as W50-T184/W50-T185 and the outside-stop residual is recorded; decided by the named human at the 50-03 checkpoint, option option-a"
  - "The two POSIX_SKIP cases that need no process group (the 200 ms child, the leaves-nothing run) now run on Windows and pass; POSIX_SKIP keeps only the scope-handle refusal case (W50-T145)"

patterns-established:
  - "Probe evidence for a checkpoint decision is gathered before the checkpoint, on the same win/50-* branch the plan later pushes forward"

requirements-completed: [WIN-03, WIN-01]

coverage:
  - id: D1
    description: "taskkill is started only through TASKKILL_EXE in run-bounded.ts and .js, never by bare name"
    requirement: WIN-03
    verification:
      - kind: unit
        ref: "scripts/runnable-ref/run-bounded.test.ts#taskkill is started only by its absolute path under the Windows system folder, never by its bare name (Linux; windows-latest probes 50815650897, 50817852127)"
        status: pass
    human_judgment: false
  - id: D2
    description: "With PATH an empty folder, --time 2 exits 124, the command's pid is gone, and on win32 the run ends before 2 s plus REAP_GRACE_MS"
    requirement: WIN-03
    verification:
      - kind: e2e
        ref: "scripts/runnable-ref/run-bounded.test.ts#with systemd-run off PATH, --time 2 still stops the command with exit 124 (windows-latest probe 50817852127: passed, 2126 ms; start run 7072 ms)"
        status: pass
    human_judgment: false
  - id: D3
    description: "The time limit and the process-tree kill pass on windows-latest, and run-bounded.test.ts has no failure there"
    requirement: WIN-03
    verification:
      - kind: e2e
        ref: "node .planning/phases/50-windows-ci-green/50-probe-report.mjs --files ... --require-pass <three time-limit and tree-kill cases> .tmp-build/w50/bounded/vitest-report.json (probe 50817852127, exit 0)"
        status: pass
    human_judgment: false
  - id: D4
    description: "Every Windows skip in run-bounded.test.ts carries a W50-T id at its site and a matching 50-TRIAGE.md row"
    requirement: WIN-01
    verification:
      - kind: other
        ref: "every W50-T id in run-bounded.test.ts has a `| <id> |` row in 50-TRIAGE.md; 17 it.skipIf sites, 17 ids above them; 50-derive-baseline.mjs --verify-triage exit 0 (185 rows)"
        status: pass
    human_judgment: false
  - id: D5
    description: "The Windows outside-stop residual is recorded in the run-bounded.ts header, docs/usage.md and a pending todo, with no stale phase 50 pointer left"
    requirement: WIN-03
    verification:
      - kind: other
        ref: "grep -c 'phase 50, WIN-03' run-bounded.ts and run-bounded.test.ts == 0; grep -c 'on macOS and Windows `UNKNOWN - verify`' docs/usage.md == 0; check:public-docs and check:banned-claims pass in a clean worktree copy"
        status: pass
    human_judgment: true
    rationale: "Whether the plain-words residual in docs/usage.md reads right for a user is a wording judgment"

duration: 18min
completed: 2026-12-21
status: complete
---

# Phase 50 Plan 03: run-bounded on Windows Summary

**run-bounded now starts `taskkill` by its absolute path under the Windows system folder. With an empty PATH on windows-latest, the time-limit stop really ends the command: 2126 ms with the pid gone, against 7072 ms through the reap grace before. The two SIGTERM cases are Windows skips with the outside-stop residual recorded, as the named human chose (option-a). Probe 50817852127 shows run-bounded.test.ts with 0 failures.**

## Performance

- **Duration:** 18 min (2026-12-21T13:49:34Z to 14:07:38Z), including two Windows probe runs and the checkpoint round trip.
- **Started:** 2026-12-21T13:49:34Z
- **Completed:** 2026-12-21T14:07:38Z
- **Tasks:** 3 (Task 2 was the checkpoint decision)
- **Files modified:** 7

## Accomplishments

- **taskkill by absolute path (WIN-03, T-50-10).**
  - New constant `TASKKILL_EXE` in `scripts/runnable-ref/run-bounded.ts`: `nodePath.win32.join(process.env.SystemRoot || process.env.windir || "C:\\Windows", "System32", "taskkill.exe")`.
  - `stopTree` starts it in place of the bare name. Its arguments `/PID <pid> /T /F` and its options did not change.
  - THE KILL header says taskkill is started by that absolute path, never by a PATH lookup.
- **The empty-PATH case proves the child is gone (T-50-11).** The command writes its pid. The test checks exit 124, the last line, and that the pid is gone within 3 s. On win32 it also checks that the run ends before 2 s plus `REAP_GRACE_MS`, a value read from the committed `.js`.
  - On windows-latest this case took 2139 ms in probe 50815650897 and 2126 ms in probe 50817852127. In start run 50643252681 it took 7072 ms. Research assumption A3 holds: before the fix, taskkill was not found and the command outlived the stop.
- **The D-07 decision applied (option-a).**
  - Both `SIGTERM kills the child` cases skip on win32 with `ctx.skip(process.platform === "win32", "W50-T184|W50-T185: Windows has no SIGTERM listener; Node ends the target at once (child_process docs)")`. Their behaviour on POSIX is unchanged.
  - The residual is written in plain words in three places: the run-bounded.ts header residual paragraph, the `docs/usage.md` run-bounded status line, and the new `.planning/todos/pending/windows-run-bounded-external-stop.md`. The todo names the watchdog as the candidate fix.
- **Skip sites triaged (D-04, D-05).**
  - The 17 `it.skipIf` sites each carry `// W50-T<id>: platform: <reason>` on the line above.
  - Two cases no longer skip: `a child that ends by itself about 200 ms after the command gives no line` and `a command that leaves nothing gives no line ...`. They need no process group and passed on windows-latest (W50-T132, W50-T133, now kind harness).
  - The POSIX_SKIP reason is now a `W50-T145` reason. The `--check-left`/`--stop-left` refusal and the leftover comment lost their stale `(phase 50, WIN-03)` parenthetical.
- **Current Windows statements.**
  - The header now says the Windows time limit and tree kill run in this repository's tests on windows-latest CI, and that on Windows nothing left running is looked for, by design.
  - `docs/usage.md` now says the kit's tests run it on Linux and on windows-latest CI. macOS stays `UNKNOWN - verify`.
- **Windows proof.** Probe run **50817852127** (ref `win/50-bounded`, head a33f17cf):
  - run-bounded.test.ts: 45 passed, 0 failed, 19 skipped. runnable-exit-contract.test.ts: 48 passed, 0 failed, 2 skipped.
  - The three time-limit and tree-kill cases passed by name. `50-probe-report.mjs --require-pass ...` exited 0.

## Task Commits

1. **Task 1: taskkill by absolute path, and the empty-PATH case proves the child is gone** — RED `e6302305` (test), GREEN `38a714f1` (fix)
   - Checkpoint record: `b0c4b0e8` (docs). It has the triage evidence from probe 50815650897 and the D-07 blocker.
2. **Task 2: the D-07 decision.** Option-a, decided by the named human at the 50-03 checkpoint. There is no code commit.
3. **Task 3: apply option-a, give the skips triage ids, prove on windows-latest** — `a33f17cf` (fix), `2b0f1b93` (docs, triage and todo)

**Plan metadata:** the final docs commit for this plan.

## TDD Gate Compliance

| Task | RED | GREEN | RED evidence |
|---|---|---|---|
| 1 | e6302305 | 38a714f1 | `RED_EVIDENCE_OK` |

- RED target: `EXIT-1 census for run-bounded (plan 49-01) > taskkill is started only by its absolute path under the Windows system folder, never by its bare name`. The TAP report is from `npx vitest run ... -t "taskkill is started only" --reporter=tap-flat`.
- **Semantic check:** the target ran and failed on its first planned assertion, `run-bounded.ts: a bare-name taskkill start: expected true to be false`, because the old `stopTree` called `spawnSync("taskkill", ...)`. It was not a load, syntax or fixture fault.
- The empty-PATH extension passes on Linux before and after the fix, because the group kill ends the child there. Its Windows assertions discriminate on windows-latest: 7072 ms before the fix, 2139 ms after.
- The evidence is under the ignored `.gsd/tdd-evidence/50-03/`. No REFACTOR commit was needed.

## Files Created/Modified

- `scripts/runnable-ref/run-bounded.ts` / `.js` - TASKKILL_EXE, the stopTree start, the header (THE KILL, the residuals, LEFT RUNNING), the refusal text, the leftover comment
- `scripts/runnable-ref/run-bounded.test.ts` - the taskkill source assertion, the empty-PATH child-gone and elapsed-time checks, the win32 SIGTERM skips, the W50-T ids at every skip site, two POSIX_SKIP conditions removed
- `docs/usage.md` - the run-bounded status line and the residual sentence
- `.planning/todos/pending/windows-run-bounded-external-stop.md` - the residual and the watchdog candidate fix
- `.planning/phases/50-windows-ci-green/50-TRIAGE.md` - rows W50-T037 and W50-T127 to W50-T145, new rows W50-T184 and W50-T185, the Windows-only skips list, the PowerShell research flag and the decision

## Decisions Made

- `TASKKILL_EXE` uses `||`, not `??`, so an empty `SystemRoot` falls through to `windir` and then `C:\Windows`. Without that, it would become a cwd-relative `System32\taskkill.exe`. A caller who can set these variables can already run any program (T-50-10), so the fallback is a convenience, not a security boundary.
- **Checkpoint decision (D-07):** the human chose option-a, "option-a: skip + record (Recommended)", in the orchestrator's dialog, with the residual wording unchanged. It is recorded as decided by the named human at the 50-03 checkpoint, option option-a.
- The two SIGTERM tests come from one site in a `for` loop, so each label gets its own id: W50-T184 for the default route and W50-T185 for the no-scope route.
- POSIX_SKIP keeps only `a scope handle whose run-bounded pid still runs is refused for --stop-left`. On Windows run-bounded refuses the modes, because there are no process groups or systemd scopes to prove a handle.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug] The RED source assertion printed the whole source on failure**
- **Found during:** Task 1 (RED)
- **Issue:** `expect(src).not.toMatch(...)` put the full run-bounded.ts text into the TAP YAML block. The classifier rejected that as malformed TAP (`invalid_record`).
- **Fix:** the assertions test the regexes as booleans with a message, so a failure prints one line.
- **Files modified:** scripts/runnable-ref/run-bounded.test.ts
- **Verification:** the re-run gave `RED_EVIDENCE_OK`
- **Committed in:** e6302305

### Notes

- **An early probe for the decision.** The plan pushes `win/50-bounded` only in Task 3. I pushed it once after Task 1, at 38a714f1, and ran probe 50815650897, so the human had Windows evidence at the checkpoint. Task 3 then pushed forward only (`38a714f1..a33f17cf`) and ran probe 50817852127. D-12 holds: only `win/50-bounded` was pushed, and only `windows-probe.yml` was started. The pushes also started ci runs 50815638190 and 50817854200, which this plan did not wait for.
- **Two skips removed.** The plan lets the executor remove a skip where the case can run on Windows. W50-T132 and W50-T133 now run there and pass.

---

**Total deviations:** 1 auto-fixed (1 bug), 2 notes, 1 human decision at a checkpoint.
**Impact on plan:** none on scope. The plan's outputs are all delivered.

## Issues Encountered

- `npm run check:public-docs` and `npm run check:banned-claims` fail in the main checkout only on their scan-count pin, which the untracked root file `grugops-roadmap-proposal.md` moves by one. That file is not this plan's and was not staged. In a clean worktree at HEAD with this plan's changed files copied in, both checks pass. `check:claim-anchors`, `check-diff-disposition`, `check:build-parity`, `freshness:runnable-embeds` and `freshness:hook-manifest` pass in the main checkout.
- In the residual, "the command is left running" comes from the Node docs, not from a Windows run. The SIGTERM cases stopped at their exit-code assertion (`expected null to be 143`) before their child-gone check.

## User Setup Required

None. No external service configuration is required.

## Next Phase Readiness

- WIN-03 is met. The run-bounded tests pass on windows-latest, the process-tree kill included, except the two SIGTERM cases the named human ruled on.
- The residual's fix is the pending todo `windows-run-bounded-external-stop.md`.
- The remote `win/50-*` branches are `win/50-paths` and `win/50-bounded`. Plan 50-12 deletes them at phase close.
- The runnable-exit-contract skip W50-T147 is in another file and is not this plan's.

---
*Phase: 50-windows-ci-green*
*Completed: 2026-12-21*

## Self-Check: PASSED

- FOUND: scripts/runnable-ref/run-bounded.ts (TASKKILL_EXE), run-bounded.test.ts (W50-T184, W50-T185), docs/usage.md, .planning/todos/pending/windows-run-bounded-external-stop.md
- FOUND commits on HEAD: e6302305, 38a714f1, b0c4b0e8, a33f17cf, 2b0f1b93
- Measured commits since 10d0bd09: 5
- Task 1 and Task 3 verify commands pass on Linux, with one vitest at a time; the probe-report verify on 50817852127 exits 0; the stale-pointer greps return 0
