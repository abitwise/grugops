---
phase: 50-windows-ci-green
plan: 07
subsystem: testing
tags: [windows, skips, symlink, fifo, chmod, ctx-skip, vitest, triage]
status: complete

requires:
  - phase: 50-06
    provides: "the probe loop, 50-probe-report.mjs and the per-row rules"
provides:
  - "no test in install/install.test.ts, install/installer-write-set.test.ts, scripts/kit-model.test.ts or scripts/validate.test.ts passes by returning early on win32"
  - "every skip site of the four files that can be true on win32 has a W50 id and an outcome, proven on windows-latest in probe 50926333732"
  - "new triage rows W50-T193 to W50-T202 for the skip sites the static scan did not see"
affects: [50-08, 50-10, 50-12, windows-ci]

actuals:
  tokens: 37517   # chars/4 over the realized diff 8d2ba13a..9ba62ea4 (150066 chars, 5 files)
  tasks: 3
  commits: 4
plan_head_before: 8d2ba13a940750ab48f999d0181865b0d1f8fa62
plan_head_after: 9ba62ea443b2ad9fbdfc6be18f7d0f20f88e9728

tech-stack:
  added: []
  patterns:
    - "a case whose fixture the host refuses calls ctx.skip with a `W50-T<id>:` note, never console.log plus return"
    - "a mode-fixture premise is asked after the case's own chmod with accessSync W_OK (stillWritable), so no chmod call is added and the mode-census counts hold"
    - "a host capability is measured once at module load (MODE_000_SKIP, DEV_ZERO_ABSENT) instead of read off process.platform"

key-files:
  created:
    - .planning/phases/50-windows-ci-green/50-07-SUMMARY.md
  modified:
    - install/install.test.ts
    - install/installer-write-set.test.ts
    - scripts/kit-model.test.ts
    - scripts/validate.test.ts
    - .planning/phases/50-windows-ci-green/50-TRIAGE.md

key-decisions:
  - "Symbolic links work on windows-latest: the 16 symlink cases that returned early on win32 (W50-T066 to W50-T077, W50-T116 to W50-T119) and the KIT-02 plants (W50-T202) run and pass there (probes 50919900829, 50926333732); no symlink skip is kept"
  - "The D-16 platform-shape refusals that printed a row and returned are real skips too (W50-T193, W50-T194, W50-T195), because 50-08 counts these two install files as done by this plan; FIFO fixtures skip on Windows, link fixtures run"
  - "A mode-0444 file refuses a write on Windows, a mode-0555 directory does not: W50-T200 runs there, W50-T199 is a skip, each decided by a premise after the case's own chmod"
  - "Partial cases keep their running half: the ANY-kit-path loop and the CR-02 arm print their skipped arm with its id and run the rest, and the readForWrite case asks its outside-root check before its FIFO skip"

requirements-completed: [WIN-01]

coverage:
  - id: D1
    description: "no case in the four files passes by returning early on win32"
    requirement: WIN-01
    verification:
      - kind: other
        ref: "git grep -qE 'process\\.platform === \"win32\"\\) return' -- '*.test.ts' ':!scripts/e2e/**' (exit 1, no site)"
        status: pass
    human_judgment: false
  - id: D2
    description: "the four files pass on windows-latest at the plan's last code commit, every skip reported with its id"
    requirement: WIN-01
    verification:
      - kind: integration
        ref: "windows-probe 50926333732 (9af32542): node 50-probe-report.mjs --files <the four files> .tmp-build/w50/skips-1/vitest-report.json (exit 0): install 470/0/63, installer-write-set 1089/0/510, kit-model 108/0/0, validate 310/0/9"
        status: pass
    human_judgment: false
  - id: D3
    description: "the Linux suites still pass"
    requirement: WIN-01
    verification:
      - kind: integration
        ref: "npx vitest run install/installer-write-set.test.ts scripts/kit-model.test.ts scripts/validate.test.ts install/mode-census.test.ts (2041 passed); npx vitest run install/install.test.ts (532 passed, 1 skipped, the D-08 it.skip)"
        status: pass
    human_judgment: false

