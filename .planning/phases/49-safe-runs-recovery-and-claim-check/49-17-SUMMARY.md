---
phase: 49-safe-runs-recovery-and-claim-check
plan: 17
subsystem: testing
tags: [vitest, recover.js, claim.js, run-bounded.js, end-to-end, full-suite, disposition]

requires:
  - phase: 49-safe-runs-recovery-and-claim-check
    provides: "plans 49-08 to 49-16: the fixes for the 18 findings of 49-REVIEW.md and the three gate rows of deferred-items.md"
provides:
  - "install/install.test.ts: one end-to-end recovery case and one leftover hand-over case through the installed programs"
  - "a full suite with 0 failed tests and every ubuntu CI gate at exit 0, on a clean copy of b9d50f3e"
  - "49-REVIEW-DISPOSITION.md with 18 fixed rows, each naming its plan and commits; open: 0"
affects: [phase-49-verification, phase-50]

actuals:
  tokens: 5200
  tasks: 3
  commits: 4
plan_head_before: 210eaf12f120dccc0834ae0c83955420a2ed6e16
plan_head_after: 3c70bc2812530d637dac6a70b22f3dbcfe3a61c2

tech-stack:
  added: []
  patterns:
    - "An end-to-end host case runs only the copies under tools/grugops/ that a scripted install lays down, with a scratch git HOME and no CLAUDE_PID or GIT_* name inherited"
    - "A test-side FIFO goes through stageShapeOrSkip(\"FIFO\", ...), never a direct mkfifo spawn"

key-files:
  created: []
  modified:
    - install/install.test.ts
    - scripts/runnable-ref/run-bounded.test.ts
    - .planning/phases/49-safe-runs-recovery-and-claim-check/deferred-items.md
    - .planning/phases/49-safe-runs-recovery-and-claim-check/49-REVIEW-DISPOSITION.md

key-decisions:
  - "The full run of b774bac7 had one real failure (the mkfifo census against a plan 49-15 test), not an EDQUOT one; it was fixed in its own commit (b9d50f3e) and the whole suite was run again on that commit"
  - "The clean copy lived on disk at ~/.cache/grugops-49-17-gate, outside the repository and outside /tmp, and was removed after the run; the suite itself kept the default TMPDIR, as the cfc80661 baseline did"
  - "The gate ran the ubuntu step of ci.yml in full, generate:adapters and its two git status lines included, because the copy was disposable; freshness:adapters ran too"
  - "A Source cell names the fix commits (fix or feat; test for WR-13, which was a test-only change); the test names that prove each row are listed in this summary"

patterns-established:
  - "Close a review round with a full run on a clean copy and mark a row fixed only on a passing test found by name in that run's JSON result"

requirements-completed: [BOUND-01, BOUND-02, BOUND-03, RECOV-01, RECOV-02, RECOV-03, UNQ-01]

coverage:
  - id: D1
    description: "A dead session's task goes from sweep to salvage, worktree listing, adoption, a second session's sweep, note, done and state-check through the installed programs, with no step by hand, in a repository that ignores .claude/worktrees/"
    requirement: RECOV-02
    verification:
      - kind: integration
        ref: "install/install.test.ts#a dead session's task goes from sweep to salvage, adoption, done and state-check through the installed programs, with no step by hand (CR-01, CR-02, WR-10)"
        status: pass
    human_judgment: false
  - id: D2
    description: "The installed run-bounded.js, off the scope route, reports a leftover with a handle, leaves it running, and --stop-left stops it"
    requirement: BOUND-03
    verification:
      - kind: integration
        ref: "install/install.test.ts#the installed run-bounded.js, off the scope route, reports a leftover with a handle, leaves it running, and --stop-left stops it (WR-09, D-25)"
        status: pass
    human_judgment: false
  - id: D3
    description: "The full suite reports 0 failed tests (16551 total) and every ubuntu gate of ci.yml exits 0 on a clean copy of b9d50f3e"
    requirement: BOUND-01
    verification:
      - kind: other
        ref: "npx vitest run --exclude '**/scripts/e2e/**' on a clean clone of b9d50f3e: 16549 passed, 2 skipped, 0 failed"
        status: pass
    human_judgment: false
  - id: D4
    description: "49-REVIEW-DISPOSITION.md holds 18 fixed rows, each naming its plan and commits, WR-09 naming D-25; open: 0"
    verification:
      - kind: other
        ref: "the Task 3 verify script of 49-17-PLAN.md (rows 18, not fixed 0, exit 0)"
        status: pass
    human_judgment: false

