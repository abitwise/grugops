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
| 50-13-01 | 13 | 13 | WIN-01 | T-50-40, T-50-41 | a printed skip row without a W50 id fails the log check, and an unreadable or empty log never passes; pushes only win/50-hidden | unit + Windows probe | `npx vitest run install/record-truth.test.ts`; reader `--log --triage` over probe 51145796352 (exit 0) and `--log --log-not-in` over run 51058299991 (exit 1, as required) | ✅ | ✅ green |
| 50-13-02 | 13 | 13 | WIN-01 | T-50-39 | a new print-and-return or platform-return site in any tracked test file outside scripts/e2e/ turns the suite red | unit (tdd) | `npx vitest run scripts/check-platform-shapes.test.ts install/mode-census.test.ts`; reader `--require-pass` the census cases | ✅ (created by the task) | ✅ green |
| 50-14-01 | 14 | 14 | WIN-01 | T-50-42 | the T-50-36 cases are reported skipped, not passed | unit | `npx vitest run scripts/claim.test.ts scripts/check-nul-bytes.test.ts scripts/nonblocking-reader-parity.test.ts scripts/check-platform-shapes.test.ts`; the forced-absent run lists the three named cases as skipped | ✅ | ✅ green |
| 50-14-02 | 14 | 14 | WIN-01, WIN-03 | T-50-42 | a case without its loader or its FIFO is reported skipped; the time-limit and tree-kill cases are unchanged | unit | `npx vitest run scripts/frontmatter.test.ts`, then `scripts/adapters-freshness.test.ts scripts/runnable-ref/run-bounded.test.ts scripts/runnable-ref/state-check.test.ts scripts/check-platform-shapes.test.ts` | ✅ | ✅ green |
| 50-14-03 | 14 | 14 | WIN-01, WIN-03 | T-50-42, T-50-43 | no scripts/ site is left in the census open list; pushes only win/50-hidden | unit + Windows probe | reader `--files ... --log --log-not-in --triage` over probes 51186856596 and 51185974395 (exit 0 each) | ✅ | ✅ green |
| 50-15-01 | 15 | 15 | WIN-01 | T-50-44 | B2 (T-50-33) and three FIFO cases are reported skipped, not passed | unit | `npx vitest run install/install.test.ts`, then `install/host-entries.test.ts install/target-rules.test.ts install/installer-kit-home.test.ts install/packed-install.test.ts scripts/check-platform-shapes.test.ts` | ✅ | ✅ green |
| 50-15-02 | 15 | 15 | WIN-01 | T-50-44 | the 29 special-file FIFO cases are reported skipped; partial arms print their id | unit | `npx vitest run install/ledger.test.ts install/installer-special-files.test.ts install/installer-prune.test.ts scripts/uat-gate-exit-contract.test.ts scripts/check-platform-shapes.test.ts` | ✅ | ✅ green |
| 50-15-03 | 15 | 15 | WIN-01 | T-50-44, T-50-45 | the census has no open list; pushes only win/50-hidden | unit + Windows probe | reader `--require-pass` the census case; reader `--files ... --log --log-not-in --triage` over probes 51191052973 and 51193442606 (exit 0 each) | ✅ | ✅ green |
| 50-16-01 | 16 | 16 | WIN-01, WIN-02, WIN-03 | T-50-48 | human pushes main; executor reads the run | ci on main | both `test (` jobs of ci push run 51307278980 on main concluded success | n/a (checkpoint) | ✅ green |
| 50-16-02 | 16 | 16 | WIN-01 | T-50-46 | no Windows case counts as passed without running: every Windows-only skip and printed skip row has an id | tool | on that run's files: reader `--skipped-not-in --triage` (820 skips), `--log --log-not-in --triage` (0 rows without an id), `--require-pass` the census case on both legs (exit 0 each). Remark (plan 50-20): two cases contradicted this row, see 50-VERIFICATION; rows 50-17-01 and 50-20-02 replace it | ✅ | ✅ green |
| 50-16-03 | 16 | 16 | WIN-05 | T-50-47, T-50-48 | only ledger row 321 changes; only win/50-* branches are deleted | tool + human-check | `gsd-tools windows status` shows 321 waived with its W50 id; `git ls-remote --heads origin 'win/50-*'` prints nothing | ✅ | ✅ green |
| 50-17-01 | 17 | 17 | WIN-01 | T-50-49, T-50-51 | the two gap cases are reported skipped, not passed, on Windows; pushes only win/50-gaps | unit + Windows probe | `npx vitest run scripts/check-foundation-guards.test.ts scripts/kit-model.test.ts install/mode-census.test.ts`; reader `--skips` over probe 51609229793 lists both cases | ✅ | ✅ green |
| 50-17-02 | 17 | 17 | WIN-01 | T-50-50 | a return before any assertion, or an assertion on a literal skip text, turns the census red | unit (tdd) | `npx vitest run scripts/check-platform-shapes.test.ts` with the six other changed files; 12 sites reported on the old code, none now | ✅ | ✅ green |
| 50-17-03 | 17 | 17 | WIN-01 | T-50-49, T-50-51 | every new skip has a row and, where Windows-only, a by-name line | tool + Windows probe | reader `--require-pass` the census case and `--log --log-not-in --triage` over probe 51620927358 (exit 0); `--verify-triage` (exit 0) | ✅ | ✅ green |
| 50-18-01 | 18 | 18 | WIN-03 | T-50-52, T-50-53 | `process tree killed` is printed only when that is known; the check after a stop is bounded | unit (tdd) | `npx vitest run scripts/runnable-ref/run-bounded.test.ts` with the plan's other files, after build and freshness | ✅ | ✅ green |
| 50-18-02 | 18 | 18 | WIN-01, WIN-03 | T-50-52 | the Windows route is seen on windows-latest; the eight new skips have ids | Windows probe | reader `--require-pass` the WIN-03 and Windows-route cases over probe 51624564042 (exit 0); the first probe, 51623453604, was red on four test premises | ✅ | ✅ green |
| 50-19-01 | 19 | 19 | WIN-01 | T-50-54 | an install below a non-English temporary folder renders its role agents | unit + Windows probe | `npx vitest run install/install.test.ts -t "model delivery"`; the case failed in probe 51625829022 without the fix and passed in 51626155862 with it | ✅ | ✅ green |
| 50-19-02 | 19 | 19 | WIN-01, WIN-02 | T-50-55, T-50-56, T-50-57 | the probe refuses empty work; the test job has a limit; a failed upload cannot fail a leg | unit + dispatches | `npx vitest run scripts/release-workflow.test.ts scripts/release-ci-gate.test.ts`; three dispatches refused with their `refused:` line | ✅ | ✅ green |
| 50-20-01 | 20 | 20 | WIN-01, WIN-02 | T-50-60, T-50-61 | human pushes main; executor reads the run | ci on main | both `test (` jobs of ci push run 51636620020 on main concluded success, and the other five jobs too | n/a (checkpoint) | ✅ green |
| 50-20-02 | 20 | 20 | WIN-01, WIN-03 | T-50-49, T-50-50, T-50-58 | no reported or printed Windows skip lacks an id, the two gap cases included; nothing is closed early | tool | on that run's files: reader `--skipped-not-in --triage` (830 skips), `--log --log-not-in --triage` (0 rows without an id), `--skips` lists both gap cases, `--require-pass` on both legs (exit 0 each); the check that the four closing marks are unchanged | ✅ | ✅ green |
| 50-20-03 | 20 | 20 | WIN-05 | T-50-59, T-50-60 | only row 274's text and one new row change in the ledger, and the table matches its JSON block; only win/50-* branches are deleted | tool + human-check | `gsd-tools windows status` shows the correction and the new row; table check exit 0; `git ls-remote --heads origin 'win/50-*'` prints nothing | ✅ | ✅ green |
| 50-21-01 | 21 | 21 | WIN-01 | T-50-62, T-50-63, T-50-64 | two folders whose file ids round to one number stay two folders, so the search for the repository does not end early | unit (tdd) | `npx vitest run scripts/runnable-ref/note-read-sites.test.ts` with the plan's six other files, after build and freshness; three W50-T269 cases red on the old form, green now and on both legs of ci run 51760916536 | ✅ | ✅ green |
| 50-21-02 | 21 | 21 | WIN-01 | T-50-63, T-50-65, T-50-66 | the cause is measured with real folders, and the scratch test never reaches main | Windows probe | windows-probe 51684283503: `pairs=1308 max-sequence=40 rounds=39 before-fix-exit=2 after-fix-exit=1`; `git ls-files 'scripts/zz-*'` prints nothing | ✅ | ✅ green |
| 50-21-03 | 21 | 21 | WIN-05 | T-50-65 | the records separate what was measured from what is inferred | tool | `--verify-triage` (exit 0); the check that the ledger table matches its JSON block and the W50-T269 row is open, as it had to be until the run of plan 50-24 | ✅ | ✅ green |
| 50-22-01 | 22 | 22 | WIN-01 | T-50-67, T-50-69 | readUserFile refuses a swapped file whose id rounds to the first one's; the size bound is checked first | unit (tdd) | `npx vitest run install/install.test.ts -t "readUserFile"` with four census files; red on the old form; passed on both legs of ci run 51760916536 | ✅ | ✅ green |
| 50-22-02 | 22 | 22 | WIN-01 | T-50-68, T-50-69 | the host-protection check skips a swapped config file whose id rounds to the first one's | unit (tdd) + Windows probe | four files with vitest; reader `--require-pass` two swapped-file cases over probe 51709391709 (exit 0) | ✅ | ✅ green |
| 50-23-01 | 23 | 23 | WIN-01 | T-50-71 | the test cleanup never signals a pid it has seen gone | unit (tdd) | `npx vitest run scripts/runnable-ref/run-bounded.test.ts scripts/check-platform-shapes.test.ts`; red on the old hook bodies | ✅ | ✅ green |
| 50-23-02 | 23 | 23 | WIN-03 | T-50-70 | the last line names the process group where only the group was checked | unit (tdd) | `npx vitest run scripts/runnable-ref/run-bounded.test.ts` with the plan's three other files; the setsid case passed on ubuntu-latest in ci run 51760916536 | ✅ | ✅ green |
| 50-23-03 | 23 | 23 | WIN-01, WIN-03 | T-50-72, T-50-73 | shipped texts say what an outside stop was measured to leave; the human's decision is not changed | unit + Windows probe | reader `--require-pass` the outside-stop case with four others over probe 51716637629 (exit 0) | ✅ | ✅ green |
| 50-24-01 | 24 | 24 | WIN-01, WIN-02 | T-50-76, T-50-77 | human pushes main; executor reads the run | ci on main | both `test (` jobs of ci push run 51760916536 on main concluded success, and the other five jobs too | n/a (checkpoint) | ✅ green |
| 50-24-02 | 24 | 24 | WIN-01, WIN-03, WIN-04 | T-50-74, T-50-77 | the cases of plans 50-21 to 50-23 are read by name on both legs; nothing is closed early | tool | on that run's files: reader `--skipped-not-in --triage` (831 skips), `--log --log-not-in --triage` (0 rows without an id), `--require-pass` on both legs (exit 0 each); the check that the closing marks are unchanged | ✅ | ✅ green |
| 50-24-03 | 24 | 24 | WIN-05 | T-50-75, T-50-76 | only the W50-T269 row changes in the ledger, after the run, and the table matches its JSON block; only win/50-* branches are deleted | tool | ledger check of the W50-T269 row; 50-REVIEW-DISPOSITION.md counts; `git ls-remote --heads origin 'win/50-*'` prints nothing | ✅ | ⬜ pending |

