---
status: resolved
trigger: "CI-only failure of scripts/runnable-ref/run-bounded.test.ts:799 'a SIGTERM as soon as the first line appears ends with no unit of this run listed (IN-01)' (plan 49-15): expected null to be 143"
created: 2026-12-20
updated: 2026-12-20T14:48:06Z
---

# Debug: run-bounded SIGTERM race (CI ubuntu)

## Symptoms

DATA_START
- expected: run-bounded, sent SIGTERM as soon as its first stderr line appears, exits 143 (128 + SIGTERM) and leaves no systemd scope unit of the run.
- actual: on CI ubuntu the child's `exit` event reports code `null` (the process died by the signal's default action), so `expect(code, stderr).toBe(143)` fails at scripts/runnable-ref/run-bounded.test.ts:812. The stderr captured is only the first line: `run-bounded: time 600 s enforced; memory 3.9 GiB enforced (systemd scope)`.
- error: `AssertionError: run-bounded: time 600 s enforced; memory 3.9 GiB enforced (systemd scope) : expected null to be 143 // Object.is equality` (test took 62-66 ms).
- timeline: CI ubuntu test job passed at 6ba936e9 (2026-12-18, test already present since 5887cc68) and failed at 85c49493 (run 50507400610) and 4488830d (run 50553260266). run-bounded.ts and its test did not change between 6ba936e9 and 85c49493, so this is a timing race, not a regression. 1 failed / 16576 passed on the full CI suite.
- repro: CI ubuntu-latest full suite; locally the single file `npx vitest run scripts/runnable-ref/run-bounded.test.ts --maxWorkers 1 --exclude '.claude/**'` (needs user systemd; MEMORY_SKIP otherwise). Not yet reproduced locally.
DATA_END

## Current Focus

- hypothesis (CONFIRMED): scripts/runnable-ref/run-bounded.ts prints its first stderr line via say() (line 1035, "time ... enforced") BEFORE it registers the SIGINT/SIGTERM/SIGHUP listeners (line 1069). The test sends SIGTERM on the first stderr chunk; a SIGTERM landing in that window hits Node's default action and kills the process (exit code null, signal SIGTERM).
- bug_class: Heisenbug (timing window between a stderr write and a listener registration; deterministic once the window is widened). SBFL skipped: one flaky case, no per-test coverage, and the class routes away from SBFL.
- next_action: none. CI run 50633908704 on main at 38a2c937 passed the `test (ubuntu-latest)` job; session archived to .planning/debug/resolved/ and the knowledge-base entry added. If the IN-01 case fails on CI again, reopen with the new stderr.

reasoning_checkpoint:
  hypothesis: "run-bounded exits by Node's default SIGTERM action (code null) because its first stderr line is written before process.on registers the SIGINT/SIGTERM/SIGHUP listeners, so a caller that signals on that line can land in the gap"
  confirming_evidence:
    - "Widened copy (300 ms busy-wait between the first say() and the process.on loop, scratchpad only): 3 of 3 probe runs ended code null, signal SIGTERM, stderr only the first line"
    - "Unchanged committed run-bounded.js: 10 of 40 probe runs ended the same way locally; CI stderr in the failure is exactly the first line, and code null means death by signal, not an exit()"
    - "No async boundary exists in the main flow (no await, setImmediate or queueMicrotask), so once a listener exists a signal is only queued and its callback runs after the spawn; the only fatal window is before process.on"
  falsification_test: "With the listeners registered before the first say(), the same probe must give 0 code-null runs in a large sample (>=200) and the widened copy with the busy-wait in the same textual place (now after registration) must exit 143; any code-null run would refute the hypothesis"
  fix_rationale: "Registering the listeners before the first line removes the window entirely: the first moment a caller can know the run is going is after the signal disposition is changed from default to caught, which is what the D-07 contract (stopped by SIGNAL, exit 128+n) already promises"
  blind_spots: "A signal before the first line (during the config walk or the scope probe) still meets the default action; nothing has started then and no caller can see the run yet, so this is outside the contract. Whether systemd can still list a unit when systemd-run is SIGKILLed right after it sent StartTransientUnit is the existing path the passing runs already take; the stress run checks units too"
  candidate_causes:
    - "code: listener registration after the first observable output (confirmed)"
    - "environment: CI runner scheduling lets the parent react before run-bounded reaches process.on (a trigger that widens the odds, not something to fix)"
    - "test design: SIGTERM on the first stderr chunk; this is the contract moment, not a defect in the test"
  and_gate: "yes, two conditions: the ordering defect AND a schedule where the parent's kill lands inside the gap. Only the first is under the project's control and removing it removes the failure in every schedule"