duration: 94min
completed: 2026-12-18
status: complete
---

# Phase 49 Plan 17: Round close, end-to-end host proof and full gate Summary

**Two end-to-end cases through the installed programs (dead-session recovery and the D-25 leftover hand-over), a full suite of 16551 tests with 0 failed on a clean copy of b9d50f3e after one census fix, and all 18 review findings recorded as fixed by plan and commit**

## Performance

- **Duration:** 94 min (two full runs of about 43 minutes each)
- **Started:** 2026-12-18T11:35:10Z
- **Completed:** 2026-12-18T13:09:23Z
- **Tasks:** 3
- **Files modified:** 4

## Accomplishments

- One case in "bounded runner and recovery tool on a host" runs a whole recovery through `tools/grugops/` only. Session A, whose process has ended, claims T1. Its agent edits a tracked file and leaves an untracked file in `.claude/worktrees/w1`, which `.gitignore` ignores. Session B's sweep prints `dead T1`. Salvage prints one `salvaged` line per checkout and no `salvage-left:` line, exit 0, and the two salvage commits hold the planted bytes. `worktrees` prints `refused .claude/worktrees/w1: uncommitted changes`. `adopt` prints `adopted T1 by grugops-qe-e2e`. Session C's sweep prints `live T1` and no `dead` line. `note.js add` and `done T1` exit 0. After `trace-render.js`, `state-check.js` prints `No findings.`, exit 0, and no UNQUEUED line. Both planted files and both real indexes are unchanged.
- A second case runs the installed `run-bounded.js` with PATH set to an empty folder. The command exits 3 and leaves one child. The run exits 3 with `finished with exit 3` last and the `left running:` line with a `group-...` handle before it. The child still runs. `--stop-left` prints `stopped <handle> (1 process)`, and the child is gone within 3 s. afterEach stops the child by its pid, only while its start time still matches.
- Every ubuntu gate passed on a clean copy, the full suite passed with 0 failed, and the disposition record was closed.

## Task Commits

1. **Task 1 (tracer): the installed programs recover a dead session and hand over a leftover** - `b774bac7` (test). Tracer gate: the verify ran again after the commit (3 passed), then expansion went ahead.
2. **Task 2: the full gate on a clean copy** - `b9d50f3e` (test, the GATE-02 fix found by run 1), `e0984d1d` (docs, deferred-items.md)
3. **Task 3: the outcome of each finding** - `3c70bc28` (docs, 49-REVIEW-DISPOSITION.md)

**Plan metadata:** the docs(49-17) commit that follows this summary.

## Full gate evidence

### CI gates (clean `git clone --no-hardlinks` with `node_modules` copied by `cp -a`; run on b774bac7 and again on b9d50f3e, every exit code 0 both times)

