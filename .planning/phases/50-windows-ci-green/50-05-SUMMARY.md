---
phase: 50-windows-ci-green
plan: 05
subsystem: tooling
tags: [windows, runnables, recover, realpath, 8.3, userprofile, harness, vitest, triage]
status: complete

requires:
  - phase: 50-02
    provides: "realPathNative in scripts/context-io.ts, relBelowRoot, the probe loop and 50-probe-report.mjs"
  - phase: 50-04
    provides: "the USERPROFILE/C3 pattern and the per-row rules"
provides:
  - "C4 in the product: recover compares a worktree folder, git's worktree list and git's top-level through realPathNative on both sides (embedded on the recover row of EMBED_SPECS)"
  - "recover's lstatOrNull answers ENOTDIR for a path below a regular file on Windows too (WR-02)"
  - "C3 in the runnable tests: USERPROFILE beside HOME in fixtureEnv, note-read-sites and runnable-exit-contract"
  - "harness fixes for read-sites (EPERM rename onto a directory, host-path naming), state-check, upstream (native compares, quoted fsmonitor hook) and claim (a pid no platform assigns)"
  - "every scripts/runnable-ref file red in the re-measure passes on windows-latest: probes 50884405612 and 50885838129"
affects: [50-06, 50-10, 50-12, windows-ci, runnables]

actuals:
  tokens: 21753   # chars/4 over the realized diff d62da50d..8086ef92 (87013 chars, 27 files; most of it regenerated regions and stamps)
  tasks: 3
  commits: 5
plan_head_before: d62da50dd3d2f37207d6bdc37f0c726b38dcb1e4
plan_head_after: 8086ef92a8b4c2dbb3897a1f0ac1ae642575d586

tech-stack:
  added: []
  patterns:
    - "a Windows real-path behavior is modeled on Linux with a --import preload that makes the JS realpathSync keep a link's spelling while .native resolves it"
    - "an existing hidden file (a Git for Windows worktree .git) is overwritten with truncate plus the r+ flag, never w"
    - "a dead pid in a test is one no platform assigns (2147483644), not a freed one Windows reuses at once"

key-files:
  created:
    - .planning/phases/50-windows-ci-green/50-05-SUMMARY.md
  modified:
    - scripts/generate-runnable-embeds.ts
    - scripts/generate-runnable-embeds.js
    - scripts/runnable-ref/recover.ts
    - scripts/runnable-ref/recover.js
    - scripts/runnable-ref/recover.test.ts
    - scripts/runnable-ref/note-read-sites.test.ts
    - scripts/runnable-ref/runnable-exit-contract.test.ts
    - scripts/runnable-ref/upstream.test.ts
    - scripts/runnable-ref/upstream-fixture.test-support.ts
    - scripts/runnable-ref/read-sites.test.ts
    - scripts/runnable-ref/state-check.test.ts
    - scripts/runnable-ref/claim.test.ts
    - .planning/phases/50-windows-ci-green/50-TRIAGE.md

key-decisions:
  - "The generator accepted the new scripts/context-io.ts authority on the recover row (realPathNative reaches only node:fs), so no realpathSync.native fallback was needed"
  - "The re-measure is main ci run 50820554146 (fadc394e), not a win/50-install run: that branch's latest ci run was still in progress, and no scripts/ file changed between fadc394e and the plan's start"
  - "The two mode-0 salvage cases skip by the measured chmod 000 capability (W50-T188, W50-T189): platform, Windows has no POSIX mode bits"
  - "A refusal that names a notes directory by its absolute host path is the same product on both platforms; the read-sites expectation accepts the position by its repository-relative path or by its path below the root as node:path joins it (W50-T178)"

requirements-completed: [WIN-01]

coverage:
  - id: D1
    description: "recover's real-path compares cannot be split by a short spelling of the checkout (C4, product)"
    requirement: WIN-01
    verification:
      - kind: integration
        ref: "scripts/runnable-ref/recover.test.ts#an 8.3 short spelling cannot split recover's real-path compares"
        status: pass
      - kind: integration
        ref: "windows-probe 50884405612: scripts/runnable-ref/recover.test.ts 119 passed, 0 failed, 2 skipped"
        status: pass
    human_judgment: false
  - id: D2
    description: "runnable test homes reach a spawned node as os.homedir() and USERPROFILE (C3)"
    requirement: WIN-01
    verification:
      - kind: integration
        ref: "scripts/runnable-ref/upstream.test.ts#the fixture home is the spawned child's home on every platform"
        status: pass
      - kind: integration
        ref: "scripts/runnable-ref/note-read-sites.test.ts#the home modes give the spawned runnable the fixture home on every platform"
        status: pass
    human_judgment: false
  - id: D3
    description: "every scripts/runnable-ref file red in the re-measure passes on windows-latest"
    requirement: WIN-01
    verification:
      - kind: other
        ref: "node 50-probe-report.mjs --files <seven runnable-ref files> .tmp-build/w50/runnables-1/vitest-report.json .tmp-build/w50/runnables-2/vitest-report.json (exit 0)"
        status: pass
    human_judgment: false

