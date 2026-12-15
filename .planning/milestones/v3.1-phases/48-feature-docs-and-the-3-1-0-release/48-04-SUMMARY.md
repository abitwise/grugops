---
phase: 48-feature-docs-and-the-3-1-0-release
plan: 04
subsystem: install
tags: [semver, npx, version-agreement, docs-guard, vitest]

requires:
  - phase: 46-one-command-install-and-install-migrate-docs
    provides: NPX_VERSION_SHAPE, npxPinOf/npxPinsIn, the docs pin rule and the deferred review findings WR-20, IN-40, IN-42, IN-43, IN-45
provides:
  - NPX_VERSION_SHAPE as the SemVer 2.0.0 grammar with no build part (shipped in install/npx-marker.js)
  - PLACEHOLDER_PIN_RE, the docs-rule placeholder that ends where a version ends
  - a single-shape guard keyed on the exact source plus a loose pattern for every group and class spelling
  - a version-agreement header that describes the npx pin cut
affects: [48-09 rc.3 staging and registry install, release workflow gate 1, version-agreement]

actuals:
  tokens: 6329
  tasks: 3
  commits: 3
plan_head_before: 6928eb701040a265cd6d451e2c6234f0887c6779
plan_head_after: 1f23c82ab11c8a2d133ac19e10fbcc4fb53e5ecb

tech-stack:
  added: []
  patterns:
    - "A test table states its expected verdict in a hand-written column, never with the expression under test"
    - "A single-source guard finds the exact .source of the shared regex, and a separately loosened pattern finds hand copies"

key-files:
  created: []
  modified:
    - install/npx-marker.ts
    - install/npx-marker.js
    - install/npx-mode.test.ts
    - scripts/install-docs.test.ts
    - scripts/version-agreement.test.ts
    - scripts/version-agreement.ts
    - scripts/version-agreement.js

key-decisions:
  - "NPX_VERSION_SHAPE is the SemVer 2.0.0 grammar with no build part; it only narrows (fuzz-checked over 300k random strings: nothing newly accepted), and every real version 3.1.0-rc.0 to rc.3, 3.1.0 and 0.0.0-stage still passes"
  - "The `<version>` placeholder ends where a version ends: end of pin, one sentence-ending `.`, or a character that cannot continue a version (WR-20)"
  - "The version-agreement header discloses that the npx pin cut reads `npx grugops@3.1.0-rc.2;x` as 3.1.0-rc.2 (IN-40's observation), rather than only restating the cut"

patterns-established:
  - "Hand-written verdict column: table tests assert against literals, not a recomputation of the rule"

requirements-completed: [DOC-03]

coverage:
  - id: D1
    description: "WR-20: the docs rule treats `<version>` as the placeholder where prose ends it, and flags `<version>.5` / `<version>x`"
    requirement: DOC-03
    verification:
      - kind: unit
        ref: "scripts/install-docs.test.ts#the five command predicates on planted lines"
        status: pass
    human_judgment: false
  - id: D2
    description: "IN-45: the WR-17 table carries a hand-written inexact column; the version-check title says it reads the same pin"
    requirement: DOC-03
    verification:
      - kind: unit
        ref: "scripts/install-docs.test.ts#the docs rule and the version check end a pin in the same place (review WR-17)"
        status: pass
      - kind: unit
        ref: "scripts/version-agreement.test.ts#a pre-release README pin followed by two periods keeps one of them, the same pin the docs rule reads (review WR-17)"
        status: pass
    human_judgment: false
  - id: D3
    description: "IN-43: NPX_VERSION_SHAPE follows the SemVer 2.0.0 grammar with no build part; typos are refused, real versions pass"
    requirement: DOC-03
    verification:
      - kind: unit
        ref: "install/npx-mode.test.ts#NPX_VERSION_SHAPE follows the SemVer 2.0.0 grammar with no build part, so a mistyped pre-release is refused (review IN-43)"
        status: pass
      - kind: other
        ref: "node --input-type=module compiled-shape check (misjudged: [])"
        status: pass
      - kind: other
        ref: "node scripts/version-agreement.js v3.1.0-rc.2 (PASS version agreement: 3.1.0-rc.2 in 12 places)"
        status: pass
    human_judgment: false
  - id: D4
    description: "IN-42: the guard finds the exact shape source only in install/npx-marker.ts and the loose shape (any group or class spelling) only in scripts/check-foundation-guards.ts"
    requirement: DOC-03
    verification:
      - kind: unit
        ref: "install/npx-mode.test.ts#the one SemVer shape (review IN-11)"
        status: pass
    human_judgment: false
  - id: D5
    description: "IN-40: the version-agreement header states the npx pin cut and the plugin ref end; comment-only, gate behavior unchanged"
    requirement: DOC-03
    verification:
      - kind: unit
        ref: "scripts/version-agreement.test.ts"
        status: pass
      - kind: other
        ref: "npm run freshness (All build outputs fresh: 107 committed .js file(s))"
        status: pass
    human_judgment: false