| # | Command | Exit |
|---|---------|------|
| 1 | `npm run freshness` | 0 |
| 2 | `node scripts/check-build-parity.js` | 0 |
| 3 | `npm run typecheck` | 0 |
| 4 | `node scripts/check-platform-shapes.js` | 0 |
| 5 | `npm run freshness:catalog` | 0 |
| 6 | `npm run freshness:context` | 0 |
| 7 | `npm run freshness:adapters` | 0 |
| 8 | `npm run freshness:skill-twins` | 0 |
| 9 | `npm run freshness:host-entries` | 0 |
| 10 | `npm run freshness:guarantees` | 0 |
| 11 | `npm run freshness:hook-manifest` | 0 |
| 12 | `npm run freshness:runnable-embeds` | 0 |
| 13 | `npm run freshness:traceability` | 0 |
| 14 | `npm run generate:adapters` | 0 |
| 15 | `git status --porcelain -- .claude/agents/` (printed nothing) | 0 |
| 16 | `test -z "$(git status --porcelain -- .claude/agents/)"` | 0 |
| 17 | `node scripts/check-foundation-guards.js` | 0 |
| 18 | `node scripts/check-kit-refs.js` | 0 |
| 19 | `node scripts/check-public-docs-vocabulary.js` | 0 |
| 20 | `node scripts/check-story-docs.js` | 0 |
| 21 | `node scripts/check-role-rules.js` | 0 |
| 22 | `node scripts/check-audit-register.js` | 0 |
| 23 | `node scripts/check-claim-anchors.js` | 0 |
| 24 | `node scripts/check-banned-claims.js` | 0 |
| 25 | `node scripts/check-imperative-lexicon.js` | 0 |
| 26 | `node scripts/check-diff-disposition.js` | 0 |
| 27 | `node scripts/check-nul-bytes.js` | 0 |
| 28 | `node scripts/check-state-paths.js` | 0 |
| 29 | `node scripts/check-residual-citations.js` | 0 |
| 30 | `node scripts/runnable-ref/state-check.js .` (`No findings.`) | 0 |
| 31 | `VALIDATE_KIT_ROOT=. node scripts/validate-agent-factory.js` | 0 |
| 32 | `git status --porcelain` after all gates (printed nothing) | 0 |

The `packed-install` job (a separate workflow file) is not part of the ubuntu gate step and was not run here.

### Full suite

Command: `npx vitest run --exclude '**/scripts/e2e/**' --reporter=default --reporter=json --outputFile.json="$SUITE_JSON"`, one vitest process, nothing else running.

- **Run 1, commit b774bac7** (11:40:25Z to 12:23:01Z): 16551 tests, 16548 passed, 2 skipped, **1 failed**. The log holds no EDQUOT or ENOSPC. The failure was real: `scripts/uat-gate-exit-contract.test.ts` > "the mkfifo call sites that make a Windows suite run unreachable are MEASURED, not asserted" > "NO test module spawns mkfifo itself, and the ONE spawn in the tree is the corpus constructor" found `scripts/runnable-ref/run-bounded.test.ts:650`. Plan 49-15 (30832be8) added that direct `mkfifo` spawn, after cfc80661. It was fixed in b9d50f3e, and the whole suite was run again.
- **Run 2, commit b9d50f3e** (12:25:39Z to 13:08:33Z, 2574.5 s): **16551 tests, 16549 passed, 2 pending (skipped), 0 failed**; 170 files passed. The log holds no EDQUOT or ENOSPC. The plan's verify script exited 0 (`total 16551 failed 0`).
- **Against the cfc80661 baseline** (16247 tests, 10 failed): none of the ten baseline names failed. The host-tools-prose TypeScript arm, the mode-census scripts-set case and the eight `version skew:` cases of upstream.test.ts all passed. The test count rose by 304.
- **The two skipped tests and their reasons:**
  - `install/install.test.ts` > "D-08: sh-vs-Node byte-parity check is intentionally retired (no POSIX installer remains; not a regression)": an `it.skip` kept on purpose to record D-08.
  - `scripts/context-io.test.ts` > "PARSER-ORACLE FUZZ, second oracle: a real YAML loader reads the module's output exactly as it reads its input": `it.skipIf(!HAS_RUBY)`; this machine has no Ruby (28-REVIEW WR-13).
- **systemd user units:** `systemctl --user list-units --all 'grugops-bounded-*'` listed none after either run.
- The clean copy at `~/.cache/grugops-49-17-gate` was removed by its full path after the run.

## Finding proof (run 2 result file, every named test `passed`)

