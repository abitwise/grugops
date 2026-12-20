---
phase: "50"
slug: "windows-ci-green"
# status lifecycle: draft (seeded by plan-phase) → validated (set by validate-phase §6)
# audit-milestone §5.5 distinguishes NOT-VALIDATED (draft) from PARTIAL (validated + nyquist_compliant: false) (#2117)
status: draft
nyquist_compliant: false
wave_0_complete: false
created: "2026-12-20"
---

# Phase 50 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | vitest 4.1.8 |
| **Config file** | `vitest.config.ts` (`fileParallelism: false`, `maxWorkers: 1`, `testTimeout: 180_000`, `hookTimeout: 120_000`) |
| **Quick run command** | `npx vitest run --exclude '**/scripts/e2e/**' <one file>` (one vitest process at a time) |
| **Full suite command** | `npx vitest run --exclude '**/scripts/e2e/**'` (more than 600 s locally; compare by test name against a baseline; EDQUOT is a false failure) |
| **Windows command** | `gh workflow run <dispatch>.yml --ref win/50-<topic> -f files="<files>"` |
| **Estimated runtime** | quick: under 180 s per file; full: more than 600 s |

---

## Sampling Rate

- **After every task commit:** the touched test file(s), one vitest at a time, on Linux; plus `npm run freshness` after any authority edit
- **After every plan wave:** one dispatch run over the wave's cluster files on windows-latest
- **Before `/gsd-verify-work`:** a `ci` push run on `main` with both test legs `success` (D-14)
- **Max feedback latency:** 180 seconds locally per file

---

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Threat Ref | Secure Behavior | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|------------|-----------------|-----------|-------------------|-------------|--------|
| 50-xx-xx | tbd | tbd | WIN-01 | — | N/A | unit + Windows dispatch | `npx vitest run scripts/context-io.test.ts -t "<helper name>"`; dispatch `scripts/runnable-ref/read-sites.test.ts scripts/runnable-ref/trace-render.test.ts scripts/runnable-ref/state-check.test.ts` | partial ❌ W0 | ⬜ pending |
| 50-xx-xx | tbd | tbd | WIN-01 | — | N/A | Windows dispatch | dispatch `scripts/upstream-git.test.ts scripts/runnable-ref/upstream.test.ts scripts/validate.test.ts` | ✅ | ⬜ pending |
| 50-xx-xx | tbd | tbd | WIN-01 | — | N/A | Windows dispatch | dispatch `install/install.test.ts -t "pi-subagents"` and `install/host-entries.test.ts` | ✅ | ⬜ pending |
| 50-xx-xx | tbd | tbd | WIN-02 | — | a red Windows leg fails the CI run | unit | `npx vitest run scripts/release-ci-gate.test.ts`, then `scripts/release-workflow.test.ts` | ✅ | ⬜ pending |
| 50-xx-xx | tbd | tbd | WIN-03 | — | the process tree is killed at the time limit | Windows dispatch | dispatch `scripts/runnable-ref/run-bounded.test.ts` | ✅ | ⬜ pending |
| 50-xx-xx | tbd | tbd | WIN-04 | — | graft protection holds on Windows | Windows dispatch, then ci | dispatch `scripts/upstream-git.test.ts` with `name_filter="grafts file"` | ✅ | ⬜ pending |
| 50-xx-xx | tbd | tbd | WIN-05 | — | N/A | manual + tool | `gsd-tools windows status`, then `fixed`/`waive` per derived row | n/a | ⬜ pending |

*Task IDs are filled by the planner. Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

---

## Wave 0 Requirements

- [ ] The dispatch workflow file, on `main` before any dispatch (Pitfall 3)
- [ ] `50-TRIAGE.md` skeleton, seeded from the 48-file union and the skip inventory
- [ ] A JSON report run over the skip-heavy files (`install/install.test.ts`, `scripts/runnable-ref/upstream.test.ts`, `scripts/runnable-ref/state-check.test.ts`, `scripts/runnable-ref/uat-spec-integrity.test.ts`, `scripts/context-io.test.ts`) to list skips by name

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| `.planning/WINDOWS.md` reconciled from the green CI run | WIN-05 | the ledger is reconciled through the `gsd-tools windows` commands against a real CI run | run `gsd-tools windows status` against the green run, then `fixed`/`waive` each derived row |
| A red Windows leg fails the CI run on `main` | WIN-02 | needs a real `ci` push run on GitHub | read the `ci` run on `main`; both test legs must be `success` and the gate must require both |

---

## Validation Sign-Off

- [ ] All tasks have `<automated>` verify or Wave 0 dependencies
- [ ] Sampling continuity: no 3 consecutive tasks without automated verify
- [ ] Wave 0 covers all MISSING references
- [ ] No watch-mode flags
- [ ] Feedback latency < 180s
- [ ] `nyquist_compliant: true` set in frontmatter

**Approval:** pending
