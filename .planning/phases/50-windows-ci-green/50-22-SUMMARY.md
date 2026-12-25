---
phase: 50-windows-ci-green
plan: 22
subsystem: installer
tags: [windows, ntfs, file-id, bigint, read-user-file, host-protection, platform-shapes, gap-closure]
status: complete

requires:
  - phase: 50-21
    provides: "the open gate line, the exact directoryIdentity and the preload form that stages file ids"
provides:
  - "readUserFile and the host-protection config read compare exact file ids, so a swapped file whose id rounds to the first one's is refused"
  - "check-platform-shapes prints and compares exact ids of the home folder and its parent"
  - "three W50-T269 cases that are red on the old form"
  - "the table of every read of ino and dev in tracked source, with its outcome, in 50-TRIAGE.md"
affects: [50-23, 50-24, 50-verification, windows-ci]

actuals:
  tokens: 8626   # chars/4 over git diff 5e5210da..e263abe7
  tasks: 2
  commits: 4     # measured: git rev-list --count
plan_head_before: 5e5210da8da1e4c741b1f40ef01a883414355bb2
plan_head_after: e263abe7de93aab1fa167a16707d4c72789f6e81

tech-stack:
  added: []
  patterns:
    - "a check that an opened file is the one looked at asks both stats for bigint; the size is compared with the bound before it becomes a plain number"

key-files:
  created:
    - .planning/phases/50-windows-ci-green/50-22-SUMMARY.md
  modified:
    - install/user-file.ts
    - install/user-file.js
    - install/install.test.ts
    - scripts/runnable-ref/host-protection.ts
    - scripts/runnable-ref/host-protection.js
    - scripts/runnable-ref/host-protection.test.ts
    - scripts/check-platform-shapes.ts
    - scripts/check-platform-shapes.js
    - CHANGELOG.md
    - .planning/phases/50-windows-ci-green/50-TRIAGE.md

key-decisions:
  - "The two readers that check an opened file against the one they looked at compare bigint ids (W50-T269)"
  - "install.ts keeps its plain-number compare of dev, because dev is not the 64-bit file id"
  - "The fixed sites get no triage id of their own, because no red and no skip belongs to them"

patterns-established:
  - "A preload in an installer test matches the path text the case passes; realpathSync.native stays out of installer tests (path-spelling census, rule t1)"

requirements-completed: []  # WIN-01 is this plan's requirement; it stays open until the phase verifier passes

coverage:
  - id: D1
    description: "readUserFile answers unreadable with code CHANGED for a swapped file whose id rounds to the first one's, and every other answer is as before"
    requirement: WIN-01
    verification:
      - kind: integration
        ref: "install/install.test.ts#readUserFile: a file swapped for one whose id rounds to the same number is CHANGED (W50-T269)"
        status: pass
      - kind: integration
        ref: "install/install.test.ts#readUserFile: an empty file is `ok` with no bytes"
        status: pass
    human_judgment: false
  - id: D2
    description: "The host-protection check skips a config file that was swapped between its look and its open, also when the two ids round to one number"
    requirement: WIN-01
    verification:
      - kind: integration
        ref: "scripts/runnable-ref/host-protection.test.ts#.grugops/factory.config.json swapped for a file whose id rounds to the same number is skipped (W50-T269)"
        status: pass
      - kind: integration
        ref: "scripts/runnable-ref/host-protection.test.ts#agent-factory/config/factory.config.json swapped for a file whose id rounds to the same number is skipped (W50-T269)"
        status: pass
    human_judgment: false
  - id: D3
    description: "check-platform-shapes reads the ids of the home folder and its parent as bigint; its block and verdict are as before"
    requirement: WIN-01
    verification:
      - kind: integration
        ref: "scripts/check-platform-shapes.test.ts"
        status: pass
    human_judgment: false
  - id: D4
    description: "Every read of ino or dev in tracked source is listed in 50-TRIAGE.md with what was done or why it stays"
    requirement: WIN-01
    verification:
      - kind: other
        ref: "git grep -nE -e '\\.ino\\b' -e '\\.dev\\b' -- '*.ts' '*.mjs' compared with the table; 50-derive-baseline.mjs --verify-triage"
        status: pass
    human_judgment: false

duration: 3h 15m
completed: 2026-12-25
---

# Phase 50 Plan 22: exact file ids in the other readers Summary

**The installer's file reader and the host-protection config read now compare file ids as bigint, so a swapped file whose id rounds to the first one's no longer passes. Every other read of a file id is on record with its outcome.**

## Performance

- **Duration:** 3h 15m, most of it spent waiting for other test suites on this machine
- **Started:** 2026-12-24T23:39Z
- **Completed:** 2026-12-25T02:54Z
- **Tasks:** 2 of 2
- **Files modified:** 10, plus this summary

## Accomplishments

### Task 1: readUserFile

