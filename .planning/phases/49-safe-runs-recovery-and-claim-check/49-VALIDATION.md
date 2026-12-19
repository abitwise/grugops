---
phase: "49"
slug: "safe-runs-recovery-and-claim-check"
# status lifecycle: draft (seeded by plan-phase) → validated (set by validate-phase §6)
# audit-milestone §5.5 distinguishes NOT-VALIDATED (draft) from PARTIAL (validated + nyquist_compliant: false) (#2117)
status: validated
nyquist_compliant: true
wave_0_complete: true
created: "2026-12-16"
---

# Phase 49 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | vitest ~4.1.8 |
| **Config file** | `vitest.config.ts` (`fileParallelism: false`, `maxWorkers: 1`, `testTimeout: 180_000`) |
| **Quick run command** | `npx vitest run <the one test file the task touches>` (one vitest process at a time, never two) |
| **Full suite command** | `npx vitest run --exclude '**/scripts/e2e/**'` |
| **Estimated runtime** | quick: ~10–60 seconds; full: more than 600 seconds |

Also per wave: `npx tsc --noEmit`, `npm run freshness:runnable-embeds`, `npm run freshness:adapters`, `npm run check:claim-anchors`, `npm run check:diff-disposition`, `node scripts/check-foundation-guards.js` (after build).

The full suite can show false EDQUOT failures from the `/tmp` quota: compare its result by test name against the pre-phase baseline.

---

## Sampling Rate

- **After every task commit:** Run the one test file the task touches, plus `npx tsc --noEmit`
- **After every plan wave:** Run the files touched in the wave, one at a time, plus `npm run freshness:runnable-embeds` and `npm run freshness:adapters`
- **Before `/gsd-verify-work`:** Full suite once, single process, compared by test name against the baseline
- **Max feedback latency:** 120 seconds (per-task file)

---

## Per-Task Verification Map

Seeded from 49-RESEARCH.md § Validation Architecture at requirement level. Task IDs are filled in by the planner and the executor.

