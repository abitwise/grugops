---
phase: "48"
slug: "feature-docs-and-the-3-1-0-release"
# status lifecycle: draft (seeded by plan-phase) → validated (set by validate-phase §6)
# audit-milestone §5.5 distinguishes NOT-VALIDATED (draft) from PARTIAL (validated + nyquist_compliant: false) (#2117)
status: validated
nyquist_compliant: true
wave_0_complete: true
created: "2026-12-14"
---

# Phase 48 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | vitest 4.1.8 |
| **Config file** | `vitest.config.ts` |
| **Quick run command** | `npx vitest run <file> [<file>...]` (one vitest run at a time, never two in parallel) |
| **Full suite command** | `npx vitest run --exclude '**/scripts/e2e/**'` |
| **Estimated runtime** | quick ~30-120 seconds; full suite more than 600 seconds |

---

## Sampling Rate

- **After every task commit:** Run the targeted vitest files and gate scripts that task touches (one vitest at a time)
- **After every plan wave:** Run all `check:*` gates on a clean `git archive HEAD` export plus the targeted vitest files in the map below
- **Before `/gsd-verify-work`:** Full suite once, compared by test name against a baseline (EDQUOT in /tmp gives false failures); CI green on the tagged commit
- **Max feedback latency:** 120 seconds for per-task checks

---

## Per-Task Verification Map

Task IDs were filled in by the planner on 2026-12-14 (`48-PP-TT` = plan PP, task TT); the requirement-to-command map comes from 48-RESEARCH.md § Validation Architecture. Count gates and check-state-paths run on a clean export only. The manual-only rows below are carried by plans 48-09 and 48-12 (registry install, dist-tags) and 48-12 Task 1 (provenance reported by the maintainer).

| Task ID | Plan | Wave | Requirement | Threat Ref | Secure Behavior | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|------------|-----------------|-----------|-------------------|-------------|--------|
| 48-01-01, 48-02-01 | 48-01, 48-02 | 1, 2 | DOC-02 | T-48-02 | N/A | gate | `node scripts/check-public-docs-vocabulary.js` (clean export) and `npx vitest run scripts/check-public-docs-vocabulary.test.ts` | ✅ | ✅ green |
| 48-01-01, 48-02-01 | 48-01, 48-02 | 1, 2 | DOC-02 | T-48-02 | N/A | gate | `node scripts/check-banned-claims.js` (clean export) and `npx vitest run scripts/check-banned-claims.test.ts` | ✅ | ✅ green |
| 48-01-01 to 48-03-03, 48-06-02, 48-06-03 | 48-01 to 48-03, 48-06 | 1-3, 6 | DOC-02 | T-48-02 | N/A | gate | `npm run check:story-docs` and `npx vitest run scripts/check-story-docs.test.ts` | ✅ | ✅ green |
| 48-01-01 to 48-03-03, 48-07-01, 48-09-03, 48-12-03 | 48-01 to 48-03, 48-07, 48-09, 48-12 | 1-3, 7, 9, 12 | DOC-02 | T-48-02 | N/A | gate | `npm run check:claim-anchors` and `npx vitest run scripts/check-claim-anchors.test.ts scripts/audit-model.test.ts` | ✅ | ✅ green |
| 48-01-01 to 48-03-02 | 48-01 to 48-03 | 1-3 | DOC-02 | T-48-02, T-48-07 | N/A | gate | `npm run check:audit-register` and `npx vitest run scripts/check-audit-register.test.ts` | ✅ | ✅ green |
| 48-01-03, 48-02-02, 48-03-03 | 48-01 to 48-03 | 1-3 | DOC-02 | T-48-02 | N/A | gate | `npm run check:diff-disposition` | ✅ | ✅ green |
| 48-02-02, 48-03-01 to 48-03-03, 48-13-02 | 48-02, 48-03, 48-13 | 2, 3, 13 | DOC-02 | T-48-04, T-48-09, T-48-35 | N/A | unit | `npx vitest run scripts/install-docs.test.ts install/host-entry-docs.test.ts` | ✅ | ✅ green |
| 48-01-03, 48-07-02, 48-10-02 | 48-01, 48-07, 48-10 | 1, 7, 10 | DOC-02 | T-48-02, T-48-19 | N/A | gate | `npm run check:state-paths` (clean export) and `npm run freshness:guarantees` | ✅ | ✅ green |
| 48-07-01, 48-08-01, 48-10-01, 48-11-01 | 48-07, 48-08, 48-10, 48-11 | 7, 8, 10, 11 | DOC-03 | T-48-18 | N/A | unit/gate | `node scripts/version-agreement.js v3.1.0` and `npx vitest run scripts/version-agreement.test.ts` | ✅ | ✅ green |
| 48-06-01, 48-10-01 | 48-06, 48-10 | 6, 10 | DOC-03 | T-48-16, T-48-28 | N/A | unit | `grep -n '^## \[3.1.0\]' CHANGELOG.md` and `npx vitest run scripts/flow-guidance-text.test.ts` | ✅ | ✅ green |
| 48-01-01, 48-04-02, 48-04-03, 48-07-02, 48-10-02 | 48-01, 48-04, 48-07, 48-10 | 1, 4, 7, 10 | DOC-03 | T-48-19 | N/A | gate | `npm run freshness` | ✅ | ✅ green |
| 48-01-01, 48-07-01, 48-10-02 | 48-01, 48-07, 48-10 | 1, 7, 10 | DOC-03 | T-48-19 | N/A | unit | `npx vitest run install/package-manifest.test.ts` | ✅ | ✅ green |
| 48-04-02, 48-07-02, 48-10-02 | 48-04, 48-07, 48-10 | 4, 7, 10 | DOC-03 | T-48-19, T-48-27 | N/A | integration | `npx vitest run install/packed-install.test.ts` | ✅ | ✅ green |
| 48-05-02, 48-10-02 | 48-05, 48-10 | 5, 10 | DOC-03 | T-48-14 | N/A | unit | `npx vitest run scripts/release-workflow.test.ts` | ✅ | ✅ green |
| 48-04-01, 48-04-02, 48-04-03 | 48-04 | 4 | folded (WR-20, IN-45, IN-43) | T-48-10, T-48-11, T-48-12 | N/A | unit | `npx vitest run scripts/install-docs.test.ts scripts/version-agreement.test.ts install/npx-mode.test.ts` | ✅ | ✅ green |
| 48-05-02 | 48-05 | 5 | folded (Node 26 census) | T-48-15 | N/A | unit | `npx vitest run install/installer-fs-census.test.ts` | ✅ | ✅ green |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