duration: 6min
completed: 2026-12-14
status: complete
---

# Phase 48 Plan 04: Version shape and docs pin rule fixes Summary

**NPX_VERSION_SHAPE now follows the SemVer 2.0.0 grammar with no build part, so `3.1.0-rc.01` and similar typos fail version-agreement before any tag. The docs rule ends the `<version>` placeholder where prose ends it. The single-shape guard catches every spelling of a copied shape, and the version-agreement header describes the gate it heads.**

## Performance

- **Duration:** about 6 min of recorded wall time, from 2026-12-14T19:47:57Z (recorded after the context reads) to 2026-12-14T19:53:53Z
- **Tasks:** 3
- **Files modified:** 7

## Accomplishments

- **WR-20** (commit `e392e5fe`): `PLACEHOLDER_PIN_RE = /^<version>(?:$|\.$|[^0-9A-Za-z.+-])/` in scripts/install-docs.test.ts. `run npx grugops@<version>.`, `**npx grugops@<version>**`, `<code>npx grugops@<version></code>` and `npx grugops@<version>, then` are quiet. `npx grugops@<version>.5` and `npx grugops@<version>x` are flagged.
- **IN-45** (commit `e392e5fe`, row updated in `1e079db4`): each WR-17 table row now has a hand-written `inexact` boolean, so the case no longer calls NPX_VERSION_SHAPE. The version-check title now reads "...keeps one of them, the same pin the docs rule reads (review WR-17)".
- **IN-43** (commit `1e079db4`): the new shape in install/npx-marker.ts:
  `/^(?:0|[1-9]\d*)\.(?:0|[1-9]\d*)\.(?:0|[1-9]\d*)(?:-(?:0|[1-9]\d*|\d*[A-Za-z-][0-9A-Za-z-]*)(?:\.(?:0|[1-9]\d*|\d*[A-Za-z-][0-9A-Za-z-]*))*)?$/`.
  - It refuses `3.1.0-rc.01`, `3.1.0-.`, `3.1.0-rc..1`, `3.1.0-01`, `3.1.0-rc.`, `03.1.0`, `3.01.0`, `3.1.00` and any build part.
  - It accepts every real version, `0.0.0-stage`, the SemVer §9 examples and `3.1.0--`.
  - Because `3.1.0-rc.1.` is no longer a version, the docs rule now flags the WR-17 row `run npx grugops@3.1.0-rc.1..`.
- **IN-42** (commit `1e079db4`): the guard is now two cases plus spelling cases:
  - The exact `NPX_VERSION_SHAPE.source` appears only in `install/npx-marker.ts`, with a PREMISE assertion.
  - A loosened `SHAPE` (`(`, `(?:` or `(?<name>`, with any character class and a `+`) finds only `scripts/check-foundation-guards.ts`.
  - Planted spelling cases cover `(?<pre>-[\w.-]+)?`, `[0-9a-zA-Z.-]` and `[0-9A-Za-z-.]`.
  - The npx-marker comment lists the three consumers and names only what the guard checks.
- **IN-40** (commit `1f23c82a`): the version-agreement header now says:
  - An npx pin is cut where npxPinOf cuts it, and one sentence-ending `.` is dropped.
  - The plugin ref runs to the next whitespace, backtick, quote or closing bracket.
  - "THE COMPARISON IS EXACT" names that cut as the only other trimming.
  - package.json `version` must pass NPX_VERSION_SHAPE.

## Task Commits

1. **Task 1: WR-20 and IN-45** - `e392e5fe` (test)
2. **Task 2: IN-43 and IN-42** - `1e079db4` (fix)
3. **Task 3: IN-40** - `1f23c82a` (docs)

