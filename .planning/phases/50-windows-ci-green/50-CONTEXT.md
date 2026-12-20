# Phase 50: Windows CI green - Context

**Gathered:** 2026-12-20
**Status:** Ready for planning

<domain>
## Phase Boundary

Make the `test (windows-latest)` job in `.github/workflows/ci.yml` pass on `main`, and keep it passing by making the release gate count it. Every Windows red and every existing Windows skip is triaged as harness, product or platform. A failure is fixed or skipped with a recorded reason, never hidden. The `run-bounded.js` tests and the 45-06 graft check pass on Windows. The Windows rows in `.planning/WINDOWS.md` are reconciled from the green run.

State at discussion time (2026-12-20):
- The latest completed `main` run, 50553260266 (the 3.1.1 merge), had 1,149 failed tests in 49 files on Windows, and 131 skipped, against 1 skipped on Ubuntu. Five files hold about 900 of the reds: `scripts/runnable-ref/read-sites.test.ts` (451), `scripts/runnable-ref/state-check.test.ts` (214), `scripts/runnable-ref/trace-render.test.ts` (98), `scripts/runnable-ref/upstream.test.ts` (80) and `install/agents-record.test.ts` (55).
- The Ubuntu leg was also red: 1 test in `scripts/runnable-ref/run-bounded.test.ts`, probably the SIGTERM race fixed in `38a2c937` (to be confirmed from a run).
- The Windows leg takes about 2 h 50 min and the Ubuntu leg about 1 h 10 min.
- Nothing blocks on Windows today. The `protect-main` ruleset carries only `deletion` and `non_fast_forward`. The release gate (`release.yml` `ci-passed`) counts only `test (ubuntu-latest)`, with `timeout-minutes: 120`.
- `.planning/WINDOWS.md` is the GSD cross-phase broken-windows defect ledger (338 rows), not a list of Windows test failures. About 46 rows are about Windows OS behavior. The roadmap's "338 vs 1,097" mismatch comes from mixing up the two.

</domain>

<decisions>
## Implementation Decisions

### What "blocking" means (WIN-02)
- **D-01:** "Blocking" means that the `release.yml` `ci-passed` gate also requires `test (windows-latest)` to have concluded `success` on the tagged commit, the same way it reads `test (ubuntu-latest)` today. A red or missing Windows leg stops a release. No required status check is added to the `protect-main` ruleset, and the direct-push flow to `main` is unchanged. Branch rules belong to Phase 51. — **Reversibility:** reversible — the gate's job list in one workflow file.
- **D-02:** Raise the `ci-passed` job's `timeout-minutes` above the Windows leg's measured run time, with margin (about 240 minutes). Making the suite faster stays in backlog 999.11 and is not done here.
- **D-03:** The Windows leg keeps the steps it runs today: build, typecheck, platform shapes, the Windows shape remainder, and vitest with e2e excluded. The freshness, build-parity and repo-gate steps stay Ubuntu-only, each for the line-ending reason recorded in `ci.yml`.

### Skip policy (WIN-01)
- **D-04:** Every existing win32 skip site (131 skipped tests, about 60 sites, mostly in `install/install.test.ts`, `scripts/runnable-ref/upstream.test.ts` and `scripts/runnable-ref/state-check.test.ts`) is triaged like a failure. It stays with a recorded reason, or it is removed because the test can run on Windows. "Each remaining skip carries a recorded reason" covers the whole leg, not only skips added in Phase 50.
- **D-05:** A skip's reason lives in two linked places: a short reason with its triage id at the skip site (the skip message or a comment beside it), and the matching row in `50-TRIAGE.md`, which gives the kind (harness, product or platform) and the evidence.
- **D-06:** Product first. If the product behaves wrongly on Windows (for example a path compare that fails on an 8.3 short name such as `RUNNER~1`), fix the product. Skip only when the OS cannot provide what the test needs (the SeCreateSymbolicLink privilege, FIFOs). A skip never covers a product bug. 8.3 short names and drive-letter spellings count as product or harness work, never as platform skips.
- **D-07:** If a Windows product bug turns up that is too big for this phase, the executor records it in `50-TRIAGE.md` and stops for a named human. That person decides between fixing it in Phase 50 and a skip whose reason points to a new backlog item. The leg is never made green over such a bug without that decision.

