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
| hooks/admission-guard.test.ts | W50-T001 | harness | C3: the undeterminable-home case set HOME only, and os.homedir() reads USERPROFILE first on Windows, so the hook kept the runner profile as its home and named a root (x1). UNDETERMINABLE_HOME now sets USERPROFILE beside HOME, and a PREMISE reads the child's os.homedir() and USERPROFILE (research Open Question 5: the home is undeterminable on Windows with both set to a missing path, diag probe 50896881288) | fixed by 50-06 (RED 4aabf00f, GREEN 6c656d17): 85 passed, 0 failed, 0 skipped in probe 50899742524 | 49498084134, 50643252681, re-measure 50865812523 (1 failed); diag probe 50896881288; probe 50899742524 |
| install/agents-record.test.ts | W50-T002 | harness; product | C3 scratch home without USERPROFILE (harness, 83526ceb); C9 printed target: uninstall printed the native target and install the canonical one (product, uninstall.ts COMMAND_TARGET, 07c5a49b); cross-drive relative() in the cwd premise (harness, insideCheckout, 4687c5c6); unquoted hand-written Windows paths in H0-H3 (harness, 4687c5c6); C4 8.3 short vs long name (harness, realTargetPath, 4687c5c6, 344f36a6) | fixed: 210 passed, 0 failed, 5 skipped in probe 50865809597 | 49498084134, 50643252681, re-measure 50817854200; probe 50865809597 |
| install/closing-claims.test.ts | W50-T003 | harness | C9 expected script word and target in the native spelling (printedTarget, pathText, 4687c5c6) | fixed: 39 passed, 0 failed, 0 skipped in probe 50857143926 | 49498084134, 50643252681, re-measure 50817854200; probe 50857143926 |
| install/host-entries.test.ts | W50-T004 | harness | C3 pi-subagents home (USERPROFILE, 83526ceb); the adapter cross-check regex asked for a POSIX absolute path (4687c5c6) | fixed: 54 passed, 0 failed, 0 skipped in probe 50857143926 | 49498084134, 50643252681, re-measure 50817854200; probe 50857143926 |
| install/install.test.ts | W50-T005 | harness; product | C3 home (USERPROFILE, 83526ceb); C9 printed target and kit home spelling (harness, 4687c5c6, 07c5a49b); C4 git long names vs realpathSync short names (harness, realTargetPath, 4687c5c6); readUserFile read a path under a file as absent on Windows (product, user-file.ts nonDirectoryOnTheWay, 4687c5c6); Node 22 cpSync C++ directory copy reads a non-ASCII destination in the ANSI code page (product, install.ts copyKit filter, 07c5a49b) | fixed: 523 passed, 0 failed, 10 skipped in probe 50865809597 | 49498084134, 50643252681, re-measure 50817854200; probe 50865809597 |
| install/installer-cross-version.test.ts | W50-T006 | product | C1 not-below-root (was x5) | fixed by 50-02 (re-measure 50817854200: 13 passed, 0 failed, 0 skipped); C1 fixed in bf00b389 (relBelowRoot, plan 50-02) for the current runnables; cases (c) and (d) assert the v3.0.0 C1 stop on win32 (W50-T175, 29bb9ff4): 13 passed, 0 failed | 49498084134, 50643252681; probes 50784578930, 50786377128, 50805188863, re-measure 50817854200 |
| install/installer-kit-home.test.ts | W50-T007 | harness | the expected node count split `C:` off the root a second time (node:path parse, 4687c5c6) | fixed: 65 passed, 0 failed, 0 skipped in probe 50857143926 | 49498084134, 50643252681, re-measure 50817854200; probe 50857143926 |
| install/installer-never-installed.test.ts | W50-T008 | harness | C3 write-set count (USERPROFILE, 83526ceb); the remedy regex did not allow a quoted script word (4687c5c6) | fixed: 41 passed, 0 failed, 0 skipped in probe 50857143926 | 49498084134, 50643252681, re-measure 50817854200; probe 50857143926 |
| install/installer-special-files.test.ts | W50-T009 | harness | C3 read-set count: no opencode.json under a real profile (USERPROFILE, 83526ceb) | fixed: 55 passed, 0 failed, 0 skipped in probe 50857143926 | 49498084134, 50643252681, re-measure 50817854200; probe 50857143926 |
| install/installer-user-edit.test.ts | W50-T010 | harness | C3 installed-file count and the opencode-permission ledger entry (USERPROFILE, 83526ceb) | fixed: 305 passed, 0 failed, 0 skipped in probe 50857143926 | 49498084134, 50643252681, re-measure 50817854200; probe 50857143926 |
| install/installer-write-set.test.ts | W50-T011 | harness; product | C3 opencode.json in the write set (USERPROFILE, 83526ceb); readUserFile ENOTDIR on Windows (product, user-file.ts, 4687c5c6) | fixed: 1599 passed, 0 failed, 0 skipped in probe 50857143926 | 49498084134, 50643252681, re-measure 50817854200; probe 50857143926 |
| install/kit-plan-limits.test.ts | W50-T012 | product | pathLimitProblem split a Windows path on `\\` only, so a canonical `/` path read as one component over NAME_MAX (user-file.ts, path flavor, 4687c5c6; RED edcda8b4) | fixed: 11 passed, 0 failed, 0 skipped in probe 50857143926 | 49498084134, 50643252681, re-measure 50817854200; probe 50857143926 |
| install/kit-route.test.ts | W50-T013 | harness | cross-drive relative() in the cwd premise (insideCheckout, 4687c5c6); C9 printed target (printedTarget, 4687c5c6); C3 default kit home (USERPROFILE, 83526ceb) | fixed: 174 passed, 0 failed, 1 skipped in probe 50865809597 | 49498084134, 50643252681, re-measure 50817854200; probe 50865809597 |
| install/launcher.test.ts | W50-T014 | harness | C9 expected GRUGOPS_SRC in the native spelling (pathText, 4687c5c6) | fixed: 12 passed, 0 failed, 1 skipped in probe 50857143926 | 49498084134, 50643252681, re-measure 50817854200; probe 50857143926 |
| install/ledger.test.ts | W50-T015 | harness | the remedy regex did not allow a quoted script word (4687c5c6); C3 (USERPROFILE, 83526ceb) | fixed: 61 passed, 0 failed, 0 skipped in probe 50857143926 | 49498084134, 50643252681, re-measure 50817854200; probe 50857143926 |
| install/marker-binding.test.ts | W50-T016 | harness | the remedy regex did not allow a quoted script word (4687c5c6); C3 (USERPROFILE, 83526ceb) | fixed: 30 passed, 0 failed, 0 skipped in probe 50857143926 | 49498084134, 50643252681, re-measure 50817854200; probe 50857143926 |
| install/message-references.test.ts | W50-T017 | harness; product | C9 printed target and script word (printedTarget, pathText, 4687c5c6, 07c5a49b); uninstall's native target (product, 07c5a49b); C3 (USERPROFILE, 83526ceb) | fixed: 28 passed, 0 failed, 0 skipped in probe 50857143926 | 49498084134, 50643252681, re-measure 50817854200; probe 50857143926 |
| install/migrate-v3-context.test.ts | W50-T018 | product | C1 not-below-root (was x5) | fixed by 50-02 (re-measure 50817854200: 9 passed, 0 failed, 0 skipped); fixed in bf00b389 (relBelowRoot, plan 50-02): 9 passed, 0 failed | 49498084134, 50643252681; probe 50786407374, re-measure 50817854200 |
| install/migrate-v3-hazards.test.ts | W50-T019 | product | C1 not-below-root (was x2) | fixed by 50-02 (re-measure 50817854200: 5 passed, 0 failed, 7 skipped); fixed in bf00b389 (relBelowRoot, plan 50-02): 5 passed, 0 failed (7 skipped at their skip-site rows) | 49498084134, 50643252681; probe 50786407374, re-measure 50817854200 |
| install/migrate-v3-rollback.test.ts | W50-T020 | product | C1 not-below-root (was x6) | fixed by 50-02 for C1 (re-measure 50817854200: 10 passed, 1 failed); C1 fixed in bf00b389 (relBelowRoot, plan 50-02): 10 passed; 1 red remained, not C1 or C2: W50-T182, fixed by 50-04 (probe 50857143926: 11 passed, 0 failed) | 49498084134, 50643252681; probe 50786407374, re-measure 50817854200 |
| install/migrate-v3-states.test.ts | W50-T021 | product | C1 not-below-root (was x5) | fixed by 50-02 (re-measure 50817854200: 14 passed, 0 failed, 2 skipped); fixed in bf00b389 (relBelowRoot, plan 50-02): 14 passed, 0 failed (2 skipped) | 49498084134, 50643252681; probe 50786407374, re-measure 50817854200 |
| install/migrate-v3.test.ts | W50-T022 | product | C1 not-below-root (was x8) | fixed by 50-02 (re-measure 50817854200: 12 passed, 0 failed, 0 skipped); fixed in bf00b389 (relBelowRoot, plan 50-02): 12 passed, 0 failed | 49498084134, 50643252681; probe 50784578930, re-measure 50817854200 |
| install/npx-mode.test.ts | W50-T023 | harness | the hint was matched as unquoted native text; read word by word (shellWords, pathText, 4687c5c6) | fixed: 20 passed, 0 failed, 0 skipped in probe 50857143926 | 49498084134, 50643252681, re-measure 50817854200; probe 50857143926 |
| install/opencode-permission.test.ts | W50-T024 | harness; platform | C3 no rule written under the real profile (USERPROFILE, 83526ceb); C9 printed target (07c5a49b); the kit home holding `*` cannot be made on Windows (W50-T186, W50-T187) | fixed: 41 passed, 0 failed, 2 skipped in probe 50857143926 | 49498084134, 50643252681, re-measure 50817854200; probe 50857143926 |
| install/pre-v3-layout.test.ts | W50-T025 | product | C1 not-below-root (was x3) | fixed by 50-02 (re-measure 50817854200: 11 passed, 0 failed, 2 skipped); fixed in bf00b389 (relBelowRoot, plan 50-02): 11 passed, 0 failed (2 skipped) | 49498084134, 50643252681; probe 50786407374, re-measure 50817854200 |
| install/record-truth.test.ts | W50-T026 | harness | C3 opencode.json and the REMOVABLE count (USERPROFILE, 83526ceb) | fixed: 242 passed, 0 failed, 0 skipped in probe 50857143926 | 49498084134, 50643252681, re-measure 50817854200; probe 50857143926 |
| install/target-rules.test.ts | W50-T027 | harness | printed commands read word by word, so quoted Windows words match (runsWithTarget, 4687c5c6); C4 findRepoTop vs git long name (realTargetPath, 4687c5c6); C9 (pathText) | fixed: 54 passed, 0 failed, 0 skipped in probe 50857143926 | 49498084134, 50643252681, re-measure 50817854200; probe 50857143926 |
| scripts/admission-server.test.ts | W50-T028 | harness | C3: the undetermined-root case set HOME only, so the server took the runner profile as its home (x1); UNDETERMINABLE_HOME sets USERPROFILE beside HOME, with the same PREMISE as W50-T001 | fixed by 50-06 (RED 4aabf00f, GREEN 6c656d17): 50 passed, 0 failed, 0 skipped in probe 50899742524 | 49498084134, 50643252681, re-measure 50865812523 (1 failed); diag probe 50896881288; probe 50899742524 |
| scripts/board-watch-live.test.ts | W50-T029 | harness (the test seam in board-dashboard.ts) | the POLL case, every watch forced dead: on Windows a directory watch also reports a change of a child directory's entry, and arming the watches on `tickets` and `archive` gave the `memory-bank/plans` watch `change tickets` and `change archive` events (diag probe 50896881288). The seam fired once per process, so it was spent at start-up, the next poll tick re-armed a live watch, and the edit arrived through it in 263 ms (x1; also red in 50817854200 and 50820554146). Production sets no seam and loses nothing: an extra event only schedules a debounced re-read | the seam fires on the first event after every arming (board-dashboard.ts; RED 6dac0563 in board-watch.test.ts, GREEN 6c656d17): 6 passed, 0 failed, 0 skipped (board-watch.test.ts 56 passed) in probe 50899742524 | 49498084134, 50643252681, 50817854200, 50820554146, re-measure 50865812523 (1 failed); diag probe 50896881288; probe 50899742524 |
| scripts/check-role-rules.test.ts | W50-T030 | harness | C7: the two shared-clone cases that run the committed check-diff-disposition.js took 221 s, 304 s and 177 s (two runs) and 114 s, 156 s and 88 s (one run) on windows-latest in ci 50817854200, 50820554146 and 50865812523, and 27 s and 14 s on Linux. Each ran to its end (a sync spawn) and was red at its 120 s bound: real git and process work, not a hang (x1; x2 in 50820554146) | bounds of 460 s and 240 s, the slowest measured run plus a half, with the numbers at the site (GREEN 6c656d17): 100 passed, 0 failed, 0 skipped (the two cases in 188 s and 93 s) in probe 50899742524 | 49498084134, 50643252681, 50817854200, 50820554146, re-measure 50865812523 (1 failed); probe 50899742524 |
| scripts/claim.test.ts | W50-T031 | platform | C8 EINVAL: the case makes a queue folder named `a\|b c`, and Windows refuses `\|` in a file name (x1). The other characters cell() escapes (a backslash, a newline) are refused too, so no Windows name tests the escape | skipped on win32 at its site, W50-T192 (GREEN 6c656d17): 288 passed, 0 failed, 1 skipped (W50-T192) in probe 50899742524 | 49498084134, 50643252681, re-measure 50865812523 (1 failed); probe 50899742524 |
| scripts/context-io.test.ts | W50-T032 | harness; platform | x4: the admit verb's undeterminable-home case set HOME only (C3, as W50-T001); readTaskNoteRefs was given `/` as the boundary that holds the link, now the filesystem root by node:path parse (`C:\` on win32); the isWithin case compared POSIX literals, now built with node:path, the drive root standing for the root that ends in the separator; the case about a root of `/` itself has no win32 meaning (W50-T191) | fixed by 50-06 (RED 4aabf00f, GREEN 6c656d17); W50-T191 skipped on win32: 761 passed, 0 failed, 6 skipped (W50-T191 and five mode-bit sites) in probe 50899742524 | 49498084134, 50643252681, re-measure 50865812523 (4 failed); diag probe 50896881288; probe 50899742524 |
| scripts/runnable-ref/note-read-sites.test.ts | W50-T033 | harness | C3 a test home given as HOME only: os.homedir() reads USERPROFILE on Windows, so the spawned note.js kept the runner's profile (x15: the home and governed-home modes, and every noFault change that names, empties or deletes the home); USERPROFILE now set, emptied or deleted beside HOME at each site | fixed in 37ff566c (plan 50-05): 152 passed, 0 failed, 0 skipped in probe 50884405612 | 49498084134, 50643252681, re-measure 50820554146 (still red); probe 50884405612 |
| scripts/runnable-ref/progress-agreement.test.ts | W50-T034 | product | C1 not-below-root (was x10, other x1) | fixed in bf00b389 (relBelowRoot, plan 50-02): 11 passed, 0 failed | 49498084134, 50643252681; probe 50784578930; re-measure 50820554146 (0 failed) |
| scripts/runnable-ref/read-sites.test.ts | W50-T035 | harness | was C1 not-below-root x447 (product, fixed by 50-02); the 42 reds of the re-measure are W50-T177 (x26) and W50-T178 (x16), both harness | C1 fixed in bf00b389 (relBelowRoot, plan 50-02); W50-T177 and W50-T178 fixed in 37ff566c (plan 50-05): 622 passed, 0 failed, 0 skipped in probe 50885838129 | 49498084134, 50643252681; probe 50784578930, re-measure 50820554146 (still red); probe 50885838129 |
| scripts/runnable-ref/recover.test.ts | W50-T036 | product; harness; platform | C4 8.3 short vs long name: recover compared JS real paths, which keep RUNNER~1 (product: realPathNative from scripts/context-io.ts on both sides of every compare, embedded on the recover row; harness: the expected sides at the worktree-offer and Workflow 17 step 6 cases use realpathSync.native, x2); Windows answers ENOENT for a path below a regular file, so a worktree whose folder became a file was `gone` (product: lstatOrNull throws ENOTDIR, WR-02 x1); C5 EPERM x2 is the `open` with the `w` flag of a worktree `.git` file that Git for Windows marks hidden, not a rename and not an open handle (harness: overwriteGitFile truncates and writes with `r+`); mode-0 file and folder x2 (platform: W50-T188, W50-T189) | fixed in c2c6ce99 (plan 50-05): 119 passed, 0 failed, 2 skipped in probe 50884405612 | 50643252681, re-measure 50820554146 (7 failed); probe 50884405612 |
| scripts/runnable-ref/run-bounded.test.ts | W50-T037 | product (taskkill by bare name); platform (SIGTERM x2) | taskkill PATH lookup (empty-PATH time-limit run 7072 ms in the start run); SIGTERM to run-bounded x2 (Node ends the target at once on Windows) | taskkill fixed in 38a714f1 (TASKKILL_EXE, plan 50-03): the empty-PATH case passed in 2139 ms (probe 50815650897) and 2126 ms (probe 50817852127) with the command's pid gone; the two `SIGTERM kills the child` cases skip on win32 as W50-T184 and W50-T185 (a33f17cf; decided by the named human at the 50-03 checkpoint, option option-a); probe 50817852127: 45 passed, 0 failed, 19 skipped | 50643252681; probes 50815650897, 50817852127; re-measure 50820554146 (0 failed) |
| scripts/runnable-ref/runnable-exit-contract.test.ts | W50-T038 | product | C1 not-below-root (was x3, other x2) | fixed in bf00b389 (relBelowRoot, plan 50-02): 48 passed, 0 failed (2 skipped) | 49498084134, 50643252681; probe 50784578930; re-measure 50820554146 (0 failed); probe 50884405612 (48 passed, 0 failed, 2 skipped) |
| scripts/runnable-ref/state-check.test.ts | W50-T039 | product; harness | C1 not-below-root (was x198, other x16; product, fixed by 50-02); W50-T179 x2 (harness) | C1 fixed in bf00b389 (relBelowRoot, plan 50-02); W50-T179 fixed in 37ff566c (plan 50-05): 255 passed, 0 failed, 5 skipped in probe 50885838129 | 49498084134, 50643252681; probes 50784578930, 50786377128, 50805188863, re-measure 50820554146 (still red); probe 50885838129 |
| scripts/runnable-ref/trace-render.test.ts | W50-T040 | product | C1 not-below-root (was x95, other x3) | fixed in bf00b389 (relBelowRoot, plan 50-02): 117 passed, 0 failed (10 skipped) | 49498084134, 50643252681; probe 50784578930; re-measure 50820554146 (0 failed) |
| scripts/runnable-ref/upstream.test.ts | W50-T041 | product; harness | C2 git-top 8.3 (was x62, other x16, C4 x2; product, fixed by 50-02); W50-T180 x2 and W50-T181 x1 (harness); C3 fixtureEnv sets USERPROFILE beside HOME | C2 fixed in 1c8fde2e (realPathNative, plan 50-02); W50-T180 and W50-T181 fixed in 37ff566c (plan 50-05): 130 passed, 0 failed, 11 skipped in probe 50885838129 | 49498084134, 50643252681; probe 50784578930, re-measure 50820554146 (still red); probe 50885838129 |
| scripts/skills-kit-text.test.ts | W50-T042 | harness | C9: the hits are named by relative(), which joins with `\` on Windows, and the expected list was typed with `/` (x1); the expected paths are joined by node:path | fixed by 50-06 (GREEN 6c656d17): 38 passed, 0 failed, 0 skipped in probe 50899742524 | 49498084134, 50643252681, re-measure 50865812523 (1 failed); probe 50899742524 |
| scripts/trace-freshness.test.ts | W50-T043 | product | C1 not-below-root (was x8) | fixed in bf00b389 (relBelowRoot, plan 50-02): 12 passed, 0 failed (1 skipped) | 49498084134, 50643252681; probe 50784578930 |
| scripts/trace-render.test.ts | W50-T044 | product | C1 not-below-root (was x1, other x1) | fixed in bf00b389 (relBelowRoot, plan 50-02): 5 passed, 0 failed | 49498084134, 50643252681; probe 50786407374 |
| scripts/upstream-git.test.ts | W50-T045 | product | C2 git-top 8.3 (was x14) | fixed in 1c8fde2e (realPathNative, plan 50-02), with the good-source expectation moved to the native spelling in 22f2e519: 19 passed, 0 failed (4 skipped); the graft case passed by name | 49498084134, 50643252681; probes 50784578930, 50786377128 |
| scripts/upstream-model.test.ts | W50-T046 | harness | POSIX-literal root: `const ROOT = "/r/product"`, and on win32 sourcePathFindings resolves the value to `D:\r\product\...`, which isWithin compares with the literal, so no inside or ancestor finding (x5). ROOT is built with resolve on the host; every asserted verdict is kept | fixed by 50-06 (GREEN 6c656d17): 256 passed, 0 failed, 0 skipped in probe 50899742524 | 49498084134, 50643252681, re-measure 50865812523 (5 failed); probe 50899742524 |
| scripts/validate-read-sites.test.ts | W50-T047 | harness | PATH_ERROR asked for a `/` in the named path, and the validator names the checkout and the temp root by their absolute host path, `\`-separated on Windows (x3, `canonicalBase:realpathSync#0` via checkConfig#0-#2). The product is the same on both; PATH_ERROR accepts the host separator on win32 | fixed by 50-06 (GREEN 6c656d17): 29 passed, 0 failed, 0 skipped in probe 50899742524 | 49498084134, 50643252681, re-measure 50865812523 (3 failed); probe 50899742524 |
| scripts/validate.test.ts | W50-T048 | product | C2 git-top 8.3 (was x7, other x1) | fixed in 1c8fde2e (realPathNative, plan 50-02): 318 passed, 0 failed (1 skipped) | 49498084134, 50643252681; probe 50784578930 |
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
| install/install.test.ts:3213 | W50-T066 | open | silent pass: if (process.platform === "win32") return; (SeCreateSymbolicLink — see the block comment above.), reports passed; needs symbolic-link creation: a file link at a target adapter to a sentinel outside the target | early return removed (Task 1, plan 50-07): the case runs on win32; outcome from the Task 3 probe | static scan @f7ac5e3a |
| install/install.test.ts:3259 | W50-T067 | open | silent pass: if (process.platform === "win32") return; (SeCreateSymbolicLink — see the block comment above.), reports passed; needs symbolic-link creation: a file link at a target adapter to a file outside the target | early return removed (Task 1, plan 50-07): the case runs on win32; outcome from the Task 3 probe | static scan @f7ac5e3a |
| install/install.test.ts:3292 | W50-T068 | open | silent pass: if (process.platform === "win32") return; (SeCreateSymbolicLink — see the block comment above.), reports passed; needs symbolic-link creation: `.claude/agents` moved outside the target and linked back (a directory link) | early return removed (Task 1, plan 50-07): the case runs on win32; outcome from the Task 3 probe | static scan @f7ac5e3a |
| install/install.test.ts:3334 | W50-T069 | open | silent pass: if (process.platform === "win32") return; (SeCreateSymbolicLink — see the block comment above.), reports passed; needs symbolic-link creation: a dangling file link at a target adapter | early return removed (Task 1, plan 50-07): the case runs on win32; outcome from the Task 3 probe | static scan @f7ac5e3a |
| install/install.test.ts:3367 | W50-T070 | open | silent pass: if (process.platform === "win32") return; (SeCreateSymbolicLink — see the block comment above.), reports passed; needs symbolic-link creation: a directory link and a file link inside it | early return removed (Task 1, plan 50-07): the case runs on win32; outcome from the Task 3 probe | static scan @f7ac5e3a |
| install/install.test.ts:5679 | W50-T071 | open | silent pass: if (process.platform === "win32") return;, reports passed; needs symbolic-link creation: a file link at a source adapter | early return removed (Task 1, plan 50-07): the case runs on win32; outcome from the Task 3 probe | static scan @f7ac5e3a |
| install/install.test.ts:5875 | W50-T072 | open | silent pass: if (process.platform === "win32") return;, reports passed; needs symbolic-link creation: a directory link and a file link below `.claude/agents` in the source | early return removed (Task 1, plan 50-07): the case runs on win32; outcome from the Task 3 probe | static scan @f7ac5e3a |
| install/install.test.ts:5915 | W50-T073 | open | silent pass: if (process.platform === "win32") return;, reports passed; needs symbolic-link creation: a directory link, so one directory has two paths | early return removed (Task 1, plan 50-07): the case runs on win32; outcome from the Task 3 probe | static scan @f7ac5e3a |
| install/install.test.ts:5968 | W50-T074 | open | silent pass: if (process.platform === "win32") return;, reports passed; needs symbolic-link creation: a relative directory link `..` (a cycle) | early return removed (Task 1, plan 50-07): the case runs on win32; outcome from the Task 3 probe | static scan @f7ac5e3a |
| install/install.test.ts:6136 | W50-T075 | open | silent pass: if (process.platform === "win32") return;, reports passed; needs symbolic-link creation: a directory link, so one directory has two paths | early return removed (Task 1, plan 50-07): the case runs on win32; outcome from the Task 3 probe | static scan @f7ac5e3a |
| install/install.test.ts:6164 | W50-T076 | open | silent pass: if (process.platform === "win32") return;, reports passed; needs symbolic-link creation: a relative directory link `..` (a cycle) | early return removed (Task 1, plan 50-07): the case runs on win32; outcome from the Task 3 probe | static scan @f7ac5e3a |
| install/install.test.ts:6322 | W50-T077 | open | silent pass: if (process.platform === "win32") return;, reports passed; needs symbolic-link creation: a cycle-free cross-linked DAG of directory links (makeSymlinkDag) | early return removed (Task 1, plan 50-07): the case runs on win32; outcome from the Task 3 probe | static scan @f7ac5e3a |
| install/install.test.ts:11123 | W50-T078 | open | returns a skip reason on win32: "win32 has no script(1) pseudo-terminal"; needs a script(1) pseudo-terminal (the BSD or the util-linux form) to give install a terminal; the helper `ptyUnavailable` is asked at 5 call sites, 9 cases: the 4 interactive D-32 answer cases, the no-`--target` case, the `--yes` case, the pseudo-terminal half of the 2 D-32 hazard cases (FIFO, directory) and the B1 answer-n case; each caller now calls ctx.skip with the reason, where it returned and passed before | early return turned into a real skip (Task 1, plan 50-07): ctx.skip with the measured reason; outcome from the Task 3 probe | static scan @f7ac5e3a |
| install/install.test.ts:14053 | W50-T079 | open | skipIf(process.platform !== "linux") | open | static scan @f7ac5e3a |
| install/install.test.ts:14143 | W50-T080 | open | skipIf(process.platform === "win32") | open | static scan @f7ac5e3a |
| install/installer-cross-version.test.ts:381 | W50-T081 | open | ctx.skip() when !TAG_PRESENT (the v3.0.0 tag is not in the checkout) | open | static scan @f7ac5e3a |
| install/installer-cross-version.test.ts:396 | W50-T082 | open | ctx.skip() when !TAG_PRESENT (the v3.0.0 tag is not in the checkout) | open | static scan @f7ac5e3a |
| install/installer-marker-retention.test.ts:136 | W50-T083 | open | skipIf(CHMOD_SKIP !== null): win32: a directory mode does not stop a removal | open | static scan @f7ac5e3a |
| install/installer-marker-retention.test.ts:235 | W50-T084 | open | skipIf(CHMOD_SKIP !== null): win32: a directory mode does not stop a removal | open | static scan @f7ac5e3a |
| install/installer-marker-retention.test.ts:352 | W50-T085 | open | skipIf(CHMOD_SKIP !== null): win32: a directory mode does not stop a removal | open | static scan @f7ac5e3a |
| install/installer-prune.test.ts:562 | W50-T086 | open | skipIf(CHMOD_SKIP !== null): win32: a file mode does not stop a read or a write | open | static scan @f7ac5e3a |
| install/installer-prune.test.ts:620 | W50-T087 | open | skipIf(CHMOD_SKIP !== null): win32: a file mode does not stop a read or a write | open | static scan @f7ac5e3a |
| install/installer-write-set.test.ts:545 | W50-T088 | open | returns a skip reason on win32: { target, home, ver, skip: "SKIPPED /dev/zero VERSION case on win32" }; needs a character device at /dev/zero; the win32 arm is now the measured `DEV_ZERO_ABSENT` (statSync("/dev/zero").isCharacterDevice()), and both kit VERSION callers call ctx.skip with the reason, where they returned and passed before | early return turned into a real skip (Task 1, plan 50-07): ctx.skip with the measured reason; outcome from the Task 3 probe | static scan @f7ac5e3a |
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
| scripts/kit-model.test.ts:596 | W50-T116 | open | silent pass: if (process.platform === "win32") return;, reports passed; needs symbolic-link creation: a directory link, so one directory has two paths | early return removed (Task 1, plan 50-07): the case runs on win32; outcome from the Task 3 probe | static scan @f7ac5e3a |
| scripts/kit-model.test.ts:628 | W50-T117 | open | silent pass: if (process.platform === "win32") return;, reports passed; needs symbolic-link creation: relative directory links `..` (a cycle, at one link and at two) | early return removed (Task 1, plan 50-07): the case runs on win32; outcome from the Task 3 probe | static scan @f7ac5e3a |
| scripts/kit-model.test.ts:702 | W50-T118 | open | silent pass: if (process.platform === "win32") return;, reports passed; needs symbolic-link creation: a cycle-free cross-linked DAG of directory links (makeSymlinkDag) | early return removed (Task 1, plan 50-07): the case runs on win32; outcome from the Task 3 probe | static scan @f7ac5e3a |
| scripts/kit-model.test.ts:792 | W50-T119 | open | silent pass: if (process.platform === "win32") return;, reports passed; needs symbolic-link creation: a directory link under `.claude/skills` | early return removed (Task 1, plan 50-07): the case runs on win32; outcome from the Task 3 probe | static scan @f7ac5e3a |
| scripts/runnable-ref/claim.test.ts:1074 | W50-T120 | open | skipIf(process.platform === "win32" \|\| process.getuid?.() === 0) | open | static scan @f7ac5e3a |
| scripts/runnable-ref/host-protection.test.ts:2746 | W50-T121 | open | ctx.skip() when shape.make() returns a skip (a special-file shape the platform cannot make) | open | static scan @f7ac5e3a |
| scripts/runnable-ref/host-protection.test.ts:3135 | W50-T122 | open | ctx.skip() when stageShapeOrSkip("FIFO") skips (no FIFO at a path) | open | static scan @f7ac5e3a |
| scripts/runnable-ref/host-protection.test.ts:3192 | W50-T123 | open | skipIf(process.platform === "win32") | open | static scan @f7ac5e3a |
| scripts/runnable-ref/host-protection.test.ts:3203 | W50-T124 | open | skipIf(process.platform === "win32") | open | static scan @f7ac5e3a |
| scripts/runnable-ref/note.test.ts:934 | W50-T125 | open | skipIf(chmodSkip !== null): hostCapabilityOrSkip("chmod 000 enforcement") | open | static scan @f7ac5e3a |
| scripts/runnable-ref/note.test.ts:1566 | W50-T126 | open | skipIf(process.platform !== "linux") | open | static scan @f7ac5e3a |
| scripts/runnable-ref/run-bounded.test.ts:429 | W50-T127 | platform | skipIf(MEMORY_SKIP !== null): platform: no systemd user scope off Linux, so the memory cap and the scope route cannot run | kept; `// W50-T127` at the site (a33f17cf, plan 50-03); skipped by name in probe 50817852127 | static scan @f7ac5e3a; probe 50817852127 |
| scripts/runnable-ref/run-bounded.test.ts:438 | W50-T128 | platform | skipIf(MEMORY_SKIP !== null): platform: no systemd user scope off Linux, so the memory cap and the scope route cannot run | kept; `// W50-T128` at the site (a33f17cf, plan 50-03); skipped by name in probe 50817852127 | static scan @f7ac5e3a; probe 50817852127 |
| scripts/runnable-ref/run-bounded.test.ts:450 | W50-T129 | platform | skipIf(MEMORY_SKIP !== null): platform: no systemd user scope off Linux, so the memory cap and the scope route cannot run | kept; `// W50-T129` at the site (a33f17cf, plan 50-03); skipped by name in probe 50817852127 | static scan @f7ac5e3a; probe 50817852127 |
| scripts/runnable-ref/run-bounded.test.ts:635 | W50-T130 | platform | skipIf(LINUX_SKIP !== null): platform: no /proc start times or process groups off Linux; on Windows --check-left and --stop-left are refused | kept; `// W50-T130` at the site (a33f17cf, plan 50-03); skipped by name in probe 50817852127 | static scan @f7ac5e3a; probe 50817852127 |
| scripts/runnable-ref/run-bounded.test.ts:663 | W50-T131 | platform | skipIf(LINUX_SKIP !== null): platform: no /proc start times or process groups off Linux; on Windows --check-left and --stop-left are refused | kept; `// W50-T131` at the site (a33f17cf, plan 50-03); skipped by name in probe 50817852127 | static scan @f7ac5e3a; probe 50817852127 |
| scripts/runnable-ref/run-bounded.test.ts:676 | W50-T132 | harness | was skipIf(POSIX_SKIP !== null); the case needs no process group or /proc, and on Windows nothing left running is looked for, so no line is the true result | skip removed in a33f17cf (plan 50-03); passed by name on windows-latest in probe 50817852127 | static scan @f7ac5e3a; probe 50817852127 |
| scripts/runnable-ref/run-bounded.test.ts:690 | W50-T133 | harness | was skipIf(POSIX_SKIP !== null); the case needs no process group or /proc, and on Windows nothing left running is looked for, so no line is the true result | skip removed in a33f17cf (plan 50-03); passed by name on windows-latest in probe 50817852127 | static scan @f7ac5e3a; probe 50817852127 |
| scripts/runnable-ref/run-bounded.test.ts:699 | W50-T134 | platform | skipIf(LINUX_SKIP !== null): platform: no /proc start times or process groups off Linux; on Windows --check-left and --stop-left are refused | kept; `// W50-T134` at the site (a33f17cf, plan 50-03); skipped by name in probe 50817852127 | static scan @f7ac5e3a; probe 50817852127 |
| scripts/runnable-ref/run-bounded.test.ts:715 | W50-T135 | platform | skipIf(LINUX_SKIP !== null): platform: no /proc start times or process groups off Linux; on Windows --check-left and --stop-left are refused | kept; `// W50-T135` at the site (a33f17cf, plan 50-03); skipped by name in probe 50817852127 | static scan @f7ac5e3a; probe 50817852127 |
| scripts/runnable-ref/run-bounded.test.ts:744 | W50-T136 | platform | skipIf(LINUX_SKIP !== null): platform: no /proc start times or process groups off Linux; on Windows --check-left and --stop-left are refused | kept; `// W50-T136` at the site (a33f17cf, plan 50-03); skipped by name in probe 50817852127 | static scan @f7ac5e3a; probe 50817852127 |
| scripts/runnable-ref/run-bounded.test.ts:820 | W50-T137 | platform | skipIf(MEMORY_SKIP !== null): platform: no systemd user scope off Linux, so the memory cap and the scope route cannot run | kept; `// W50-T137` at the site (a33f17cf, plan 50-03); skipped by name in probe 50817852127 | static scan @f7ac5e3a; probe 50817852127 |
| scripts/runnable-ref/run-bounded.test.ts:854 | W50-T138 | platform | skipIf(MEMORY_SKIP !== null): platform: no systemd user scope off Linux, so the memory cap and the scope route cannot run | kept; `// W50-T138` at the site (a33f17cf, plan 50-03); skipped by name in probe 50817852127 | static scan @f7ac5e3a; probe 50817852127 |
| scripts/runnable-ref/run-bounded.test.ts:870 | W50-T139 | platform | skipIf(MEMORY_SKIP !== null): platform: no systemd user scope off Linux, so the memory cap and the scope route cannot run | kept; `// W50-T139` at the site (a33f17cf, plan 50-03); skipped by name in probe 50817852127 | static scan @f7ac5e3a; probe 50817852127 |
| scripts/runnable-ref/run-bounded.test.ts:888 | W50-T140 | platform | skipIf(MEMORY_SKIP !== null): platform: no systemd user scope off Linux, so the memory cap and the scope route cannot run | kept; `// W50-T140` at the site (a33f17cf, plan 50-03); skipped by name in probe 50817852127 | static scan @f7ac5e3a; probe 50817852127 |
| scripts/runnable-ref/run-bounded.test.ts:898 | W50-T141 | platform | skipIf(MEMORY_SKIP !== null): platform: no systemd user scope off Linux, so the memory cap and the scope route cannot run | kept; `// W50-T141` at the site (a33f17cf, plan 50-03); skipped by name in probe 50817852127 | static scan @f7ac5e3a; probe 50817852127 |
| scripts/runnable-ref/run-bounded.test.ts:927 | W50-T142 | platform | skipIf(LINUX_SKIP !== null): platform: no /proc start times or process groups off Linux; on Windows --check-left and --stop-left are refused | kept; `// W50-T142` at the site (a33f17cf, plan 50-03); skipped by name in probe 50817852127 | static scan @f7ac5e3a; probe 50817852127 |
| scripts/runnable-ref/run-bounded.test.ts:970 | W50-T143 | platform | skipIf(LINUX_SKIP !== null): platform: no /proc start times or process groups off Linux; on Windows --check-left and --stop-left are refused | kept; `// W50-T143` at the site (a33f17cf, plan 50-03); skipped by name in probe 50817852127 | static scan @f7ac5e3a; probe 50817852127 |
| scripts/runnable-ref/run-bounded.test.ts:982 | W50-T144 | platform | skipIf(LINUX_SKIP !== null): platform: no /proc start times or process groups off Linux; on Windows --check-left and --stop-left are refused | kept; `// W50-T144` at the site (a33f17cf, plan 50-03); skipped by name in probe 50817852127 | static scan @f7ac5e3a; probe 50817852127 |
| scripts/runnable-ref/run-bounded.test.ts:1007 | W50-T145 | platform | skipIf(POSIX_SKIP !== null): platform: no process groups or systemd scopes on Windows; --check-left and --stop-left are refused there | kept; `// W50-T145` at the site (a33f17cf, plan 50-03); skipped by name in probe 50817852127 | static scan @f7ac5e3a; probe 50817852127 |
| scripts/runnable-ref/run-bounded.test.ts:508 | W50-T184 | platform | ctx.skip(win32): the default route SIGTERM case; Windows has no SIGTERM listener and Node ends the target at once (child_process docs). Residual: an outside stop of run-bounded on Windows leaves its command running (.planning/todos/pending/windows-run-bounded-external-stop.md) | skip added in a33f17cf; decided by the named human at the 50-03 checkpoint, option option-a; skipped by name in probe 50817852127 | 50643252681; probes 50815650897, 50817852127 |
| scripts/runnable-ref/run-bounded.test.ts:508 | W50-T185 | platform | ctx.skip(win32): the no-scope route SIGTERM case; same reason and residual as W50-T184 | skip added in a33f17cf; decided by the named human at the 50-03 checkpoint, option option-a; skipped by name in probe 50817852127 | 50643252681; probes 50815650897, 50817852127 |
| install/opencode-permission.test.ts:227 | W50-T186 | platform | ctx.skip(win32): (b) a GRUGOPS_HOME whose path holds `*`; Windows refuses `*` in a file name, so the kit home cannot be made (Win32 file naming rules) | skip added in 4687c5c6; skipped by name in probe 50857143926 | probe 50857143926 |
| install/opencode-permission.test.ts:227 | W50-T187 | platform | ctx.skip(win32): the DRY_RUN case of W50-T186; same reason | skip added in 4687c5c6; skipped by name in probe 50857143926 | probe 50857143926 |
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
| scripts/validate.test.ts:4192 | W50-T173 | open | returns a skip reason on win32: "win32 keeps no POSIX permission bits, so a mode-000 directory denies nothing"; needs chmod 000 to deny a read and a listing (POSIX mode bits enforced, a non-root account); `mode000SkipReason` is now measured by the corpus capability `chmod 000 enforcement` and asked by 5 cases (IN-03 x3, READ-1 x2), each calling ctx.skip with the reason, where they returned and passed before | early return turned into a real skip (Task 1, plan 50-07): ctx.skip with the measured reason; outcome from the Task 3 probe | static scan @f7ac5e3a |
| scripts/validate.test.ts:5453 | W50-T174 | open | skipIf(process.platform === "win32") | open | static scan @f7ac5e3a |
| install/installer-cross-version.test.ts | W50-T175 | product (in the released v3.0.0 runnable) | C1 not-below-root, in the v3.0.0 state-check.js read with `git show v3.0.0:...` | asserted in 29bb9ff4: decided by the named human at the 50-02 checkpoint, option assert-v300-c1. Cases (c) and (d) run the v3.0.0 state-check, which carries C1 on win32; on win32 they assert its exit 2 and its could-not-run line (`... is not below the repository root, so it was not read.`), on Linux their assertions are unchanged; no skip. The current runnables are fixed in bf00b389; a released version cannot change. Both passed by name | 50784578930, 50786377128, 50805188863 |
| scripts/runnable-ref/state-check.test.ts | W50-T176 | product (in the released v3.0.0 runnable) | C1 not-below-root, in the v3.0.0 state-check.js | asserted in 29bb9ff4: decided by the named human at the 50-02 checkpoint, option assert-v300-c1, with W50-T175. The case "an oversized BR-1.md ... the v3.0.0 state-check prints `No findings.`" asserts the v3.0.0 C1 stop (exit 2, the could-not-run line) on win32 and is unchanged on Linux; passed by name | 50784578930, 50786377128, 50805188863 |
| scripts/runnable-ref/read-sites.test.ts | W50-T177 | harness | C5 EPERM: the shape fixture renames a directory onto the empty mkdtemp directory it made; POSIX rename replaces an empty directory and Windows refuses a rename onto an existing directory (EPERM). No handle is open on either side; the census counted the 25 failed cells as not run (x1) | the empty target is removed before the rename; fixed in 37ff566c (plan 50-05): 622 passed, 0 failed, 0 skipped in probe 50885838129 | 50784578930, re-measure 50820554146 (still red); probe 50885838129 |
| scripts/runnable-ref/read-sites.test.ts | W50-T178 | harness | context-io's notes-directory clause names the directory by its absolute host path, on Linux too, where it holds the repository-relative path as a substring; on Windows it is spelled with `\` (x16). The product is the same on both; the expectation accepts the position by its repository-relative path or by its path below the root as node:path joins it | fixed in 37ff566c (plan 50-05): 622 passed, 0 failed, 0 skipped in probe 50885838129 | 50784578930, re-measure 50820554146 (still red); probe 50885838129 |
| scripts/runnable-ref/state-check.test.ts | W50-T179 | harness | C9 spelling: the expected FINDING path was joined with `/` by hand, and state-check joins with the host separator (x2); the expected side now uses node:path join | fixed in 37ff566c (plan 50-05): 255 passed, 0 failed, 5 skipped in probe 50885838129 | 50784578930, 50786377128, re-measure 50820554146 (still red); probe 50885838129 |
| scripts/runnable-ref/upstream.test.ts | W50-T180 | harness | C4 8.3 long/short: a PREMISE and a CONTROL compared plain git's top-level (long name, `/`) with the mkdtemp spelling (`RUNNER~1`, `\`) (x2); both sides now through realpathSync.native | fixed in 37ff566c (plan 50-05): 130 passed, 0 failed, 11 skipped in probe 50885838129 | 50784578930, re-measure 50820554146 (still red); probe 50885838129 |
| scripts/runnable-ref/upstream.test.ts | W50-T181 | harness | the fixture set core.fsmonitor to the hook's bare path; git runs that value as a shell command when it holds a shell metacharacter, a backslash is one, and sh ate the separators of the Windows path, so the CONTROL's `git status` never ran the hook (x1); the path is now one quoted shell word | fixed in 37ff566c (plan 50-05): 130 passed, 0 failed, 11 skipped in probe 50885838129 | 50784578930, re-measure 50820554146 (still red); probe 50885838129 |
| install/migrate-v3-rollback.test.ts | W50-T182 | harness | the R7 preload matched `staging + "/"`, and the product joins the staging path with `\\` on Windows (node:path resolve and sep, 4687c5c6) | fixed: 11 passed, 0 failed, 0 skipped in probe 50857143926 | 50786407374, re-measure 50817854200; probe 50857143926 |
| install/install.test.ts:14431 | W50-T183 | open | it.skip through the helper `ptyIt` when no script(1) form gives a pseudo-terminal (`PTY === undefined`; the forms run `sh`); 7 tests of `agent picker at a terminal (D-02)`; not seen by the static scan | open | 50771169541 (by name) |
| scripts/runnable-ref/recover.test.ts:885 | W50-T188 | platform | skipIf(CHMOD_SKIP !== null): hostCapabilityOrSkip("chmod 000 enforcement"); Windows has no POSIX mode bits (chmod sets only a read-only attribute), so a file this user cannot read cannot be made; was skipIf(RUNS_AS_ROOT), red on win32 | skip measured, `// W50-T188` at the site (c2c6ce99, plan 50-05); skipped by name in probe 50884405612 | re-measure 50820554146; probe 50884405612 |
| scripts/runnable-ref/recover.test.ts:897 | W50-T189 | platform | skipIf(CHMOD_SKIP !== null): hostCapabilityOrSkip("chmod 000 enforcement"); Windows has no POSIX mode bits, so a folder git cannot open cannot be made; was skipIf(RUNS_AS_ROOT), red on win32 | skip measured, `// W50-T189` at the site (c2c6ce99, plan 50-05); skipped by name in probe 50884405612 | re-measure 50820554146; probe 50884405612 |
| scripts/runnable-ref/claim.test.ts | W50-T190 | harness | GONE_PID was the pid of a child started and awaited; Windows hands a freed pid to a new process at once, so in round 15 of the adopt-and-sweep race an adopt or sweep child held it and the claim read `live` (x1, red in re-measure 50820554146 only, green in 50817854200 at the same runnable code). The product reads a reused pid as alive on purpose (claim.ts pidLiveness, the safe direction). GONE_PID is now 2147483644, a pid no platform assigns | fixed in 37ff566c (plan 50-05): 203 passed, 0 failed, 1 skipped in probe 50884405612 | re-measure 50820554146; probe 50884405612 |
| scripts/context-io.test.ts:19124 | W50-T191 | platform | skipIf(process.platform === "win32"): "isWithin and rootChainPresence on a root of `/` (plan 37-38, IN-13)". A root of `/` is the POSIX filesystem root; a win32 path has a drive root, and the drive-root form of the own-prefix rule runs in the isWithin case above it. Red on win32 before (W50-T032) | skipped on win32, `// W50-T191` at the site (GREEN 6c656d17, plan 50-06); skipped by name in probe 50899742524 | re-measure 50865812523; probe 50899742524 |
| scripts/claim.test.ts:845 | W50-T192 | platform | skipIf(process.platform === "win32"): "an unsafe name shows through cell(), and nothing under it is read". Windows refuses `\|` in a file name (Win32 file naming rules), so the folder `a\|b c` cannot exist there; no character cell() escapes is allowed in a Windows name. Red on win32 before (W50-T031, EINVAL) | skipped on win32, `// W50-T192` at the site (GREEN 6c656d17, plan 50-06); skipped by name in probe 50899742524 | re-measure 50865812523; probe 50899742524 |

