---
phase: 48-feature-docs-and-the-3-1-0-release
plan: 05
subsystem: release-record, testing
tags: [release-record, contributing, github-actions, node-fs, census, vitest]

requires:
  - phase: 46-one-command-install-and-install-migrate-docs
    provides: the rc.2 release record and the review findings WR-21, IN-44, IN-46, IN-47
  - phase: 48-feature-docs-and-the-3-1-0-release
    provides: plan 48-04 (the HEAD this plan built on)
provides:
  - the rc.2 release record in CONTRIBUTING.md worded from pasted output and the maintainer's own words only
  - quote-tolerant JOB_LINE_RE and CHECKOUT_USES_RE with planted quoted-leak cases
  - a census content-read axis that passes on Node 26 and on Node 22 (NEWER_NODE_ONLY)
affects: [48-07 push-main checkpoint (WR-21 time question), rc.3 pre-tag full-suite run]

actuals:
  tokens: 4344
  tasks: 2
  commits: 2
plan_head_before: 2cab5a3c0d23a11362a9dea3c9923d30184a31ff
plan_head_after: 3a6f60a4513ba0de1383ceda86f6cfd6d01d49a2

tech-stack:
  added: []
  patterns:
    - "A content reader that only a newer Node exports goes in NEWER_NODE_ONLY: a call of it is a content read on any Node, and the two-sided export case counts it only where the runtime exports it"

key-files:
  created: []
  modified:
    - CONTRIBUTING.md
    - scripts/release-workflow.test.ts
    - install/installer-fs-census.test.ts

key-decisions:
  - "WR-21 is written in the UNKNOWN - verify form: the pasted npm trust list output (2026-12-02, time not recorded) shows the environment requirement; whether it was in place before the 08:11:19Z tag push is UNKNOWN - verify. Plan 48-07 asks the maintainer once for the time"
  - "The census classifies call sites and imports with CONTENT_READER_ANY (CONTENT_READER plus NEWER_NODE_ONLY) on every Node, not only where the runtime exports the name, because the installer source does not change with the test's Node; only the two-sided export case is runtime-aware"
  - "The IN-44 planted leak cases run in their own loop titled (review IN-44), so no existing test name changes and the by-name full-suite baseline at 7299e057 still lines up"

patterns-established:
  - "Version-aware fs export classification: NEWER_NODE_ONLY exempts a name from STALE and from the size equality only where this Node does not export it"

requirements-completed: [DOC-03]

coverage:
  - id: D1
    description: "WR-21: the rc.2 trusted-publisher bullet cites the pasted npm trust list output (2026-12-02, time not recorded) and leaves the order against the 08:11:19Z tag push as UNKNOWN - verify; both settings sections say Done by 2026-12-02"
    requirement: DOC-03
    verification:
      - kind: other
        ref: "Task 1 node -e string check: printed `missing [] left [] done-by 2`"
        status: pass
      - kind: unit
        ref: "scripts/release-workflow.test.ts, scripts/release-ci-gate.test.ts, scripts/install-docs.test.ts (314/314); node scripts/check-story-docs.js ALL CHECKS PASSED"
        status: pass
    human_judgment: true
    rationale: "Whether the new wording says only what the evidence shows is a judgment about an audit record; the string check proves the wording is present, not that it is fair. The maintainer may still state the time at plan 48-07's checkpoint"
  - id: D2
    description: "IN-46 and IN-47: the approval line says Olger stated he approved 3.1.0-rc.2 and ties stage c91857e5-90a4-4148-908c-aadcf83c2a9f to it through the shasum match; the steps bullet says steps 1 (tag rule) and 2 were finished after step 3 with no release run in npm-release in between"
    requirement: DOC-03
    verification:
      - kind: other
        ref: "Task 1 node -e string check; grep for stage id, shasum 2f2f01c339697f273b1c694a0aac555ca7162888 and deployment 8220938673 (all present)"
        status: pass
      - kind: other
        ref: "node scripts/check-diff-disposition.js, check-claim-anchors.js; CHECK_ROOT=<git archive export> check-public-docs-vocabulary.js and check-banned-claims.js (all ALL CHECKS PASSED)"
        status: pass
    human_judgment: true
    rationale: "Release-record wording about who did what is an audit claim a human should read against 46-UAT.md tests 2 and 24"
  - id: D3
    description: "IN-44: JOB_LINE_RE reads a quoted job key and CHECKOUT_USES_RE a quoted uses: value, with planted cases"
    verification:
      - kind: unit
        ref: "scripts/release-workflow.test.ts#jobNames and jobBlock read a job whose key is quoted, double or single (review IN-44)"
        status: pass
      - kind: unit
        ref: "scripts/release-workflow.test.ts#checkoutCredentialProblems reports a plain checkout whose uses: value is double-quoted (review IN-44) / single-quoted / in a job whose key is quoted; passes a clean quoted checkout"
        status: pass
    human_judgment: false
  - id: D4
    description: "The census content-read axis passes on Node 26 (openAsBlobSync classified as a content reader) and on Node 22 (not reported stale)"
    verification:
      - kind: unit
        ref: "install/installer-fs-census.test.ts on host Node v26.14.0 (28/28)"
        status: pass
      - kind: unit
        ref: "docker node:22-bookworm, Node v22.23.5: npx vitest run install/installer-fs-census.test.ts (28/28)"
        status: pass
    human_judgment: false

