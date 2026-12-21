---
phase: 50-windows-ci-green
plan: 04
subsystem: tooling
tags: [windows, installer, harness, userprofile, path-spelling, cpsync, vitest, triage]
status: complete

requires:
  - phase: 50-02
    provides: "the probe loop on win/50-* branches, 50-probe-report.mjs, the C1 relBelowRoot fix and the seeded install rows"
  - phase: 50-03
    provides: "the win/50-bounded re-measure ci run 50817854200 (Task 1 precondition)"
provides:
  - "C3: spawnBin and runPrintedCommand give the child the scratch home as USERPROFILE beside HOME, as do the hand-built child environments; a host-entries test pins it"
  - "uninstall.ts COMMAND_TARGET: every printed command states its target in canonicalPathSpelling, as install.ts does"
  - "user-file.ts: pathLimitProblem splits a Windows path on \\ and / (path flavor parameter); readUserFile answers ENOTDIR for a path under a regular file on Windows too"
  - "install.ts copyKit: the kit cpSync runs Node's JS directory walk, so a kit home with a non-ASCII letter copies on Windows"
  - "support helpers printedTarget and an exported insideCheckout; printed commands read word by word in the tests"
  - "every install file with a red is green on windows-latest: probes 50865809597 (install-1) and 50857143926 (install-2)"
affects: [50-05, 50-06, 50-07, 50-08, 50-12, windows-ci, installer]

tech-stack:
  added: []
  patterns:
    - "expected printed paths are spelled with the installer's own functions (printedTarget, pathText, realTargetPath) or node:path, never by rewriting the value under test (D-15)"
    - "a premise about a run's working directory asks insideCheckout, not relative(...).startsWith('..'), which is false across drives"
    - "a printed command is checked word by word (shellWords / printedInvocation), so a quoted Windows word matches"

key-files:
  created:
    - .planning/phases/50-windows-ci-green/deferred-items.md
  modified:
    - install/installer-paths.test-support.ts
    - install/user-file.ts
    - install/user-file.js
    - install/uninstall.ts
    - install/uninstall.js
    - install/install.ts
    - install/install.js
    - install/host-entries.test.ts
    - install/kit-plan-limits.test.ts
    - install/agents-record.test.ts
    - install/install.test.ts
    - install/kit-route.test.ts
    - install/target-rules.test.ts
    - install/opencode-permission.test.ts
    - install/message-references.test.ts
    - install/closing-claims.test.ts
    - install/launcher.test.ts
    - install/npx-mode.test.ts
    - install/installer-kit-home.test.ts
    - install/installer-never-installed.test.ts
    - install/installer-prune.test.ts
    - install/ledger.test.ts
    - install/marker-binding.test.ts
    - install/migrate-v3-context.test.ts
    - install/migrate-v3-rollback.test.ts
    - install/record-truth.test.ts
    - install/uninstall-removal.test.ts
    - .planning/phases/50-windows-ci-green/50-TRIAGE.md

key-decisions:
  - "uninstall.ts states its printed target in canonicalPathSpelling (COMMAND_TARGET), the spelling host-tools.ts agentCommand asks of its caller: the doctor and the uninstaller printed two texts for one command on Windows (R39). Fixed in the product, not by loosening the test"
  - "The kit cpSync in copyKit takes a copy-everything filter, so Node 22 uses its JS directory walk. Node 22.24.0's C++ CpSyncCopyDir passes the UTF-8 destination to std::filesystem as a narrow string, which Windows reads in the ANSI code page"
  - "The H0-H3 hand-written commands quote their path words, as the builder does. shellWords stays POSIX, because it checks the product's own quoting (a deviation from the plan's 'fix the scanner' wording)"
  - "The kit-home-holding-* arm of opencode-permission skips on win32 (W50-T186, W50-T187). Windows cannot make that file name; this is a platform skip, not a product residual"

requirements-completed: [WIN-01]

duration: 197min
completed: 2026-12-21

actuals:
  tokens: 42735   # chars/4 over the realized diff fadc394e..21acd316 (170940 chars, 28 files)
  tasks: 3
  commits: 7
plan_head_before: fadc394ee3ae0a2d98ba0b80926e761941dca5eb
plan_head_after: 21acd31613d23f1fc3ce0ad23ee39e3ad89be5bd
---

# Phase 50 Plan 04: Install reds green on windows-latest Summary

All 167 install reds of the re-measure are fixed at their cause, with no new product skip:
- the scratch home is now also USERPROFILE;
- printed commands use one target spelling;
- three product fixes for Windows: path-limit splitting, ENOTDIR reads, and the non-ASCII kit copy;
- harness expectations are spelled with the installer's own path functions.

Every install file with a red passes on windows-latest.

## Performance

