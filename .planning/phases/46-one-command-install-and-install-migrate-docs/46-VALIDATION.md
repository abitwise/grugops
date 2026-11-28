---
phase: "46"
slug: "one-command-install-and-install-migrate-docs"
# status lifecycle: draft (seeded by plan-phase) → validated (set by validate-phase §6)
# audit-milestone §5.5 distinguishes NOT-VALIDATED (draft) from PARTIAL (validated + nyquist_compliant: false) (#2117)
status: draft
nyquist_compliant: false
wave_0_complete: false
created: "2026-11-28"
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

Task IDs are filled in once plans exist; the rows below map each requirement to its proof.

| Task ID | Plan | Wave | Requirement | Threat Ref | Secure Behavior | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|------------|-----------------|-----------|-------------------|-------------|--------|
| TBD | TBD | TBD | INST-01 | — | npx install from the packed tarball equals a checkout install | integration | `npx vitest run install/packed-install.test.ts` | ❌ W0 | ⬜ pending |
| TBD | TBD | TBD | INST-02 | — | launcher dispatches uninstall, passes flags and exit code through | unit + integration | `npx vitest run install/launcher.test.ts` | ❌ W0 | ⬜ pending |
| TBD | TBD | TBD | INST-03 | — | Node floor message from all three entries; floor is first import | unit + structural | `npx vitest run install/node-floor.test.ts` | ❌ W0 | ⬜ pending |
| TBD | TBD | TBD | INST-04 | wrong blast radius | home refused; non-repo refused for install/migrate; subfolder targets top level | integration | `npx vitest run install/target-rules.test.ts` | ❌ W0 | ⬜ pending |
| TBD | TBD | TBD | INST-05 | spoofed marker / `GRUGOPS_SRC` | printed commands use `npx grugops@<v>`; no cache path; fresh-cache uninstall restores tree | integration | `npx vitest run install/packed-install.test.ts install/host-tools.test.ts` | partial | ⬜ pending |
| TBD | TBD | TBD | INST-06 | tarball tampering / malicious code | packed set ⊇ read set; no deps; no lifecycle scripts | unit | `npx vitest run install/package-manifest.test.ts` | ❌ W0 | ⬜ pending |
| TBD | TBD | TBD | INST-07 | stolen token / malicious tag / workflow injection | no `NPM_TOKEN`; `id-token` only on publish; staged publish; validated tag | unit + manual | `npx vitest run scripts/release-workflow.test.ts` | ❌ W0 | ⬜ pending |
| TBD | TBD | TBD | INST-08 | — | PROJECT.md Out of Scope amended | grep | `grep -n "npm i -g" .planning/PROJECT.md` | n/a | ⬜ pending |
| TBD | TBD | TBD | INST-09 | — | one plugin name everywhere; no `grug@grugops` | unit | `npx vitest run scripts/install-docs.test.ts` | ❌ W0 | ⬜ pending |
| TBD | TBD | TBD | INST-10 | — | windows-latest packed job green; README `npx.cmd` line | CI + unit | `npx vitest run scripts/install-docs.test.ts` | ❌ W0 | ⬜ pending |
| TBD | TBD | TBD | DOC-01 | — | three pages name `install --migrate`; pre-v3 link resolves from kit home | existing gates | `npm run check:story-docs && npm run check:claim-anchors && node scripts/check-diff-disposition.js` | ✅ | ⬜ pending |
| TBD | TBD | TBD | D-18 | — | README npx line, package.json, VERSION, plugin.json agree | unit | `npx vitest run scripts/version-agreement.test.ts` | ❌ W0 | ⬜ pending |
| TBD | TBD | TBD | S-03 | typosquat | docs never show `npm i -g`, `@latest`, unpinned `npx grugops` | unit | `npx vitest run scripts/install-docs.test.ts` | ❌ W0 | ⬜ pending |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

---

## Wave 0 Requirements

- [ ] `install/node-floor.test.ts` — pure version function, wording, first-import structure in `.ts` and committed `.js`
- [ ] `install/launcher.test.ts` — dispatch, env (`GRUGOPS_SRC`, marker), exit and signal pass-through, stub child
- [ ] `install/target-rules.test.ts` — subfolder default, home refusal per mode, non-repo refusal per mode, worktree and submodule agreement with git
- [ ] `install/package-manifest.test.ts` — `npm pack --dry-run --json` vs derived read set; deps and lifecycle guards
- [ ] `install/packed-install.test.ts` — real pack, npx install, check, fresh-cache uninstall, no-cache-path assertion (ubuntu, CI-gated)
- [ ] `scripts/version-agreement.test.ts` — plus a small runnable script the release job calls
- [ ] `scripts/install-docs.test.ts` — plugin name, `npx.cmd`, no `-g` / `@latest` / unpinned
- [ ] Shared fixture helper `makeRepoDir()` and `git init` in the existing fixture makers
- [ ] `.github/workflows/packed-install.yml` (reusable) and `release.yml`

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| `3.1.0-rc.0` published under dist-tag `next` | INST-07 | First publish is by hand by a named human; no agent publishes | Named human runs `npm publish --tag next` from the prepared manifest; then `npm view grugops dist-tags` shows `next: 3.1.0-rc.0` |
| Staged release approved by a named human | INST-07 | No agent approves a staged publish | Named human runs `npm stage approve` after the CI job stages the release |
| windows-latest packed-tarball job green | INST-10 | Runs on GitHub Actions, not locally | Inspect the Actions run for the packed-install job on windows-latest |
| PROJECT.md decision wording | INST-08 | Decision text needs human review | Read the amended Out of Scope line and Key Decisions row |

---

## Validation Sign-Off

- [ ] All tasks have `<automated>` verify or Wave 0 dependencies
- [ ] Sampling continuity: no 3 consecutive tasks without automated verify
- [ ] Wave 0 covers all MISSING references
- [ ] No watch-mode flags
- [ ] Feedback latency < 180s
- [ ] `nyquist_compliant: true` set in frontmatter

**Approval:** pending
