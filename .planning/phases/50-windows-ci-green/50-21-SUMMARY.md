---
phase: 50-windows-ci-green
plan: 21
subsystem: testing
tags: [windows, ntfs, file-id, bigint, governance-root, note-runnable, broken-windows-ledger, gap-closure]
status: complete

requires:
  - phase: 50-20
    provides: "the closing run, and the record of the intermittent red in deferred-items.md"
provides:
  - "directoryIdentity compares exact folder ids in context-io.js, note.js and the admission hook's decider"
  - "three W50-T269 cases that are red on the old form, with a preload seam (STAGED_IDS) that stages file ids"
  - "a measurement on windows-latest: ids of real folders do round to one plain number"
  - "50-TRIAGE row W50-T269 and open ledger row 340"
  - "the gate line that plans 50-22 to 50-24 read"
affects: [50-22, 50-23, 50-24, 50-verification, windows-ci]

actuals:
  tokens: 10793   # chars/4 over git diff 0b807dd9..e54762fa
  tasks: 3
  commits: 2      # measured: git rev-list --count; Task 2 has no commit on main by design
plan_head_before: 0b807dd9829ea15b4555003705c1a24366162e2b
plan_head_after: e54762fa98f1ca8e8cbb0afab8394102221c6ba2

tech-stack:
  added: []
  patterns:
    - "a folder identity is read with statSync(dir, { bigint: true }), never as a plain number"
    - "OS-only file ids are staged in a child node by a preload, so the product has no test switch"

key-files:
  created:
    - .planning/phases/50-windows-ci-green/50-21-SUMMARY.md
  modified:
    - scripts/context-io.ts
    - scripts/context-io.js
    - scripts/runnable-ref/note.ts
    - scripts/runnable-ref/note.js
    - scripts/runnable-ref/note-read-sites.test.ts
    - hooks/hook-entry.ts
    - hooks/hook-entry.js
    - CHANGELOG.md
    - .planning/phases/50-windows-ci-green/50-TRIAGE.md
    - .planning/phases/50-windows-ci-green/deferred-items.md
    - .planning/WINDOWS.md

key-decisions:
  - "The intermittent red is W50-T269, a product fault: fixed in directoryIdentity, never skipped (D-06)"
  - "The gate for plans 50-22 to 50-24 is go, because a pair of real folders was measured on windows-latest with exits 2 and 1"
  - "That rounding caused run 51609233501 stays inferred, because that run printed no ids"

patterns-established:
  - "A fault that depends on file ids is staged by a preload for the regression case and measured with real folders on the runner"

requirements-completed: [WIN-05]  # already ticked before this plan; WIN-01 is this plan's too and stays open until the phase verifier passes

coverage:
  - id: D1
    description: "note.js keeps two folders apart whose file ids round to one number, in the sibling and in the climb layout"
    requirement: WIN-01
    verification:
      - kind: integration
        ref: "scripts/runnable-ref/note-read-sites.test.ts#W50-T269: two sibling folders whose file ids round to one number are two folders"
        status: pass
      - kind: integration
        ref: "scripts/runnable-ref/note-read-sites.test.ts#W50-T269: a repository whose file id rounds to that of a folder above the home directory is still found"
        status: pass
    human_judgment: false
  - id: D2
    description: "trustedRepoRoot of context-io.js names the repository in both layouts, and the admission hook accepts the new context-io.js"
    requirement: WIN-01
    verification:
      - kind: integration
        ref: "scripts/runnable-ref/note-read-sites.test.ts#W50-T269: trustedRepoRoot of context-io.js names the repository in both layouts"
        status: pass
      - kind: other
        ref: "npm run freshness:hook-manifest; scripts/floor-invariance.test.ts; hooks/admission-guard.test.ts"
        status: pass
    human_judgment: false
  - id: D3
    description: "It is measured on windows-latest that ids of real folders round to one number, and what note.js does there before and after the fix"
    requirement: WIN-01
    verification:
      - kind: integration
        ref: "windows-probe 51684283503: W50-MEASURE summary pairs=1308 max-sequence=40 rounds=39 before-fix-exit=2 after-fix-exit=1"
        status: pass
    human_judgment: false
  - id: D4
    description: "The red has a triage row, an open ledger row written by the tool, and a changelog entry"
    requirement: WIN-05
    verification:
      - kind: other
        ref: "50-derive-baseline.mjs --verify-triage; the ledger table check of Task 3; both exit 0"
        status: pass
    human_judgment: false

duration: 30 min
completed: 2026-12-24
---

# Phase 50 Plan 21: exact folder ids Summary

**The search for the repository now compares folder ids as bigint, so two folders whose Windows file ids round to one plain number stay two folders. On windows-latest, real folders were found that do round to one number.**

W50-T269 gate: go (measured pair)

## Performance

- **Duration:** 30 min
- **Started:** 2026-12-24T23:07Z
- **Completed:** 2026-12-24T23:37Z
- **Tasks:** 3 of 3
- **Files modified:** 25, plus this summary