| Task ID | Plan | Wave | Requirement | Threat Ref | Secure Behavior | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|------------|-----------------|-----------|-------------------|-------------|--------|
| 49-01-T1 | 49-01 | 1 | BOUND-01 | T-49-01, T-49-03 | Whole process tree stopped at the wall-clock limit; exit 124; child exit code passes through; limit above the ceiling refused | integration + unit | `npx vitest run scripts/runnable-ref/run-bounded.test.ts` | ✅ | ✅ green |
| 49-01-T2 | 49-01 | 1 | BOUND-02 | T-49-05 | `memory: not enforced` printed when no systemd user scope; memory cap enforced and no leftover unit where one exists | integration | `npx vitest run scripts/runnable-ref/run-bounded.test.ts` | ✅ | ✅ green |
| 49-01-T2 | 49-01 | 1 | BOUND-01/02 | T-49-04 | Exit contract row for run-bounded: could-not-run code, empty stdout, one `Error:` line | contract | `npx vitest run scripts/runnable-ref/runnable-exit-contract.test.ts` | ✅ | ✅ green |
| 49-02-T1 | 49-02 | 2 | BOUND-03 | T-49-06 | Every generated adapter on all six hosts carries the probe pointer exactly once | unit | `npx vitest run scripts/generate-role-adapters.test.ts` | ✅ | ✅ green |
| 49-02-T3 | 49-02 | 2 | BOUND-04 | T-49-09 | Run docs list each Orchestrator start method, marked `UNKNOWN - verify` unless run live | text | the `docs/usage.md` section gate of 49-02 Task 3; `npm run check:banned-claims` | ✅ | ✅ green |
| 49-03-T1, T2, T3 | 49-03 | 3 | RECOV-01 | T-49-10, T-49-11, T-49-12 | Claim classes unknown / foreign / live / dead; the sweep reclaims only dead | unit + CLI | `npx vitest run scripts/runnable-ref/claim.test.ts` | ✅ | ✅ green |
| 49-04-T1, T2 | 49-04 | 4 | RECOV-02 | T-49-16, T-49-17, T-49-18 | Salvage branch made; real index, working tree and branch unchanged; ignored file excluded; rerun idempotent | integration | `npx vitest run scripts/runnable-ref/recover.test.ts` | ✅ | ✅ green |
| 49-05-T1, T2 | 49-05 | 5 | RECOV-03 | T-49-22, T-49-23, T-49-25 | Worktrees with ignored files, a lock or unmerged commits refused; nothing removed unasked | integration | `npx vitest run scripts/runnable-ref/recover.test.ts` | ✅ | ✅ green |
| 49-07-T2 | 49-07 | 7 | RECOV-04 | T-49-30, T-49-31 | `install --check` names a missing `kitRoot`; re-install replaces it | integration | `npx vitest run install/kit-route.test.ts install/marker-binding.test.ts` | ✅ | ✅ green |
| 49-02-T1, T2 | 49-02 | 2 | RECOV-05 | T-49-08 | Protocol and workflow text name the problem-report `observation` convention | text | `npx vitest run scripts/flow-guidance-text.test.ts` | ✅ | ✅ green |
| 49-06-T1, T2 | 49-06 | 6 | UNQ-01 | T-49-27 | `UNQUEUED` line for OpenCode- and Pi-shaped fixtures; exit code unchanged | integration | `npx vitest run scripts/runnable-ref/state-check.test.ts -t UNQUEUED` | ✅ | ✅ green |
| 49-07-T3 | 49-07 | 7 | TIDY-01 | T-49-32 | Closing notes print both paths; README step 1 matches | integration + anchors | `npx vitest run install/install.test.ts -t notes`; `npm run check:claim-anchors` | ✅ | ✅ green |
| 49-08-T1, T2 | 49-08 | 1 (gap) | GATE-01 | — | Host-count wording committed; upstream and state-check remedies use the shared helpers | unit | `npx vitest run scripts/runnable-ref/upstream.test.ts scripts/runnable-ref/state-check.test.ts` | ✅ | ✅ green |
| 49-09-T1, T2 | 49-09 | 2 (gap) | RECOV-02 (CR-01, CR-03, WR-04) | T-49-16..18 | Snapshot from git status; unsalvaged paths named, exit 1; 10-minute bound per git call | unit + integration | `npx vitest run scripts/recover-model.test.ts scripts/runnable-ref/recover.test.ts` | ✅ | ✅ green |
| 49-10-T1..T3 | 49-10 | 3 (gap) | RECOV-02/03 (WR-01, 02, 03, 05, 06) | T-49-22..25 | Per-checkout refusals; `.git` checked; reflog-only commits protected; content-based "already salvaged" | integration | `npx vitest run scripts/runnable-ref/recover.test.ts` | ✅ | ✅ green |
| 49-11-T1, T2 | 49-11 | 4 (gap) | RECOV-01 (CR-02) | T-49-10..12 | `claim.js adopt` shares the `adopting/` lock with the sweep | unit + CLI | `npx vitest run scripts/claim.test.ts scripts/runnable-ref/claim.test.ts` | ✅ | ✅ green |
| 49-12-T1, T2 | 49-12 | 5 (gap) | RECOV-01 (WR-10, WR-11) | — | `returned:` mark; `release --keep pending` or `--keep claimed` | unit + CLI | `npx vitest run scripts/claim.test.ts scripts/worktree-dogfood.test.ts` | ✅ | ✅ green |
| 49-13-T1, T2 | 49-13 | 6 (gap) | RECOV-02 (D-24, D-29, D-30, WR-12) | — | `salvage-left:` lines; Workflow 17 recovery routine text | integration + text | `npx vitest run scripts/runnable-ref/recover.test.ts scripts/flow-guidance-text.test.ts` | ✅ | ✅ green |
| 49-14-T1..T3 | 49-14 | 7 (gap) | BOUND-01/02 (WR-07, WR-08, WR-13) | T-49-04 | Damaged config refused (exit 125); max seconds 2147483; machine-independent tests | unit + integration | `npx vitest run scripts/bounded-run-model.test.ts scripts/runnable-ref/run-bounded.test.ts` | ✅ | ✅ green |
| 49-15-T1..T3 | 49-15 | 8 (gap) | BOUND-01/03 (WR-09, D-25, IN-01) | T-49-01..05 | `left running:` report with handle; `--check-left`, `--stop-left` | unit + integration | `npx vitest run scripts/bounded-run-model.test.ts scripts/runnable-ref/run-bounded.test.ts` | ✅ | ✅ green |
| 49-16-T1..T3 | 49-16 | 9 (gap) | BOUND-03 (IN-02, D-28) | — | Role protocol, Workflow 17 step 8 and BOUND-03 text agree | text | `npx vitest run scripts/runnable-ref/note.test.ts scripts/flow-guidance-text.test.ts` | ✅ | ✅ green |
| 49-17-T1..T3 | 49-17 | 10 (gap) | BOUND-01..03, RECOV-01..03, UNQ-01 | — | Installed programs recover a dead session and hand over a leftover end to end; full suite 0 failed | e2e + full suite | `npx vitest run install/install.test.ts -t "bounded runner and recovery tool on a host"` | ✅ | ✅ green |
| 49-18-T1, T2 | 49-18 | 11 (gap) | RECOV-02, RECOV-03 (G-49-1, D-31, WR-01) | T-49-77..81 | Fresh worktree at HEAD after a complete, repeated or partial salvage; worktree command only in step 6; `claim.js`/`note.js` from the main checkout; old checkout untouched | e2e + unit + text | `npx vitest run install/install.test.ts scripts/runnable-ref/recover.test.ts scripts/flow-guidance-text.test.ts` | ✅ | ✅ green |
| 49-19-T1..T3 | 49-19 | 12 (gap) | RECOV-02, RECOV-03 (G-49-1, D-31, WR-05) | T-49-82..86 | Refill starts a reclaimed task in a fresh worktree and holds it at the count of three; full suite 0 failed | e2e + text + full suite | `npx vitest run install/install.test.ts scripts/flow-guidance-text.test.ts` | ✅ | ✅ green |
| 49-20-T1..T3 | 49-20 | 13 (gap) | RECOV-02, RECOV-03 (round-3 CR-01, D-32, D-33, WR-01, WR-04, WR-05, IN-01) | T-49-77 | A returned worktree agent is re-spawned in the folder its `worktree:` note names; every new agent after a main-checkout salvage starts in a fresh worktree; Workflow 05 landing waits for the records commit | e2e + text + integration | `npx vitest run install/install.test.ts -t "G-49-1, D-31\|bounded runner and recovery tool on a host" scripts/flow-guidance-text.test.ts scripts/runnable-ref/recover.test.ts` | ✅ | ✅ green |
| 49-21-T1..T3 | 49-21 | 14 (gap) | RECOV-01, RECOV-02, RECOV-03 (round-3 WR-02, WR-03, WR-06, D-32) | T-49-83 | The refill holds a returned task at three or more `salvage-left:` notes until a `decision` note and names it to a human each time; Workflow 04 spawns follow the step 4 worktree rule; full suite 0 failed | integration + text + full suite | `npx vitest run scripts/runnable-ref/recover.test.ts scripts/flow-guidance-text.test.ts scripts/tier-kit-text.test.ts` | ✅ | ✅ green |
| 49-22-T1..T3 | 49-22 | 15 (gap) | RECOV-02, RECOV-03 (round-4 CR-01, G-49-5, D-34) | T-49-92, T-49-101, T-49-102, T-49-103, T-49-110, T-49-111 | A ticket's fresh worktree starts from the ticket's working branch, not `HEAD`; a ticket with no known branch goes to the Architect, not a human; Workflow 05 step 8 checks with `git cherry` and `git diff --quiet` that S holds the ticket's branches | e2e + text | `npx vitest run install/install.test.ts -t "G-49-5" scripts/flow-guidance-text.test.ts scripts/runnable-ref/recover.test.ts` | ✅ | ✅ green |
| 49-23-T1..T2 | 49-23 | 16 (gap) | RECOV-02, RECOV-03 (round-4 WR-03, WR-04, G-49-5, D-34) | T-49-104, T-49-105, T-49-106 | A worktree agent's records are committed through its own worktree onto its unprotected working branch; the main checkout's HEAD, branch and index never change | e2e + text | `npx vitest run install/install.test.ts -t "D-32, WR-04\|G-49-5" scripts/flow-guidance-text.test.ts` | ✅ | ✅ green |
| 49-24-T1..T3 | 49-24 | 17 (gap) | RECOV-01, RECOV-02, RECOV-03 (round-4 WR-03, G-49-5, D-34) | T-49-107, T-49-108, T-49-109 | Under `delivery.flow: pr` a worktree landing pushes `HEAD:<branch>` to the ticket's pull-request branch without force; under local-main a `target` checked out in another worktree is a missing check; full suite 0 failed | e2e + text + full suite | `npx vitest run install/install.test.ts -t "G-49-5\|D-32" scripts/flow-guidance-text.test.ts` | ✅ | ✅ green |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

