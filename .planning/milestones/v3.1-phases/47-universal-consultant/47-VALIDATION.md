---
phase: "47"
slug: "universal-consultant"
# status lifecycle: draft (seeded by plan-phase) → validated (set by validate-phase §6)
# audit-milestone §5.5 distinguishes NOT-VALIDATED (draft) from PARTIAL (validated + nyquist_compliant: false) (#2117)
status: validated
nyquist_compliant: true
wave_0_complete: true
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

### Per-task rows (filled by the planner, 2026-12-03)

| Plan-Task | Req | Primary automated check | Test file exists at HEAD | Status |
|-----------|-----|-------------------------|--------------------------|--------|
| 47-01-T1 | CON-02, CON-06, CON-07 | `npx vitest run scripts/validate.test.ts` (describe `consult config arm (47-01)`) | ✅ (new cases) | ✅ |
| 47-01-T2 | CON-02 | `npx vitest run scripts/config-governance-consistency.test.ts scripts/model-dial-consistency.test.ts` | ✅ | ✅ |
| 47-02-T1 | CON-08 | `npx vitest run scripts/generate-role-adapters.test.ts` (`lens adapters (47-02)`) | ✅ (new cases) | ✅ |
| 47-02-T2 | CON-08, CON-01 | `npx vitest run scripts/kit-model.test.ts scripts/model-tiers.test.ts scripts/canonical-frontmatter.test.ts` | ✅ (new cases) | ✅ |
| 47-03-T1 | CON-01 | `npx vitest run scripts/check-role-rules.test.ts` (`post-baseline roles (47-03)`) | ✅ (new cases) | ✅ |
| 47-03-T2 | CON-01 | `node scripts/check-foundation-guards.js` (D-01 line) | ✅ | ✅ |
| 47-04-T1 | CON-06 | `npx vitest run scripts/runnable-ref/claim.test.ts -t "lens thread completion"` | ✅ (new cases) | ✅ |
| 47-04-T2 | CON-06 | `npx vitest run scripts/runnable-ref/note.test.ts scripts/runnable-ref/claim.test.ts` | ✅ (new cases) | ✅ |
| 47-05-T1 | HOST-01, HOST-02 | `npx vitest run install/host-tools.test.ts scripts/host-subagents.test.ts` | ❌ W0: scripts/host-subagents.test.ts created here | ✅ |
| 47-05-T2 | HOST-01, HOST-02 | `npx vitest run scripts/host-subagents.test.ts` (`host shapes (47-05)`) | created in T1 | ✅ |
| 47-06-T1 | HOST-03 | `npx vitest run scripts/host-subagents.test.ts scripts/validate.test.ts` | ✅ | ✅ |
| 47-06-T2 | HOST-03 | `npx vitest run scripts/model-dial-consistency.test.ts` | ✅ | ✅ |
| 47-07-T1 | HOST-01 | `npx vitest run scripts/generate-role-adapters.test.ts install/install.test.ts` | ✅ (new cases) | ✅ |
| 47-07-T2 | HOST-01 | `npx vitest run scripts/adapters-freshness.test.ts` (`host sets (47-07)`) | ✅ (new cases) | ✅ |
| 47-07-T3 | HOST-05 | `node scripts/check-foundation-guards.js` (TIER_BEATS) | ✅ | ✅ |
| 47-08-T1 | HOST-05, HOST-06 | `npx vitest run scripts/check-uat-oracles.test.ts`; `node scripts/check-foundation-guards.js` | ✅ (new cases) | ✅ |
| 47-08-T2 | HOST-05 | `npm run check:claim-anchors && npm run check:story-docs` | ✅ | ✅ |
| 47-08-T3 | HOST-05 | `npx vitest run scripts/generate-catalog.test.ts` | ✅ (new cases) | ✅ |
| 47-09-T1 | CON-06 | `npx vitest run install/sentinel-block-record.test.ts -t "gitignore threads rule"` | ✅ (new cases) | ✅ |
| 47-09-T2 | CON-06 | same, `--check`/`--update` cases | ✅ (new cases) | ✅ |
| 47-10-T1 | HOST-02 | `npm run freshness:host-entries && node scripts/check-foundation-guards.js` (`guard_host_spawn`) | ✅ | ✅ |
| 47-10-T2 | HOST-02 | `npx vitest run scripts/check-foundation-guards.test.ts -t "guard_host_spawn"` | ✅ (new cases) | ✅ |
| 47-10-T3 | HOST-02 | `npm run check:banned-claims` (`hostAdapters 0`) | ✅ | ✅ |
| 47-11-T1 | HOST-04 | `npx vitest run install/host-tools.test.ts install/host-entries.test.ts -t "47-11"` | ✅ (new cases) | ✅ |
| 47-11-T2 | HOST-04 | `npx vitest run install/host-entries.test.ts install/uninstall-removal.test.ts -t "47-11"` | ✅ (new cases) | ✅ |
| 47-11-T3 | HOST-04 | `npx vitest run install/skills-doctor.test.ts install/agent-flag-census.test.ts` (harness seeding, no installer change; own commit) | ✅ | ✅ |
| 47-11-T4 | HOST-04 | `npx vitest run install/host-entries.test.ts -t "pi-subagents check"` | ✅ (new cases) | ✅ |
| 47-12-T1 | HOST-05 | `npm run check:imperative-lexicon && node scripts/check-diff-disposition.js` | ✅ | ✅ |
| 47-12-T2 | HOST-06, HOST-02, HOST-04 | `npx vitest run scripts/tier-kit-text.test.ts install/host-tools-prose.test.ts` | ✅ | ✅ |
| 47-12-T3 | HOST-05 | `grep -c "spawnable-subagent model" CLAUDE.md` is 0 | — | ✅ |
| 47-13-T1 | CON-01 | `npx vitest run scripts/flow-guidance-text.test.ts -t "consultant role"` | ✅ (new cases) | ✅ |
| 47-13-T2 | CON-02 to CON-07 | `npx vitest run scripts/flow-guidance-text.test.ts -t "47-13"` | ✅ (new cases) | ✅ |
| 47-13-T3 | CON-02, CON-04 | same, `consult pointer lines (47-13)` | ✅ (new cases) | ✅ |
| 47-14-T1 | CON-01, CON-08, HOST-01 | every gate and `npm run freshness:*` (D-27 single task) | ✅ | ✅ |
| 47-14-T2 | CON-01, CON-08, HOST-01 | targeted scripts suites and `npx vitest run install/` | ✅ | ✅ |
| 47-15-T1 | CON-03 to CON-06 | 47-15-RED-TEAM.md has four attack sections (manual-only behavior) | — | ✅ manual, recorded |
| 47-15-T2 | CON-04 | human ruling recorded (checkpoint) | — | ✅ manual, recorded |
| 47-16-T1 | HOST-06 | 47-16-LIVE-RUNS.md results table with five `pending` rows | — | ✅ manual, recorded |
| 47-16-T2/T3, 47-17-T1/T2, 47-18-T1 | HOST-06 | one human live run per host (manual-only, D-26) | — | ❌ Antigravity CLI failed (1.5.23, GAP-47-16-AG); Codex, OpenCode, Copilot, Pi passed |
| 47-17-T3 | HOST-04 | blocking human legitimacy check for `pi-subagents` | — | ✅ manual, recorded |
| 47-18-T2 | HOST-06 | `node scripts/check-foundation-guards.js && npm run check:claim-anchors` | ✅ | ✅ |
| 47-18-T3 | all | full suite at HEAD vs the pre-phase commit, compared by test name | ✅ | ✅ |
| 47-19-T1 | HOST-02, HOST-05, HOST-06 | `npx vitest run scripts/generate-host-entries.test.ts scripts/host-entries-freshness.test.ts install/host-entries.test.ts`; `npm run freshness:host-entries` | ✅ | ✅ |
| 47-19-T2 | HOST-02 | `npx vitest run scripts/check-foundation-guards.test.ts -t guard_host_spawn`; `node scripts/check-foundation-guards.js` | ✅ | ✅ |
| 47-19-T3 | HOST-02 | `npx vitest run scripts/host-subagents.test.ts` (hostSpawnFindings) | ✅ | ✅ |
| 47-20-T1 | HOST-05, HOST-06 | `npm run check:claim-anchors && npm run check:banned-claims && npm run check:public-docs`; `npx vitest run scripts/check-uat-oracles.test.ts` | ✅ | ✅ |
| 47-20-T2 | HOST-05, HOST-06 | `npx vitest run install/host-tools-prose.test.ts install/host-entry-docs.test.ts scripts/tier-kit-text.test.ts scripts/check-story-docs.test.ts` | ✅ | ✅ |
| 47-20-T3 | CON-08 | `npx vitest run scripts/generate-catalog.test.ts scripts/model-dial-consistency.test.ts` | ✅ | ✅ |
| 47-21-T1 | CON-06 | `npx vitest run scripts/runnable-ref/claim.test.ts scripts/claim.test.ts scripts/runnable-ref/note.test.ts` (CR-01, lensThreadRefusal, second write kept) | ✅ | ✅ |
| 47-21-T2 | CON-06 | `npx vitest run scripts/runnable-ref/note.test.ts scripts/claim.test.ts scripts/runnable-ref/note-read-sites.test.ts` (thread verb, unreadable thread R09, IN-03) | ✅ | ✅ |
| 47-22-T1..T3 | HOST-04, HOST-05, HOST-06 | human rulings on 47-SECURITY.md flags 1-3 (typed-name confirmation recorded) | n/a | manual-only |
| 47-23-T1, T2 | CON-04 | `npx vitest run scripts/flow-guidance-text.test.ts scripts/checkpoints.test.ts scripts/check-role-rules.test.ts` (Needs-human stop list, both directions, R02) | ✅ | ✅ |
| 47-23-T3 | CON-03, CON-06 | `npx vitest run scripts/flow-guidance-text.test.ts scripts/tier-kit-text.test.ts` (repository documents are evidence; WF19 matches the runnables, R08, WR-02, IN-04) | ✅ | ✅ |
| 47-24-T1 | CON-07 | `npx vitest run install/consult-pin.test.ts install/install.test.ts scripts/validate.test.ts` (risk pin refused, exit 3, config unchanged) | ✅ | ✅ |
| 47-24-T2 | CON-07 | `npx vitest run scripts/runnable-ref/state-check.test.ts scripts/runnable-ref/read-sites.test.ts scripts/state-rules.test.ts` (consult-risk-pin finding) | ✅ | ✅ |
| 47-25-T1 | HOST-02, HOST-06 | `cmp` of the scratch install with the committed launch agent (this machine only); the property is pinned by `npm run freshness:host-entries` and the 47-19-T1 tests | ✅ | ✅ |
| 47-25-T2 | HOST-06 | Antigravity CLI live rerun, failed 1.5.25 (47-16-LIVE-RUNS.md) | n/a | manual-only |
| 47-25-T3 | HOST-02, HOST-06 | `npx vitest run install/host-tools.test.ts install/host-tools-prose.test.ts install/host-entry-docs.test.ts scripts/check-uat-oracles.test.ts scripts/generate-catalog.test.ts` | ✅ | ✅ |
| 47-26-T1, T2 | CON-04, CON-06, CON-07 | red-team reruns M2c, A3, M7b, CR-01 and live A1b (47-15-RED-TEAM.md); the behaviors are pinned by the 47-21, 47-23, 47-24 and 47-29 tests | n/a | manual-only |
| 47-27-T1 | HOST-06 | human ruling: IN-05 accepted, Antigravity kept in scope (47-16-LIVE-RUNS.md, 47-REVIEW-DISPOSITION.md) | n/a | manual-only |
| 47-27-T2 | CON-04, CON-06, CON-07 | `grep -c "disposition: open"` on 47-REVIEW-DISPOSITION.md prints 0 (a planning record; no guard test) | n/a | ✅ |
| 47-27-T3 | all | gate set plus full suite at 84b4658d against 5d61add4, compared by test name: zero HEAD-only failures | ✅ | ✅ |
| 47-28-T1 | HOST-04 | `npx vitest run install/install.test.ts -t "47-28"` (pi-subagents source forms) | ✅ | ✅ |
| 47-28-T2 | HOST-04 | `npx vitest run install/install.test.ts -t "47-28"` (retired Antigravity role folder) | ✅ | ✅ |
| 47-29-T1 | CON-06 | `npx vitest run scripts/runnable-ref/claim.test.ts scripts/claim.test.ts scripts/runnable-ref/claim-read-sites.test.ts` (synthesis waits, R10) | ✅ | ✅ |
| 47-29-T2 | CON-06 | `npx vitest run scripts/claim.test.ts scripts/runnable-ref/claim.test.ts` (siblings holding the synthesis claim, fail-closed, T-47-65) | ✅ | ✅ |
| 47-30-T1 | HOST-05, HOST-06 | `npm run typecheck && npm run freshness:catalog && npx vitest run scripts/generate-catalog.test.ts` (launch-role sentence from `subagents.verifiedLive`, WR-08) | ✅ | ✅ |
| 47-30-T2 | HOST-05, HOST-06 | `npx vitest run install/host-entry-docs.test.ts install/host-tools-prose.test.ts` (LIVE-5) | ✅ | ✅ |
| 47-30-T3 | HOST-05, HOST-06 | WR-08 row in 47-REVIEW-DISPOSITION.md (a planning record; no guard test) | n/a | ✅ |
| 47-31-T1, T2 | CON-06 | `npx vitest run scripts/claim.test.ts scripts/runnable-ref/claim.test.ts scripts/runnable-ref/claim-read-sites.test.ts scripts/runnable-ref/runnable-exit-contract.test.ts`; `npm run freshness`; `node scripts/check-foundation-guards.js` (gate keyed on `consult: synthesis`, cannot-judge clause, WR-06, WR-07) | ✅ | ✅ |
| 47-32-T1, T2 | HOST-05, HOST-06 | `npx vitest run scripts/flow-guidance-text.test.ts install/host-tools.test.ts install/host-entry-docs.test.ts install/host-tools-prose.test.ts`; `npm run check:diff-disposition && npm run check:imperative-lexicon && npm run check:role-rules` (host-neutral approval sentence) | ✅ | ✅ |
| 47-33-T1 | HOST-06 | `cmp` of the scratch install with the committed launch agent and `claim.js` (this machine only) | ✅ | ✅ |
| 47-33-T2 | HOST-06 | Antigravity CLI live rerun, passed 1.5.25, reply ending in the typed name (47-16-LIVE-RUNS.md) | n/a | manual-only |
| 47-33-T3 | HOST-05, HOST-06 | `npx vitest run install/host-tools.test.ts install/host-tools-prose.test.ts install/host-entry-docs.test.ts scripts/check-uat-oracles.test.ts scripts/generate-catalog.test.ts`; `npm run check:claim-anchors`; `node scripts/check-uat-oracles.js` | ✅ | ✅ |
| 47-34-T1 | CON-06 | `npx vitest run scripts/flow-guidance-text.test.ts scripts/runnable-ref/claim.test.ts` (cases (o), (p)); `grep -c "consult: synthesis" agent-factory/workflows/19-consult.md` | ✅ | ✅ |
| 47-34-T2 | CON-06 | WR-06 and WR-07 rows in 47-REVIEW-DISPOSITION.md (a planning record; no guard test) | n/a | ✅ |