---

## Wave 0 Requirements

Existing infrastructure covers all phase requirements.

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| Page content matches the feature facts in workflows 19 and 20 and the contracts | DOC-02 | Meaning cannot be checked by a gate | Grep the new pages for each quoted string in 48-RESEARCH.md § Feature facts; reviewer reads both pages |
| `npx grugops@3.1.0 --claude` installs from the registry | DOC-03 | Needs a human to tag and run `npm stage approve` with 2FA first | After approval, run `npx grugops@3.1.0 --claude --yes`, `--check` and `uninstall --claude` in a scratch git repo with a scratch HOME and npm cache; record command, output and exit code |
| dist-tag `latest` points at 3.1.0 | DOC-03 | Registry state after a human approval | `npm view grugops dist-tags --json` after approval |
| Provenance shown on npmjs.com for 3.1.0 | DOC-03 | Registry web page; D-06 keeps it `UNKNOWN - verify` until seen | Record what the page shows |

---

## Validation Sign-Off

- [x] All tasks have `<automated>` verify or Wave 0 dependencies
- [x] Sampling continuity: no 3 consecutive tasks without automated verify
- [x] Wave 0 covers all MISSING references
- [x] No watch-mode flags
- [x] Feedback latency < 120s
- [x] `nyquist_compliant: true` set in frontmatter

**Approval:** validated 2026-12-15 by `/gsd-validate-phase 48` at commit 81657f20. Every row in the per-task map is green.
- **Gates:** run at that commit, each exit 0:
  - check:claim-anchors, check:audit-register, check:diff-disposition and check:story-docs
  - freshness (107 `.js` files) and freshness:guarantees
  - version-agreement v3.1.0 (12 places)
  - CHANGELOG `## [3.1.0] - 2026-12-15` at line 36
  - on a clean export: vocabulary, banned claims (306 documents) and state-paths (1654 files)
- **Vitest files:** ran in the full suite on a clean clone at the same commit, `--maxWorkers=1`, 13:38–14:19Z. 15893 tests, 35 failed. All 35 were in `scripts/check-foundation-guards.test.ts`, with error -122 (EDQUOT, the /tmp user quota). That file, rerun alone with TMPDIR on the home disk, passed 383/383.

**Manual-only outcomes (2026-12-15):**
- **Registry install:** PASS. 48-12 ran `npx grugops@3.1.0 --claude --yes`, then `--check` and `uninstall --claude`, each exit 0.
- **`latest`:** `npm view grugops dist-tags --json` shows `latest` 3.1.0, `next` 3.1.0-rc.3.
- **Provenance on npmjs.com:** not reported by the maintainer, so it stays `UNKNOWN - verify`. The registry attestations entry was read: SLSA provenance v1.
- **Page content against the feature facts:** reviewer reading only. This audit did not re-run it.

## Validation Audit 2026-12-15

| Metric | Count |
|---|---|
| Gaps found | 0 |
| Resolved | 0 |
| Escalated | 0 |