duration: 34min
completed: 2026-12-21
---

# Phase 50 Plan 05: Runnable-ref reds green on windows-latest Summary

**All 70 scripts/runnable-ref reds of the re-measure are fixed at their cause, with two platform skips for mode-0 cases.** The work was:
- recover compares through the native real path in the product (C4), and refuses a worktree below a regular file by name on Windows too;
- the runnable test homes carry USERPROFILE (C3);
- six harness causes were fixed, each named in 50-TRIAGE.md.

Every runnable-ref file passes on windows-latest in two probe runs.

## Performance

- **Duration:** about 34 min (19:27Z to 20:01Z)
- **Started:** 2026-12-21T19:27:40Z
- **Completed:** 2026-12-21T20:01:23Z
- **Tasks:** 3
- **Files modified:** 27 (12 edited by hand, the rest regenerated or built)

## Accomplishments

- **Re-measure.** Main ci run 50820554146 (fadc394e) shows 70 runnable-ref reds in six files: read-sites 42, note-read-sites 15, recover 7, upstream 3, state-check 2 and claim 1. Its run id is on every runnable-ref row that was red there. Rows that went green through 50-02 and 50-03 got the run id with "0 failed".
- **Task 1 (recover).**
  - Product, C4: snapshotFacts, realPathOfMissing, agentWorktrees and ownCheckoutProblem now canonicalize both sides of each compare with realPathNative. That function is embedded from scripts/context-io.ts through a new authority on the recover row. All eight runnable regions were regenerated, so RUNNABLE_SET_STAMP moved in each.
  - Product, WR-02: lstatOrNull throws ENOTDIR for a path below a regular file. Windows answers ENOENT there, so the worktree read as `gone`.
  - Harness: the expected sides use realpathSync.native (x2).
  - Harness: the two `EPERM` rows were not renames. They were `open` with the `w` flag on a worktree `.git` file that Git for Windows marks hidden. The file is now truncated and written with `r+`. No handle was open.
  - Platform: the mode-0 cases skip by the measured capability, W50-T188 and W50-T189.
- **Task 2 (C3 and the rest).**
  - USERPROFILE is set, emptied or deleted beside HOME at every HOME site in the four files.
  - read-sites: the empty mkdtemp target is removed before the rename (W50-T177). Windows cannot rename onto an existing directory. The refusal naming is spelled by node:path (W50-T178).
  - state-check: the expected path uses `join` (W50-T179).
  - upstream: the PREMISE and the CONTROL compare native real paths (W50-T180). core.fsmonitor holds the hook path as one quoted shell word (W50-T181): git ran the bare backslash path through sh, which ate the separators.
  - claim: GONE_PID is 2147483644 (W50-T190). Windows reused the freed child pid during the 20-round race.
- **Task 3.** Probe 50884405612 covered recover, note-read-sites, runnable-exit-contract and claim. Probe 50885838129 covered read-sites, upstream and state-check. Both ran at 37ff566c on win/50-runnables, with 0 failed in every file. The only tests that skip on Windows and did not skip in the re-measure are W50-T188 and W50-T189, and both are triaged.

## Task Commits

1. **Task 1 RED:** `89f21cb3` (test): the short-spelling listing must equal the long one
2. **Task 1 GREEN:** `c2c6ce99` (fix): realPathNative on the recover row, the native compares, lstatOrNull ENOTDIR, and the recover harness and skip rows
3. **Task 2 RED:** `b071c268` (test): the fixture homes must reach a spawned node as USERPROFILE and os.homedir()
4. **Task 2 GREEN:** `37ff566c` (fix): USERPROFILE beside HOME, and the read-sites, state-check, upstream and claim causes
5. **Task 3 record:** `8086ef92` (docs): probe ids and fix commits on every runnable-ref row

## TDD Gate Compliance

| Task | RED | GREEN | RED evidence |
|---|---|---|---|
| 1 | 89f21cb3 | c2c6ce99 | `RED_EVIDENCE_OK` (`.gsd/tdd-evidence/50-05/task1-red.json`) |
| 2 | b071c268 | 37ff566c | `RED_EVIDENCE_OK` (`task2-red-upstream.json`, `task2-red-note.json`) |

- **Task 1:** the target ran, and every PREMISE passed: git lists the worktree by the short spelling, and both spellings are one folder. It then failed on the outcome compare. The actual output was `no agent worktrees under .claude/worktrees`, and the expected line was `1 .claude/worktrees/t1-retry-1 agent-t1-retry-1 removable`. This is the planned assertion, not a load or fixture fault.
- **Task 2:** the targets failed on their first assertion: `USERPROFILE is the fixture home: expected null`. The homedir assertion passes on Linux either way.
- These changes have no Linux-reproducible RED: lstatOrNull ENOTDIR, the EPERM rename, the hidden `.git` write, the fsmonitor quoting and the claim pid. Their RED is the Windows red named by test in re-measure 50820554146, and their GREEN is the probe.
- No REFACTOR commit.

## Files Created/Modified

