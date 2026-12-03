---
phase: "47"
slug: "universal-consultant"
# status lifecycle: draft (seeded by plan-phase) → validated (set by validate-phase §6)
# audit-milestone §5.5 distinguishes NOT-VALIDATED (draft) from PARTIAL (validated + nyquist_compliant: false) (#2117)
status: draft
nyquist_compliant: false
wave_0_complete: false
created: "2026-12-03"
---

# Phase 47 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | Vitest `~4.1.8` |
| **Config file** | `vitest.config.ts` |
| **Quick run command** | `npx vitest run <changed test files>` plus `node scripts/check-foundation-guards.js` |
| **Full suite command** | `npx vitest run --exclude '**/scripts/e2e/**' --reporter=json --outputFile=<scratchpad>/suite.json` (45-minute bound; compare failures by test name against a pre-phase baseline run, because `/tmp` quota errors give false reds) |
| **Estimated runtime** | ~1,500 seconds (full suite); quick runs under 120 seconds |

---

## Sampling Rate

- **After every task commit:** the gates the task touched, plus their test files
- **After every plan wave:** `node scripts/check-foundation-guards.js`, `npm run check:imperative-lexicon`, `npm run check:banned-claims`, `npm run check:audit-register`, `npm run check:role-rules`, `node scripts/check-diff-disposition.js`, `node scripts/validate-agent-factory.js`, every `npm run freshness:*`, and `npm run typecheck`
- **Before `/gsd-verify-work`:** the full suite is green by test name against the pre-phase baseline (`installer-fs-census` fails the same way at HEAD on this Node version; it does not count as a regression)
- **Max feedback latency:** 120 seconds per task (the full suite runs per wave, not per task)

---

## Per-Task Verification Map

The planner fills this table with one row per task. Requirement coverage from 47-RESEARCH.md § Validation Architecture:

| Req ID | Behavior | Test Type | Automated Command | File Exists |
|--------|----------|-----------|-------------------|-------------|
| CON-01 | Role exists with nine headings, within its ceiling and the corpus budget; WF19 registered | gate + unit | `node scripts/check-foundation-guards.js`; `npm run check:role-rules`; `npx vitest run scripts/check-foundation-guards.test.ts scripts/kit-model.test.ts` | ✅ (pins move) |
| CON-02 | Only the Orchestrator dispatches; with no config, a consult runs only on request | kit-text unit | new `consult-kit-text.test.ts` (or `scripts/tier-kit-text.test.ts`) | ❌ W0 |
| CON-03/05 | Source order; an upstream-scope question becomes `Build-request:` | kit-text unit + red-team | new cases asserting WF19 step text; D-19 red-team | ❌ W0 |
| CON-04 | Only `claim`/`observation`; a decision cites the note; `Needs-human:` prose stop (D-29) | kit-text unit + red-team | new cases on role Hard limits and WF19 Stop when | ❌ W0 |
| CON-06/07 | Panel steps, cap 4, risk lens, synthesis sections, no vote; lens answers in the threads tier (D-28) | kit-text unit + runnable unit | new WF19 cases; `note.js` threads verb and `claim.js done` lens-rule tests | ❌ W0 |
| CON-08 | Lens adapters resolve through the `models` dial; zero config ⇒ inherit | unit | `npx vitest run scripts/model-tiers.test.ts scripts/generate-role-adapters.test.ts` + new lens cases | ✅ (extend) |
| `consult` config | The arm refuses bad values and unknown sub-keys | unit | `npx vitest run scripts/validate.test.ts` + new cases | ✅ (extend) |
| HOST-0n | Each host adapter set is generated, fresh, installed and uninstalled; `.gitignore` threads rule is additive (D-28) | unit + freshness | `npm run freshness:adapters`; `npx vitest run install/` census files | ❌ W0 for emitters |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

---

## Wave 0 Requirements

- [ ] Kit-text cases for WF19 and the consultant role (CON-02 to CON-07)
- [ ] Lens derivation cases in `scripts/kit-model.test.ts` (base kept, five lens specs, refusals)
- [ ] `check-role-rules` post-baseline role cases (a planted unlisted new role fails; a listed one passes inventory and still fails end state when it lacks a fact)
- [ ] `note.js` threads-verb and `claim.js done` lens-rule cases (D-28)
- [ ] Per-host emitter cases (Codex TOML escaping, Antigravity tools allowlist, OpenCode permissions, Copilot tools, Pi fields)
- [ ] Installer `.gitignore` additive-rule cases (create, append once, dry-run, uninstall)

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| A role spawned as a native sub-agent on each non-Claude host writes a note | HOST-0n, D-26 | Host CLIs run on the human's machines; no live claim without a live run | One human live-run checkpoint per host: Codex CLI, Antigravity CLI, OpenCode, Copilot CLI, Pi + `pi-subagents` |
| Adversarial red-team round on the consultant's advisory output | CON-03, CON-04, CON-06, D-19 | Adversarial behavior of a live agent | Run the four D-19 attacks (decision laundering past citation or `Needs-human:`, routing evasion, injection through web or upstream text, lens cross-reading); record which layer caught each |

---

## Validation Sign-Off

- [ ] All tasks have `<automated>` verify or Wave 0 dependencies
- [ ] Sampling continuity: no 3 consecutive tasks without automated verify
- [ ] Wave 0 covers all MISSING references
- [ ] No watch-mode flags
- [ ] Feedback latency < 120s
- [ ] `nyquist_compliant: true` set in frontmatter

**Approval:** pending