### Triage record and WINDOWS.md (WIN-01, WIN-05)
- **D-08:** The per-file triage lives in `.planning/phases/50-windows-ci-green/50-TRIAGE.md`. It is one table with these columns: test file, triage id, kind (harness, product or platform), root-cause cluster, outcome (the fix commit, or the skip reason), and the CI run the red was read from. It covers each failing file and each skip site. It is a planning artifact and does not ship.
- **D-09:** The triage baseline is the union of the files that were red in the 3.1.0 run (49498084134: 1,097 tests in 46 files) and in the Phase 50 start run on `main` HEAD. Each row names which run it came from. Compare by test name, not by count.
- **D-10:** WIN-05 means this: each `WINDOWS.md` row whose open question is a Windows OS behavior (for example an `unrun-verify` that waits for windows-latest, or the 33-09 Windows reds in rows 226 to 228) is marked fixed or waived, with the green run's id as evidence, or stays open with a stated reason. The rows are found by a derived scan of the ledger, not by a hand-picked list. Rows that are not about Windows are not touched. Status changes go through `gsd-tools windows fixed` and `gsd-tools windows waive`.

### Windows feedback loop
- **D-11:** Add a manually started Windows-only workflow (`workflow_dispatch`, `windows-latest`, `npm ci`, build, then vitest over a list of test files given as an input). Executors start it with `gh` on a scratch branch and get a signal in minutes instead of hours. It never runs on push and no gate counts it. The full `ci` run on `main` is still the proof that counts.
- **D-12:** Executors may push to branches under the `win/50-*` prefix only, and may start only that dispatch workflow, without asking each time. Nothing reaches `main` outside the usual flow. The scratch branches are deleted when the phase closes.
- **D-13:** The dispatch workflow stays in the repository after Phase 50 as a documented tool for later Windows reds, since Phases 51 to 53 add tests.
- **D-14:** Phase 50 closes only on a `ci` run on `main` in which both `test (ubuntu-latest)` and `test (windows-latest)` pass. The Ubuntu `run-bounded.test.ts` red is in scope. If `38a2c937` already fixed it, confirm that from a run and record the result.

### Carried constraints (from the roadmap and research, not re-asked)
- **D-15 [informational]:** Fix with one central path predicate (`path.join`, `path.relative` after `fs.realpathSync.native`, `fileURLToPath`, `pathToFileURL`). Do not normalize backslashes across the board in assertions, do not work around a long `TEMP` path, and keep the product CRLF tests.
- **D-16 [informational]:** No TypeScript 7 or vitest 5 upgrade. `typescript ~6.0.3` and `vitest ~4.1.x` stay, because a compiler change rewrites the committed `.js` and floods the freshness gate.
- **D-17 [informational]:** Locally, run vitest one suite at a time. Never run two suites at once, and tell subagents the same.
- **D-18 [informational]:** The role byte budget holds. Phase 50 should not need to touch role text, and no budget line is raised to reach green.

### Claude's Discretion
- The shape and module home of the central path predicate. Extend `scripts/posix-path.ts` or `install/user-file.ts` `canonicalPathSpelling`, or add a new module, after research.
- The order in which files and clusters are fixed, and the wave split.
- The name and input format of the dispatch workflow.
- The exact `ci-passed` timeout value, as long as it stays above the measured Windows leg time with margin.

### Folded Todos
- **`windows-test-job-red.md`** ("Make the CI `test (windows-latest)` job green, or decide to drop it", `resolves_phase: 50`): decided here. The job is made green and blocking, not dropped (D-01, D-14).
- **`windows-graft-check-45-06.md`** ("Run the 45-06 graft-protection check on Windows git", `resolves_phase: 50`): this is WIN-04. The graft case in `scripts/upstream-git.test.ts` runs unskipped on Windows, and its result is recorded against 45-UAT test 5.

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Phase scope and requirements
- `.planning/ROADMAP.md` § Phase 50: Windows CI green — goal, success criteria, notes and research flags
- `.planning/REQUIREMENTS.md` — WIN-01 to WIN-05
- `.planning/research/SUMMARY.md` — Phase 50 rationale, the Windows pitfall (item 5), and the research flags (`realpathSync.native` 8.3 behavior, about 16 `pi-subagents` detection reds, a live check of the Windows PowerShell time-limit form)
- `.planning/research/STACK.md`, `.planning/research/PITFALLS.md` — path predicate and "Windows goes green by hiding bugs"