## Files Created/Modified

- `install/npx-marker.ts` / `install/npx-marker.js`: the SemVer-grammar NPX_VERSION_SHAPE and its rewritten comment (the shipped launcher dependency).
- `install/npx-mode.test.ts`: the IN-43 accepted and refused lists, the rewritten single-shape guard, and the premise case that now uses the imported shape.
- `scripts/install-docs.test.ts`: PLACEHOLDER_PIN_RE, the WR-20 cases, the hand-written `inexact` column, and the rewritten doc comment.
- `scripts/version-agreement.test.ts`: the IN-45 title.
- `scripts/version-agreement.ts` / `scripts/version-agreement.js`: the IN-40 header (comment only).

## Decisions Made

- The shape only narrows what it accepts. To check this I ran 300,000 random strings over the version alphabet through both shapes: 486 matched the new one, and none of them was refused by the old one (`widened: 0`). The plan's compiled-shape check printed `misjudged: []`.
- The IN-40 header also records the side effect the review pointed out: `npx grugops@3.1.0-rc.2;x` is read as `3.1.0-rc.2`. Without that line, the header would still hide what the cut does.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 2 - Missing critical] Replaced the last hand copy of the old shape in a test premise**
- **Found during:** Task 2
- **Issue:** `install/npx-mode.test.ts` had a case, "premise: this checkout's package.json is the grugops package at a SemVer version", that still held its own copy of the old loose regex (`/^\d+\.\d+\.\d+(-[0-9A-Za-z.-]+)?$/`). That copy is the kind of drift IN-42 describes.
- **Fix:** The premise now asserts `toMatch(NPX_VERSION_SHAPE)`, imported by name from `./npx-marker.js`.
- **Files modified:** install/npx-mode.test.ts
- **Verification:** the Task 2 vitest chain passes (531 cases).
- **Committed in:** `1e079db4`

**2. [Scope addition] Extra IN-43 cases beyond the plan's list**
- **Found during:** Task 2
- **What:** the refused list also has `3.1.0-rc.`, `3.1.00` and `3.1.0-rc.1+build`, and the accepted list has `3.1.0-rc.0` and `3.1.0-rc.2`. The old shape accepted each of the three new refused versions, so the narrowing is complete with them.
- **Committed in:** `1e079db4`

---

**Total deviations:** 2 (1 auto-fixed missing-critical, 1 test-scope addition)
**Impact on plan:** no scope creep beyond the two files already in the plan, and the gate behavior is as planned.

## Verification

- Task 1: `npx vitest run scripts/install-docs.test.ts scripts/version-agreement.test.ts`. RED showed only the four quiet WR-20 cases failing. GREEN passed 113 of 113.
- Task 2: `npm run build`, then `npx vitest run install/npx-mode.test.ts scripts/install-docs.test.ts scripts/version-agreement.test.ts install/launcher.test.ts install/packed-install.test.ts scripts/check-foundation-guards.test.ts`. RED showed three expected failures (the IN-43 refused list, the loose-shape guard, the WR-17 `rc.1..` row). GREEN passed all 6 files and 531 cases.
- Task 3: `npx vitest run scripts/version-agreement.test.ts` passed 34 of 34.
- After each task:
  - `node scripts/version-agreement.js v3.1.0-rc.2` printed `PASS version agreement: 3.1.0-rc.2 in 12 places`.
  - `npm run freshness` printed `All build outputs fresh: 107 committed .js file(s) match a rebuild of their sources.`
  - `node scripts/check-diff-disposition.js` printed `ALL CHECKS PASSED`.
- At the end, `check-claim-anchors.js` and `check-audit-register.js` printed `ALL CHECKS PASSED`.
- Only one vitest process ran at a time, and the full suite was not run (targeted files only, per the plan).

## Issues Encountered

None.

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

- rc.3 staging (plan 48-09) will exercise the new shape through the launcher, version-agreement and packed-install. The rc.3 version `3.1.0-rc.3` passes the new shape.
- The other folded Phase 46 findings (IN-41, IN-44 and later items) are outside this plan.

---
*Phase: 48-feature-docs-and-the-3-1-0-release*
*Completed: 2026-12-14*

## Self-Check: PASSED