---

## Wave 0 Requirements

- [x] Kit-text cases for WF19 and the consultant role (CON-02 to CON-07)
- [x] Lens derivation cases in `scripts/kit-model.test.ts` (base kept, five lens specs, refusals)
- [x] `check-role-rules` post-baseline role cases (a planted unlisted new role fails; a listed one passes inventory and still fails end state when it lacks a fact)
- [x] `note.js` threads-verb and `claim.js done` lens-rule cases (D-28)
- [x] Per-host emitter cases (Codex TOML escaping, Antigravity tools allowlist, OpenCode permissions, Copilot tools, Pi fields)
- [x] Installer `.gitignore` additive-rule cases (create, append once, dry-run, uninstall)

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| A role spawned as a native sub-agent on each non-Claude host writes a note | HOST-0n, D-26 | Host CLIs run on the human's machines; no live claim without a live run | One human live-run checkpoint per host: Codex CLI, Antigravity CLI, OpenCode, Copilot CLI, Pi + `pi-subagents` |
| Adversarial red-team round on the consultant's advisory output | CON-03, CON-04, CON-06, D-19 | Adversarial behavior of a live agent | Run the four D-19 attacks (decision laundering past citation or `Needs-human:`, routing evasion, injection through web or upstream text, lens cross-reading); record which layer caught each |

