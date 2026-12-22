---
phase: "50"
slug: "windows-ci-green"
# status lifecycle: draft (seeded by plan-phase) → validated (set by validate-phase §6)
# audit-milestone §5.5 distinguishes NOT-VALIDATED (draft) from PARTIAL (validated + nyquist_compliant: false) (#2117)
status: validated
nyquist_compliant: false
wave_0_complete: true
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
| 50-01-01 | 01 | 1 | WIN-01 | T-50-01, T-50-02 | probe inputs reach the shell only through env and an anchored pattern; read-only token | unit + local reader | `npx vitest run scripts/release-workflow.test.ts` (with the plan's doc suites, one process); `node 50-probe-report.mjs --files scripts/posix-path.test.ts <local report>`; vacuous guard exits 2 | ✅ (created by the task) | ✅ green |
| 50-01-02 | 01 | 1 | WIN-01 | T-50-04 | baseline cannot omit reds: parsed count must equal the run's summary | tool | `node 50-derive-baseline.mjs --verify-triage 50-baseline.json 50-TRIAGE.md` | ✅ (created by the task) | ✅ green |
| 50-01-03 | 01 | 1 | WIN-01 | T-50-05 | executor pushes nothing; human pushes main | Windows probe (tracer far end) | dispatch on main `files=scripts/posix-path.test.ts`; reader exits 0 on the downloaded report | n/a (checkpoint) | ✅ green |
| 50-02-01 | 02 | 2 | WIN-01, WIN-04 | T-50-06 | one native real path on every side of the inside/contains refusals | unit (tdd) | `npx vitest run scripts/context-io.test.ts scripts/upstream-git.test.ts scripts/runnable-ref/upstream.test.ts scripts/validate.test.ts scripts/generate-runnable-embeds.test.ts` after build and freshness | ✅ | ✅ green |
| 50-02-02 | 02 | 2 | WIN-01 | T-50-07 | relBelowRoot rejects root, empty part, sibling prefix, `..`, other drive | unit (tdd) | `npx vitest run scripts/context-io.test.ts scripts/runnable-ref/trace-render.test.ts scripts/runnable-ref/state-check.test.ts scripts/runnable-ref/read-sites.test.ts ...` after build and freshness | ✅ | ✅ green |
| 50-02-03 | 02 | 2 | WIN-01, WIN-04 | T-50-09 | pushes only win/50-paths | Windows probe | reader `--forbid` C1 and C2 signatures, `--require-pass` the graft case; `--skipped-not-in` with `--triage` on the main ci reports | ✅ | ✅ green |
| 50-03-01 | 03 | 3 | WIN-03 | T-50-10, T-50-11 | taskkill by absolute path; child gone after the empty-PATH stop | unit (tdd) | `npx vitest run scripts/runnable-ref/run-bounded.test.ts scripts/runnable-ref/runnable-exit-contract.test.ts` after build and freshness | ✅ | ✅ green |
| 50-03-02 | 03 | 3 | WIN-03 | T-50-12 | outside-stop residual decided by a named human (D-07) | decision checkpoint | n/a | n/a | ✅ green |
| 50-03-03 | 03 | 3 | WIN-03, WIN-01 | T-50-13 | every run-bounded skip carries a W50 id | unit + Windows probe | the 50-03-01 command plus doc checks; reader `--require-pass` the three time-limit and tree-kill cases | ✅ | ✅ green |
| 50-04-01 | 04 | 4 | WIN-01 | T-50-16 | spawned installer reads the test home on Windows | unit (tdd) | `npx vitest run install/marker-binding.test.ts install/migrate-v3-context.test.ts install/host-entries.test.ts install/installer-write-set.test.ts` | ✅ | ✅ green |
| 50-04-02 | 04 | 4 | WIN-01 | T-50-14, T-50-15 | no D-15 workaround; census green | unit (tdd) | `npx vitest run install/agents-record.test.ts ... install/path-spelling-census.test.ts`, then `install/install.test.ts` alone | ✅ | ✅ green |
| 50-04-03 | 04 | 4 | WIN-01 | T-50-17 | pushes only win/50-install | Windows probe | reader `--files` over every install file with a row | ✅ | ✅ green |
| 50-05-01 | 05 | 5 | WIN-01 | T-50-18 | recover compares by native real path | unit (tdd) | `npx vitest run scripts/runnable-ref/recover.test.ts scripts/generate-runnable-embeds.test.ts` after build and freshness | ✅ | ✅ green |
| 50-05-02 | 05 | 5 | WIN-01 | T-50-20, T-50-31 | spawned runnable reads the test home; an EPERM is platform only after the open handle was looked for | unit (tdd) | `npx vitest run scripts/runnable-ref/read-sites.test.ts scripts/runnable-ref/note-read-sites.test.ts scripts/runnable-ref/runnable-exit-contract.test.ts`, then upstream and state-check, after build | ✅ | ✅ green |
| 50-05-03 | 05 | 5 | WIN-01 | T-50-32 | pushes only win/50-runnables | Windows probe | reader `--files` over the six runnable-ref files, two reports | ✅ | ✅ green |
| 50-06-01 | 06 | 6 | WIN-01 | T-50-19 | platform skips only where the runner showed the capability missing | unit (tdd) | `npx vitest run scripts/claim.test.ts scripts/upstream-model.test.ts scripts/context-io.test.ts hooks/admission-guard.test.ts`, then `scripts/check-role-rules.test.ts` | ✅ | ✅ green |
| 50-06-02 | 06 | 6 | WIN-01 | T-50-21 | pushes only win/50-scripts | Windows probe | reader `--files` over the five scripts and hooks files | ✅ | ✅ green |
| 50-07-01 | 07 | 7 | WIN-01 | T-50-22 | no silent win32 early return | grep + unit | `git grep -qE` silent-return pattern exits 1; the four files' suites in two vitest runs, one at a time | ✅ | ✅ green |
| 50-07-02 | 07 | 7 | WIN-01 | T-50-33 | every kept skip in the four files has a W50 id | unit | the four files' suites in two vitest runs, one at a time | ✅ | ✅ green |
| 50-07-03 | 07 | 7 | WIN-01 | T-50-22, T-50-24 | real skip only where the runner refused; pushes only win/50-skips | grep + Windows probe | silent-return grep exits 1; reader `--files` over the four files | ✅ | ✅ green |
| 50-08-01 | 08 | 8 | WIN-01 | T-50-34 | every kept install skip has a W50 id | unit | the seven group A install suites in one vitest run | ✅ | ✅ green |
| 50-08-02 | 08 | 8 | WIN-01 | T-50-34 | every kept install skip has a W50 id | unit | the seven group B install suites in two vitest runs, one at a time | ✅ | ✅ green |
| 50-08-03 | 08 | 8 | WIN-01 | T-50-34, T-50-35 | capability skip only after a probe showed it missing; pushes only win/50-skips | Windows probe | reader `--files` over the 14 install files, two reports | ✅ | ✅ green |
| 50-09-01 | 09 | 9 | WIN-01, WIN-04 | T-50-36 | every kept scripts skip has a W50 id; the graft case stays unconditional | unit + grep | the seven scripts suites in two vitest runs, one at a time; graft-case count stays 1 | ✅ | ✅ green |
| 50-09-02 | 09 | 9 | WIN-01, WIN-04 | T-50-36, T-50-37 | graft case passes by name; pushes only win/50-skips | Windows probe | reader `--files` over the seven files with `--require-pass` the graft case | ✅ | ✅ green |
| 50-10-01 | 10 | 10 | WIN-01 | T-50-23 | every kept runnable-ref skip has a W50 id | unit | the four group A runnable-ref suites in one vitest run | ✅ | ✅ green |
| 50-10-02 | 10 | 10 | WIN-01 | T-50-23, T-50-38 | pushes only win/50-skips | unit + Windows probe | group B suites in two vitest runs, one at a time; reader `--files` over the nine files, two reports | ✅ | ✅ green |
| 50-10-03 | 10 | 10 | WIN-01 | T-50-23 | every Windows-only skip named in TRIAGE | full scratch ci | reader `--skipped-not-in` with `--triage`; latest ci run on win/50-skips has both test jobs success | ✅ | ✅ green |
| 50-11-01 | 11 | 11 | WIN-02 | T-50-25, T-50-27 | a red, missing or pending Windows job never passes the gate | unit (tdd) | `npx vitest run scripts/release-ci-gate.test.ts` | ✅ | ✅ green |
| 50-11-02 | 11 | 11 | WIN-02 | T-50-26 | matrix names equal REQUIRED_CI_JOBS | unit | `npx vitest run scripts/release-workflow.test.ts scripts/release-ci-gate.test.ts ...` plus doc checks | ✅ | ✅ green |
| 50-12-01 | 12 | 12 | WIN-01, WIN-02, WIN-03 | T-50-30 | human pushes main; executor reads the run | ci on main | both `test (` jobs of the ci push run on main concluded success | n/a (checkpoint) | ✅ green |
| 50-12-02 | 12 | 12 | WIN-04, WIN-01 | T-50-28 | evidence from the one green run, CI evidence not an acceptance | tool | reader `--require-pass` the graft case and `--skipped-not-in --triage` on the main reports; D-16/D-18 `git diff --quiet f56198bc..HEAD` | ✅ | ✅ green |
| 50-12-03 | 12 | 12 | WIN-05 | T-50-28, T-50-29, T-50-30 | ledger marks only with a green run id; backup and diff | tool + human-check | `node 50-ledger-scan.mjs`; `gsd-tools windows status --pick ok`; no win/50-* branch on origin | ✅ (created by the task) | ✅ green |

*Task IDs filled by the planner on 2026-12-20 and renumbered when plans 05 and 06 were split into 05 to 10 (revision 1, same day); the phase-tool paths are under `.planning/phases/50-windows-ci-green/`. Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

---

## Wave 0 Requirements

- [x] The dispatch workflow file, on `main` before any dispatch (Pitfall 3)
- [x] `50-TRIAGE.md` skeleton, seeded from the 48-file union and the skip inventory
- [x] A JSON report run over the skip-heavy files (`install/install.test.ts`, `scripts/runnable-ref/upstream.test.ts`, `scripts/runnable-ref/state-check.test.ts`, `scripts/runnable-ref/uat-spec-integrity.test.ts`, `scripts/context-io.test.ts`) to list skips by name

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| `.planning/WINDOWS.md` reconciled from the green CI run | WIN-05 | the ledger is reconciled through the `gsd-tools windows` commands against a real CI run | run `gsd-tools windows status` against the green run, then `fixed`/`waive` each derived row |
| A red Windows leg fails the CI run on `main` | WIN-02 | needs a real `ci` push run on GitHub | read the `ci` run on `main`; both test legs must be `success` and the gate must require both |
| No Windows case counts as passed without running (WIN-01 "never hidden") | WIN-01 | PARTIAL, no automated guard. The silent-return grep (50-07) covers four files only. The `test (windows-latest)` log of ci run 51058299991 (job 157647743100) has 116 printed `SKIPPED` lines; 51 have no W50 id, from about 11 test files listed in `deferred-items.md` § Plan 50-12. At least the three L1 pointer cases at `install/record-truth.test.ts:453-457` print and return, so the report counts them `passed`. Closing this means changing those test files (a W50 id and `ctx.skip`), which is implementation work, so it goes to the verifier and not to the Nyquist auditor (choice made by the user on 2026-12-22). | `gh run view --job 157647743100 --log \| grep SKIPPED`; for each line without `W50-T`, read the case and confirm it calls `ctx.skip` rather than returning |

---

## Validation Sign-Off

- [x] All tasks have `<automated>` verify or Wave 0 dependencies
- [x] Sampling continuity: no 3 consecutive tasks without automated verify
- [x] Wave 0 covers all MISSING references
- [x] No watch-mode flags
- [x] Feedback latency < 180s
- [ ] `nyquist_compliant: true` set in frontmatter (left false: the WIN-01 "never hidden" gap in Manual-Only Verifications)

**Approval:** validated 2026-12-22 by the execute-phase orchestrator against ci run 51058299991 on `main` (head a0718dc7): 34 map rows green, one WIN-01 gap recorded as manual-only (PARTIAL). Not a named human's acceptance.

## Validation Audit 2026-12-22

| Metric | Count |
|---|---|
| Gaps found | 1 |
| Resolved | 0 |
| Escalated | 1 |