One fix was made between plans 50-15 and 50-16 and has no task id: W50-T261 (commit 53c338c1), the DEBOUNCE case of `scripts/board-watch-live.test.ts` (WIN-01, harness). Automated check: `npx vitest run scripts/board-watch-live.test.ts`; it passed on both legs of ci run 51307278980. The failure was intermittent, so the evidence is also the measured cause in windows-probe 51275851995.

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

The check "No Windows case counts as passed without running" (WIN-01 "never hidden") was a PARTIAL manual row here until 2026-12-23 and is now automated: map rows 50-13-01 to 50-16-03. The census case `every scanned test file is free of an untagged silent-skip site` in `scripts/check-platform-shapes.test.ts` runs in the suite on both legs. Two cases passed unseen until 50-VERIFICATION found them; since plan 50-17 the census has two more rules that read that kind (map rows 50-17-01 to 50-17-03). The by-name check and the log check of `50-probe-report.mjs` ran on ci run 51636620020 (main, bf85c80e; map row 50-20-02) and are run by hand on a later run. What the census still does not see: a return after an `expect` that checks only a premise; a return reached without passing the `expect` or `.skip(` call written above it; a return inside a nested function, a helper, a hook or a callback passed by name; a loop that left out every item, or an empty list; `it` or `test` under another name or given its table as a tagged template, and a print through an alias; and a return with a value. The other two checks see only skips that are printed or reported, so they do not see these either.