- `scripts/generate-runnable-embeds.ts` / `.js`: the context-io authority on the recover row, with a dated entry
- `scripts/runnable-ref/recover.ts` / `.js`: the native compares, lstatOrNull with fileOnTheWay, the regenerated region
- `scripts/runnable-ref/{claim,note,run-bounded,state-check,state-roll,trace-render,upstream}.ts` / `.js`: regenerated only (RUNNABLE_SET_STAMP)
- `scripts/runnable-ref/recover.test.ts`: the C4 test and its preload, native expected sides, overwriteGitFile, CHMOD_SKIP
- `scripts/runnable-ref/upstream-fixture.test-support.ts`: USERPROFILE in fixtureEnv, the quoted fsmonitor hook
- `scripts/runnable-ref/{note-read-sites,runnable-exit-contract,upstream,read-sites,state-check,claim}.test.ts`: the per-site fixes above
- `.planning/phases/50-windows-ci-green/50-TRIAGE.md`: kind, cluster, outcome, re-measure and probe ids on the runnable-ref rows; new rows W50-T188, W50-T189 and W50-T190

## Decisions Made

See `key-decisions`. No D-07 stop arose. Every product fault was small and fixed here, and the only skips added are platform skips for POSIX mode bits.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 3 - Blocking] The re-measure was read from main ci run 50820554146**
- **Found during:** Task 1 precondition
- **Issue:** the latest ci run on win/50-install (50865812523) was still in progress. Its Windows leg was due around 21:00Z.
- **Fix:** I read the completed main run at fadc394e. No scripts/ file differs between fadc394e and this plan's start, so its runnable-ref results are the current ones. The orchestrator named this run as readable.
- **Commit:** c2c6ce99 (the run id on the rows)

**2. [Rule 1 - Bug, product] recover's lstatOrNull on Windows**
- **Found during:** Task 1 (the WR-02 red)
- **Issue:** Windows answers ENOENT for a path below a regular file, so the worktree was marked `gone` instead of refused.
- **Fix:** lstatOrNull throws ENOTDIR when the nearest existing folder on the way is a file.
- **Commit:** c2c6ce99

**3. [Rule 1 - Bug] claim.test.ts red, not named in the plan**
- **Found during:** the re-measure
- **Issue:** round 15 of the adopt-and-sweep race read `live`, because Windows reused GONE_PID. The test was green at the same code in run 50817854200.
- **Fix:** GONE_PID is 2147483644 (new row W50-T190). claim.test.ts joined probe 1.
- **Commit:** 37ff566c

**4. [Rule 3 - Blocking] Two-pass regeneration**
- **Found during:** Task 1
- **Issue:** `npm run generate:runnable-embeds` compiles first, and the hand edits call realPathNative before any region embeds it.
- **Fix:** the same as 50-02. I regenerated with recover.ts unchanged, re-applied the hand-edit patch and rebuilt. A final regeneration reported "0 changed". No region was edited by hand.

---

**Total deviations:** 4 (1 product bug, 1 harness bug, 2 blocking).
**Impact on plan:** scope stayed in scripts/runnable-ref/. The one hand-written product change beyond the plan is recover.ts lstatOrNull.

## Issues Encountered

- The TAP reporter writes a multi-line `actual`/`expected` unindented, and the RED classifier refused that as malformed TAP. I changed the C4 assertion to compare one JSON line on each side, then re-ran it.
- `git diff d62da50d..HEAD -- scripts/runnable-ref` adds no backslash rewrite of a value under test and no long-TEMP workaround. No CRLF case was touched.

## Deferred Issues

- The skip-site rows of scripts/runnable-ref (W50-T120 to W50-T166) stay with plan 50-10, as planned.

## Verification

- Local (Linux, TMPDIR on /var/tmp, one vitest at a time):
  - `npm run build` and `npm run freshness:runnable-embeds`: fresh, 9 targets.
  - recover + generate-runnable-embeds: 159 passed.
  - foundation guards, recover-model and state-check: 701 passed.
  - read-sites, note-read-sites and runnable-exit-contract: 824 passed.
  - upstream, state-check, claim and recover: 726 passed.
  - test-skip-integrity and check-platform-shapes: 36 passed.
- Windows: `node 50-probe-report.mjs --files <the seven runnable-ref files> runnables-1/vitest-report.json runnables-2/vitest-report.json` exited 0. `--skipped-not-in` against the re-measure with `--triage` exited 0.
- `git ls-remote --heads origin 'win/50-*'`: win/50-bounded, win/50-install, win/50-paths and win/50-runnables only.

## User Setup Required

None.

## Next Phase Readiness

- scripts/runnable-ref is green on windows-latest in probe runs. The top-level scripts/ and hooks/ reds are plan 50-06's.
- The proof that counts is still the `ci` push run on `main` (D-11, D-14).

## Self-Check: PASSED

- 50-05-SUMMARY.md and every key file listed exist.
- Commits 89f21cb3, c2c6ce99, b071c268, 37ff566c and 8086ef92 are ancestors of HEAD.
