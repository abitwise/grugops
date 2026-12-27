---
phase: "51"
slug: "branching-model"
# status lifecycle: draft (seeded by plan-phase) → validated (set by validate-phase §6)
# audit-milestone §5.5 distinguishes NOT-VALIDATED (draft) from PARTIAL (validated + nyquist_compliant: false) (#2117)
status: draft
nyquist_compliant: false
wave_0_complete: false
created: "2026-12-26"
---

# Phase 51 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution. Source: 51-RESEARCH.md § Validation Architecture.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | vitest `~4.1.x` |
| **Config file** | `vitest.config.ts` (`fileParallelism: false`, one worker) |
| **Quick run command** | `npx vitest run <named files>` (one vitest process at a time) |
| **Full suite command** | `npx vitest run --exclude '**/scripts/e2e/**'` (compare failures by test name against a baseline; a full `/tmp` quota gives false failures) |
| **Estimated runtime** | full: more than 600 s locally; quick: depends on the named files |

---

## Sampling Rate

- **After every task commit:** the named test files for the changed surface; after a `.ts` edit also `npm run build`, `npm run typecheck` and `npm run freshness`
- **After every plan wave:** the guard commands in 51-RESEARCH.md § Guards and what trips them, then the full suite once
- **Before `/gsd-verify-work`:** full suite green, or every failure matched by name to the baseline
- **Max feedback latency:** 180 seconds per named file (`testTimeout` in `vitest.config.ts`)

---

## Per-Requirement Verification Map

Task IDs are filled in by validate-phase once the plans exist.

| Requirement | Behavior | Test Type | Automated Command | File Exists | Status |
|-------------|----------|-----------|-------------------|-------------|--------|
| BRANCH-01 | Label matrix over `flow`, `merger`, `target`, `push_main`; each refusal names its keys; an absent `model` changes nothing | unit | `npx vitest run install/delivery.test.ts scripts/validate.test.ts scripts/config-governance-consistency.test.ts` | ✅ extend | ⬜ pending |
| BRANCH-02 | `pr_base` rules (equal to `target`, letter case, `heads/`, `grugops/`); Workflow 05 step 8 keeps `model`, `pr_base` and `target` | unit + text | `npx vitest run install/delivery.test.ts scripts/flow-guidance-text.test.ts` | ✅ extend | ⬜ pending |
| BRANCH-03 | The `pr_base` floor met, not met and UNKNOWN; merge methods; linear history from both sources; output without the flag byte-identical | unit (gh stub) | `npx vitest run scripts/runnable-ref/host-protection.test.ts scripts/runnable-ref/host-protection-floor.test.ts` | ✅ extend | ⬜ pending |
| BRANCH-04, BRANCH-05 | Workflow text, and the git commands behave as the text says | text + git fixture | `npx vitest run scripts/integration-branch-git.test.ts scripts/flow-guidance-text.test.ts` | ❌ W0 for the first | ⬜ pending |
| BRANCH-06 | Three delivery inputs; a missing or invalid base copy reads as the default posture | text + unit | `npx vitest run scripts/flow-guidance-text.test.ts install/delivery.test.ts` | ✅ extend | ⬜ pending |
| BRANCH-07 | Pull request body order and sources; rebuilt for each batch | text | `npx vitest run scripts/flow-guidance-text.test.ts` | ✅ extend | ⬜ pending |
| BRANCH-08 | Question order, defaults, the `develop` check, the decision note, no second question | text | `npx vitest run scripts/flow-guidance-text.test.ts` | ✅ extend | ⬜ pending |
| BRANCH-09 | Ask-rule sets per model, `left` and uninstall reports, README text | unit + installer | `npx vitest run install/checkpoint-ask-rules.test.ts install/install.test.ts scripts/install-docs.test.ts` | ✅ extend | ⬜ pending |
| TIDY-02 | The four wording changes; the stop count | text | `npx vitest run scripts/flow-guidance-text.test.ts scripts/checkpoints.test.ts` | ✅ extend | ⬜ pending |
| BRANCH-02 to BRANCH-09, gap round | The 30 items of `51-14-RULINGS.md` marked "fix first"; the item, plan, task and test of each stand in the context section of `51-15-PLAN.md` | git fixture + text | `npx vitest run scripts/integration-branch-git.test.ts scripts/flow-guidance-text.test.ts scripts/install-docs.test.ts` | ✅ extend | ⬜ pending |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

---

## Wave 0 Requirements

- [ ] `scripts/integration-branch-git.test.ts` — temporary bare remote: the upstream trap, squash against merge commit, sync landing, batch fast-forward and rejection; portable to Windows (BRANCH-04, BRANCH-05)
- [ ] gh stub cases for `allow_merge_commit`, `allowed_merge_methods`, `required_linear_history` and `merge_queue` (BRANCH-03)
- [ ] The ask-rule probe re-run as phase evidence, built from the committed 33.1 harness (BRANCH-09)

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| A human merges a real integration pull request with a merge commit, and the integration branch then fast-forwards | BRANCH-04, BRANCH-05 | An agent never merges it; it needs a protected base on a real git host | In a scratch GitHub repository with the D-01 floor on `pr_base`: land two tickets, let the agent open the batch pull request, merge it as a human, then let the agent sync |
| The ask rules prompt in an interactive session | BRANCH-09 | The prompt appears only in a live interactive session | Install with `integration-branch`, then try an ordinary push, a force push and a push naming `pr_base` against a local bare remote |

---

## Validation Sign-Off

- [ ] All tasks have `<automated>` verify or Wave 0 dependencies
- [ ] Sampling continuity: no 3 consecutive tasks without automated verify
- [ ] Wave 0 covers all MISSING references
- [ ] No watch-mode flags
- [ ] Feedback latency < 180s per named file
- [ ] `nyquist_compliant: true` set in frontmatter

**Approval:** pending