duration: 4min
completed: 2026-12-14
status: complete
---

# Phase 48 Plan 05: The rc.2 record, quoted workflow shapes and the Node 26 census Summary

**The rc.2 release record now leaves the trusted-publisher order as `UNKNOWN - verify` and quotes the maintainer's own approval words. The release-workflow test reads quoted job keys and `uses:` values. The fs census classifies `openAsBlobSync` as a content reader on Node 26 and does not call it stale on Node 22.**

## Performance

- **Duration:** 4 min
- **Started:** 2026-12-14T19:55:45Z
- **Completed:** 2026-12-14T19:59:50Z
- **Tasks:** 2
- **Files modified:** 3

## Accomplishments

- WR-21 (commit `a112eb28`): the bullet is retitled "Trusted publisher (step 4 of "Protecting the publish job")". It keeps the printed fields and now says the output, "pasted by Olger on 2026-12-02 (time not recorded), shows the environment requirement in place". Whether that was in place before the tag push at 2026-12-02T08:11:19Z, and so for the stage at 08:45Z, is `UNKNOWN - verify`. The agent-inferred sentence "The maintainer replaced the trusted publisher before pushing the tag" is gone. Both settings sections (2026-11-29 and 2026-11-30) now say `Done by 2026-12-02; see "3.1.0-rc.2, 2026-12-02"`.
- IN-46 (commit `a112eb28`): "Olger stated on 2026-12-02 that he ran `npm stage approve` for `3.1.0-rc.2`." The record ties stage `c91857e5-90a4-4148-908c-aadcf83c2a9f` to that through the `dist.shasum` match. The publish-time sentence is kept.
- IN-47 (commit `a112eb28`): the steps bullet ends with "Steps 1 (tag rule) and 2 were finished after step 3. No release run used `npm-release` in between: the environment's only deployment is 8220938673, the rc.2 publish."
- IN-44 (commit `3a6f60a4`): `JOB_LINE_RE` is now `/^ {2}["']?([A-Za-z0-9_-]+)["']?:\s*(?:#.*)?$/` and `CHECKOUT_USES_RE` is now `/^\s*(?:- )?uses:\s*["']?actions\/checkout@/`. These are the patterns IN-44 gives. New planted cases cover a quoted job key (double and single), a checkout with a double-quoted `uses:` value and one with a single-quoted value (neither sets `persist-credentials: false`), a plain checkout in a quoted-key job, and a clean quoted checkout that must pass. The real `release.yml` cases still pass.
- Node 26 census (commit `3a6f60a4`): the new `NEWER_NODE_ONLY = new Set(["openAsBlobSync"])` set has a comment saying why. Node v26.14.0 exports `fs.openAsBlobSync` and it returns a `Blob` of the file's bytes, checked with `node -e`. Node v22.23.5 does not export it. The two-sided export case counts the name only where the runtime exports it. Any other unclassified name still fails.

## Census runs (Node versions)

| Node | Where | Result | Census log |
|------|-------|--------|------------|
| v26.14.0 | host, before the change | 1 failed / 27 passed: `UNCLASSIFIED node:fs export openAsBlobSync` | 108 exports; 24 match the pattern; CONTENT_READER 17, NOT_CONTENT_READER 6 |
| v26.14.0 | host, after | 28/28 passed (also 142/142 together with release-workflow.test.ts) | 24 = 17 + 1 (openAsBlobSync) + 6 |
| v22.23.5 | `node:22-bookworm` in docker, after the host run had finished | 28/28 passed | `107 node:fs export(s); 23 match the content-read pattern; CONTENT_READER 17 + NEWER_NODE_ONLY exported here 0 of 1, NOT_CONTENT_READER 6` |

## Task Commits