### Todos folded into this phase
- `.planning/todos/pending/windows-test-job-red.md` — the 3.1.0 baseline run 49498084134 and its counts
- `.planning/todos/pending/windows-graft-check-45-06.md` — the WIN-04 check command and its pass condition

### CI and gates
- `.github/workflows/ci.yml` — the `test (matrix.os)` job, the OS-scoping comments, and the Windows shape steps
- `.github/workflows/release.yml` — the `ci-passed` gate (Ubuntu-only reading today, `timeout-minutes: 120`)
- `.github/workflows/packed-install.yml` — the Windows install jobs, which already pass

### Ledger
- `.planning/WINDOWS.md` — the broken-windows ledger. Windows rows to reconcile include 89, 108, 109, 115, 158, 160, 163, 186, 193 and 226 to 228 (not a complete list: derive the set by a scan)

### Prior evidence
- `.planning/milestones/v3.1-phases/45-traceability-build-requests-and-architecture-as-input/45-UAT.md` test 5 — where the WIN-04 result is recorded
- `.planning/milestones/v3.1-phases/45-traceability-build-requests-and-architecture-as-input/45-06-SUMMARY.md` — the graft check's `UNKNOWN - verify`

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- `scripts/posix-path.ts` (`toPosix`, `toPosixWith`): the existing separator helper, a likely base for the central predicate.
- `install/user-file.ts` `canonicalPathSpelling(p, flavor)`: an existing canonical-spelling function with a path flavor. Check it before adding a second one.
- `fs.realpathSync.native` is already used in `scripts/context-io.ts`, `scripts/runnable-ref/note.ts`, `scripts/capture-live.ts` and `install/user-file.ts`.
- `scripts/check-platform-shapes.ts`: the platform shape corpus that the Windows leg already runs.

### Established Patterns
- Runnables are written in `scripts/runnable-ref/*.ts` and compiled to committed `tools/grugops/*.js`. The freshness gate rebuilds and fails on drift, so any `.ts` fix must come with its committed `.js`.
- `vitest.config.ts` runs one file at a time (`fileParallelism: false`, one worker), because some gate tests change the real working tree.
- The failure log shows Windows paths such as `C:\Users\RUNNER~1\AppData\Local\Temp\...` next to `C:/Users/RUNNER~1/...` and `D:/a/grugops/grugops`. Mixed separators and 8.3 short names are the main clusters.

### Integration Points
- `release.yml` `ci-passed`: add the Windows leg to what it reads, and raise the timeout.
- A new Windows-only `workflow_dispatch` workflow file in `.github/workflows/`.
- Win32 skip sites across about 10 test files, which need reason text and triage ids.

</code_context>

<specifics>
## Specific Ideas

- Read the failure log of the Phase 50 start run (or 50553260266) and group the reds by root-cause cluster before fixing. Most reds should fall to the path predicate.
- The scratch-branch prefix is `win/50-*`.

</specifics>

<deferred>
## Deferred Ideas

- Making the suite and the Windows leg faster (sharding, layers): backlog 999.11.
- A required status check on `main` in the `protect-main` ruleset: Phase 51 (branching model) territory, if wanted.
- Running the freshness and repo gates on Windows: not taken (D-03).

### Reviewed Todos (not folded)
- `2026-11-29-bound-agent-probes-after-second-oom-kill.md`: belongs to Phase 49 (closed). It matched on keywords only.
- `2026-12-16-define-a-branching-model-with-multiple-options.md`: Phase 51.
- `47-red-team-other-hosts.md`, `47-wf17-claim-on-spawn.md`: Phase 53.

</deferred>

---

*Phase: 50-windows-ci-green*
*Context gathered: 2026-12-20*