- **Duration:** about 197 min (15:21Z to 18:38Z), most of it waiting on the ci re-measure and the probes.
- **Started:** 2026-12-21T15:21:35Z
- **Completed:** 2026-12-21T18:38Z
- **Tasks:** 3
- **Files modified:** 28

## Accomplishments

- **Task 1 (C3).** spawnBin and runPrintedCommand set USERPROFILE to the scratch home, and so does every hand-built child environment. Node's os.homedir() reads USERPROFILE on Windows. The new host-entries test proves the child sees the scratch home. The re-measure run 50817854200 (win/50-bounded, a33f17cf) had 167 install reds, the same set by test name as 50805191222. That run id is now on every install row, and the six rows 50-02 fixed say "fixed by 50-02" with their counts.
- **Task 2 (causes).** Product fixes, each with its rebuilt .js:
  - `pathLimitProblem` read a canonical Windows path as one component over NAME_MAX. It now splits on `\` and `/`.
  - `readUserFile` answered "absent" on Windows for a path under a regular file. It now answers ENOTDIR there too.

  Harness fixes:
  - `printedTarget` gives the expected target of a printed command.
  - `insideCheckout` (exported) gives the cwd premise.
  - printed commands are read word by word.
  - `realTargetPath` is used where git answers long names and realpathSync keeps 8.3 short names.
  - the H0-H3 path words are quoted.
  - the R7 preload matches the staging path by node:path.
- **Task 3 (probe loop).** Round 1 (50848577238, 50848602735) left 9 reds, and they led to two more product fixes:
  - uninstall.ts COMMAND_TARGET.
  - the copyKit cpSync filter, which stops Node 22's C++ directory copy.

  Round 2 left one harness red (R39's marker target), fixed in 344f36a6. The final probes are 50865809597 (install-1, 344f36a6) and 50857143926 (install-2, 07c5a49b). Both show 0 failed in every install file they ran.

## Task Commits

1. **Task 1 RED:** `a333897c` (test) - the harness-home test, failing on the missing USERPROFILE
2. **Task 1 GREEN:** `83526ceb` (fix) - USERPROFILE in every spawn path; re-measure 50817854200 on the triage rows
3. **Task 2 RED:** `edcda8b4` (test) - pathLimitProblem under the win32 path flavor
4. **Task 2 GREEN:** `4687c5c6` (fix) - the two user-file.ts product fixes and the harness fixes
5. **Task 3 iteration:** `07c5a49b` (fix) - COMMAND_TARGET and the copyKit filter after probe round 1
6. **Task 3 iteration:** `344f36a6` (fix) - R39 after probe round 2
7. **Task 3 record:** `21acd316` (docs) - kind, cluster, outcome and the passing probe ids on every install row; W50-T186, W50-T187

## TDD Gate Compliance

| Task | RED | GREEN | RED evidence |
|---|---|---|---|
| 1 | a333897c | 83526ceb | `RED_EVIDENCE_OK` (`.gsd/tdd-evidence/50-04/task1-red-53.json`, `task1-red-54.json`) |
| 2 | edcda8b4 | 4687c5c6 | `RED_EVIDENCE_OK` (`.gsd/tdd-evidence/50-04/task2-red.json`) |

- **Task 1:** both target tests failed only on the USERPROFILE assertion: `expected null` (spawnBin) and `expected undefined` (runPrintedCommand). The homedir assertion passes on Linux either way. It was not a load or syntax fault.
- **Task 2:** the target failed on its first planned assertion: `backslash spelling: expected 'has a component of 404 bytes…' to be null`. That run was against HEAD's user-file.js, which put in place of the edited one for that run alone. It was not a load fault.
- The other Task 2 and Task 3 fixes are Windows-only. Their RED is the Windows red named by test in re-measure 50817854200 or in the round-1 and round-2 probes, because on Linux the native and canonical spellings are the same string. This applies to readUserFile ENOTDIR, COMMAND_TARGET and the copyKit filter.
- No REFACTOR commit was needed.

## Files Created/Modified

- `install/installer-paths.test-support.ts` - USERPROFILE in spawnBin/runPrintedCommand, the home/userProfile premise, printedTarget, exported insideCheckout over realPathThroughExisting
- `install/user-file.ts` / `.js` - pathLimitProblem path flavor and two-separator split; readUserFile nonDirectoryOnTheWay
- `install/uninstall.ts` / `.js` - COMMAND_TARGET in every agentCommand; canonical subfolder command
- `install/install.ts` / `.js` - copyKit cpSync filter; canonical subfolder commands
- `install/*.test.ts` (the 19 files above) - expected-side spellings, word-by-word command checks, the W50-T186/T187 skip
- `.planning/phases/50-windows-ci-green/50-TRIAGE.md` - re-measure and probe ids, kind, cluster and outcome on every install row; two skip rows
- `.planning/phases/50-windows-ci-green/deferred-items.md` - the two remaining unfiltered recursive cpSync calls

## Decisions Made

See `key-decisions` in the frontmatter. None needed a human: the plan named no D-07 stop, and the only skip added is a platform skip, because Windows cannot make a file name that holds `*`.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 3 - Blocking] USERPROFILE added in four files outside Task 1's list**
- **Found during:** Task 1
- **Issue:** ledger, migrate-v3-rollback, record-truth and install.test build child environments by hand with HOME only. This is the same C3 fault.
- **Fix:** `USERPROFILE` beside `HOME` at each site (install.test's gitHome, a git config home, left as is)
- **Commit:** 83526ceb

**2. [Rule 1 - Bug] The scanner was kept POSIX; the hand-written texts were quoted instead**
- **Found during:** Task 2
- **Issue:** the plan said to fix the printedCommand scanner so it reads Windows absolute script words. The words it could not read were the tests' own unquoted hand-written paths, which a POSIX shell would mangle too. The product quotes every such word (host-tools.ts shellWord).
- **Fix:** the H0-H3 texts quote their path words with a test-local `sh()`. shellWords still checks the product's POSIX quoting.
- **Commit:** 4687c5c6

**3. [Rule 1 - Bug, product] uninstall printed the native target**
- **Found during:** Task 3, probe round 1 (R27, R39, M6)
- **Fix:** COMMAND_TARGET; the expected uninstall-printed commands use printedTarget (renamed from installTarget)
- **Commit:** 07c5a49b

**4. [Rule 1 - Bug, product] A non-ASCII kit home failed on Windows (ENOENT on the kit move)**
- **Found during:** Task 3, probe round 1 (install.test "a kit home path with a space and letters outside ASCII")
- **Cause:** read in the Node v22.24.0 source. `lib/internal/fs/cp/cp-sync.js` copyDir takes the C++ `cpSyncCopyDir` path when no filter is given. `src/node_file.cc` CpSyncCopyDir calls `std::filesystem::create_directories(*dest)` on the narrow UTF-8 string, while CpSyncCheckPaths converts with CP_UTF8.
- **Fix:** `filter: () => true` on the copyKit cpSync. The fs census count is unchanged.
- **Commit:** 07c5a49b

**5. [Rule 1 - Bug] insideCheckout threw on a removed scratch directory**
- **Found during:** Task 2, local run (runPrintedCommand removes its cwd before the premise is asked)
- **Fix:** realPathThroughExisting instead of realpathSync
- **Commit:** 4687c5c6

---

**Total deviations:** 5 auto-fixed (2 product bugs found by the probes, 3 harness).
**Impact on plan:** scope stayed within the install reds. Two product modules beyond user-file.ts changed: uninstall.ts and install.ts, each rebuilt.

## Issues Encountered

- The Task 1 precondition (ci run 50817854200 on win/50-bounded) was in progress at the start. No Task 1 commit was made until it printed `completed`. Its Windows install reds equal 50805191222's by test name.
- `git diff f56198bc..HEAD -- install/` adds no `.replace(/\\/g` or `.replaceAll("\\"` (checked).

## Deferred Issues

- Two recursive cpSync calls with no filter remain: install.ts renderAdaptersInMirror and scripts/adapters-freshness.ts. They have the same Node 22 Windows non-ASCII fault, but no test is red. They are recorded in `deferred-items.md`, and the effect on a live Windows host is `UNKNOWN - verify`.

## Verification

- Local (Linux, TMPDIR on /var/tmp, one vitest at a time):
  - build and typecheck: 0.
  - Task 1 set: 2006 passed.
  - Task 2 set: 417, 783 and 1232 passed after the fixes.
  - censuses: 67 passed.
- `node 50-probe-report.mjs --files install/agents-record.test.ts,install/opencode-permission.test.ts,install/target-rules.test.ts,install/kit-route.test.ts,install/install.test.ts,install/host-entries.test.ts .tmp-build/w50/install-1/vitest-report.json .tmp-build/w50/install-2/vitest-report.json`: exit 0, 0 failed in every file.
- `git ls-remote --heads origin 'win/50-*'`: win/50-bounded, win/50-install, win/50-paths only.

## User Setup Required

None.

## Next Phase Readiness

- The install file rows are green on windows-latest. The skip-site rows W50-T049 upward stay with plans 50-07 and 50-08.
- The proof that the Windows leg is green is still the `ci` push run on `main` (D-11).

## Self-Check: PASSED

- 50-04-SUMMARY.md, deferred-items.md and every key file listed exist.
- Commits a333897c, 83526ceb, edcda8b4, 4687c5c6, 07c5a49b, 344f36a6 and 21acd316 are ancestors of HEAD.
