# Phase 50 triage: the Windows test leg

This is the D-08 triage record for Phase 50 (WIN-01). It is a planning artifact and does not ship.
It has one table, `## Triage`, with one row for each test file that was red on `windows-latest` in
the D-09 baseline runs and one row for each skip site whose condition can be true on win32 (D-04).
Later plans fill in the kind, the cluster and the outcome of each row; this plan seeds them.

## Kinds and rules

- **harness:** the test, its helpers or its fixtures assume POSIX (a path literal, a home variable,
  a printed-command parser). The fix is in the test code.
- **product:** grugops itself behaves wrongly on Windows. The fix is in the shipped code.
- **platform:** Windows cannot provide what the test needs (the SeCreateSymbolicLink privilege, a
  FIFO at a path, POSIX mode bits). Only this kind may end in a skip.
- **D-06, product first.** Fix the product when it is wrong on Windows. Skip only when the OS
  cannot provide what the test needs; a skip never covers a product bug. 8.3 short names (such as
  `RUNNER~1`) and drive-letter spellings are product or harness work, never a platform skip.
- **D-07, the stop rule.** A Windows product bug too big for this phase is recorded here and the
  executor stops for a named human, who decides between a fix in Phase 50 and a skip whose reason
  points to a new backlog item. The leg is never made green over such a bug without that decision.
- **D-05, a skip's reason lives in two places:** at the skip site (the skip message, or a comment
  beside an `it.skipIf`) with its triage id, and in this table's row with the kind and evidence.

## Triage ids

Ids run `W50-T001` upward and are shared by file rows and skip-site rows. `W50-T001` to
`W50-T048` are the 48 baseline files in path order; `W50-T049` upward are the skip sites in path
and line order. A later plan that adds a row takes the next free id; an id is never reused. The row
order of the table carries no meaning: compare rows by test file and triage id.

## Baseline (D-09)

The baseline is the union of the files red on `windows-latest` in two `ci` push runs on `main`,
derived by `50-derive-baseline.mjs` from the job logs into `50-baseline.json`, by test name:

- 3.1.0 run **49498084134** (job 152381183985, head `f35dd658`): `Tests 1097 failed | 14682 passed |
  106 skipped (15885)`, 46 files.
- Start run **50643252681** (job 156268015167, head `10c7af8e`): `Tests 1143 failed | 15302 passed |
  131 skipped (16576)`, 48 files.
- Union: **48 files**. Two files are red only in the start run, `scripts/runnable-ref/recover.test.ts`
  and `scripts/runnable-ref/run-bounded.test.ts`, both added by Phase 49. No file is red only in
  3.1.0.
- By name, 2 failed names are only in 3.1.0 (both in `scripts/runnable-ref/state-check.test.ts`) and
  48 only in the start run (state-check 25, read-sites 10, recover 7, install 4, run-bounded 2);
  the lists are `onlyInFirst` and `onlyInSecond` in `50-baseline.json`.