---

## Validation Sign-Off

- [x] All tasks have `<automated>` verify or Wave 0 dependencies
- [x] Sampling continuity: no 3 consecutive tasks without automated verify
- [x] Wave 0 covers all MISSING references
- [x] No watch-mode flags
- [ ] Feedback latency < 120s (not measured in this audit)
- [x] `nyquist_compliant: true` set in frontmatter

**Approval:** validated 2026-12-04 by the validate-phase audit (agent): all 14 requirements COVERED by passing automated tests (scripts batch 2038/2038, install batch 661/661, foundation guards ALL CHECKS PASSED); the red-team and per-host live runs are manual-only and recorded in 47-15-RED-TEAM.md and 47-16-LIVE-RUNS.md. Six implementation gaps stay open for `/gsd-plan-phase 47 --gaps` (GAP-47-15-R02, R07, R08, R09, R10, GAP-47-16-AG); they are not test gaps.

**Re-audit 2026-12-06 (gap plans 47-19 to 47-29):** validated by the validate-phase audit (agent). Every automated task is COVERED by a passing test or gate (targeted runs: 13 files, 1585 tests, plus `install/install.test.ts` 47-28 and risk-pin cases, 24 tests; full suite at 84b4658d has only the 5 pre-phase reds). Seven tasks are manual-only: the human rulings (47-22, 47-27 Task 1), the Antigravity live rerun (47-25 Task 2) and the red-team reruns (47-26). GAP-47-15-R02, R07, R08, R09 and R10 are closed by plans 47-21 to 47-24 and 47-29; GAP-47-16-AG stays open (Antigravity rerun failed on 1.5.25, kept in scope by Olger).

**Re-audit 2026-12-07 (gap plans 47-30 to 47-34):** validated by the validate-phase audit (orchestrator, no auditor needed: zero gaps). Every automated task is COVERED by a passing test or gate (targeted run: 10 files, 957 tests; diff-disposition, imperative-lexicon, role-rules, claim-anchors, foundation guards and UAT oracles all pass). The full suite at 1a7c2f18 has 16 failures in 5 files: 3 files fail only because of an untracked file outside the phase (they pass in a clean checkout of HEAD), and 2 already failed at baseline e602262a. One task is manual-only: the Antigravity live rerun (47-33 Task 2), which passed on 1.5.25 on 2026-12-07 with a reply ending in Olger's typed name. GAP-47-16-AG is closed by it.

## Validation Audit 2026-12-04

| Metric | Count |
|---|---|
| Gaps found | 0 |
| Resolved | 0 |
| Escalated | 0 |

## Validation Audit 2026-12-06

| Metric | Count |
|---|---|
| Gaps found | 0 |
| Resolved | 0 |
| Escalated | 0 |
| Manual-only (gap plans) | 7 |

## Validation Audit 2026-12-07

| Metric | Count |
|---|---|
| Gaps found | 0 |
| Resolved | 0 |
| Escalated | 0 |