---

## Wave 0 Requirements

- [x] `scripts/runnable-ref/run-bounded.test.ts` — BOUND-01/02 (portable node grandchild fixture, not `sleep`)
- [x] `scripts/bounded-run-model.test.ts` (or the chosen module name) — limit parsing and validator rules
- [x] `scripts/runnable-ref/recover.test.ts` — RECOV-02/03 scratch-repo fixtures
- [x] Shared env-scrub helper for `CLAUDE_PID` / `CLAUDE_CODE_SESSION_ID`
- [x] Sealed-note fixture builder for the 47-16 shapes

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| Whole-tree stop on macOS and Windows | BOUND-01 | No macOS or Windows machine in this environment; CI matrix or a named human | Run `tools/grugops/run-bounded.js` with a short limit on a command that spawns a grandchild; confirm both stop |
| Orchestrator start methods that survive a child's out-of-memory kill | BOUND-04 | Each method is `UNKNOWN - verify` until run live | Start the Orchestrator by each listed method, run a memory-hungry probe, confirm the Orchestrator survives |
| Non-Claude host session or process identity | RECOV-01 | No documented variable on the other five hosts | Recorded as `unknown`; claims go to a named human |

---

## Validation Sign-Off

- [x] All tasks have `<automated>` verify or Wave 0 dependencies
- [x] Sampling continuity: no 3 consecutive tasks without automated verify
- [x] Wave 0 covers all MISSING references
- [x] No watch-mode flags
- [x] Feedback latency < 120s
- [x] `nyquist_compliant: true` set in frontmatter