| Finding | Source cell | Passing tests in run 2 (examples by name) |
|---|---|---|
| CR-01 | plan 49-09 (a4ff2df0) | recover.test.ts "salvage with `.claude/worktrees` ignored (CR-01; plan 49-09)", 18 cases; install.test.ts end-to-end case (D1) |
| CR-02 | plans 49-11 and 49-13 (59c6de7b, 309ac03c, 8cefdfd3) | claim.test.ts (runnable-ref) "adopt TASK (plan 49-11, CR-02, D-26)", "adopt: exactly one session wins", "adopt: a death at any point ..."; scripts/claim.test.ts adoptClaim and sweepStale lock cases; flow-guidance-text "step 6 adopts the claim before each re-spawn ... (CR-02, D-26, D-29)"; D1. 24 tests in all |
| CR-03 | plan 49-09 (a4ff2df0, a3c00db6) | recover.test.ts "salvage keeps or names every uncommitted change (CR-03, ...)"; recover-model "planSnapshot ..." and "unheldChanges ..." (24 tests) |
| WR-01 | plan 49-10 (5a7ee1fc) | "a worktree git cannot snapshot is refused by name, the next worktree is still salvaged, exit 1 (WR-01)"; "a main checkout git cannot snapshot is refused by name, and both worktrees are still salvaged (WR-01)" |
| WR-02 | plan 49-10 (5a7ee1fc) | "a human's worktree outside .claude/worktrees/ whose path cannot be read stops no command and is never named (WR-02)"; "a worktree below .claude/worktrees/ whose path cannot be read is refused by name in salvage and in the listing (WR-02)" |
| WR-03 | plan 49-10 (19f953cc) | recover-model "worktreeRecordFor ... (WR-03, D-24, T-49-62; plan 49-10)"; recover.test.ts "a worktree folder git cannot work in is never read as the checkout above it" (13 tests) |
| WR-04 | plan 49-09 (a3c00db6) | "a salvage reads only the files that changed (WR-04; plan 49-09)": "a clean filter runs over no unchanged tracked file, and over each changed file at least once" |
| WR-05 | plan 49-10 (948a95d0) | recover-model "classifyWorktreeRemoval: commits only its reflog holds (WR-05; plan 49-10)", 2 cases |
| WR-06 | plan 49-10 (5a7ee1fc) | "the same tree on a moved HEAD prints `already salvaged` with the first branch, exit 0, and makes no second branch (WR-06)" |
| WR-07 | plan 49-14 (1fc0365b) | bounded-run-model and run-bounded "a damaged config is refused before anything starts (WR-07; plan 49-14)" and the parser cases (18 tests) |
| WR-08 | plan 49-14 (94a38b66) | "BOUNDED_RUN_MAX_SECONDS: no time limit is longer than a Node timer holds (WR-08; plan 49-14)"; "a time ceiling of 2147484 is refused with exit 125 naming the maximum (WR-08)"; validate.test.ts ceiling case (12 tests) |
| WR-09 | plans 49-15 and 49-16 (...); D-25 | run-bounded "left running off the scope route: reported with a handle, never stopped by the run (plan 49-15, D-25, WR-09)"; flow-guidance-text step 8 `left-running:` decision pin; install.test.ts D2 (15 tests) |
| WR-10 | plans 49-12 and 49-13 (30e32292, 04d79ffa) | state-check "tracer: claim, note and a release leave no UNQUEUED line ... (WR-10)", "claim, note and a sweep's reclaim past the TTL leave no UNQUEUED line (WR-10)"; markReturned cases; flow-guidance-text WR-10 pins; D1 (19 tests) |
| WR-11 | plans 49-12 and 49-13 (8cce9ee5, 04d79ffa) | "release --keep: a named human settles a kept claim (plan 49-12, WR-11, D-26)"; "releaseClaim with keep ..."; flow-guidance-text "session start step 3 shows both copies of a `kept` task ... (WR-11)" |
| WR-12 | plan 49-13 (8cefdfd3) | text pin: flow-guidance-text "the done condition asks for what the sweep does, not for a reclaim of every stale or tampered claim (WR-12)" |
| WR-13 | plan 49-14 (068adf8f) | run-bounded cases changed by 068adf8f: "the memory cap in a systemd user scope (BOUND-02, D-06, D-07)", "no systemd user scope: the time limit only (D-06)", "a termination signal to run-bounded stops the child's tree (D-07)" (7 tests, the scope cases ran on this machine) |
| IN-01 | plan 49-15 (48d97c91) | "left running on the scope route: the unit is the handle (plan 49-15, D-25, IN-01)", 5 cases with no unit left |
| IN-02 | plan 49-16 (97f18df0) | text pin: flow-guidance-text "reads the last line to tell a limit from the command's own exit code, and no longer names exit 124 and 123 as the limits (IN-02)", plus note.test.ts IN-02 cases (4 tests) |

