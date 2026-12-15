---
phase: 46-one-command-install-and-install-migrate-docs
plan: 25
subsystem: install
tags: [npx, version-agreement, docs-guard, semver, install-readme, review-disposition]

requires:
  - phase: 46-24
    provides: "the review disposition with open: 6 and IN-07, IN-08, IN-11 open"
provides:
  - "NPX_RE in scripts/version-agreement.ts compares README npx lines written with npx options"
  - "inexactPinFindings, the docs guard's fifth rule: an npx pin must be an exact version or <version>"
  - "NPX_VERSION_SHAPE exported once from install/npx-marker.ts, used by the launcher (post-floor import) and the version check"
  - "install/README.md names package.json version as canonical and records the npx failure-path exception"
  - "46-REVIEW-DISPOSITION.md: IN-07, IN-08, IN-11 fixed, open: 3"
affects: [46-26, release gates, install docs]

actuals:
  tokens: 7700
  tasks: 3
  commits: 6
plan_head_before: df235dd9531c5b692e70b3114c8a3185f96ec7a0
plan_head_after: 5d2f6f2d3e524f79c996ec2bce3ad78b4fc63f92

tech-stack:
  added: []
  patterns:
    - "One owner for a shared regex: export it from the module that imports nothing, and guard with a git ls-files text scan"
    - "The launcher takes post-floor values from its existing await import, never a new static import"

key-files:
  created: []
  modified:
    - scripts/version-agreement.ts
    - scripts/version-agreement.js
    - scripts/version-agreement.test.ts
    - scripts/install-docs.test.ts
    - install/npx-marker.ts
    - install/npx-marker.js
    - install/grugops.ts
    - install/grugops.js
    - install/npx-mode.test.ts
    - install/README.md
    - .planning/phases/46-one-command-install-and-install-migrate-docs/46-REVIEW-DISPOSITION.md

key-decisions:
  - "IN-07: NPX_RE takes the same npx option group (?:\\s+-\\S+)*\\s+ the unpinned docs rule uses"
  - "IN-07: inexactPinFindings is a fifth docs-guard rule scoped to npx commands; an @latest line now reports both the latest-tag and the inexact-pin rule"
  - "IN-11: NPX_VERSION_SHAPE lives in install/npx-marker.ts; scripts/version-agreement.ts imports it from ../install/npx-marker.js"
  - "IN-08: recorded as an accepted exception in install/README.md, no installer code change (the maintainer's UAT test 17 choice)"

patterns-established:
  - "One-shape guard: a test scans git ls-files '*.ts' minus test files for a regex's source text and expects exactly one owner"

requirements-completed: [INST-01, INST-05, INST-07]

coverage:
  - id: D1
    description: "The version agreement check compares README npx lines written with npx options (npx -y, npx --yes, npx.cmd -y)"
    requirement: INST-07
    verification:
      - kind: unit
        ref: "scripts/version-agreement.test.ts#a README line `npx -y grugops@3.0.0` is compared and gives one problem (review IN-07)"
        status: pass
      - kind: integration
        ref: "CHECK_ROOT copy with README npx -y grugops@3.0.0: node scripts/version-agreement.js exits 1 naming README.md"
        status: pass
    human_judgment: false
  - id: D2
    description: "The docs guard reports an npx command pinned to a tag, a range, a partial version or <v> on every scanned page"
    requirement: INST-01
    verification:
      - kind: unit
        ref: "scripts/install-docs.test.ts#an npx command pinned to anything but an exact version or <version> is a finding (review IN-07)"
        status: pass
      - kind: unit
        ref: "scripts/install-docs.test.ts#no scanned page shows a global install, the latest tag, an unpinned npx command, the drifted plugin name or an inexact npx pin"
        status: pass
    human_judgment: false
  - id: D3
    description: "One SemVer shape, exported from install/npx-marker.ts and used by the launcher and the version check; the floor stays the launcher's only static import"
    requirement: INST-05
    verification:
      - kind: unit
        ref: "install/npx-mode.test.ts#the one SemVer shape (review IN-11)"
        status: pass
      - kind: integration
        ref: "install/launcher.test.ts and install/node-floor.test.ts (all pass)"
        status: pass
    human_judgment: false
  - id: D4
    description: "install/README.md names package.json version as canonical and records the npx failure-path exception"
    requirement: INST-05
    verification:
      - kind: unit
        ref: "scripts/install-docs.test.ts#install/README.md names one canonical version and records the npx failure-path exception (review IN-11, IN-08)"
        status: pass
    human_judgment: true
    rationale: "Whether the accepted-exception wording reads well to a user is a docs judgment; the tests only pin the phrases"

duration: 8min
completed: 2026-12-01
status: complete
---

# Phase 46 Plan 25: Version guards and one SemVer shape Summary

**The version check now compares `npx -y grugops@<x>` README lines, the docs guard refuses npx pins that are not an exact version or `<version>`, the SemVer regex lives once in install/npx-marker.ts (launcher via its post-floor import, version check via a static import), and install/README.md names package.json as canonical and records the npx failure-path exception.**