duration: 114min
completed: 2026-12-22
---

# Phase 50 Plan 07: The win32 skip sites of four install and scripts test files Summary

**No case in the four files passes by returning early on win32 any more.** Each case runs on windows-latest or is reported skipped with a `W50-T<id>` note naming its reason. Symbolic links work on the runner, so all 16 symlink cases that used to return early now run and pass there. Windows-latest probe 50926333732, at the plan's last code commit, shows 0 failures in all four files.

## Performance

- **Duration:** about 114 min (22:20Z to 00:14Z)
- **Started:** 2026-12-21T22:20:28Z
- **Completed:** 2026-12-22T00:14:00Z
- **Tasks:** 3
- **Files modified:** 5 (four test files and 50-TRIAGE.md)

## Accomplishments

- **Task 1: the 19 silent returns (7f179074).**
  - The 16 symlink returns were removed: 12 in install.test.ts and 4 in kit-model.test.ts.
  - Three returns became measured real skips:
    - `ptyUnavailable` (W50-T078);
    - `DEV_ZERO_ABSENT` (W50-T088);
    - `mode000SkipReason`, measured with the corpus capability `chmod 000 enforcement` (W50-T173).
  - Each of the 19 TRIAGE rows names what its case needs from the OS.
- **Task 2: every other win32 skip site (048e187c).**
  - **Rows W50-T193, W50-T194 and W50-T195:** 37 D-16 sites printed a row and returned, so they passed. They now call `ctx.skip` with the row: 28 in install.test.ts, plus its migrateFixture and ownLinkOldLayout helpers; 5 in installer-write-set.test.ts, where runShapeCase now takes the test context; and 4 in validate.test.ts.
  - **chmod 000 (W50-T196):** the `win32 || rootish` returns now use MODE_000_SKIP.
  - **0555 directory and 0444 file (W50-T199, W50-T200):** the case asks `stillWritable` after its own chmod. No chmod call was added, so the mode-census counts are unchanged.
  - **Devices and sockets (W50-T197, W50-T198):** /dev/null and /dev/zero are measured as character devices, and the socket case is a win32 `ctx.skip`.
  - **Symlink plants (W50-T202):** the canSymlink plants now run on every OS.
  - **Ids at kept skips:** the kept skipIf and helper sites now carry their ids (W50-T079, W50-T080, W50-T174, W50-T183), and so does the partial recording-git case (W50-T201).
  - **Not Windows-only:** W50-T065 is skipped on every OS by design.
- **Task 3: the windows-latest proof.**
  - Probe 50919900829 at 048e187c had 0 failures in all four files. Every symlink case ran and passed.
  - The block comments said these cases were proven on the POSIX legs only. They now carry the observed result (9af32542). The readForWrite outside-root check now runs before its FIFO skip.
  - Probe 50926333732 at 9af32542 had 0 failures and the same skipped set.
  - Every row of the four files names both probe ids (9ba62ea4). No row is open.

| File | Passed | Failed | Skipped |
|---|---|---|---|
| install/install.test.ts | 470 | 0 | 63 |
| install/installer-write-set.test.ts | 1089 | 0 | 510 |
| scripts/kit-model.test.ts | 108 | 0 | 0 |
| scripts/validate.test.ts | 310 | 0 | 9 |

Each file has the same number of tests as before. The extra skips are the old silent passes, now reported as skips.

## Task Commits

1. **Task 1:** `7f179074` (test): the 19 silent win32 early returns removed, so each case runs or skips visibly
2. **Task 2:** `048e187c` (test): every other win32 skip site of the four files triaged, each a real skip with its id
3. **Task 3:** `9af32542` (test): the symlink cases' comments carry the windows-latest result, and readForWrite's outside-root check runs before its FIFO skip
4. **Task 3 record:** `9ba62ea4` (docs): the windows-latest outcome and probe ids on every row of the four files

## Files Created/Modified