Both looks ask for `{ bigint: true }`. The bound is checked before the size becomes a plain number, and `mode` stays a plain number. Besides `readUserFile`, the diff of `install/user-file.ts` holds one new type and the parameter of `kindOf`.

The new case on the unfixed `user-file.js` (a local clone, `1 failed | 23 passed | 512 skipped`):

```
AssertionError: expected { state: 'ok', bytes: 5, …(2) } to deeply equal { Object (state, code) }
-   "code": "CHANGED",
-   "state": "unreadable",
+   "state": "ok",
```

Its control, one id for both looks, reads `ok` on both forms. On Linux the old and the new reader also gave the same answer for 15 other paths, among them an empty file, a folder, a dangling link, an unreadable file, `/dev/null`, and a file at, above and below the bound.

### Task 2: the config read, the measurement and the records

`readConfigText` compares exact ids in the same way. `measureDirectoryIdentity` in check-platform-shapes prints them.

The two new cases on the unfixed `host-protection.js` (a local clone, `2 failed | 14 passed | 515 skipped`):

| Candidate | Expected | Received on the old form |
|---|---|---|
| `.grugops/factory.config.json` | `environment name from the last "environments" entry of agent-factory/config/factory.config.json` | `environment swapped: UNKNOWN - verify ...` |
| `agent-factory/config/factory.config.json` | `environment name from the documented default` | `environment swapped: UNKNOWN - verify ...` |

50-TRIAGE.md has the table of every read of `ino` and `dev`, and the outcome of row W50-T269 names the two readers. CHANGELOG.md has one entry under Fixed.

**Shown with staged ids only:** that a swapped file passed the old check. No such swap was seen on a real system.

## Verify results

| Command | Result |
|---|---|
| Task 1, `readUserFile` cases, at 3fe239d8 | exit 0, `Tests  24 passed \| 512 skipped (536)` |
| Task 1, four census files, at 3fe239d8 | exit 0, `Test Files  4 passed (4)`, `Tests  124 passed (124)` |
| Task 2, four files with vitest, at a2f27a69 | exit 0, `Test Files  4 passed (4)`, `Tests  741 passed (741)` |
| Task 2, typecheck, freshness, build parity, embeds, hook manifest, at e263abe7 | exit 0, `Hook manifest fresh: 1 decider(s), 15 module hash(es) match a fresh derivation.` |
| Task 2, probe report with two `--require-pass` | exit 0; run 51709391709 at 3fe239d8 |
| Task 2, public texts, dependencies, roles, install.ts | exit 0, `ALL CHECKS PASSED` twice |
| Triage check | exit 0, `269 triage rows; 48 union files checked` |

**Windows-latest probe:** run 51709391709, head 3fe239d8, job 159849673175: 1239 passed, 0 failed, 71 skipped in 7 files. The three new cases passed by name.

After a2f27a69 only `install/install.test.ts` and the two record files changed, so the 741-test run was not repeated.

## Task Commits

1. **Task 1** - `0e35a7b8` (fix), `3fe239d8` (test, see deviation 1)
2. **Task 2** - `a2f27a69` (fix), `e263abe7` (docs)

## Decisions Made

As in the frontmatter.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug] The new test broke a census of the installer tests**
- **Found during:** Task 1, its second verify command, which ran after the commit
- **Issue:** the preload in `install/install.test.ts` called `realpathSync.native`. Rule (t1) of `install/path-spelling-census.test.ts` forbids that in installer tests, so the census was red at 0e35a7b8 and a2f27a69.
- **Fix:** the preload compares the path text the case passes. The census was not changed. The red run was made again with the corrected test.
- **Commit:** 3fe239d8

### Order and additions

**2. Commits before the local vitest runs.** Other suites kept the machine busy, so both fixes were committed after direct `node` runs and typecheck, and the first local vitest run came later. Deviation 1 is the cost of that order: main held a red census for two local commits, never pushed to `main`.

**3. Two probes instead of one.** The first, 51688893632 at a2f27a69, passed with 1223 passed, 0 failed, 71 skipped, but did not run the census that was red. The second ran after the correction and adds `install/path-spelling-census.test.ts` to the plan's list.

**4. One small case more than the plan names:** `readUserFile: an empty file is ok with no bytes`, for the empty edge.

**Total deviations:** 1 auto-fixed bug, 3 of order or addition. **Impact:** none on scope.

## Issues Encountered

None beyond deviation 1.

## User Setup Required

None.

## Next Phase Readiness

Plan 50-23 can start; the gate line is unchanged. WIN-01 and ledger row 340 stay open for the `ci` push run on `main` (plan 50-24) and the phase verifier. `win/50-gaps` on origin is at 3fe239d8 and is deleted by plan 50-24.

---
*Phase: 50-windows-ci-green*
*Completed: 2026-12-25*

## Self-Check: PASSED

The files named above exist, and the four task commits are ancestors of HEAD.