## Constraints

- Fix in the .ts source; rebuild the committed .js with the project build (`npm run build`); keep `npm run freshness` green.
- The handler must be safe when the child is not spawned yet and the scope unit does not exist yet (stopTree / endScope with no child or unit), still exit 128+signal, and leave no unit.
- Add or adjust a test that would fail on the old ordering if feasible.
- Run only scripts/runnable-ref/run-bounded.test.ts (plus any test file a changed file needs), one vitest at a time, `--maxWorkers 1 --exclude '.claude/**'`; never the full suite; never two vitest processes in parallel (CPU overheats).
- Never stage the untracked grugops-roadmap-proposal.md. Do not push. Main-only fix (run-bounded is not on release/3.1.x).
- Project voice: plain English comments; style-disposition gate (`node scripts/check-diff-disposition.js`) may ask for a record in docs/audit/29-style-dispositions/ for changed .ts prose — run it.

## Evidence

- timestamp: 2026-12-20
  checked: Phase 0 knowledge base
  found: .planning/debug/knowledge-base.md does not exist and MemPalace is not used in this session; no known-pattern candidate.
  implication: investigate from scratch.

- timestamp: 2026-12-20
  checked: scripts/runnable-ref/run-bounded.ts top-level order (lines 1035-1084)
  found: the first say() ("time ... enforced; memory ... enforced (systemd scope)") runs at line 1035, the notes at 1040, then stoppedBy/forwarded/finish/finishTime/finishSignal are declared, and only at line 1069 are the SIGINT/SIGTERM/SIGHUP listeners registered with process.on; the child spawn follows at 1080. Before line 1069 no listener exists for SIGTERM, so Node leaves the default disposition (terminate) in place. The scope probe (scopeAvailable) and resolveCommand run before the first say(), so the route and unit name are already set when the line is written.
  implication: a SIGTERM delivered after the first line is written but before line 1069 kills run-bounded by the default action: exit code null, signal SIGTERM, stderr holding only the first line, which matches the CI symptom exactly.

- timestamp: 2026-12-20
  checked: scripts/runnable-ref/run-bounded.test.ts:799-813
  found: the case sends p.kill("SIGTERM") from the first stderr 'data' event and expects exit 143 and no unit of the run. The window it can hit is the code between the say() at 1035 and process.on at 1069; process.stderr.write to a pipe is synchronous on Linux, so the parent can read the line while run-bounded is still in that window if the scheduler runs the parent first (likely on a busy 2-4 core CI runner, rare on an idle local machine).
  implication: the test is correct as a contract test; the defect is the order in run-bounded.ts.

- timestamp: 2026-12-20
  checked: scratch probe /tmp/claude-1000/s/458771682052/scratchpad/probe-sigterm.mjs (mirrors the test: SIGTERM on the first stderr chunk, then lists units of the run) against a widened copy (a 300 ms busy-wait inserted just before the process.on loop in run-bounded.js, scratchpad only) and against an unchanged copy of the committed run-bounded.js; local user systemd is available (scope route taken, memory 7.4 GiB).
  found: widened copy 3 of 3 runs ended with code null, signal SIGTERM, stderr only the first line, no unit left. Committed copy 1 of 5 runs ended the same way (code null, signal SIGTERM, first line only); the other 4 exited 143 with "stopped by SIGTERM (process tree killed)".
  implication: the CI failure reproduces locally on the committed build, and widening exactly the say()-to-process.on window makes it deterministic. Hypothesis confirmed: the SIGTERM lands before the listeners exist and Node's default action ends the process.

- timestamp: 2026-12-20
  checked: the same probe, 40 runs against the unchanged committed run-bounded.js
  found: 10 of 40 bad (code null, signal SIGTERM, first line only); 7.4 s wall time for 40 runs.
  implication: a 25% local failure rate in a tight probe; the vitest case passes more often only because the parent's reaction is slower there. Baseline for the revert-and-reconfirm signal.