## Performance

- **Duration:** 8 min
- **Started:** 2026-12-01T13:34:03Z
- **Completed:** 2026-12-01T13:42:00Z
- **Tasks:** 3 of 3
- **Files modified:** 11

## Accomplishments

- IN-07: `NPX_RE` takes the npx option group, so a stale pin written `npx -y grugops@3.0.0` fails the release gate. `inexactPinFindings` is the docs guard's fifth rule, checked on all scanned pages.
- IN-11: `NPX_VERSION_SHAPE` is exported from install/npx-marker.ts and is the only copy of the regex. The launcher's local copy and the version check's local copy are gone. The compiled launcher still has exactly one static import (`./node-floor.js`).
- IN-11 and IN-08 docs: install/README.md names the `version` in package.json as canonical. It records that a failure message about the package's own files may name npm's cache folder (an accepted exception), and the printed-command sentence now says no printed command names a cache path.
- The disposition marks IN-07, IN-08 and IN-11 fixed; `open: 3`, `total: 48`.

## Task Commits

1. **Task 1 (tracer, TDD): IN-07**
   - RED `bd6a89ba` test(46-25): npx lines with options are compared, and loose npx pins are findings (review IN-07)
   - GREEN `d59126ae` fix(46-25): compare npx lines with options and refuse loose npx pins in the docs (review IN-07)
2. **Task 2 (TDD): IN-11 and IN-08**
   - RED `24e99c88` test(46-25): one SemVer shape, one canonical version, and the npx failure-path exception (review IN-11, IN-08)
   - GREEN code `8c4c0937` refactor(46-25): one SemVer shape, exported by npx-marker and used by the launcher and the version check (review IN-11)
   - GREEN docs `c8f68afd` docs(46-25): install README names package.json as canonical and records the npx failure-path exception (review IN-11, IN-08)
3. **Task 3: sweep, doc gates, disposition** `5d2f6f2d` docs(46-25): mark IN-07, IN-08 and IN-11 fixed in the review disposition

## Evidence

### Task 1

RED (`npx vitest run scripts/version-agreement.test.ts scripts/install-docs.test.ts`): **10 failed, 59 passed (69)**, exactly as planned. The failures were the planned assertions:
- the three version-agreement option cases returned `[]` instead of the expected `README.md npx grugops@: found "3.0.0"` problem;
- the `npx --yes grugops@3.1.0-rc.1` only-line case reported `README.md: found no \`npx grugops@<version>\` line`;
- the six docs cases returned `[]` instead of `["inexact npx pin at line 1"]`.

GREEN: **80 passed (80)** in the two files. After `npm run build`, `git status --short` showed `M scripts/install-docs.test.ts`, `M scripts/version-agreement.js`, `M scripts/version-agreement.ts`. So scripts/version-agreement.js was the only build output that changed.

CLI over a CHECK_ROOT copy:
```
PASS version agreement: 3.1.0-rc.1 in 11 places
  FAIL README.md npx grugops@: found "3.0.0", expected "3.1.0-rc.1" (package.json version)
== version agreement: FAIL ==
CLI: an npx line with options is compared and fails OK
```
Shape grep, typecheck and freshness: `IN-07 shape, typecheck and freshness OK`. Freshness reported 103 committed .js files matching a rebuild. The tracer gate (interactive, end-of-phase, automated-only verify) re-ran these checks, they passed, and Task 2 started.

### Task 2

RED (`npx vitest run install/npx-mode.test.ts scripts/install-docs.test.ts`): **4 failed, 65 passed (69)**, as planned:
- `expected undefined to be an instance of RegExp` (the shape was not exported);
- `expected [ 'install/grugops.ts', …(2) ] to deeply equal [ 'install/npx-marker.ts' ]` (three owners);
- the two install/README.md pins did not find the new phrases.

The red commit type-checked, because the Record cast compiled.

GREEN code: after `npm run build`, `git status --short` showed exactly the three .ts files and their .js twins: install/grugops, install/npx-marker and scripts/version-agreement. The five targeted files gave **124 passed, 2 failed**: the two README pins, which the docs commit was due to fix. Verify output:
```
PASS version agreement: 3.1.0-rc.1 in 12 places
one shape; floor still the only static import; real tree agrees OK
```
GREEN docs: the five targeted files gave **126 passed (126)**. `node scripts/version-agreement.js v3.1.0-rc.1` printed `PASS version agreement: 3.1.0-rc.1 in 12 places`. The hunk verify printed exactly `@@ -8,3 +8,3 @@`, `@@ -121,0 +122,4 @@` and `@@ -178 +182 @@`, then `install/README.md: three planned hunks OK`. Typecheck clean; freshness: all 103 outputs fresh.

### Task 3

