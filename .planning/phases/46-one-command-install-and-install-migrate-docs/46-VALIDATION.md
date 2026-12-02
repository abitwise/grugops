---
phase: "46"
slug: "one-command-install-and-install-migrate-docs"
# status lifecycle: draft (seeded by plan-phase) → validated (set by validate-phase §6)
# audit-milestone §5.5 distinguishes NOT-VALIDATED (draft) from PARTIAL (validated + nyquist_compliant: false) (#2117)
status: validated
nyquist_compliant: true
wave_0_complete: true
created: "2026-11-28"
validated: "2026-12-02"
---

# Phase 46 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | vitest 4.1.8 |
| **Config file** | `vitest.config.ts` (`fileParallelism: false`, `maxWorkers: 1`, `testTimeout: 180_000`) |
| **Quick run command** | `npx vitest run install/<file>.test.ts` (the touched test files) plus `npx tsc --noEmit` |
| **Full suite command** | `npx vitest run --exclude '**/scripts/e2e/**'` (compare failures by test name against the base commit) |
| **Estimated runtime** | quick ~30–120 seconds; full suite over 20 minutes (allow 45) |

---

## Sampling Rate

- **After every task commit:** Run the quick command for the touched test files plus `npx tsc --noEmit`
- **After every plan wave:** Run `npm run freshness`, `npm run typecheck`, and the install/ test files touched by the git-init fixture sweep
- **Before `/gsd-verify-work`:** Full suite green against the base-commit baseline (by test name); packed-install CI job green on ubuntu and windows-latest
- **Max feedback latency:** 180 seconds for the quick command

---

## Per-Task Verification Map

Plans and waves are filled in from the executed plans. Status is the result of the validate-phase run on 2026-12-02 at `f35c8cdd` (after the code-review fixes, the 3.1.0-rc.2 version bump and quick task 261202-hv5), from a run of the 10 mapped test files with TMPDIR in the session scratchpad: 481/481 passed. The same run passed `npm run check:story-docs`, `npm run check:claim-anchors`, `node scripts/check-diff-disposition.js`, `npm run freshness` and `npx tsc --noEmit`. Plans 46-11 to 46-26 are gap closures; the plans column names the round-46-24-to-46-26 plans that touched each row.

| Task ID | Plan | Wave | Requirement | Threat Ref | Secure Behavior | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|------------|-----------------|-----------|-------------------|-------------|--------|
| 46-04-T1, 46-05-T3, 46-10-T3 | 46-04, 46-05, 46-09, 46-10, 46-25 | 3, 4, 7, 8 | INST-01 | — | npx install from the packed tarball equals a checkout install | integration | `npx vitest run install/packed-install.test.ts` | ✅ | ✅ green (2/2) |
| 46-04-T3 | 46-04, 46-05 | 3, 4 | INST-02 | — | launcher dispatches uninstall, passes flags and exit code through | unit + integration | `npx vitest run install/launcher.test.ts` | ✅ | ✅ green (13/13) |
| 46-04-T2, 46-06-T2 | 46-04, 46-06 | 3, 5 | INST-03 | — | Node floor message from all three entries; floor is first import | unit + structural | `npx vitest run install/node-floor.test.ts` | ✅ | ✅ green (15/15) |
| 46-02-T1..T3, 46-03-T1..T3 | 46-02, 46-03, 46-26 | 1, 2 | INST-04 | wrong blast radius | home refused; non-repo refused for install/migrate; subfolder targets top level | integration | `npx vitest run install/target-rules.test.ts` | ✅ | ✅ green (54/54) |
| 46-05-T1..T3 | 46-05, 46-25, 46-26 | 4 | INST-05 | spoofed marker / `GRUGOPS_SRC` | printed commands use `npx grugops@<v>`; no cache path; fresh-cache uninstall restores tree | integration | `npx vitest run install/packed-install.test.ts install/host-tools.test.ts install/npx-mode.test.ts` | ✅ | ✅ green (2 + 116 + 18) |
| 46-01-T1..T2, 46-07-T1 | 46-01, 46-07, 46-24, 46-26 | 1, 6 | INST-06 | tarball tampering / malicious code | packed set ⊇ read set; no deps; no lifecycle scripts | unit | `npx vitest run install/package-manifest.test.ts` | ✅ | ✅ green (47/47) |
| 46-06-T1..T2, 46-07-T1..T2 | 46-06, 46-07, 46-24, 46-25 | 5, 6 | INST-07 | stolen token / malicious tag / workflow injection | no `NPM_TOKEN`; `id-token` only on publish; staged publish; validated tag | unit + manual | `npx vitest run scripts/release-workflow.test.ts` | ✅ | ✅ green (109/109) |
| 46-08-T3 | 46-08 | 5 | INST-08 | — | PROJECT.md Out of Scope amended | grep | `grep -n "npm i -g" .planning/PROJECT.md` | n/a | ✅ green (2 lines) |
| 46-08-T3, 46-09-T3 | 46-08, 46-09 | 5, 7 | INST-09 | — | one plugin name everywhere; no `grug@grugops` | unit | `npx vitest run scripts/install-docs.test.ts` | ✅ | ✅ green (73/73) |
| 46-06-T1..T2, 46-09-T1 | 46-06, 46-09 | 5, 7 | INST-10 | — | windows-latest packed job green; README `npx.cmd` line | CI + unit | `npx vitest run scripts/install-docs.test.ts` | ✅ | ✅ green (73/73; CI runs 46250286874, 46271687399, 46276277925) |
| 46-08-T1, 46-09-T2 | 46-08, 46-09 | 5, 7 | DOC-01 | — | three pages name `install --migrate`; pre-v3 link resolves from kit home | existing gates | `npm run check:story-docs && npm run check:claim-anchors && node scripts/check-diff-disposition.js` | ✅ | ✅ green |
| 46-07-T1, 46-09-T1 | 46-07, 46-09 | 6, 7 | D-18 | — | README npx line, package.json, VERSION, plugin.json agree | unit | `npx vitest run scripts/version-agreement.test.ts` | ✅ | ✅ green (34/34) |
| 46-09-T3 | 46-09 | 7 | S-03 | typosquat | docs never show `npm i -g`, `@latest`, unpinned `npx grugops` | unit | `npx vitest run scripts/install-docs.test.ts` | ✅ | ✅ green (73/73) |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