- timestamp: 2026-12-20
  checked: fix applied in run-bounded.ts (the first-line say() and the notes loop moved from before the stoppedBy/forwarded declarations to just after the SIGINT/SIGTERM/SIGHUP listener loop, immediately before the spawn; header contract comment extended), npm run build rebuilt run-bounded.js; probe against scratch copies of the rebuilt .js
  found: fixed build, scope route: 0 of 200 bad. Fixed build, no-scope route (PATH an empty folder): 0 of 100 bad; the committed build on the same no-scope route was 55 of 100 bad. Fixed build with a 300 ms busy-wait inserted between the first line and the spawn (scratchpad only): 5 of 5 exit 143 with "stopped by SIGTERM (process tree killed)" and no unit left, so a signal that lands while the top level still runs is queued and handled after the spawn.
  implication: the falsification test did not refute the hypothesis; the gap is closed on both routes, and the queued-signal path leaves no unit.

- timestamp: 2026-12-20
  checked: gates after the fix — run-bounded.test.ts (63/63 pass, scope cases not skipped), the four SIGTERM cases 8 times in a row (all pass), npm run typecheck (exit 0), node scripts/check-diff-disposition.js (ALL CHECKS PASSED, no record asked), npm run freshness:runnable-embeds (9 targets fresh), check-foundation-guards, check-claim-anchors, check-imperative-lexicon, check-kit-refs (all pass); check:build-parity and freshness compare against HEAD, so they are red until the commit by design.
  found: check-banned-claims fails "derived 307 document(s), expected exactly 306"; the extra member of the public-docs corpus is the untracked grugops-roadmap-proposal.md at the repository root (listed by publicDocsCorpus()), which this fix does not touch and must not stage.
  implication: a pre-existing working-tree artifact, not a regression from this fix; a clean CI checkout does not have that file.

- timestamp: 2026-12-20
  checked: revert-and-reconfirm — git stash of run-bounded.ts and run-bounded.js (test file kept), then the new census case and the probe against the reverted .js; then git stash pop, compared byte for byte with a backup of the fix
  found: reverted: the census case fails ("run-bounded.ts: the listeners are registered before the first line is printed: expected 54722 to be less than 53369") and the probe gives 17 of 40 bad. Reapplied: both files byte-identical to the fix; the fixed build had 0 of 300 bad.
  implication: this change is what closes the gap, and the census case fails on the old ordering every time.

- timestamp: 2026-12-20
  checked: commit 38a2c937 on main (run-bounded.ts, run-bounded.js, run-bounded.test.ts staged by path), then npm run freshness, npm run check:build-parity and run-bounded.test.ts again
  found: freshness "All build outputs fresh: 111 committed .js file(s) match a rebuild"; build parity ALL CHECKS PASSED; run-bounded.test.ts 63/63. Working tree holds only the untracked debug file and grugops-roadmap-proposal.md. Scratch copies and the probe live only in /tmp/claude-1000/s/458771682052/scratchpad.
  implication: the fix is committed and the HEAD-based gates are green; CI on the next push is the real-environment confirmation.

- timestamp: 2026-12-20
  checked: CI on main after the push 4488830d..38a2c937 (a CI result the orchestrator observed and reported; CI evidence only, not a typed human acceptance)
  found: CI run 50633908704 on main at 38a2c937, job `test (ubuntu-latest)` concluded success. This is the job that failed before at 85c49493 (run 50507400610) and 4488830d (run 50553260266) with `expected null to be 143`, so scripts/runnable-ref/run-bounded.test.ts, including the IN-01 SIGTERM case and the new listener-order census case, passed on CI. The windows test job was still in progress when this was recorded; it is known red for other reasons (Phase 50, WIN-03) and is not part of this check.
  implication: the real-environment check passes on the runner class where the race showed up. One green run is not proof against a rare race on its own; it rests on the local evidence (0 of 300 bad on the fixed build against 10 of 40 and 55 of 100 on the old one) and on the census case, which fails on the old order every time.

## Eliminated