**Approval:** validated 2026-12-18. Every row is green in the full suite on b9d50f3e (16551 tests: 16549 passed, 2 skipped, 0 failed; all 170 files passed). Validated again 2026-12-18 after gap closure G-49-1: rows 49-18 and 49-19 are green in the full suite on a clean clone of 3c13a041 (16562 tests: 16560 passed, 2 skipped, 0 failed), run by the 49-19 executor. Validated again 2026-12-19 after plans 49-20 and 49-21 (round-3 fixes): rows 49-20 and 49-21 are green at HEAD 9a866e79 in the targeted files (recover 120, flow-guidance-text 427, tier-kit-text 235, the six install end-to-end cases), and the full suite passed on a clean clone of fee1f29d (16570 tests: 16568 passed, 2 skipped, 0 failed), run by the 49-21 executor; the two commits since touch only planning records. Validated again 2026-12-19 after plans 49-22, 49-23 and 49-24 (round-4 fixes, UAT gap G-49-5): rows 49-22 to 49-24 are green in their targeted files, run by each executor one vitest process at a time, and the full suite passed on a clean clone of fbdd1fcf (16577 tests: 16575 passed, 2 skipped, 0 failed; the same two skips as fee1f29d), run by the execute-phase post-merge gate. The Wave 0 env scrub lives in `claim.test.ts`/`claim-read-sites.test.ts`, and the sealed-note fixtures live in `state-check.test.ts`.

## Validation Audit 2026-12-18

| Metric | Count |
|---|---|
| Gaps found | 0 |
| Resolved | 0 |
| Escalated | 0 |