---

## Wave 0 Requirements

- [x] `install/node-floor.test.ts` — pure version function, wording, first-import structure in `.ts` and committed `.js` (46-04)
- [x] `install/launcher.test.ts` — dispatch, env (`GRUGOPS_SRC`, marker), exit and signal pass-through, stub child (46-04)
- [x] `install/target-rules.test.ts` — subfolder default, home refusal per mode, non-repo refusal per mode, worktree and submodule agreement with git (46-02)
- [x] `install/package-manifest.test.ts` — `npm pack --dry-run --json` vs derived read set; deps and lifecycle guards (46-01)
- [x] `install/packed-install.test.ts` — real pack, npx install, check, fresh-cache uninstall, no-cache-path assertion (ubuntu, CI-gated) (46-04, grown in 46-05)
- [x] `scripts/version-agreement.test.ts` — plus a small runnable script the release job calls (46-07, real-tree case in 46-09)
- [x] `scripts/install-docs.test.ts` — plugin name, `npx.cmd`, no `-g` / `@latest` / unpinned (46-09)
- [x] Shared fixture helper `makeRepoDir()` and `git init` in the existing fixture makers (46-02 helpers `makeRepoMarker` / `makeRepoDir`; sweep in 46-03)
- [x] `.github/workflows/packed-install.yml` (reusable) and `release.yml` (46-06, 46-07)

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions | Result |
|----------|-------------|------------|-------------------|--------|
| `3.1.0-rc.0` published under dist-tag `next` | INST-07 | First publish is by hand by a named human; no agent publishes | Named human runs `npm publish --tag next` from the prepared manifest; then `npm view grugops dist-tags` shows `next: 3.1.0-rc.0` | Done in 46-01, published by Olger |
| Staged release approved by a named human | INST-07 | No agent approves a staged publish | Named human runs `npm stage approve` after the CI job stages the release | Done in 46-10: stage `e0bf847b-…` approved by Olger; `next` = 3.1.0-rc.1 |
| windows-latest packed-tarball job green | INST-10 | Runs on GitHub Actions, not locally | Inspect the Actions run for the packed-install job on windows-latest | Green in runs 46250286874, 46271687399 and release run 46276277925 |
| PROJECT.md decision wording | INST-08 | Decision text needs human review | Read the amended Out of Scope line and Key Decisions row | UNKNOWN - verify: not yet read by a human |

---

## Validation Sign-Off

- [x] All tasks have `<automated>` verify or Wave 0 dependencies
- [x] Sampling continuity: no 3 consecutive tasks without automated verify
- [x] Wave 0 covers all MISSING references
- [x] No watch-mode flags
- [x] Feedback latency < 180s
- [x] `nyquist_compliant: true` set in frontmatter

**Approval:** validated by the validate-phase audits on 2026-11-29, 2026-12-01 and 2026-12-02 (no gaps found any time; the PROJECT.md wording row stays manual)

## Validation Audit 2026-11-29

| Metric | Count |
|---|---|
| Gaps found | 0 |
| Resolved | 0 |
| Escalated | 0 |