- **Two numbers differ from the plan's expectation, and the parse was not adjusted.** Each run's
  FAIL line count equals its summary (1097 and 1143), but the distinct full names are 1095 and 1141.
  In both runs two pairs of tests in `scripts/runnable-ref/trace-render.test.ts` share one full name
  each ("READ-1: every I/O arm of the note reader ... > .grugops/context: a note under the
  not-a-regular-file arm ..." and the same name under `.grugops/archive/context`), so a name can
  stand for two failed tests. The derive script checks the FAIL line count against the summary,
  keeps a `count` on each shared name and lists them in `duplicateNames`.
- Run 50643252681 counts as the Phase 50 start run on `main` HEAD: local `main` differed from its
  head `10c7af8e` only under `.planning/` when the phase was planned (research, Triage Baseline).
- Comparisons between runs are set comparisons of `<test file> > <full test name>`, never of raw
  counts. Each row names the run or runs it was read from, so a probe run and a full `ci` run are
  never mixed in one row unnamed.

The cluster column of a file row is proposed from the start run's FAIL blocks, each block counted
under the first signature it carries: C1 `is not below the repository root` (product), C2 `is not
the top of a git checkout` (product), C3 `the pi-subagents package, and it is not declared`
(harness), C4 both `runneradmin` and `RUNNER~1`, C5 `EPERM`, C6 `ENOENT`, C7 a timeout, C8 `EINVAL`,
C9 `C:/Users` with forward slashes, C10 a SIGTERM exit 143, and `other`. A kind marked "proposed"
follows the research cluster map; every other kind is `open`.

The skip-site rows come from `git grep -nE '\.(skipIf|runIf|skip)\(|ctx\.skip\(|process\.platform
=== "win32"\) return' -- '*.test.ts' ':!scripts/e2e/**'` at `f7ac5e3a`, each condition read at its
definition. Left out: every match in `scripts/runnable-ref/uat-spec-integrity.test.ts` (planted
spec strings, not skip sites), comment lines in `scripts/check-foundation-guards.test.ts` and
`scripts/context-io.test.ts:3149-3150`, and the `IS_ROOT` / `RUNS_AS_ROOT` sites in
`scripts/board-read.test.ts` and `scripts/runnable-ref/recover.test.ts`, which are false on win32
because `process.getuid` is undefined there. The 19 `if (process.platform === "win32") return`
sites are skip sites: 16 bare returns report a pass, and 3 return a skip reason to their caller.
A skip that this scan cannot see (a helper that skips by another spelling) is caught by name in
`## Windows-only skips by name`.

## Triage

| test file | triage id | kind | root-cause cluster | outcome | CI run |
|---|---|---|---|---|---|
| hooks/admission-guard.test.ts | W50-T001 | open | proposed: other x1 (start run, 1 failed) | open | 49498084134, 50643252681 |
| install/agents-record.test.ts | W50-T002 | open | proposed: other x35, C9 C:/Users spelling x18, C4 8.3 long/short x2, C1 not-below-root x1 (start run, 56 failed) | open | 49498084134, 50643252681 |
| install/closing-claims.test.ts | W50-T003 | open | proposed: C9 C:/Users spelling x4 (start run, 4 failed) | open | 49498084134, 50643252681 |
| install/host-entries.test.ts | W50-T004 | harness (proposed) | proposed: C3 pi-subagents home x4, C9 C:/Users spelling x1 (start run, 5 failed) | open | 49498084134, 50643252681 |
| install/install.test.ts | W50-T005 | open (proposed: harness for the C3 pi-subagents reds, product for the C1 --migrate reds) | proposed: C3 pi-subagents home x14, C9 C:/Users spelling x12, C1 not-below-root x8, other x3, C4 8.3 long/short x2, C6 ENOENT x1 (start run, 40 failed) | open | 49498084134, 50643252681 |
| install/installer-cross-version.test.ts | W50-T006 | product (proposed) | proposed: C1 not-below-root x5 (start run, 5 failed) | open | 49498084134, 50643252681 |
| install/installer-kit-home.test.ts | W50-T007 | open | proposed: other x1 (start run, 1 failed) | open | 49498084134, 50643252681 |
| install/installer-never-installed.test.ts | W50-T008 | open | proposed: C9 C:/Users spelling x2, other x1 (start run, 3 failed) | open | 49498084134, 50643252681 |
| install/installer-special-files.test.ts | W50-T009 | open | proposed: other x1 (start run, 1 failed) | open | 49498084134, 50643252681 |
| install/installer-user-edit.test.ts | W50-T010 | open | proposed: other x2 (start run, 2 failed) | open | 49498084134, 50643252681 |
| install/installer-write-set.test.ts | W50-T011 | open | proposed: other x2 (start run, 2 failed) | open | 49498084134, 50643252681 |
| install/kit-plan-limits.test.ts | W50-T012 | open | proposed: other x2 (start run, 2 failed) | open | 49498084134, 50643252681 |
| install/kit-route.test.ts | W50-T013 | open | proposed: other x7, C9 C:/Users spelling x4, C4 8.3 long/short x1 (start run, 12 failed) | open | 49498084134, 50643252681 |
| install/launcher.test.ts | W50-T014 | open | proposed: C9 C:/Users spelling x2 (start run, 2 failed) | open | 49498084134, 50643252681 |
| install/ledger.test.ts | W50-T015 | open | proposed: C9 C:/Users spelling x2 (start run, 2 failed) | open | 49498084134, 50643252681 |
| install/marker-binding.test.ts | W50-T016 | open | proposed: C4 8.3 long/short x2 (start run, 2 failed) | open | 49498084134, 50643252681 |
| install/message-references.test.ts | W50-T017 | open | proposed: C9 C:/Users spelling x6 (start run, 6 failed) | open | 49498084134, 50643252681 |
| install/migrate-v3-context.test.ts | W50-T018 | product (proposed) | proposed: C1 not-below-root x5 (start run, 5 failed) | open | 49498084134, 50643252681 |
| install/migrate-v3-hazards.test.ts | W50-T019 | product (proposed) | proposed: C1 not-below-root x2 (start run, 2 failed) | open | 49498084134, 50643252681 |
| install/migrate-v3-rollback.test.ts | W50-T020 | product (proposed) | proposed: C1 not-below-root x6 (start run, 6 failed) | open | 49498084134, 50643252681 |
| install/migrate-v3-states.test.ts | W50-T021 | product (proposed) | proposed: C1 not-below-root x5 (start run, 5 failed) | open | 49498084134, 50643252681 |
| install/migrate-v3.test.ts | W50-T022 | product (proposed) | proposed: C1 not-below-root x8 (start run, 8 failed) | open | 49498084134, 50643252681 |
| install/npx-mode.test.ts | W50-T023 | open | proposed: C9 C:/Users spelling x1 (start run, 1 failed) | open | 49498084134, 50643252681 |
| install/opencode-permission.test.ts | W50-T024 | open | proposed: other x10, C6 ENOENT x5, C9 C:/Users spelling x3 (start run, 18 failed) | open | 49498084134, 50643252681 |
| install/pre-v3-layout.test.ts | W50-T025 | product (proposed) | proposed: C1 not-below-root x3 (start run, 3 failed) | open | 49498084134, 50643252681 |
| install/record-truth.test.ts | W50-T026 | open | proposed: other x2, C6 ENOENT x2 (start run, 4 failed) | open | 49498084134, 50643252681 |
| install/target-rules.test.ts | W50-T027 | open | proposed: C9 C:/Users spelling x12, C4 8.3 long/short x1 (start run, 13 failed) | open | 49498084134, 50643252681 |
| scripts/admission-server.test.ts | W50-T028 | open | proposed: other x1 (start run, 1 failed) | open | 49498084134, 50643252681 |
| scripts/board-watch-live.test.ts | W50-T029 | open | proposed: other x1 (start run, 1 failed) | open | 49498084134, 50643252681 |
| scripts/check-role-rules.test.ts | W50-T030 | open | proposed: C7 timeout x1 (start run, 1 failed) | open | 49498084134, 50643252681 |
| scripts/claim.test.ts | W50-T031 | open | proposed: C8 EINVAL x1 (start run, 1 failed) | open | 49498084134, 50643252681 |
| scripts/context-io.test.ts | W50-T032 | open | proposed: other x4 (start run, 4 failed) | open | 49498084134, 50643252681 |
| scripts/runnable-ref/note-read-sites.test.ts | W50-T033 | open | proposed: other x15 (start run, 15 failed) | open | 49498084134, 50643252681 |
| scripts/runnable-ref/progress-agreement.test.ts | W50-T034 | product (proposed) | proposed: C1 not-below-root x10, other x1 (start run, 11 failed) | open | 49498084134, 50643252681 |
| scripts/runnable-ref/read-sites.test.ts | W50-T035 | product (proposed) | proposed: C1 not-below-root x447, C5 EPERM x3, other x1 (start run, 451 failed) | open | 49498084134, 50643252681 |
| scripts/runnable-ref/recover.test.ts | W50-T036 | open | proposed: other x3, C5 EPERM x2, C4 8.3 long/short x2 (start run, 7 failed) | open | 50643252681 |
| scripts/runnable-ref/run-bounded.test.ts | W50-T037 | open | proposed: other x2 (start run, 2 failed) | open | 50643252681 |
| scripts/runnable-ref/runnable-exit-contract.test.ts | W50-T038 | product (proposed) | proposed: C1 not-below-root x3, other x2 (start run, 5 failed) | open | 49498084134, 50643252681 |
| scripts/runnable-ref/state-check.test.ts | W50-T039 | product (proposed) | proposed: C1 not-below-root x198, other x16 (start run, 214 failed) | open | 49498084134, 50643252681 |
| scripts/runnable-ref/trace-render.test.ts | W50-T040 | product (proposed) | proposed: C1 not-below-root x95, other x3 (start run, 98 failed) | open | 49498084134, 50643252681 |
| scripts/runnable-ref/upstream.test.ts | W50-T041 | product (proposed) | proposed: C2 git-top 8.3 x62, other x16, C4 8.3 long/short x2 (start run, 80 failed) | open | 49498084134, 50643252681 |
| scripts/skills-kit-text.test.ts | W50-T042 | open | proposed: other x1 (start run, 1 failed) | open | 49498084134, 50643252681 |
| scripts/trace-freshness.test.ts | W50-T043 | product (proposed) | proposed: C1 not-below-root x8 (start run, 8 failed) | open | 49498084134, 50643252681 |
| scripts/trace-render.test.ts | W50-T044 | product (proposed) | proposed: C1 not-below-root x1, other x1 (start run, 2 failed) | open | 49498084134, 50643252681 |
| scripts/upstream-git.test.ts | W50-T045 | product (proposed) | proposed: C2 git-top 8.3 x14 (start run, 14 failed) | open | 49498084134, 50643252681 |
| scripts/upstream-model.test.ts | W50-T046 | open | proposed: other x5 (start run, 5 failed) | open | 49498084134, 50643252681 |
| scripts/validate-read-sites.test.ts | W50-T047 | open | proposed: other x3 (start run, 3 failed) | open | 49498084134, 50643252681 |
| scripts/validate.test.ts | W50-T048 | product (proposed) | proposed: C2 git-top 8.3 x7, other x1 (start run, 8 failed) | open | 49498084134, 50643252681 |
| install/agents-record.test.ts:1150 | W50-T049 | open | skipIf(CHMOD_SKIP !== null): win32: a directory mode does not stop a removal | open | static scan @f7ac5e3a |
| install/agents-record.test.ts:3865 | W50-T050 | open | skipIf(CHMOD_SKIP !== null): win32: a directory mode does not stop a removal | open | static scan @f7ac5e3a |
| install/agents-record.test.ts:6791 | W50-T051 | open | skipIf(CHMOD_SKIP !== null): win32: a directory mode does not stop a removal | open | static scan @f7ac5e3a |
| install/agents-record.test.ts:6873 | W50-T052 | open | skipIf(CHMOD_SKIP !== null): win32: a directory mode does not stop a removal | open | static scan @f7ac5e3a |
| install/agents-record.test.ts:6918 | W50-T053 | open | skipIf(CHMOD_SKIP !== null): win32: a directory mode does not stop a removal | open | static scan @f7ac5e3a |
| install/claude-version-doctor.test.ts:116 | W50-T054 | open | skipIf(NO_SCRIPT_BINARIES): = process.platform === "win32" | open | static scan @f7ac5e3a |
| install/claude-version-doctor.test.ts:160 | W50-T055 | open | skipIf(NO_SCRIPT_BINARIES): = process.platform === "win32" | open | static scan @f7ac5e3a |
| install/claude-version-doctor.test.ts:175 | W50-T056 | open | skipIf(NO_SCRIPT_BINARIES): = process.platform === "win32" | open | static scan @f7ac5e3a |
| install/claude-version-doctor.test.ts:185 | W50-T057 | open | skipIf(NO_SCRIPT_BINARIES): = process.platform === "win32" | open | static scan @f7ac5e3a |
| install/claude-version-doctor.test.ts:195 | W50-T058 | open | skipIf(NO_SCRIPT_BINARIES): = process.platform === "win32" | open | static scan @f7ac5e3a |
| install/claude-version-doctor.test.ts:207 | W50-T059 | open | skipIf(NO_SCRIPT_BINARIES): = process.platform === "win32" | open | static scan @f7ac5e3a |
| install/claude-version-doctor.test.ts:233 | W50-T060 | open | skipIf(NO_SCRIPT_BINARIES): = process.platform === "win32" | open | static scan @f7ac5e3a |
| install/claude-version-doctor.test.ts:254 | W50-T061 | open | skipIf(NO_SCRIPT_BINARIES): = process.platform === "win32" | open | static scan @f7ac5e3a |
| install/claude-version-doctor.test.ts:264 | W50-T062 | open | skipIf(NO_SCRIPT_BINARIES): = process.platform === "win32" | open | static scan @f7ac5e3a |
| install/claude-version-doctor.test.ts:274 | W50-T063 | open | skipIf(NO_SCRIPT_BINARIES): = process.platform === "win32" | open | static scan @f7ac5e3a |
| install/closing-claims.test.ts:940 | W50-T064 | open | ctx.skip() when row.stage() returns a skip (a shape the platform cannot stage) | open | static scan @f7ac5e3a |
| install/install.test.ts:734 | W50-T065 | open | it.skip, unconditional on every platform (retired sh-vs-Node parity check, D-08) | open | static scan @f7ac5e3a |
| install/install.test.ts:3213 | W50-T066 | open | silent pass: if (process.platform === "win32") return; (SeCreateSymbolicLink — see the block comment above.), reports passed | open | static scan @f7ac5e3a |
| install/install.test.ts:3259 | W50-T067 | open | silent pass: if (process.platform === "win32") return; (SeCreateSymbolicLink — see the block comment above.), reports passed | open | static scan @f7ac5e3a |
| install/install.test.ts:3292 | W50-T068 | open | silent pass: if (process.platform === "win32") return; (SeCreateSymbolicLink — see the block comment above.), reports passed | open | static scan @f7ac5e3a |
| install/install.test.ts:3334 | W50-T069 | open | silent pass: if (process.platform === "win32") return; (SeCreateSymbolicLink — see the block comment above.), reports passed | open | static scan @f7ac5e3a |
| install/install.test.ts:3367 | W50-T070 | open | silent pass: if (process.platform === "win32") return; (SeCreateSymbolicLink — see the block comment above.), reports passed | open | static scan @f7ac5e3a |
| install/install.test.ts:5679 | W50-T071 | open | silent pass: if (process.platform === "win32") return;, reports passed | open | static scan @f7ac5e3a |
| install/install.test.ts:5875 | W50-T072 | open | silent pass: if (process.platform === "win32") return;, reports passed | open | static scan @f7ac5e3a |
| install/install.test.ts:5915 | W50-T073 | open | silent pass: if (process.platform === "win32") return;, reports passed | open | static scan @f7ac5e3a |
| install/install.test.ts:5968 | W50-T074 | open | silent pass: if (process.platform === "win32") return;, reports passed | open | static scan @f7ac5e3a |
| install/install.test.ts:6136 | W50-T075 | open | silent pass: if (process.platform === "win32") return;, reports passed | open | static scan @f7ac5e3a |
| install/install.test.ts:6164 | W50-T076 | open | silent pass: if (process.platform === "win32") return;, reports passed | open | static scan @f7ac5e3a |
| install/install.test.ts:6322 | W50-T077 | open | silent pass: if (process.platform === "win32") return;, reports passed | open | static scan @f7ac5e3a |
| install/install.test.ts:11123 | W50-T078 | open | returns a skip reason on win32: "win32 has no script(1) pseudo-terminal" | open | static scan @f7ac5e3a |
| install/install.test.ts:14053 | W50-T079 | open | skipIf(process.platform !== "linux") | open | static scan @f7ac5e3a |
| install/install.test.ts:14143 | W50-T080 | open | skipIf(process.platform === "win32") | open | static scan @f7ac5e3a |
| install/installer-cross-version.test.ts:381 | W50-T081 | open | ctx.skip() when !TAG_PRESENT (the v3.0.0 tag is not in the checkout) | open | static scan @f7ac5e3a |
| install/installer-cross-version.test.ts:396 | W50-T082 | open | ctx.skip() when !TAG_PRESENT (the v3.0.0 tag is not in the checkout) | open | static scan @f7ac5e3a |
| install/installer-marker-retention.test.ts:136 | W50-T083 | open | skipIf(CHMOD_SKIP !== null): win32: a directory mode does not stop a removal | open | static scan @f7ac5e3a |
| install/installer-marker-retention.test.ts:235 | W50-T084 | open | skipIf(CHMOD_SKIP !== null): win32: a directory mode does not stop a removal | open | static scan @f7ac5e3a |
| install/installer-marker-retention.test.ts:352 | W50-T085 | open | skipIf(CHMOD_SKIP !== null): win32: a directory mode does not stop a removal | open | static scan @f7ac5e3a |
| install/installer-prune.test.ts:562 | W50-T086 | open | skipIf(CHMOD_SKIP !== null): win32: a file mode does not stop a read or a write | open | static scan @f7ac5e3a |
| install/installer-prune.test.ts:620 | W50-T087 | open | skipIf(CHMOD_SKIP !== null): win32: a file mode does not stop a read or a write | open | static scan @f7ac5e3a |
| install/installer-write-set.test.ts:545 | W50-T088 | open | returns a skip reason on win32: { target, home, ver, skip: "SKIPPED /dev/zero VERSION case on win32" } | open | static scan @f7ac5e3a |
| install/kit-route.test.ts:3774 | W50-T089 | open | skipIf(CHMOD_SKIP !== null): win32: a directory mode does not stop a write | open | static scan @f7ac5e3a |
| install/launcher.test.ts:143 | W50-T090 | open | skipIf(WIN): = process.platform === "win32" | open | static scan @f7ac5e3a |
| install/migrate-v3-hazards.test.ts:103 | W50-T091 | open | skipIf(process.platform === "win32") | open | static scan @f7ac5e3a |
| install/migrate-v3-hazards.test.ts:115 | W50-T092 | open | skipIf(LINK_SKIP !== null): win32: a symbolic link needs a privilege the run may lack | open | static scan @f7ac5e3a |
| install/migrate-v3-hazards.test.ts:128 | W50-T093 | open | skipIf(LINK_SKIP !== null): win32: a symbolic link needs a privilege the run may lack | open | static scan @f7ac5e3a |
| install/migrate-v3-hazards.test.ts:142 | W50-T094 | open | skipIf(LINK_SKIP !== null): win32: a symbolic link needs a privilege the run may lack | open | static scan @f7ac5e3a |
| install/migrate-v3-hazards.test.ts:155 | W50-T095 | open | skipIf(LINK_SKIP !== null): win32: a symbolic link needs a privilege the run may lack | open | static scan @f7ac5e3a |
| install/migrate-v3-hazards.test.ts:168 | W50-T096 | open | skipIf(process.platform === "win32") | open | static scan @f7ac5e3a |
| install/migrate-v3-hazards.test.ts:262 | W50-T097 | open | skipIf(process.platform === "win32") | open | static scan @f7ac5e3a |
| install/migrate-v3-states.test.ts:182 | W50-T098 | open | skipIf(LINK_SKIP !== null): win32: a symbolic link needs a privilege the run may lack | open | static scan @f7ac5e3a |
| install/migrate-v3-states.test.ts:213 | W50-T099 | open | skipIf(CHMOD_SKIP !== null): win32: a directory mode does not stop a read | open | static scan @f7ac5e3a |
| install/packed-install.test.ts:33 | W50-T100 | open | skipIf(WIN): = process.platform === "win32" | open | static scan @f7ac5e3a |
| install/pre-v3-layout.test.ts:157 | W50-T101 | open | skipIf(CHMOD_SKIP !== null): win32: a directory mode does not stop a read | open | static scan @f7ac5e3a |
| install/pre-v3-layout.test.ts:313 | W50-T102 | open | skipIf(CHMOD_SKIP !== null): win32: a directory mode does not stop a read | open | static scan @f7ac5e3a |
| install/skills-doctor.test.ts:311 | W50-T103 | open | skipIf(process.platform === "win32") | open | static scan @f7ac5e3a |
| install/skills-doctor.test.ts:325 | W50-T104 | open | skipIf(process.platform === "win32") | open | static scan @f7ac5e3a |
| install/skills-doctor.test.ts:606 | W50-T105 | open | skipIf(process.platform === "win32") | open | static scan @f7ac5e3a |
| install/uninstall-removal.test.ts:269 | W50-T106 | open | skipIf(!canSymlink): = process.platform !== "win32" | open | static scan @f7ac5e3a |
| install/uninstall-removal.test.ts:391 | W50-T107 | open | skipIf(!canSymlink): = process.platform !== "win32" | open | static scan @f7ac5e3a |
| install/uninstall-removal.test.ts:536 | W50-T108 | open | skipIf(!canSymlink): = process.platform !== "win32" | open | static scan @f7ac5e3a |
| scripts/context-io.test.ts:3359 | W50-T109 | open | skipIf(!HAS_RUBY): false when `ruby -ryaml` cannot run (YAML oracle) | open | static scan @f7ac5e3a |
| scripts/context-io.test.ts:18659 | W50-T110 | open | skipIf(skipReason !== null): win32: Windows has no POSIX mode bits | open | static scan @f7ac5e3a |
| scripts/context-io.test.ts:19184 | W50-T111 | open | skipIf(IN11_MODE_SKIP !== null): win32: Windows has no POSIX mode bits | open | static scan @f7ac5e3a |
| scripts/context-io.test.ts:19220 | W50-T112 | open | skipIf(IN11_MODE_SKIP !== null): win32: Windows has no POSIX mode bits | open | static scan @f7ac5e3a |
| scripts/context-io.test.ts:19350 | W50-T113 | open | skipIf(IN11_MODE_SKIP !== null): win32: Windows has no POSIX mode bits | open | static scan @f7ac5e3a |
| scripts/context-io.test.ts:19366 | W50-T114 | open | skipIf(IN11_MODE_SKIP !== null): win32: Windows has no POSIX mode bits | open | static scan @f7ac5e3a |
| scripts/generate-role-adapters.test.ts:734 | W50-T115 | open | skipIf(!CASE_SENSITIVE): false when the temp folder is case-insensitive (NTFS) | open | static scan @f7ac5e3a |
| scripts/kit-model.test.ts:596 | W50-T116 | open | silent pass: if (process.platform === "win32") return;, reports passed | open | static scan @f7ac5e3a |
| scripts/kit-model.test.ts:628 | W50-T117 | open | silent pass: if (process.platform === "win32") return;, reports passed | open | static scan @f7ac5e3a |
| scripts/kit-model.test.ts:702 | W50-T118 | open | silent pass: if (process.platform === "win32") return;, reports passed | open | static scan @f7ac5e3a |
| scripts/kit-model.test.ts:792 | W50-T119 | open | silent pass: if (process.platform === "win32") return;, reports passed | open | static scan @f7ac5e3a |
| scripts/runnable-ref/claim.test.ts:1074 | W50-T120 | open | skipIf(process.platform === "win32" \|\| process.getuid?.() === 0) | open | static scan @f7ac5e3a |
| scripts/runnable-ref/host-protection.test.ts:2746 | W50-T121 | open | ctx.skip() when shape.make() returns a skip (a special-file shape the platform cannot make) | open | static scan @f7ac5e3a |
| scripts/runnable-ref/host-protection.test.ts:3135 | W50-T122 | open | ctx.skip() when stageShapeOrSkip("FIFO") skips (no FIFO at a path) | open | static scan @f7ac5e3a |
| scripts/runnable-ref/host-protection.test.ts:3192 | W50-T123 | open | skipIf(process.platform === "win32") | open | static scan @f7ac5e3a |
| scripts/runnable-ref/host-protection.test.ts:3203 | W50-T124 | open | skipIf(process.platform === "win32") | open | static scan @f7ac5e3a |
| scripts/runnable-ref/note.test.ts:934 | W50-T125 | open | skipIf(chmodSkip !== null): hostCapabilityOrSkip("chmod 000 enforcement") | open | static scan @f7ac5e3a |
| scripts/runnable-ref/note.test.ts:1566 | W50-T126 | open | skipIf(process.platform !== "linux") | open | static scan @f7ac5e3a |
| scripts/runnable-ref/run-bounded.test.ts:412 | W50-T127 | open | skipIf(MEMORY_SKIP !== null): not Linux, so no systemd user scope | open | static scan @f7ac5e3a |
| scripts/runnable-ref/run-bounded.test.ts:420 | W50-T128 | open | skipIf(MEMORY_SKIP !== null): not Linux, so no systemd user scope | open | static scan @f7ac5e3a |
| scripts/runnable-ref/run-bounded.test.ts:431 | W50-T129 | open | skipIf(MEMORY_SKIP !== null): not Linux, so no systemd user scope | open | static scan @f7ac5e3a |
| scripts/runnable-ref/run-bounded.test.ts:586 | W50-T130 | open | skipIf(LINUX_SKIP !== null): not Linux, so no /proc start times | open | static scan @f7ac5e3a |
| scripts/runnable-ref/run-bounded.test.ts:613 | W50-T131 | open | skipIf(LINUX_SKIP !== null): not Linux, so no /proc start times | open | static scan @f7ac5e3a |
| scripts/runnable-ref/run-bounded.test.ts:626 | W50-T132 | open | skipIf(POSIX_SKIP !== null): win32: Windows looks for nothing left running (WIN-03) | open | static scan @f7ac5e3a |
| scripts/runnable-ref/run-bounded.test.ts:640 | W50-T133 | open | skipIf(POSIX_SKIP !== null): win32: Windows looks for nothing left running (WIN-03) | open | static scan @f7ac5e3a |
| scripts/runnable-ref/run-bounded.test.ts:648 | W50-T134 | open | skipIf(LINUX_SKIP !== null): not Linux, so no /proc start times | open | static scan @f7ac5e3a |
| scripts/runnable-ref/run-bounded.test.ts:663 | W50-T135 | open | skipIf(LINUX_SKIP !== null): not Linux, so no /proc start times | open | static scan @f7ac5e3a |
| scripts/runnable-ref/run-bounded.test.ts:691 | W50-T136 | open | skipIf(LINUX_SKIP !== null): not Linux, so no /proc start times | open | static scan @f7ac5e3a |
| scripts/runnable-ref/run-bounded.test.ts:766 | W50-T137 | open | skipIf(MEMORY_SKIP !== null): not Linux, so no systemd user scope | open | static scan @f7ac5e3a |
| scripts/runnable-ref/run-bounded.test.ts:799 | W50-T138 | open | skipIf(MEMORY_SKIP !== null): not Linux, so no systemd user scope | open | static scan @f7ac5e3a |
| scripts/runnable-ref/run-bounded.test.ts:814 | W50-T139 | open | skipIf(MEMORY_SKIP !== null): not Linux, so no systemd user scope | open | static scan @f7ac5e3a |
| scripts/runnable-ref/run-bounded.test.ts:831 | W50-T140 | open | skipIf(MEMORY_SKIP !== null): not Linux, so no systemd user scope | open | static scan @f7ac5e3a |
| scripts/runnable-ref/run-bounded.test.ts:840 | W50-T141 | open | skipIf(MEMORY_SKIP !== null): not Linux, so no systemd user scope | open | static scan @f7ac5e3a |
| scripts/runnable-ref/run-bounded.test.ts:868 | W50-T142 | open | skipIf(LINUX_SKIP !== null): not Linux, so no /proc start times | open | static scan @f7ac5e3a |
| scripts/runnable-ref/run-bounded.test.ts:910 | W50-T143 | open | skipIf(LINUX_SKIP !== null): not Linux, so no /proc start times | open | static scan @f7ac5e3a |
| scripts/runnable-ref/run-bounded.test.ts:921 | W50-T144 | open | skipIf(LINUX_SKIP !== null): not Linux, so no /proc start times | open | static scan @f7ac5e3a |
| scripts/runnable-ref/run-bounded.test.ts:945 | W50-T145 | open | skipIf(POSIX_SKIP !== null): win32: Windows looks for nothing left running (WIN-03) | open | static scan @f7ac5e3a |
| scripts/runnable-ref/runnable-exit-contract.test.ts:753 | W50-T146 | open | skipIf(process.platform === "win32") | open | static scan @f7ac5e3a |
| scripts/runnable-ref/runnable-exit-contract.test.ts:926 | W50-T147 | open | skipIf(process.platform !== "linux") | open | static scan @f7ac5e3a |
| scripts/runnable-ref/state-check.test.ts:251 | W50-T148 | open | skipIf(process.platform === "win32" \|\| process.getuid?.() === 0) | open | static scan @f7ac5e3a |
| scripts/runnable-ref/state-check.test.ts:1648 | W50-T149 | open | skipIf(process.platform === "win32" \|\| process.getuid?.() === 0) | open | static scan @f7ac5e3a |
| scripts/runnable-ref/state-check.test.ts:2436 | W50-T150 | open | skipIf(process.platform === "win32") | open | static scan @f7ac5e3a |
| scripts/runnable-ref/trace-render.test.ts:601 | W50-T151 | open | skipIf(CR02_SKIP !== null): win32: Windows has no POSIX mode bits | open | static scan @f7ac5e3a |
| scripts/runnable-ref/trace-render.test.ts:681 | W50-T152 | open | skipIf(CR02_SKIP !== null): win32: Windows has no POSIX mode bits | open | static scan @f7ac5e3a |
| scripts/runnable-ref/trace-render.test.ts:730 | W50-T153 | open | skipIf(CR02_SKIP !== null): win32: Windows has no POSIX mode bits | open | static scan @f7ac5e3a |
| scripts/runnable-ref/trace-render.test.ts:2080 | W50-T154 | open | skipIf(CR02_SKIP !== null): win32: Windows has no POSIX mode bits | open | static scan @f7ac5e3a |
| scripts/runnable-ref/trace-render.test.ts:2096 | W50-T155 | open | skipIf(CR02_SKIP !== null): win32: Windows has no POSIX mode bits | open | static scan @f7ac5e3a |
| scripts/runnable-ref/upstream.test.ts:703 | W50-T156 | open | skipIf(process.platform === "win32") | open | static scan @f7ac5e3a |
| scripts/runnable-ref/upstream.test.ts:1309 | W50-T157 | open | skipIf(process.platform === "win32") | open | static scan @f7ac5e3a |
| scripts/runnable-ref/upstream.test.ts:1767 | W50-T158 | open | skipIf(process.platform === "win32") | open | static scan @f7ac5e3a |
| scripts/runnable-ref/upstream.test.ts:1799 | W50-T159 | open | skipIf(process.platform === "win32") | open | static scan @f7ac5e3a |
| scripts/runnable-ref/upstream.test.ts:1826 | W50-T160 | open | skipIf(process.platform === "win32") | open | static scan @f7ac5e3a |
| scripts/runnable-ref/upstream.test.ts:1916 | W50-T161 | open | skipIf(process.platform === "win32") | open | static scan @f7ac5e3a |
| scripts/runnable-ref/upstream.test.ts:1927 | W50-T162 | open | skipIf(process.platform === "win32") | open | static scan @f7ac5e3a |
| scripts/runnable-ref/upstream.test.ts:2152 | W50-T163 | open | skipIf(process.platform === "win32") | open | static scan @f7ac5e3a |
| scripts/runnable-ref/upstream.test.ts:2171 | W50-T164 | open | skipIf(process.platform === "win32") | open | static scan @f7ac5e3a |
| scripts/runnable-ref/upstream.test.ts:2566 | W50-T165 | open | skipIf(process.platform === "win32") | open | static scan @f7ac5e3a |
| scripts/runnable-ref/upstream.test.ts:2626 | W50-T166 | open | skipIf(process.platform === "win32") | open | static scan @f7ac5e3a |
| scripts/skill-twins-freshness.test.ts:199 | W50-T167 | open | skipIf(!CAN_DENY_READS): false when chmod 000 does not deny a read | open | static scan @f7ac5e3a |
| scripts/trace-freshness.test.ts:218 | W50-T168 | open | skipIf(unlistableSkip !== null): win32: Windows has no POSIX mode bits | open | static scan @f7ac5e3a |
| scripts/upstream-git.test.ts:179 | W50-T169 | open | skipIf(ON_WINDOWS): = process.platform === "win32" | open | static scan @f7ac5e3a |
| scripts/upstream-git.test.ts:306 | W50-T170 | open | skipIf(ON_WINDOWS): = process.platform === "win32" | open | static scan @f7ac5e3a |
| scripts/upstream-git.test.ts:331 | W50-T171 | open | skipIf(ON_WINDOWS): = process.platform === "win32" | open | static scan @f7ac5e3a |
| scripts/upstream-git.test.ts:358 | W50-T172 | open | skipIf(ON_WINDOWS): = process.platform === "win32" | open | static scan @f7ac5e3a |
| scripts/validate.test.ts:4192 | W50-T173 | open | returns a skip reason on win32: "win32 keeps no POSIX permission bits, so a mode-000 directory denies nothing" | open | static scan @f7ac5e3a |
| scripts/validate.test.ts:5453 | W50-T174 | open | skipIf(process.platform === "win32") | open | static scan @f7ac5e3a |

## Windows-only skips by name

Empty until plan 50-02 fills it from the first `ci` JSON reports (`vitest-report-windows-latest`
against `vitest-report-ubuntu-latest`, through `50-probe-report.mjs --skipped-not-in`). Each test
skipped on Windows and not on Ubuntu gets a line naming its file and full name and the triage id of
its skip-site row.

## Ubuntu leg (D-14)

- Run **50553260266** (head `4488830d`, push to `main`, 2026-12-19): `test (ubuntu-latest)` failed
  on one test, `scripts/runnable-ref/run-bounded.test.ts > left running on the scope route: the unit
  is the handle (plan 49-15, D-25, IN-01) > a SIGTERM as soon as the first line appears ends with no
  unit of this run listed (IN-01)` (`Tests 1 failed | 16576 passed | 1 skipped (16578)`). This was
  the SIGTERM race: a signal that arrived before run-bounded listened for it.
- Fixed by **38a2c937** ("fix(run-bounded): listen for SIGINT, SIGTERM and SIGHUP before the first
  line is printed (IN-01)").
- Later Ubuntu jobs, read with `gh run view <id> --json jobs` on 2026-12-20: run **50633908704**
  (head `38a2c937`) `test (ubuntu-latest)` = success; run **50643252681** (head `10c7af8e`, which
  contains 38a2c937) `test (ubuntu-latest)` = success. Both runs concluded `failure` overall only
  because `test (windows-latest)` failed.

## Research flags

- **8.3 behavior of `realpathSync.native`:** whether it expands `RUNNER~1` to `runneradmin` on the
  runner. Filled by plan 50-02.
- **The pi-subagents reds** (C3, 18 tests in `install/install.test.ts` and
  `install/host-entries.test.ts`): whether `USERPROFILE` beside `HOME` is the whole fix. Filled by
  plan 50-04.
- **The PowerShell time-limit flag:** research found it superseded by `run-bounded.js`, whose
  Windows time limit already passes on `windows-latest`. Filled by plan 50-03.

## Ledger reconciliation (WIN-05)

Empty until plan 50-12.

## Decisions

Planner decisions for this phase (Claude's discretion, 50-CONTEXT.md), recorded by plan 50-01:

- The probe is `.github/workflows/windows-probe.yml`. Inputs: `files` (required, space-separated
  repository-relative `.test.ts` paths) and `name_filter` (optional vitest `-t` text).
- `ci.yml` triggers stay as they are (research Open Question 1, option c). A push to `win/50-*`
  therefore starts a full `ci` run. That cost is accepted: public-repository runner minutes are
  free, and that run is the full re-measure of both legs at the pushed commit. A `branches-ignore`
  filter would change the trigger the release gate depends on (the tag-push run) and cannot be
  proven without a tag push.
- `ci.yml` uploads a vitest JSON report from each test leg as `vitest-report-<os>` (research Open
  Question 2). D-03 holds: no check is added to or removed from either leg, and the freshness,
  build-parity and repo-gate steps stay ubuntu-only.
- Phase tools live in the phase directory, not in `scripts/`, so no pinned module or test-module
  count in `scripts/check-foundation-guards.test.ts` moves (research Pitfall 5).
- Downloaded reports and logs go under `.tmp-build/w50/` (gitignored, skipped by the freshness
  walk), never into a tracked path.
- The tracer's far-end evidence (the first probe run on `windows-latest`) and the id of the `ci`
  push run on `main` that the human's push starts are added here by plan 50-01 Task 3.
- Tracer far-end evidence (plan 50-01 Task 3, 2026-12-21): the named human pushed `main`
  (`10c7af8e..02112029`). Probe run **50771417243** (`workflow_dispatch`, ref `main`, head
  02112029, `files="scripts/posix-path.test.ts"`) concluded `success` on `windows-latest`; the
  `shell: bash` step ran, so research assumption A2 holds and no `node -e` launcher was needed.
  Its `vitest-report` artifact names one file, `D:/a/grugops/grugops/scripts/posix-path.test.ts`,
  8 tests, 8 passed; `50-probe-report.mjs --files scripts/posix-path.test.ts` mapped that path to
  the tracked file and exited 0. This was the only workflow the executor started (D-12).
- The `ci` push run on `main` that the push started is **50771169541** (event `push`, head
  02112029). It was not waited on (about 2.5 hours); its `vitest-report-ubuntu-latest` and
  `vitest-report-windows-latest` artifacts are what plan 50-02 reads for the Windows-only skips
  by name.