- Sweep (the 18 files listed in the plan): **Test Files 18 passed (18), Tests 1900 passed (1900)**, 212.68 s. TMPDIR was set to the scratchpad and no EDQUOT error occurred.
- Doc gates: `check:public-docs`, `check:banned-claims`, `check:story-docs` and `check:claim-anchors` each exited 0 with `ALL CHECKS PASSED` and no `FAIL` line. No install/README.md line needed rewording.
- The clean-tree verify printed `clean tree; no plan 46-25 commit touched 46-UAT.md or 46-VERIFICATION.md`.
- The disposition verify printed `disposition OK`. The source-commit verify printed `plan 46-25 source commits OK`: each hash is a commit with exactly its planned file set, in the order red, fix, red, code, docs. `grep -c "plan 46-25 ("` prints 3.

Disposition rows as written:
```
| IN-07 | info | fixed | plan 46-25 (bd6a89ba, d59126ae) (not in the current review) |
| IN-08 | info | fixed | plan 46-25 (24e99c88, c8f68afd); accepted exception recorded in install/README.md, no code change, the maintainer's UAT test 17 choice (not in the current review) |
| IN-11 | info | fixed | plan 46-25 (24e99c88, 8c4c0937, c8f68afd) (not in the current review) |
```

Commits per finding: IN-07 `bd6a89ba`, `d59126ae`. IN-08 `24e99c88`, `c8f68afd`. IN-11 `24e99c88`, `8c4c0937`, `c8f68afd`. Disposition `5d2f6f2d`.

`git diff --name-only 1ca8463e..HEAD -- install/install.ts install/uninstall.ts install/install.js install/uninstall.js` printed nothing. No push, tag, publish or network call.

## Files Created/Modified

- `scripts/version-agreement.ts` / `.js`: NPX_RE accepts npx options. It imports NPX_VERSION_SHAPE, and its local canonical regex is deleted. The header names the npx-marker dependency.
- `scripts/version-agreement.test.ts`: four IN-07 fixture cases.
- `scripts/install-docs.test.ts`: `inexactPinFindings` as the fifth rule, with 8 fires rows, 3 quiet rows and the six-case IN-07 describe. It also holds the two install/README.md pins (IN-11, IN-08).
- `install/npx-marker.ts` / `.js`: NPX_VERSION_SHAPE exported, documented as the one version shape.
- `install/grugops.ts` / `.js`: takes the shape from the existing `await import("./npx-marker.js")`, and the local SEMVER is deleted.
- `install/npx-mode.test.ts`: the one-SemVer-shape describe (review IN-11).
- `install/README.md`: the canonical-version sentence, the accepted-exception bullet, and the narrowed printed-command sentence.
- `46-REVIEW-DISPOSITION.md`: IN-07, IN-08 and IN-11 fixed; `open: 3`.

## Decisions Made

- An `npx grugops@latest` line now gives two findings, latest tag and inexact npx pin. The interfaces regex fires on `@latest` by design, and each fires row tests one rule, so this does not conflict.
- The one-shape test uses `String.raw` for the shape text. Its git ls-files filter excludes `.test.ts`, `.test-support.ts`, `.testkit.ts` and `.d.ts`.

## Deviations from Plan

None in the code or the docs: the plan ran as written.

One acceptance criterion could not hold as worded. Task 1 expects `git log --format=%s 1ca8463e..HEAD -- scripts/version-agreement.ts` to print one subject starting `fix(46-25)`. It now prints two, the `fix(46-25)` commit and Task 2's `refactor(46-25)` commit, because Task 2's planned action also edits that file. The criterion held when Task 1 finished; the plan contradicts itself here, and the implementation is not at fault.

## TDD Gate Compliance

- Task 1: RED `test(46-25)` bd6a89ba, then GREEN `fix(46-25)` d59126ae. The RED run failed on the planned assertions only.
- Task 2: RED `test(46-25)` 24e99c88, then GREEN `refactor(46-25)` 8c4c0937 (code) and `docs(46-25)` c8f68afd (docs). The RED run failed on the planned assertions only.
- The plan is `type: execute` with per-task `tdd="true"`, and `workflow.tdd_mode` is false. So the GREEN commits use the plan's own prefixes (`fix`, `refactor`, `docs`) rather than `feat`.

## Issues Encountered

None.

## Known Stubs

None.

## User Setup Required

None. No external service configuration is required.

## Next Phase Readiness

- Plan 46-26 (IN-09, IN-10, IN-12, and the full-suite comparison by name) is next. The disposition stands at `open: 3`: IN-09, IN-10 and IN-12.
- INST-05 is declared by plan 46-26 as well, so it is marked complete only when 46-26 finishes (the shared-ID gate).

## Self-Check: PASSED

- All 10 source files and the disposition file exist.
- Commits bd6a89ba, d59126ae, 24e99c88, 8c4c0937, c8f68afd and 5d2f6f2d are all ancestors of HEAD.
- Every task's verify commands and acceptance criteria were re-run and pass. The one exception is the self-contradictory Task 1 criterion described under Deviations.

---
*Phase: 46-one-command-install-and-install-migrate-docs*
*Completed: 2026-12-01*