## Windows-only skips by name

Read by plan 50-02 from the `ci` push run on `main` that the 50-01 push started, **50771169541**
(head 02112029, completed 2026-12-21: `test (windows-latest)` failure, `test (ubuntu-latest)`
success): the `vitest-report-windows-latest` artifact against `vitest-report-ubuntu-latest`, through
`50-probe-report.mjs --skipped-not-in`. **130 tests** are skipped on Windows and not on Ubuntu. Each
line names the test file, the vitest full name (describe titles and test title joined by spaces, as
the JSON report gives it) and the triage id of its skip-site row, mapped by source position at
02112029. 123 map to a row of the static scan; the 7 tests of `install/install.test.ts > agent
picker at a terminal (D-02)` are skipped through a helper the scan could not see (`const ptyIt =
PTY === undefined ? it.skip : it;`) and get the new skip-site row W50-T183. This plan changes no
skip site.

- install/agents-record.test.ts > MSG-1: every kept arm and every re-run remedy prints a command that, run, finishes the job R12: a recorded verify on a flag-less run (read-only .claude/agents) exits 3, keeps the marker, and the INCOMPLETE banner prints the flag-less command; undo the cause and run it: exit 0, the marker removed — W50-T049
- install/agents-record.test.ts > D-37 (34.1 review CR-05): no printed text offers deleting the marker, whatever the read R47 (D-37, a mode 000 marker followed as printed): install --claude --codex, the marker made unreadable; a flag-less uninstall exits 3, removes nothing, names the cause (EACCES), says fix by hand and never delete the marker, and offers no removal; with read permission restored by hand, the printed command run as printed removes the marker and both agents' skills, with no recorded path left — W50-T050
- install/agents-record.test.ts > D-31 (DI-07): a directory that cannot be removed, and the finishing command of a partial run R22: a recorded directory uninstall cannot remove (a read-only .agents) is named on a `left` line with its error and the by-hand remedy, on a partial (--codex) and a flag-less run — W50-T051
- install/agents-record.test.ts > D-31 (MSG-1, D-05): the finishing command of a partial run is never the flag-less one R32: a marker that cannot be rewritten on uninstall --codex (UNFINISHED empty): exit 3, the marker still records [claude, codex], the INCOMPLETE banner prints a command whose agent flags are exactly --codex; fixed and run, it removes Codex CLI's record and leaves Claude Code — W50-T052
- install/agents-record.test.ts > D-31 (MSG-1, D-05): the finishing command of a partial run is never the flag-less one R23: a held-entry verify on uninstall --codex (a read-only .agents/skills/grugops): exit 3, `agents` [claude, codex]; the kept line names SKILL.md, and it and the INCOMPLETE banner print a command whose agent flags are exactly --codex; fixed and run: SKILL.md gone, `agents` [claude] — W50-T053
- install/claude-version-doctor.test.ts > --check probes the Claude Code version when Claude Code is installed (plan 42-05, SKILL-05, D-25, D-27) tracer: a claude below the floor gives one advisory line, one at the floor gives one ok line, and the exit code does not move — W50-T054
- install/claude-version-doctor.test.ts > --check: version comparison and the cases the probe cannot read (plan 42-05, SKILL-05, D-27) versions compare as three integers: 2.1.1000 and 2.2.0 meet the floor, 1.9.999 is below it — W50-T055
- install/claude-version-doctor.test.ts > --check: version comparison and the cases the probe cannot read (plan 42-05, SKILL-05, D-27) a first line with no version number is not checked, and the exit code does not move — W50-T056
- install/claude-version-doctor.test.ts > --check: version comparison and the cases the probe cannot read (plan 42-05, SKILL-05, D-27) a claude that exits 3 is not checked, naming the exit status — W50-T057
- install/claude-version-doctor.test.ts > --check: version comparison and the cases the probe cannot read (plan 42-05, SKILL-05, D-27) a claude that does not finish within 5 seconds is not checked — W50-T058
- install/claude-version-doctor.test.ts > --check: version comparison and the cases the probe cannot read (plan 42-05, SKILL-05, D-27) only the parsed version digits reach the output: an ESC sequence after the version is not printed — W50-T059
- install/claude-version-doctor.test.ts > --check: version comparison and the cases the probe cannot read (plan 42-05, SKILL-05, D-27) without Claude Code installed no version line is printed and claude is never run — W50-T060
- install/claude-version-doctor.test.ts > --check never runs a `claude` planted in the target (review CR-01 of phase 42) a `.` entry on PATH: the planted claude is not run, and the line says relative entries are not searched — W50-T061
- install/claude-version-doctor.test.ts > --check never runs a `claude` planted in the target (review CR-01 of phase 42) an empty PATH entry (a leading delimiter) is not the current folder either — W50-T062
- install/claude-version-doctor.test.ts > --check never runs a `claude` planted in the target (review CR-01 of phase 42) the claude of an absolute PATH entry is run by its full path, from the home folder, never from the target — W50-T063
- install/install.test.ts > bounded runner and recovery tool on a host (BOUND-01, RECOV-02, RECOV-03) the installed run-bounded.js, off the scope route, reports a leftover with a handle, leaves it running, and --stop-left stops it (WR-09, D-25) — W50-T079
- install/install.test.ts > the closing notes name the settings file and its field reference (TIDY-01) an escape character in the kit home path is taken out of the line (win32 file names cannot hold one) — W50-T080
- install/installer-marker-retention.test.ts > WR-02: an uninstall that could not finish keeps the marker, and a re-run finishes (plan 33.1-39) the verifier's reproduction: chmod 555 .claude/agents → exit 3, a verify per adapter, the marker kept and rewritten to what is left; chmod 755 → the re-run removes every adapter and the marker, exit 0 — W50-T083
- install/installer-marker-retention.test.ts > WR-02: an uninstall that could not finish keeps the marker, and a re-run finishes (plan 33.1-39) a failed rewrite of the kept marker (the marker made read-only) is a verify that names the entries it still lists, exit 3, and the marker is unchanged — W50-T084
- install/installer-marker-retention.test.ts > WR-03: a Gemini settings file install created is reversed whole (plan 33.1-39) the file install created, only chmod'ed by the user: what install wrote is taken out and the file is kept with the user's mode (red-team L1 of plan 33.1-34) — W50-T085
- install/installer-prune.test.ts > prune removes only recorded, unchanged, prunable backups (plan 33.1-40 Task 2) a record that cannot be rewritten after the removals is a verify naming the entries it still lists, exit 3 — W50-T086
- install/installer-prune.test.ts > prune removes only recorded, unchanged, prunable backups (plan 33.1-40 Task 2) DI-17 (D-38): --prune-old-kit's printed command, followed under a conflicting kit home: under a non-default kit home K the INCOMPLETE banner's command states GRUGOPS_HOME=<K>, INSTALL_MODE and GRUGOPS_SRC, and run as printed once the cause is fixed it exits 0 against K and creates neither the conflicting kit home nor <HOME>/.grugops — W50-T087
- install/kit-route.test.ts > the closing line's reason is the cause launchOwned found (quick task 261019-i3g, review WR-09) case 1: a real run whose install record cannot be written: every launch file is created, and each closing line gives the no-ledger cause — W50-T089
- install/launcher.test.ts > the launcher's exit (D-08) a child killed by SIGTERM makes the launcher end by SIGTERM — W50-T090
- install/migrate-v3-hazards.test.ts > hazards of a real repository refuse --migrate before any write (plan 38-08, MIGRATE-04) a pre-v3 file whose name holds a control character is a pre-check refusal, printed without it — W50-T091
- install/migrate-v3-hazards.test.ts > hazards of a real repository refuse --migrate before any write (plan 38-08, MIGRATE-04) (H1) a link under the pre-v3 tickets directory, to a file outside the target, is a pre-check refusal naming the link — W50-T092
- install/migrate-v3-hazards.test.ts > hazards of a real repository refuse --migrate before any write (plan 38-08, MIGRATE-04) (H2) the pre-v3 root a link to a directory holding the fixture is a pre-check refusal naming it, nothing written — W50-T093
- install/migrate-v3-hazards.test.ts > hazards of a real repository refuse --migrate before any write (plan 38-08, MIGRATE-04) (H2b) the progress file a link to a file outside the target is a pre-check refusal naming it, never read through — W50-T094
- install/migrate-v3-hazards.test.ts > hazards of a real repository refuse --migrate before any write (plan 38-08, MIGRATE-04) (H2c) the context root a link to a directory outside the target is a pre-check refusal naming it — W50-T095
- install/migrate-v3-hazards.test.ts > hazards of a real repository refuse --migrate before any write (plan 38-08, MIGRATE-04) (H3) a FIFO under the pre-v3 root is a pre-check refusal naming it, and the run does not hang — W50-T096
- install/migrate-v3-hazards.test.ts > hazards of a real repository refuse --migrate before any write (plan 38-08, MIGRATE-04) (H9) a moved path past this platform's path limit is a pre-check refusal naming it and the limit — W50-T097
- install/migrate-v3-states.test.ts > the --migrate state machine (plan 38-07, MIGRATE-04) (S4) a link at the claimed directory is a pre-check refusal naming it, nothing written — W50-T098
- install/migrate-v3-states.test.ts > the --migrate state machine (plan 38-07, MIGRATE-04) (S6) an unreadable pre-v3 root (EACCES) is a pre-check refusal naming the path and the code, nothing written — W50-T099
- install/packed-install.test.ts > packed install (npm pack, then npx through the grugops bin) previews, installs twice, checks, updates, migrates, matches a checkout install, and uninstalls from an empty cache — W50-T100
- install/pre-v3-layout.test.ts > a plain install on the pre-v3 state layout refuses before any write (plan 36-12, D-05, LAYOUT-04) (d) an unreadable layout (EACCES on the pre-v3 root) refuses with exit 1, naming the path and the code, and writes nothing — W50-T101
- install/pre-v3-layout.test.ts > the other entry points on the pre-v3 state layout never fork state (plan 36-13, D-02, D-05, D-06, D-07, LAYOUT-04) (i) --migrate over an unreadable pre-v3 root (EACCES) is a pre-check refusal naming the path and the code, and writes nothing — W50-T102
- install/skills-doctor.test.ts > --check: a skill a Claude Code plugin installs is found through installed_plugins.json (plan 42-08, D-24) a manifest `skills` path that is a link out of the plugin is refused: `not checked`, never `found` — W50-T103
- install/skills-doctor.test.ts > --check: a skill a Claude Code plugin installs is found through installed_plugins.json (plan 42-08, D-24) a manifest `skills` path through a link that stays inside the plugin is followed and found — W50-T104
- install/skills-doctor.test.ts > --check prints no control or bidi character that a role file or the reader's stderr carries (review CR-02) the reader's stderr, naming a role file whose name holds ESC and BEL, is printed without them — W50-T105
- install/uninstall-removal.test.ts > B1/B2: a link install did not make, at every path uninstall removes by name (red-team of plan 33.1-27) the own-shape link put at every kit path, AGENTS.md and runnable of a copy install is left and counted (the record is the copy's bytes, plans 33.1-30 and 33.1-38) — W50-T106
- install/uninstall-removal.test.ts > B1/B2: a link install did not make, at every path uninstall removes by name (red-team of plan 33.1-27) the links a --symlink install made (recorded as link:<target> in their file entries) are removed and gone, real and DRY_RUN decide alike — W50-T106
- install/uninstall-removal.test.ts > install.js removals of a link (siblings of B1/B2, red-team of plan 33.1-27) --migrate over an old layout with a link to a directory and a dangling link at adapter paths: no throw, and 'unlinked' only for a path that is gone — W50-T108
- install/uninstall-removal.test.ts > install.js removals of a link (siblings of B1/B2, red-team of plan 33.1-27) --prune-old-kit with a dangling link named like a backup: 'removed' only when it is gone — W50-T108
- scripts/context-io.test.ts > readContext: an unreadable task directory throws, a missing task reads as no notes (plan 37-21, READ-1) a task directory at mode 000 throws; a task that does not exist returns [] — W50-T110
- scripts/context-io.test.ts > entryPresence `link`: what the path's own lstat showed (plan 37-37, IN-11) a link whose target sits in a mode-000 directory is unreadable with link true (EACCES) — W50-T111
- scripts/context-io.test.ts > entryPresence `link`: what the path's own lstat showed (plan 37-37, IN-11) an entry of a mode-0444 directory is unreadable with link false: its own lstat fails EACCES — W50-T112
- scripts/context-io.test.ts > readTaskNoteRefs: STRAY_CONTEXT_ENTRY_REMEDY on exactly the non-task refusals (plan 37-37, IN-11) an entry of a mode-0444 context root carries no remedy: its lstat failed, so it may be a task — W50-T113
- scripts/context-io.test.ts > readTaskNoteRefs: STRAY_CONTEXT_ENTRY_REMEDY on exactly the non-task refusals (plan 37-37, IN-11) a task whose notes directory is at mode 000 carries no remedy: it is a notes failure — W50-T114
- scripts/generate-role-adapters.test.ts > generate-role-adapters.js (SPAWN-01 adapter generator) refuses two roles whose adapter names differ only by case, naming both — W50-T115
- scripts/skill-twins-freshness.test.ts > skill-twins-freshness.js (D-64 Part B skill-twin drift gate) Case 5 (fail-closed, unreadable): a committed twin that cannot be READ is never treated as absent-and-therefore-fine — W50-T167
- scripts/trace-freshness.test.ts > trace-freshness — a render that could not run is never fresh a rendered tree whose .grugops/context is at mode 000: exit 1, could not run, no re-render remedy — W50-T168
- scripts/upstream-git.test.ts > upstreamGitManifestAt: the manifest at any commit (TRC-03, D-02, research Pattern 3 and Pitfall 3) manifest at: an entry that is not a regular file at that commit is UNKNOWN, named — W50-T169
- scripts/upstream-git.test.ts > upstream-git reads: the partial-clone guard, the subcommand set and the argument grammar (D-02, T-44-11, T-45-17) partial clone: under a git that reports 2.44, every new read is UNKNOWN and no cat-file, ls-tree or merge-base runs — W50-T170
- scripts/upstream-git.test.ts > upstream-git reads: the partial-clone guard, the subcommand set and the argument grammar (D-02, T-44-11, T-45-17) subcommands: the manifest and blob reads use only rev-parse, ls-tree, cat-file, config and version; only the ancestry read adds merge-base — W50-T171
- scripts/upstream-git.test.ts > upstream-git reads: the partial-clone guard, the subcommand set and the argument grammar (D-02, T-44-11, T-45-17) grammar: a commit or path outside its grammar is UNKNOWN and never reaches git — W50-T172
- scripts/validate.test.ts > citation (plan 45-08, TRC-03) two tickets citing refs at one commit read the manifest once — W50-T174
- scripts/runnable-ref/claim.test.ts > sweep (RUN-02, D-02, D-08, D-11) a stale subtask that cannot be read stops the sweep before anything moves, and leaves no lock — W50-T120
- scripts/runnable-ref/host-protection.test.ts > host-protection.js — WR-04: the D-12 output reaches a slow reader whole (plan 33.1-41) an exception during the run prints its one could-not-run line in full through a slow pipe and exits 2 (skipped on win32: no sh) — W50-T124
- scripts/runnable-ref/note.test.ts > --supersedes never retires a verdict or a governed finding (CR-02) the audit's route: a target at mode 000 is refused, and the finding stays once the mode is restored (T-41-64, D-39) — W50-T125
- scripts/runnable-ref/note.test.ts > a left-running report is an ordinary observation (49-16, D-25) the `left running:` line goes into an observation through note.js, reads back, and its handle stops the child through --stop-left — W50-T126
- scripts/runnable-ref/run-bounded.test.ts > the memory cap in a systemd user scope (BOUND-02, D-06, D-07) the first stderr line names the applied cap: 25% of total RAM as GiB with one decimal — W50-T127
- scripts/runnable-ref/run-bounded.test.ts > the memory cap in a systemd user scope (BOUND-02, D-06, D-07) --memory 64M on a command holding 512 MiB exits 123 with the named last line, and no unit is left — W50-T128
- scripts/runnable-ref/run-bounded.test.ts > the memory cap in a systemd user scope (BOUND-02, D-06, D-07) a command found but not executable is exit 126 inside the scope path, never systemd-run's own 1 — W50-T129
- scripts/runnable-ref/run-bounded.test.ts > left running off the scope route: reported with a handle, never stopped by the run (plan 49-15, D-25, WR-09) tracer: a child left in the command's group is named with a handle, still runs, and --check-left / --stop-left act on it — W50-T130
- scripts/runnable-ref/run-bounded.test.ts > left running off the scope route: reported with a handle, never stopped by the run (plan 49-15, D-25, WR-09) the command's own exit 3 passes through, with the same line before the last — W50-T131
- ~~scripts/runnable-ref/run-bounded.test.ts > left running off the scope route: reported with a handle, never stopped by the run (plan 49-15, D-25, WR-09) a child that ends by itself about 200 ms after the command gives no line~~ — W50-T132: no longer skipped on Windows (a33f17cf); passed in probe 50817852127
- ~~scripts/runnable-ref/run-bounded.test.ts > left running off the scope route: reported with a handle, never stopped by the run (plan 49-15, D-25, WR-09) a command that leaves nothing gives no line and takes no longer than before, within two seconds~~ — W50-T133: no longer skipped on Windows (a33f17cf); passed in probe 50817852127
- scripts/runnable-ref/run-bounded.test.ts > left running off the scope route: reported with a handle, never stopped by the run (plan 49-15, D-25, WR-09) six children: the line names five and says `and 1 more`, and --stop-left stops all six — W50-T134
- scripts/runnable-ref/run-bounded.test.ts > left running off the scope route: reported with a handle, never stopped by the run (plan 49-15, D-25, WR-09) a child whose name holds a control character is printed without it — W50-T135
- scripts/runnable-ref/run-bounded.test.ts > left running off the scope route: reported with a handle, never stopped by the run (plan 49-15, D-25, WR-09) the reviewer's `bash -c 'sleep 12 & echo started'` under --time 3: exit 0, the sleep named, and --stop-left stops it — W50-T136
- scripts/runnable-ref/run-bounded.test.ts > left running on the scope route: the unit is the handle (plan 49-15, D-25, IN-01) a leftover in the group and one started detached are both named with the unit as handle; --stop-left stops both and no unit is left — W50-T137
- scripts/runnable-ref/run-bounded.test.ts > left running on the scope route: the unit is the handle (plan 49-15, D-25, IN-01) --check-left after systemd ended the scope at its time limit prints nothing left, exits 0 and clears the failed unit — W50-T138
- scripts/runnable-ref/run-bounded.test.ts > left running on the scope route: the unit is the handle (plan 49-15, D-25, IN-01) a SIGTERM as soon as the first line appears ends with no unit of this run listed (IN-01) — W50-T139
- scripts/runnable-ref/run-bounded.test.ts > left running on the scope route: the unit is the handle (plan 49-15, D-25, IN-01) a run that leaves nothing ends with no unit of this run listed — W50-T140
- scripts/runnable-ref/run-bounded.test.ts > left running on the scope route: the unit is the handle (plan 49-15, D-25, IN-01) the time limit still kills the whole tree on the scope route, and no unit is left (D-01, IN-01) — W50-T141
- scripts/runnable-ref/run-bounded.test.ts > a forged or stale handle stops nothing (plan 49-15, D-25, T-49-69) the caller's own group is refused, and the process the handle names still runs — W50-T142
- scripts/runnable-ref/run-bounded.test.ts > a forged or stale handle stops nothing (plan 49-15, D-25, T-49-69) a group whose leader still runs is refused, and the leader still runs — W50-T143
- scripts/runnable-ref/run-bounded.test.ts > a forged or stale handle stops nothing (plan 49-15, D-25, T-49-69) witnesses that all ended, or a start time that differs, are refused, and the members still run — W50-T144
- scripts/runnable-ref/run-bounded.test.ts > a forged or stale handle stops nothing (plan 49-15, D-25, T-49-69) a scope handle whose run-bounded pid still runs is refused for --stop-left — W50-T145
- scripts/runnable-ref/run-bounded.test.ts > a termination signal to run-bounded stops the child's tree (D-07) the default route: SIGTERM kills the child and run-bounded exits 143 with the named last line — W50-T184
- scripts/runnable-ref/run-bounded.test.ts > a termination signal to run-bounded stops the child's tree (D-07) the no-scope route: SIGTERM kills the child and run-bounded exits 143 with the named last line — W50-T185
- install/opencode-permission.test.ts > OpenCode external_directory rule: every refusal is a note, writes nothing and records nothing (D-14 case (b)) (b) a GRUGOPS_HOME whose path holds `*`: a note with the rule to add by hand, opencode.json byte-identical, no entry, exit 0 — W50-T186
- install/opencode-permission.test.ts > OpenCode external_directory rule: every refusal is a note, writes nothing and records nothing (D-14 case (b)) (b) a GRUGOPS_HOME whose path holds `*` (DRY_RUN): a note with the rule to add by hand, opencode.json byte-identical, no entry, exit 0 — W50-T187
- scripts/runnable-ref/runnable-exit-contract.test.ts > EXIT-1: recover.js, an unexpected throw past every inner catch is exit 2, and no message denies a branch (plan 49-04, D-12) salvage, worktrees and worktrees remove: a worktree list git cannot give is exit 2 with one Error line and nothing on stdout — W50-T146
- scripts/runnable-ref/runnable-exit-contract.test.ts > run-bounded.js: an escaped throw is exit 125, and the limit codes match RUN_BOUNDED_EXIT (plan 49-01, D-07) the modes through the committed run-bounded.js: 125 for a malformed handle, 0 for an empty group, 1 for a refused one — W50-T147
- scripts/runnable-ref/state-check.test.ts > state-check.js — exit 2 is could-not-run, never paired with a pass line a board that is present and unreadable exits 2 naming it — W50-T148
- scripts/runnable-ref/state-check.test.ts > a state path name the state layout cannot hold is refused by name (plan 37-35) a ticket file whose name holds a backslash is one unmeasured finding naming it, exit 1 with the marker — W50-T150
- scripts/runnable-ref/state-check.test.ts > a state path name the state layout cannot hold is refused by name (plan 37-35) a trace-directory file whose name holds a backslash is exit 2 naming it, never the unexpected-throw backstop — W50-T150
- scripts/runnable-ref/upstream.test.ts > upstream.js — subcommands: the only git subcommands check spawns (plan 44-05, D-20, T-44-10) subcommands: a recording git first on PATH shows only rev-parse, ls-tree, cat-file, config and version after `-C <dir>` — W50-T156
- scripts/runnable-ref/upstream.test.ts > upstream.js — subcommands: read spawns only the git subcommands check uses (plan 44-06, D-20, T-44-10) subcommands: a recording git first on PATH shows read using only rev-parse, ls-tree, cat-file and config after `-C <dir>` — W50-T157
- scripts/runnable-ref/upstream.test.ts > upstream.js — partial clone guard: detection runs before any object read, on either key (plan 44-12, WR-01, T-44-11) partial clone guard: under a git that reports 2.44, a partial clone is refused before `^{commit}` is peeled, no ls-tree or cat-file runs, and nothing is fetched — W50-T158
- scripts/runnable-ref/upstream.test.ts > upstream.js — partial clone guard: detection runs before any object read, on either key (plan 44-12, WR-01, T-44-11) partial clone guard: a full repository marked only by `extensions.partialClone` is refused under a git that reports 2.44, and matches under the host git — W50-T159
- scripts/runnable-ref/upstream.test.ts > upstream.js — partial clone guard: detection runs before any object read, on either key (plan 44-12, WR-01, T-44-11) partial clone guard: a promisor key set to `false` is not a partial clone: under a git that reports 2.44 the source matches and the version is never asked — W50-T160
- scripts/runnable-ref/upstream.test.ts > upstream.js — git message: a git error never echoes a listed path (plan 44-12, T-44-38, UP-05) git message: `check` prints one `git ls-tree failed` line naming `<listed path>` at exit 2, and the path reaches neither stream — W50-T161
- scripts/runnable-ref/upstream.test.ts > upstream.js — git message: a git error never echoes a listed path (plan 44-12, T-44-38, UP-05) git message: `read design DEC-9` exits 2 with one `Error:` line naming `<listed path>`, and the path reaches neither stream — W50-T162
- scripts/runnable-ref/upstream.test.ts > upstream.js — requests: the carry list (plan 45-01, BR-04, D-12) (f) requests spawns no git and writes nothing: a recording git sees zero calls and the product digest is unchanged — W50-T163
- scripts/runnable-ref/upstream.test.ts > upstream.js — requests: the carry list (plan 45-01, BR-04, D-12) a folder that is a symbolic link exits 2 with nothing on stdout and one `Error: ` line, and a linked record is refused — W50-T164
- scripts/runnable-ref/upstream.test.ts > upstream.js — requests: the answer proposal after a pin move (plan 45-07, BR-05, D-10, D-11) [EDGE BR-05/adjacency] a carried request raised at the pin now prints neither line, and requests spawns no git — W50-T165
- scripts/runnable-ref/upstream.test.ts > upstream.js — requests: the answer proposal after a pin move (plan 45-07, BR-05, D-10, D-11) subcommands: a recording git shows only rev-parse, ls-tree, cat-file, config, version and merge-base after `-C <dir>` for requests — W50-T166
- install/install.test.ts > agent picker at a terminal (D-02) down, space, Enter into an empty target installs exactly the second registry agent, chosen at the prompt; the terminal is restored — W50-T183
- install/install.test.ts > agent picker at a terminal (D-02) a detected agent starts checked and labelled; Enter alone installs it — W50-T183
- install/install.test.ts > agent picker at a terminal (D-02) Ctrl-C at the list exits 1, says the list was cancelled, writes nothing, and restores the terminal — W50-T183
- install/install.test.ts > agent picker at a terminal (D-02) Enter with nothing checked exits 1 through the D-03 refusal, naming every agent flag, writes nothing, and restores the terminal — W50-T183
- install/install.test.ts > agent picker at a terminal (D-02) the agent list over a marker install cannot use (D-47, WR-41, WR-42): an empty confirm and Ctrl-C exit 3 with the never-remove verify and the install command with no agent flag; the second agent checked exits 3 and names it; each writes nothing and restores the terminal — W50-T183
- install/install.test.ts > agent picker at a terminal (D-02) a question after the list reads a typed line: raw mode is off again while the run continues — W50-T183
- install/install.test.ts > agent picker at a terminal (D-02) on an 80-column terminal the repaint moves up every screen line the wrapped header takes — W50-T183
- install/uninstall-removal.test.ts > B1/B2: a link install did not make, at every path uninstall removes by name (red-team of plan 33.1-27) link to an outside directory: no throw, every link left as it was and reported, never 'removed', and the preview decides as the real run does — W50-T106
- install/uninstall-removal.test.ts > B1/B2: a link install did not make, at every path uninstall removes by name (red-team of plan 33.1-27) dangling link: no throw, every link left as it was and reported, never 'removed', and the preview decides as the real run does — W50-T106
- install/uninstall-removal.test.ts > B1/B2: a link install did not make, at every path uninstall removes by name (red-team of plan 33.1-27) link loop: no throw, every link left as it was and reported, never 'removed', and the preview decides as the real run does — W50-T106
- install/uninstall-removal.test.ts > B1/B2: a link install did not make, at every path uninstall removes by name (red-team of plan 33.1-27) link to /dev/zero: no throw, every link left as it was and reported, never 'removed', and the preview decides as the real run does — W50-T106
- install/uninstall-removal.test.ts > B1/B2: a link install did not make, at every path uninstall removes by name (red-team of plan 33.1-27) link to /dev/tty: no throw, every link left as it was and reported, never 'removed', and the preview decides as the real run does — W50-T106
- install/uninstall-removal.test.ts > B1/B2: a link install did not make, at every path uninstall removes by name (red-team of plan 33.1-27) link to an outside FIFO: no throw, every link left as it was and reported, never 'removed', and the preview decides as the real run does — W50-T106
- install/uninstall-removal.test.ts > B1/B2: a link install did not make, at every path uninstall removes by name (red-team of plan 33.1-27) link to an outside regular file: no throw, every link left as it was and reported, never 'removed', and the preview decides as the real run does — W50-T106
- install/uninstall-removal.test.ts > B3: a link at the marker, or on the way to it, makes it unreadable (red-team of plan 33.1-27) a never-installed repository whose .grugops is a link into an installed one changes by zero bytes (real and DRY_RUN), and --check says the marker is unreadable — W50-T107
- install/uninstall-removal.test.ts > B3: a link at the marker, or on the way to it, makes it unreadable (red-team of plan 33.1-27) a never-installed repository whose .grugops/install.json is a link into an installed one changes by zero bytes (real and DRY_RUN), and --check says the marker is unreadable — W50-T107
- scripts/runnable-ref/host-protection.test.ts > host-protection.js — brief DC-3: a config candidate that is not a regular file is skipped, never read (plan 33.1-25) .grugops/factory.config.json holding a FIFO: the run finishes within 20 s, the file is untouched, and the name falls through — W50-T121
- scripts/runnable-ref/host-protection.test.ts > host-protection.js — brief DC-3: a config candidate that is not a regular file is skipped, never read (plan 33.1-25) .grugops/factory.config.json holding a symlink to a character device (/dev/zero): the run finishes within 20 s, the file is untouched, and the name falls through — W50-T121
- scripts/runnable-ref/host-protection.test.ts > host-protection.js — brief DC-3: a config candidate that is not a regular file is skipped, never read (plan 33.1-25) agent-factory/config/factory.config.json holding a FIFO: the run finishes within 20 s, the file is untouched, and the name falls through — W50-T121
- scripts/runnable-ref/host-protection.test.ts > host-protection.js — brief DC-3: a config candidate that is not a regular file is skipped, never read (plan 33.1-25) agent-factory/config/factory.config.json holding a symlink to a character device (/dev/zero): the run finishes within 20 s, the file is untouched, and the name falls through — W50-T121
- scripts/runnable-ref/host-protection.test.ts > host-protection.js — red-team 33.1-25 B2: a writer blocked on a FIFO at a config candidate stays blocked (DC-3) .grugops/factory.config.json is a FIFO with a writer blocked in open(): the check finishes, the name falls through, and the writer is still blocked — W50-T122
- scripts/runnable-ref/host-protection.test.ts > host-protection.js — red-team 33.1-25 B2: a writer blocked on a FIFO at a config candidate stays blocked (DC-3) agent-factory/config/factory.config.json is a FIFO with a writer blocked in open(): the check finishes, the name falls through, and the writer is still blocked — W50-T122
- scripts/runnable-ref/host-protection.test.ts > host-protection.js — WR-04: the D-12 output reaches a slow reader whole (plan 33.1-41) --json with 30 --branch flags through a reader that waits 2 s: every run delivers the byte count the same run writes to a file (skipped on win32: no sh) — W50-T123
- scripts/runnable-ref/state-check.test.ts > state-check.js — a host's rendered trace is fresh, checked with the renderer's own model (plan 37-09, D-01) CR-01: the notes directory at mode 000 is trace-not-compared naming the task, with and without the D-14 marker, never fresh — W50-T149
- scripts/runnable-ref/state-check.test.ts > state-check.js — a host's rendered trace is fresh, checked with the renderer's own model (plan 37-09, D-01) CR-01: the task directory at mode 000 is trace-not-compared naming the task, with and without the D-14 marker, never fresh — W50-T149
- scripts/runnable-ref/trace-render.test.ts > CR-02: an unreadable context root is could-not-run (exit 2), in both modes write: .grugops/context at mode 000 exits 2, empty stdout, a named EACCES line, no stack — W50-T151
- scripts/runnable-ref/trace-render.test.ts > CR-02: an unreadable context root is could-not-run (exit 2), in both modes --check: .grugops/context at mode 000 exits 2, empty stdout, a named EACCES line, no stack — W50-T151
- scripts/runnable-ref/trace-render.test.ts > CR-01: an incomplete read never removes a trace file the notes directory at mode 000: write exit 2 with nothing removed, --check exit 2, state-check trace-not-compared, never fresh — W50-T152
- scripts/runnable-ref/trace-render.test.ts > CR-01: an incomplete read never removes a trace file the notes directory at mode 000 without a layout marker: state-check warns trace-not-compared and never says fresh — W50-T153
- scripts/runnable-ref/trace-render.test.ts > CR-01: an incomplete read never removes a trace file the task directory at mode 000: write exit 2 with nothing removed, --check exit 2, state-check trace-not-compared, never fresh — W50-T152
- scripts/runnable-ref/trace-render.test.ts > CR-01: an incomplete read never removes a trace file the task directory at mode 000 without a layout marker: state-check warns trace-not-compared and never says fresh — W50-T153
- scripts/runnable-ref/trace-render.test.ts > IN-11: a stray context-root entry is named with its own remedy CONTROL .grugops/context: taskA's notes directory at mode 000 keeps the notes wording and carries no remedy — W50-T154
- scripts/runnable-ref/trace-render.test.ts > IN-11: a stray context-root entry is named with its own remedy CONTROL .grugops/context: a context root at mode 0444 (entries listed, their lstat EACCES) keeps the notes wording and carries no remedy — W50-T155
- scripts/runnable-ref/trace-render.test.ts > IN-11: a stray context-root entry is named with its own remedy CONTROL .grugops/archive/context: taskA's notes directory at mode 000 keeps the notes wording and carries no remedy — W50-T154
- scripts/runnable-ref/trace-render.test.ts > IN-11: a stray context-root entry is named with its own remedy CONTROL .grugops/archive/context: a context root at mode 0444 (entries listed, their lstat EACCES) keeps the notes wording and carries no remedy — W50-T155
- scripts/runnable-ref/recover.test.ts > salvage keeps or names every uncommitted change (CR-03, D-16, D-24, D-27; plan 49-09) a file this user cannot read is named, and the other edits are still salvaged (skipped as root) — W50-T188 (added by plan 50-05; skipped by name in probe 50884405612)
- scripts/runnable-ref/recover.test.ts > salvage keeps or names every uncommitted change (CR-03, D-16, D-24, D-27; plan 49-09) a folder git cannot open is named (skipped as root) — W50-T189 (added by plan 50-05; skipped by name in probe 50884405612)
- scripts/claim.test.ts > claim.js — a claim directory with no usable record (plan 41-10, WR-04) an unsafe name shows through cell(), and nothing under it is read — W50-T192 (added by plan 50-06; skipped by name in probe 50899742524)
- scripts/context-io.test.ts > rootChainPresence: the root-chain owner (plan 37-33, D-20) isWithin and rootChainPresence on a root of `/` (plan 37-38, IN-13): the root is its own prefix, and a real directory under it is present with no doubled separator — W50-T191 (added by plan 50-06; skipped by name in probe 50899742524)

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

- **8.3 behavior of `realpathSync.native`:** it expands `RUNNER~1` to `runneradmin` on
  `windows-latest`, and the JS `realpathSync` does not (plan 50-02). Evidence: in probe run
  **50784578930** (ref `win/50-paths`, head bf00b389) `upstreamGitOpen`, which now compares the
  native real path of a source under `C:\Users\RUNNER~1\AppData\Local\Temp` with git's long-name
  top-level, opens every source: `scripts/validate.test.ts` 318 passed and
  `scripts/runnable-ref/upstream.test.ts` shows no `is not the top of a git checkout`. In probe run
  **50786377128** (head 22f2e519) `scripts/context-io.test.ts > realPathNative ...` (both cases),
  the junction cases of `scripts/upstream-git.test.ts`, and the good-source case, which expects
  `realpathSync.native(dir)` where the mkdtemp path is spelled with `RUNNER~1`, passed by name.
  Failure messages in the same reports still print the test's own `C:\Users\RUNNER~1\...`
  spelling, so the short name is what `os.tmpdir()` gives.
- **WIN-04 interim result (the 45-06 graft case):** `scripts/upstream-git.test.ts >
  upstreamGitDescends: ancestry through the one launcher (D-11, research Pattern 5) > descends: a
  .git/info/grafts file cutting the parent still gives descendant; plain git is fooled` ran
  unskipped and **passed** by name on `windows-latest` in probe run **50784578930** (head
  bf00b389), and again in probe run **50786377128** (head 22f2e519). It failed before only through
  C2. This is interim evidence; the counting evidence is the green `ci` push run on `main`
  (plan 50-12), recorded against 45-UAT test 5.
- **C1 and C2 on windows-latest (plan 50-02):** after the fixes, no failure in probe runs
  50784578930, 50786377128 and 50786407374 carries `is not the top of a git checkout`, and
  `is not below the repository root` appears only in the three cases that run the released
  v3.0.0 state-check (W50-T175, W50-T176), which carries C1 and cannot change. Every red left in
  the probed files was already red by name in the start run 50643252681; none is new.
  After those three cases assert the v3.0.0 C1 stop on win32 (29bb9ff4; decided by the named
  human at the 50-02 checkpoint, option assert-v300-c1), probe run **50805188863** (head 29bb9ff4) passes
  Task 3's check: the six named files are present, neither signature is in any failure message,
  and the graft case passed by name. The check reads failure messages only, so the expected C1
  line in a passing assertion does not match it; the check was not changed.
- **Research Open Question 5, the undeterminable home on Windows (plan 50-06):** answered on
  `windows-latest` in diag probe **50896881288** (ref `win/50-scripts-diag`, head 266b70a7, a scratch
  test that is not on `main`), which ran `node -e "os.homedir()"` under each env. With `HOME=/nonexistent`
  alone, os.homedir() answered `C:\Users\runneradmin`, the runner profile: that is why the three
  undeterminable-home cases were red. With `HOME` and `USERPROFILE` both `/nonexistent`, it answered
  `/nonexistent`, which resolves to `D:\nonexistent` and does not exist, so the home is undeterminable.
  With both blank, os.homedir() threw `ERR_SYSTEM_ERROR`, which namedHomeDirectory also reads as no home.
  With both deleted, it fell back to the profile directory. So the cases need no skip: they set
  USERPROFILE beside HOME, and a PREMISE reads the child's os.homedir() and USERPROFILE. All three
  passed by name in probe **50899742524** (ref `win/50-scripts`, head 6c656d17).
- **The board watch on Windows (W50-T029):** the same diag probe armed `fs.watch` on each watched
  directory of a copied fixture. Arming the watches on `memory-bank/plans/tickets` and
  `memory-bank/plans/archive` gave the `memory-bank/plans` watch a `change tickets` and a `change
  archive` event; Linux reports neither. That is what spent the once-per-process test seam.
- **The pi-subagents reds** (C3, 18 tests in `install/install.test.ts` and
  `install/host-entries.test.ts`): whether `USERPROFILE` beside `HOME` is the whole fix. Filled by
  plan 50-04.
- **The PowerShell time-limit flag:** superseded by `run-bounded.js`, so no PowerShell form is
  needed and none was probed. Its Windows time limit and tree kill were observed passing on
  `windows-latest` in ci run **50643252681** and, by name, in probe runs **50815650897** (head
  38a714f1) and **50817852127** (head a33f17cf): `--time 2 on a command that never ends exits 124`,
  `a grandchild the command started is gone after the stop`, and the empty-PATH `--time 2` case
  (2126 ms, the command's pid gone; 7072 ms before taskkill was started by its absolute path).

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
- Plan 50-03 (2026-12-21), D-07: the two run-bounded `SIGTERM kills the child` cases skip on
  win32 (W50-T184, W50-T185) with the residual recorded in the run-bounded.ts header, in
  `docs/usage.md` and in `.planning/todos/pending/windows-run-bounded-external-stop.md`. Decided by
  the named human at the 50-03 checkpoint, option option-a, chosen in the dialog as "option-a:
  skip + record (Recommended)", with the residual wording unchanged. Option-b, a Windows watchdog
  that stops the command's tree after an outside stop of run-bounded, is the candidate fix named
  in that todo.