deferred-items.md: rows 1 and 2 name f6637291 and the GATE-01 row names 38341b69, all from plan 49-08 and all ancestors of HEAD. A GATE-02 row now records the run-1 failure and its fix (b9d50f3e).

## Files Created/Modified

- `install/install.test.ts`: the two end-to-end cases and their helpers (hostBaseEnv, the made-process list with start times, afterEach).
- `scripts/runnable-ref/run-bounded.test.ts`: the control-character case stages its FIFO through `stageShapeOrSkip`.
- `.planning/phases/49-safe-runs-recovery-and-claim-check/deferred-items.md`: the GATE-02 row.
- `.planning/phases/49-safe-runs-recovery-and-claim-check/49-REVIEW-DISPOSITION.md`: 18 rows fixed in the front matter and the table, `open: 0`.

## Decisions Made

See `key-decisions` in the front matter.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug] A plan 49-15 test spawned mkfifo itself, which the mkfifo census forbids**
- **Found during:** Task 2, full run 1 on b774bac7
- **Issue:** `scripts/uat-gate-exit-contract.test.ts` failed: `scripts/runnable-ref/run-bounded.test.ts:650` spawned `mkfifo` directly, so a host that cannot make a FIFO would fail instead of printing a counted skip.
- **Fix:** the case now stages its FIFO with `stageShapeOrSkip("FIFO", ...)` from `scripts/check-platform-shapes.ts`, and prints `skipLine` and returns when the shape is absent. The failing census was the red test. Both files then passed in one vitest call (98 tests, the FIFO case ran, none skipped), and the full suite was run again on the new commit.
- **Files modified:** scripts/runnable-ref/run-bounded.test.ts
- **Commit:** b9d50f3e

**2. [Scope note] The CI gate step was run in its full form**
- **Found during:** Task 2
- The plan said to run `npm run freshness:adapters` in place of the regenerating form. The copy was disposable, so both ran: freshness:adapters, and `generate:adapters` with its two `git status` lines. All exited 0, and the copy stayed clean.

**3. [Scope note] The state-check step renders the trace first**
- **Found during:** Task 1
- Without `trace-render.js`, `state-check.js` exits 1 on a stale trace, which has nothing to do with UNQUEUED. The case renders the trace first and then expects exit 0, `No findings.` and no UNQUEUED line, which is a stronger assertion than the plan asked for.

**Total deviations:** 1 auto-fixed (1 bug), 2 scope notes. **Impact:** the bug fix was needed to reach 0 failed. The scope notes only add checks.

## Issues Encountered

None beyond the run-1 failure above. Neither run hit EDQUOT or ENOSPC.

## Known Stubs

None.

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

Gap-closure round 1 of phase 49 ends with no known failing test and no open finding. Nothing in this round ran on macOS or Windows; those results stay `UNKNOWN - verify` until phase 50.

---
*Phase: 49-safe-runs-recovery-and-claim-check*
*Completed: 2026-12-18*

## Self-Check: PASSED

- FOUND: install/install.test.ts, scripts/runnable-ref/run-bounded.test.ts, 49-REVIEW-DISPOSITION.md, deferred-items.md
- FOUND commits: b774bac7, b9d50f3e, e0984d1d, 3c70bc28 (each an ancestor of HEAD)