- hypothesis: Node installs a signal listener asynchronously, so even code after process.on could die by the default action
  evidence: process.on('SIGTERM') starts the libuv signal watcher synchronously inside the newListener hook; the widened window placed before process.on fails 3/3 while the 4 passing committed runs show signals landing after registration are handled (exit 143, no unit left)
  timestamp: 2026-12-20
- hypothesis: the failure is a unit left behind or an endScope error turning into a bad exit code
  evidence: in every failing probe run the exit code is null with signal SIGTERM (death by signal, never process.exit), stderr has only the first line, and no unit of the run is listed
  timestamp: 2026-12-20

## Resolution

root_cause: "scripts/runnable-ref/run-bounded.ts printed its first stderr line (the limits line) before it registered the SIGINT, SIGTERM and SIGHUP listeners. A caller that signals as soon as that line appears (the IN-01 test case at run-bounded.test.ts:799) can land in the gap, where Node's default action ends run-bounded at once: exit code null, signal SIGTERM, no `stopped by` line. Contributing condition (AND-gate): a schedule in which the parent's kill lands inside the gap, more likely on a busy CI runner."
fix: "The first-line say() and the notes loop moved to just after the listener loop, immediately before the spawn, with a comment saying why; the header contract now states the listeners are in place before the first line. A census case pins the order in run-bounded.ts and run-bounded.js. run-bounded.js rebuilt with npm run build."
oracle_type: "specified (the D-07 exit contract: a signal to run-bounded gives `stopped by <SIGNAL>` and exit 128 plus the signal number; the census case pins the structural precondition)"
files_changed:
  - scripts/runnable-ref/run-bounded.ts
  - scripts/runnable-ref/run-bounded.js
  - scripts/runnable-ref/run-bounded.test.ts
verification:
  target_test:        { result: pass, detail: "run-bounded.test.ts 63/63; the four SIGTERM cases 8 runs in a row all pass; probe 0 of 200 bad on the scope route and 0 of 100 on the no-scope route (committed build: 10 of 40 and 55 of 100)" }
  mutation_check:     { result: pass, reason_if_skipped: "Stryker is not configured in this repository; a manual mutant was used instead", mutant_killed: "restoring the old order (say before process.on) fails the census case deterministically, on .ts and on .js" }
  no_op_deletion:     { result: pass, deletion_justified_by_rca: true, detail: "the diff moves six lines below the listener loop and adds comments and one test; no branch, check or assertion is removed or weakened" }
  adjacent_tests:     { result: pass, suites_run: ["scripts/runnable-ref/run-bounded.test.ts", "scripts/flow-guidance-text.test.ts", "scripts/context-io.test.ts", "install/install.test.ts -t run-bounded"], gates: "typecheck, check-diff-disposition, freshness:runnable-embeds, check-foundation-guards, check-claim-anchors, check-imperative-lexicon, check-kit-refs pass; check-banned-claims fails only on the untracked grugops-roadmap-proposal.md (pre-existing, not this fix)" }
  revert_and_reconfirm: { result: pass, bug_returned_on_revert: true, fixed_on_reapply: true, detail: "reverted: census red, probe 17 of 40 bad; reapplied byte-identical" }
  guardrail_verdict:  accepted
  ci_confirmation:    { result: pass, detail: "CI run 50633908704 on main at 38a2c937: job test (ubuntu-latest) success, run-bounded.test.ts including the IN-01 SIGTERM case and the order census case; the windows test job was not part of this check (known red for other reasons, Phase 50 WIN-03). Recorded as CI evidence observed by the orchestrator, not as a human acceptance." }
prevention:
  why_not_caught: "The IN-01 case is a timing test: it only fails when the parent's kill lands in the gap between the first stderr line and process.on, which an idle local machine rarely gives and a busy CI runner sometimes does. It passed on CI at 6ba936e9 and locally, so review and the test suite saw green. No gate checked the structural order (listeners before the first observable output)."
  recurrence_guard: "scripts/runnable-ref/run-bounded.test.ts: 'the SIGINT, SIGTERM and SIGHUP listeners are registered before the first line is printed, in run-bounded.ts and .js' (census case, fails on the old order every time, on both the .ts source and the committed .js); plus the header contract comment in run-bounded.ts stating the listeners are in place before the first line."