## Accomplishments

### Task 1: the fix and its cases

`directoryIdentity` in `scripts/context-io.ts` calls `statSync(dir, { bigint: true })`. The generators rewrote the copy in `note.ts`, the stamp in the eight runnables, the committed `.js` files and one line of the hook manifest: the sha256 of `scripts/context-io.js` went from `189a766a...` to `28b8dc53031984b41af6e8b3bcd55baed7b609d9a3e25a08f030c8c23006fee1`.

The three new cases on the unfixed code (a local clone with the `.js` files of e6a4cf06, `3 failed | 152 passed (155)`):

| Case | Result on the old form |
|---|---|
| two sibling folders | `status 2`, "the working directory is above the home directory": the exact red |
| a repository below such a folder | `status 0`, `noted t1 20261224T233316Z-security-nfr-finding-c34228cd` |
| `trustedRepoRoot` | siblings: it threw the above-home refusal; climb: it named the kit's own root, not the repository |

With the fix, all three pass locally and on windows-latest.

### Task 2: the measurement

`W50-MEASURE summary pairs=1308 max-sequence=40 rounds=39 before-fix-exit=2 after-fix-exit=1`

- **Where:** windows-probe run 51684283503, head 4d79c41c on `win/50-measure`, node v22.24.0.
- **Example pair:** `1888613853:9007199255534979` and `1888613853:9007199255534980`; both are `1888613853:9007199255534980` as plain numbers.
- **When it starts:** the first round of 200 folders had no id above 2^53. Round 30 (greatest sequence number 31) had no pair. The first pair came from round 31, at sequence number 32.
- **Measured:** the ids of real folders on windows-latest can round to one number, and in such a sibling pair the old note.js gives the false above-home refusal and the fixed one gives the dial's refusal.
- **Inferred:** that this is what happened in ci run 51609233501, because that run printed no ids.
- **Staged only:** the climb layout, where the old note.js noted a finding that the repository's dial refuses. It was not run on real rounded ids.

### Task 3: the records

50-TRIAGE.md has the row W50-T269 and a decision entry. WINDOWS.md has row 340, open; the counts are 232 open, 31 waived, 77 fixed, 340 total. The item in deferred-items.md is resolved. CHANGELOG.md has one entry under Fixed.

## Verify results

| Command | Result |
|---|---|
| Task 1, seven files with vitest, after the commit | exit 0, `Test Files  7 passed (7)`, `Tests  1492 passed \| 1 skipped (1493)` |
| Task 1, typecheck, freshness, build parity, embeds, hook manifest | exit 0, `Hook manifest fresh: 1 decider(s), 15 module hash(es) match a fresh derivation.` |
| Task 1, probe report with four `--require-pass` | exit 0; run 51684146005 at ed1a2ae9; 0 failed in all seven files |
| Task 2, the summary line | exit 0, printed as quoted above |
| Task 2, the scratch test is not on main | exit 0 |
| Task 3, triage | exit 0, `269 triage rows; 48 union files checked`, count 1 |
| Task 3, ledger | exit 0, `ledger table matches and the W50-T269 row is open: true` |
| Task 3, public texts, dependencies, roles | exit 0, `ALL CHECKS PASSED` twice |

Acceptance: `bigint: true` is in all four files, the old hash is in neither hook file, `NOTE_READ_SITES` is still 21, and no existing case was changed, skipped or removed. `noFault` and `runInDocs` gained one optional parameter.

## Task Commits

1. **Task 1** - `ed1a2ae9` (fix)
2. **Task 2** - no commit on main; `4d79c41c` on `win/50-measure` only
3. **Task 3** - `e54762fa` (docs)

## Decisions Made

As in the frontmatter. No human was asked, because the first verify command of Task 2 exited 0.

## Deviations from Plan

**1. Order, not content.** Another project's vitest suites kept the machine busy until 23:32Z, so Task 2 and the drafts of Task 3 were done before the local vitest runs of Task 1. The old form had already been shown wrong with direct `node` runs, and the fix was green on windows-latest before the Task 3 text was written. Task 3 was committed only after the local run was green.

**2. The red run came after the fix commit.** It ran in a clone that held the unfixed programs and the new test file, not in the working tree.

**Total deviations:** 2 of order. **Impact:** none on scope or content.

## Issues Encountered

None.

## User Setup Required

None.

## Next Phase Readiness

The gate is open for plan 50-22. Still open on purpose: ledger row 340 and WIN-01 wait for a `ci` push run on `main` that is green on both legs (plan 50-24) and for the phase verifier. `win/50-gaps` and `win/50-measure` exist on origin and are deleted by plan 50-24. The other compares of file ids (`install/user-file.ts`, `scripts/runnable-ref/host-protection.ts`) were not changed here.

---
*Phase: 50-windows-ci-green*
*Completed: 2026-12-24*

## Self-Check: PASSED

The files named above exist, both task commits are ancestors of HEAD, and the gate command exits 0.