---

## Validation Sign-Off

- [x] All tasks have `<automated>` verify or Wave 0 dependencies
- [x] Sampling continuity: no 3 consecutive tasks without automated verify
- [x] Wave 0 covers all MISSING references
- [x] No watch-mode flags
- [x] Feedback latency < 180s
- [ ] `nyquist_compliant: true` set; undone the same day after 50-VERIFICATION. Earlier entry: in frontmatter (2026-12-23, plan 50-16: the WIN-01 "never hidden" gap is automated)

**Approval:** withdrawn 2026-12-23 after 50-VERIFICATION: WIN-01 "never hidden" is PARTIAL again, because `scripts/check-foundation-guards.test.ts:16254` and `scripts/kit-model.test.ts:1648` pass on Windows without asserting and the census cannot see them. Earlier entry: validated 2026-12-23 by the execute-phase orchestrator against ci run 51307278980 on `main` (head 8a4681f5): 44 map rows green, no open gap. Not a named human's acceptance. Before that: validated 2026-12-22 by the execute-phase orchestrator against ci run 51058299991 on `main` (head a0718dc7): 34 map rows green, one WIN-01 gap recorded as manual-only (PARTIAL). Not a named human's acceptance.

## Validation Audit 2026-12-22

| Metric | Count |
|---|---|
| Gaps found | 1 |
| Resolved | 0 |
| Escalated | 1 |

## Validation Audit 2026-12-23

| Metric | Count |
|---|---|
| Gaps found | 1 |
| Resolved | 1 |
| Escalated | 0 |

The one gap is the WIN-01 "never hidden" gap that the 2026-12-22 audit escalated. Evidence: ci push run 51307278980 on `main` (head 8a4681f5), `test (windows-latest)` job 158497065200 and `test (ubuntu-latest)` job 158497065809, both `success`.

Recorded as: Phase 50 executor close-out, CI evidence; not a named human's acceptance. The Approval line above was brought up to date by the /gsd-validate-phase run of the same day, which found no further gap.

## Validation Audit 2026-12-23

| Metric | Count |
|---|---|
| Gaps found | 0 |
| Resolved | 0 |
| Escalated | 0 |

## Validation Audit 2026-12-23

| Metric | Count |
|---|---|
| Gaps found | 1 |
| Resolved | 0 |
| Escalated | 0 |