1. **Task 1: The rc.2 release record states what evidence shows (WR-21, IN-46, IN-47)**: `a112eb28` (docs)
2. **Task 2: IN-44 quoted shapes, and the Node 26 census classification**: `3a6f60a4` (test)

**Plan metadata:** recorded in the final docs commit for this plan.

## Files Created/Modified

- `CONTRIBUTING.md`: the rc.2 record's trusted-publisher, steps and approval bullets, and the two settings-section step-4 bullets
- `scripts/release-workflow.test.ts`: quote-tolerant `JOB_LINE_RE` and `CHECKOUT_USES_RE`; IN-44 planted cases
- `install/installer-fs-census.test.ts`: `NEWER_NODE_ONLY`, `CONTENT_READER_ANY` and the runtime-aware two-sided export case

## Verification

- Task 1 string check: `missing [] left [] done-by 2`.
- `npx vitest run scripts/release-workflow.test.ts scripts/release-ci-gate.test.ts scripts/install-docs.test.ts`: 314/314 after Task 1. `node scripts/check-story-docs.js`: `ALL CHECKS PASSED`, after both tasks.
- `node scripts/check-diff-disposition.js` and `check-claim-anchors.js`: `ALL CHECKS PASSED`. Run with `CHECK_ROOT` set to a `git archive HEAD` export holding the edited CONTRIBUTING.md, `check-public-docs-vocabulary.js` and `check-banned-claims.js` both print `ALL CHECKS PASSED`. The export keeps the untracked root file out of their counts.
- The IN-44 cases ran RED first: the quoted-key `jobNames` case and the double- and single-quoted leak cases failed with the old patterns (3 failed / 111 passed), then 114/114 after the change.
- `tsc -p tsconfig.tests.json`: exit 0.
- Only one vitest process ran at a time, with `--maxWorkers=1`. The Node 22 docker run started after the host run had finished.

## Decisions Made

- WR-21 is written in the `UNKNOWN - verify` form, as the plan says. Plan 48-07's push-main checkpoint asks the maintainer once for the time.
- The IN-44 leak cases run in their own loop, with titles ending "(review IN-44)". Adding them to the existing `leaks` loop would have given them the title suffix "(review WR-16, IN-39)". No existing test name changes, so the by-name full-suite baseline still lines up.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 2 - Missing Critical] Call sites and imports are checked against CONTENT_READER plus NEWER_NODE_ONLY on every Node, not only where Node exports the name**
- **Found during:** Task 2
- **Issue:** The plan says to use the effective set, CONTENT_READER plus each NEWER_NODE_ONLY name that this runtime exports, where the axis classifies a call (about line 742). On Node 22 that set leaves out `openAsBlobSync`. So if an installer called `openAsBlobSync`, the Node 22 CI census would not see that content read. The scanned installer source is the same text whichever Node runs the test.
- **Fix:** The call classification (line 751), the DC-3 text scan, the imported-reader checks and the READ_SITES reader check use `CONTENT_READER_ANY` (CONTENT_READER plus NEWER_NODE_ONLY). Only the two-sided export case builds the runtime-aware set (`readerHere`), as the plan says. In that case a `NEWER_NODE_ONLY` name must also not be in `CONTENT_READER`, and must match the content-read pattern even on a Node that does not export it.
- **Files modified:** install/installer-fs-census.test.ts
- **Verification:** 28/28 on Node v26.14.0 and on v22.23.5
- **Committed in:** `3a6f60a4`

---

**Total deviations:** 1 auto-fixed (1 missing critical)
**Impact on plan:** It makes the content-read axis stricter on Node 22. No scope creep.

## Issues Encountered

- On the host, vitest printed no `console.log` output, so the Node 26 census log line was not captured after the change. The Node 26 row in the table uses the counts the run printed before the change, plus the one name added. The docker run printed its line in full.

## User Setup Required

None. No external service configuration is required.

## Next Phase Readiness

- WR-21, IN-46, IN-47, IN-44 and the Node 26 `openAsBlobSync` census failure are closed. The census has no known failure on Node 26 or Node 22 before the rc.3 pre-tag full-suite run.
- Plan 48-07 carries the open WR-21 question: if the maintainer states when he replaced the trusted publisher, that plan replaces the `UNKNOWN - verify` sentence with his words and the date of his reply.
- The untracked `grugops-roadmap-proposal.md` was not touched.

## Self-Check: PASSED

- FOUND: CONTRIBUTING.md, scripts/release-workflow.test.ts, install/installer-fs-census.test.ts
- FOUND: a112eb28, 3a6f60a4 (both ancestors of HEAD)

---
*Phase: 48-feature-docs-and-the-3-1-0-release*
*Completed: 2026-12-14*
