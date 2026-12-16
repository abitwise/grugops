---
phase: "49"
slug: "safe-runs-recovery-and-claim-check"
# status lifecycle: draft (seeded by plan-phase) → validated (set by validate-phase §6)
# audit-milestone §5.5 distinguishes NOT-VALIDATED (draft) from PARTIAL (validated + nyquist_compliant: false) (#2117)
status: draft
nyquist_compliant: false
wave_0_complete: false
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
| TBD | TBD | TBD | BOUND-01 | — | Whole process tree stopped at the wall-clock limit; exit 124; child exit code passes through; limit above the ceiling refused | integration + unit | `npx vitest run scripts/runnable-ref/run-bounded.test.ts` | ❌ W0 | ⬜ pending |
| TBD | TBD | TBD | BOUND-02 | — | `memory: not enforced` printed when no systemd user scope; memory cap enforced and no leftover unit where one exists | integration | `npx vitest run scripts/runnable-ref/run-bounded.test.ts` | ❌ W0 | ⬜ pending |
| TBD | TBD | TBD | BOUND-01/02 | — | Exit contract row for run-bounded: could-not-run code, empty stdout, one `Error:` line | contract | `npx vitest run scripts/runnable-ref/runnable-exit-contract.test.ts` | ✅ extend | ⬜ pending |
| TBD | TBD | TBD | BOUND-03 | — | Every generated adapter on all six hosts carries the probe pointer exactly once | unit | `npx vitest run scripts/generate-role-adapters.test.ts` | ✅ extend | ⬜ pending |
| TBD | TBD | TBD | BOUND-04 | — | Run docs list each Orchestrator start method, marked `UNKNOWN - verify` unless run live | text | planner names the docs test | ✅/❌ | ⬜ pending |
| TBD | TBD | TBD | RECOV-01 | — | Claim classes unknown / foreign / live / dead; the sweep reclaims only dead | unit + CLI | `npx vitest run scripts/runnable-ref/claim.test.ts` | ✅ extend | ⬜ pending |
| TBD | TBD | TBD | RECOV-02 | — | Salvage branch made; real index, working tree and branch unchanged; ignored file excluded; rerun idempotent | integration | `npx vitest run scripts/runnable-ref/recover.test.ts` | ❌ W0 | ⬜ pending |
| TBD | TBD | TBD | RECOV-03 | — | Worktrees with ignored files, a lock or unmerged commits refused; nothing removed unasked | integration | `npx vitest run scripts/runnable-ref/recover.test.ts` | ❌ W0 | ⬜ pending |
| TBD | TBD | TBD | RECOV-04 | — | `install --check` names a missing `kitRoot`; re-install replaces it | integration | `npx vitest run install/install.test.ts -t kitRoot` | ✅ extend | ⬜ pending |
| TBD | TBD | TBD | RECOV-05 | — | Protocol and workflow text name the problem-report `observation` convention | text | `npx vitest run scripts/flow-guidance-text.test.ts` | ✅ extend | ⬜ pending |
| TBD | TBD | TBD | UNQ-01 | — | `UNQUEUED` line for OpenCode- and Pi-shaped fixtures; exit code unchanged | integration | `npx vitest run scripts/runnable-ref/state-check.test.ts -t UNQUEUED` | ✅ extend | ⬜ pending |
| TBD | TBD | TBD | TIDY-01 | — | Closing notes print both paths; README step 1 matches | integration + anchors | `npx vitest run install/install.test.ts -t notes`; `npm run check:claim-anchors` | ✅ extend | ⬜ pending |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

---

## Wave 0 Requirements

- [ ] `scripts/runnable-ref/run-bounded.test.ts` — BOUND-01/02 (portable node grandchild fixture, not `sleep`)
- [ ] `scripts/bounded-run-model.test.ts` (or the chosen module name) — limit parsing and validator rules
- [ ] `scripts/runnable-ref/recover.test.ts` — RECOV-02/03 scratch-repo fixtures
- [ ] Shared env-scrub helper for `CLAUDE_PID` / `CLAUDE_CODE_SESSION_ID`
- [ ] Sealed-note fixture builder for the 47-16 shapes

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| Whole-tree stop on macOS and Windows | BOUND-01 | No macOS or Windows machine in this environment; CI matrix or a named human | Run `tools/grugops/run-bounded.js` with a short limit on a command that spawns a grandchild; confirm both stop |
| Orchestrator start methods that survive a child's out-of-memory kill | BOUND-04 | Each method is `UNKNOWN - verify` until run live | Start the Orchestrator by each listed method, run a memory-hungry probe, confirm the Orchestrator survives |
| Non-Claude host session or process identity | RECOV-01 | No documented variable on the other five hosts | Recorded as `unknown`; claims go to a named human |

---

## Validation Sign-Off

- [ ] All tasks have `<automated>` verify or Wave 0 dependencies
- [ ] Sampling continuity: no 3 consecutive tasks without automated verify
- [ ] Wave 0 covers all MISSING references
- [ ] No watch-mode flags
- [ ] Feedback latency < 120s
- [ ] `nyquist_compliant: true` set in frontmatter

**Approval:** pending