- `install/install.test.ts`:
  - the 12 symlink returns removed; `ptyUnavailable` callers call `ctx.skip`;
  - MODE_000_SKIP and stillWritable added; the D-16 sites call `ctx.skip`;
  - canSymlink removed; the comments carry the observed result.
- `install/installer-write-set.test.ts`: DEV_ZERO_ABSENT; the W50-T194 notes; runShapeCase takes the test context; the readForWrite assertion order.
- `scripts/kit-model.test.ts`: the 4 symlink returns removed, and the comments carry the observed result.
- `scripts/validate.test.ts`: the measured `mode000SkipReason` and its 5 callers; the W50-T195 notes; the W50-T174 and W50-T201 comments.
- `.planning/phases/50-windows-ci-green/50-TRIAGE.md`:
  - kind, outcome and probe ids on all 37 rows of the four files;
  - new rows W50-T193 to W50-T202.

## Decisions Made

See `key-decisions`.
- No D-07 stop came up: no skip covers a product bug, and no skip reason is an 8.3 name or a drive letter.
- Every kept skip has the kind platform. Each one names a capability Windows does not provide: a FIFO at a path, a character device, a socket at a path, chmod 000, a writable-bit check on a directory, script(1), or a shell script run as `git`.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 2 - Missing critical] Silent skips the static scan did not see**
- **Found during:** Task 2
- **Issue:** about 50 more sites in the four files counted as passes on Windows (37 D-16 rows and about 13 mode, device and socket returns). They printed a D-16 row or returned on `win32 || rootish`, which the scan's regex did not match. Plan 50-08 treats both install files as fully handled by this plan.
- **Fix:** each site now calls `ctx.skip` with a W50 id, or runs where the measured premise holds. New rows W50-T193 to W50-T202 record them.
- **Files modified:** the four test files and 50-TRIAGE.md
- **Commit:** 048e187c

**2. [Rule 1 - Bug] readForWrite case lost an assertion on Windows**
- **Found during:** Task 3, while reading probe 50919900829
- **Issue:** the outside-root assertion sat after the FIFO skip, so it never ran on Windows.
- **Fix:** it now runs before the FIFO half.
- **Files modified:** install/installer-write-set.test.ts
- **Commit:** 9af32542

**3. [Rule 3 - Blocking] A second probe**
- **Found during:** Task 3
- **Issue:** the comment and assertion-order commit came after the first probe, and the plan requires a probe at its last code commit.
- **Fix:** probe 50926333732 was dispatched at 9af32542. Its push to win/50-skips also started one full ci run, the accepted cost of a win/50-* push.

---

**Total deviations:** 3 (1 missing critical, 1 bug, 1 blocking).
**Impact on plan:** the scope stayed within the four named files and 50-TRIAGE.md. No shipped code changed.

## Issues Encountered

- `install/mode-census.test.ts` pins how many chmod calls each install test makes. The 0555 and 0444 premises therefore use accessSync after the existing chmods.
- The vitest JSON report does not carry `ctx.skip` notes. The observed skip reasons come from the job log of probe 50919900829 (for example the W50-T196 "STILL READABLE after chmod 0" line and the W50-T193 `\\.\pipe\` FIFO line).

## Handoff

- About 580 tests of the four files are now skipped on Windows and not on Ubuntu. They are not yet listed one by one in `## Windows-only skips by name`. Plan 50-12 rewrites that section from the green run, and every one of these tests maps to a row with an id here.
- Probe branches on origin are win/50-bounded, -install, -paths, -runnables, -scripts, -scripts-diag and -skips. All are in the win/50-* namespace.

## Self-Check: PASSED

- FOUND: install/install.test.ts, install/installer-write-set.test.ts, scripts/kit-model.test.ts, scripts/validate.test.ts, .planning/phases/50-windows-ci-green/50-TRIAGE.md, .tmp-build/w50/skips-1/vitest-report.json
- FOUND commits: 7f179074, 048e187c, 9af32542, 9ba62ea4
- The silent-return git grep gives rc 1. The probe report for 50926333732 gives exit 0. ls-remote lists only win/50-* branches.
