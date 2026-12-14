---
phase: 48-feature-docs-and-the-3-1-0-release
plan: 01
subsystem: docs
tags: [docs, upstream-sources, build-requests, claim-registry, docs-gates]

requires:
  - phase: 44-upstream-source-declaration-and-pin-check
    provides: the upstream contract, the pin check and the reader the page describes
  - phase: 45-traceability-build-requests-and-architecture-as-input
    provides: build requests, the requests report and the trace ref the page describes
provides:
  - docs/upstream-sources.md, the public page for upstream sources and build requests (DOC-02)
  - claim registry rows C-28-093..C-28-100 and the plan 48-01 derived-count annotation (100 rows)
  - PUBLIC_DOCS_SCAN_COUNT 46, BANNED_CLAIM_SCAN_COUNT 305, architecture cardinality 78
affects: [48-02, 48-03, 48-07, docs-gates, claim-registry]

plan_head_before: 7299e057533e68dac07fc71af0371f452655cc2b
plan_head_after: d5c08b3fbb8830437a66b69425b879d2f5c65ef7

actuals:
  tokens: 11100
  tasks: 3
  commits: 3

tech-stack:
  added: []
  patterns:
    - "Count pins read from each gate's refusal on a clean git archive export; vitest for count-sensitive files run in a detached worktree with the edits copied in"
    - "Registry rows generated from the page's anchored blocks so each verbatim is byte-identical"

key-files:
  created:
    - docs/upstream-sources.md
  modified:
    - docs/audit/28-claim-registry.md
    - scripts/check-public-docs-vocabulary.ts
    - scripts/check-public-docs-vocabulary.js
    - scripts/check-banned-claims.ts
    - scripts/check-banned-claims.js
    - scripts/check-audit-register.ts
    - scripts/check-audit-register.js
    - scripts/check-audit-register.test.ts

key-decisions:
  - "Running example: upstream demo-design answers BR-1 by superseding UX-3 with UX-5, so the answer line is `answer-candidate BR-1 demo-design: changed UX-3 (...)`: the kit prints only changed IDs the request names, and BR-1 names UX-3"
  - "All eight new rows are kind architecture; no safety row, so docs/GUARANTEES.md is unchanged"
  - "The guarantees list states which items the reader holds and which are role rules; the limits list names the prose-tier rules, host and Windows runs as UNKNOWN - verify, and git review as the check on who edits a pin"

patterns-established:
  - "A count-sensitive vitest file runs in a detached git worktree at HEAD with the working-tree edits copied in and new files staged in the worktree's own index, because the user's untracked root file skews the live tree and a git archive export has no history"

requirements-completed: [DOC-02]

coverage:
  - id: D1
    description: "docs/upstream-sources.md explains declaring a source, the session-start pin check, reads at the pin, a build request from raised to answered, the human pin move, what grugops guarantees and what it does not do, with the synthetic demo-design example"
    requirement: DOC-02
    verification:
      - kind: other
        ref: "grep of the 15 Task 2 acceptance strings in docs/upstream-sources.md"
        status: pass
    human_judgment: true
    rationale: "Whether the page reads clearly to a user and every proper noun is invented needs a human reader (threat T-48-01 says the reviewer reads every proper noun)"
  - id: D2
    description: "Every absolute on the page is anchored and registered (C-28-093..C-28-100), verbatims byte-identical, derived count annotated at 100 rows"
    requirement: DOC-02
    verification:
      - kind: other
        ref: "node scripts/check-claim-anchors.js (ALL CHECKS PASSED); unanchored-absolute check prints 0; readRegistry().claims.length 100 matches the annotation"
        status: pass
      - kind: unit
        ref: "scripts/check-claim-anchors.test.ts, scripts/audit-model.test.ts, scripts/check-audit-register.test.ts"
        status: pass
    human_judgment: false
  - id: D3
    description: "The page joins every docs gate: scan pins moved to 46 and 305, architecture cardinality to 78, page in shippedDocs (41) and in the packed tarball"
    requirement: DOC-02
    verification:
      - kind: other
        ref: "CHECK_ROOT=<git archive HEAD export> node scripts/check-public-docs-vocabulary.js and check-banned-claims.js; check-state-paths.js in the export (all ALL CHECKS PASSED)"
        status: pass
      - kind: unit
        ref: "scripts/check-public-docs-vocabulary.test.ts, scripts/check-banned-claims.test.ts, scripts/install-docs.test.ts, install/package-manifest.test.ts, scripts/check-story-docs.test.ts, install/host-entry-docs.test.ts (in a detached worktree)"
        status: pass
    human_judgment: false

duration: 12min
completed: 2026-12-14
status: complete
---

# Phase 48 Plan 01: Upstream sources page Summary

**docs/upstream-sources.md walks a synthetic `demo-design` source from declaration through the pin check, reads at the pin and build request `BR-1` to a pin moved by `human:sam`. Every absolute on it is held by registry rows C-28-093..C-28-100, and the docs-gate pins moved to 46, 305 and architecture 78.**

## Performance

- **Duration:** 12 min
- **Started:** 2026-12-14T19:10:32Z
- **Completed:** 2026-12-14T19:22:50Z
- **Tasks:** 3
- **Files modified:** 9 (1 created)

## PHASE_BASE

`7299e057533e68dac07fc71af0371f452655cc2b` (HEAD before the first edit). Plan 48-07 compares the full suite against this commit.

## Accomplishments

- New public page `docs/upstream-sources.md` with sections `## Declare a source`, `## What you see at session start`, `## Reading at the pin`, `## When a ticket needs something upstream lacks`, `## A named human moves the pin`, `## What grugops guarantees`, `## What this does not do`.
- One running example, all invented: source `demo-design` at `../demo-design`, IDs `DEC-12`, `DEC-7`, `UX-3`, `UX-5`, ticket `ABC-014`, build request `BR-1`, `human:sam`, six invented 40-hex commit and blob ids. Every output line on the page uses a form the kit prints (contract tables and test-asserted reasons, for example `UNKNOWN - verify demo-design: path ../demo-design does not exist`).
- Registry rows `C-28-093`..`C-28-100` (all `kind: architecture`), inserted after `C-28-092` and before `## The unanchorable claim`. Each mechanism cites the kit section and the test that holds each part, or says the part is prose tier.
- Registry annotation "Annotation, plan 48-01": **100 rows**, derived from `readRegistry().claims.length`.
- The empty edge is on the page: with no `upstream` key, grugops reads no source and `check` prints `no upstream sources declared` (C-28-093).

## Registry ids added

| Id | Region |
|----|--------|
| C-28-093 | Declare a source: six required keys, path outside the repo, reads at the pin, the empty edge |
| C-28-094 | Session start: line meanings, `BLOCKED` reasons, exit codes |
| C-28-095 | Reading at the pin: the full-commit `upstream:` ref and the trace's Requirement column |
| C-28-096 | BA/PM is the only writer of a build-request file; the `## Blocked` bullet |
| C-28-097 | grugops never writes upstream; the human carry; carry and wait lines |
| C-28-098 | Only a named human moves a pin; `human:<name>` is not authentication |
| C-28-099 | What grugops guarantees (list) |
| C-28-100 | What this does not do (list) |

## Pins and the FAIL lines quoted

Read on a clean `git archive HEAD` export with the edits copied in (the user's untracked `grugops-roadmap-proposal.md` excluded), the page written and the pins not yet moved:

- Vocabulary gate, 45 -> 46: `FAIL  the public-docs scan set derived 46 document(s), expected exactly 45 (root 4, examples 5, kitReadme 1, guarantees 1, skills 1, docs 34)`
- Banned-claims gate, 304 -> 305: `FAIL  the banned-claim scan set derived 305 document(s), expected exactly 304 (kit 85, publicDocs 47, installReadme 1, skillSources 7, claudeAdapters 34, hostAdapters 130, pluginManifests 2, guarantees 1, skills 1, overlap 3)`; the same run printed `PASS  banned claims: 0 findings over 305/305 elements`.
- Audit register, architecture cardinality: `architecture declares 70 but the registry carries 71` (Task 1), `... 71 but the registry carries 76` (Task 2), `... 76 but the registry carries 78` (Task 3). `MIRROR_ARCHITECTURE_CLAIMS` moved by hand with each.

Both printed numbers equal the plan's expected 46 and 305.

## D-04 search (Task 3)

`grep -rn "concepts\.md" scripts install .github package.json --include=*.ts --include=*.yml --include=*.json | grep -v "\.test\.ts"` printed:

```
scripts/check-public-docs-vocabulary.ts:715:// enters: docs/concepts.md, the core-concept page (D-08). It moves through the `docs` part only, by
scripts/check-banned-claims.ts:1721: * MOVED AGAIN 158 → 159 ON 2026-11-18 IN PLAN 43-09, AND THE ENTRANT IS NAMED: `docs/concepts.md`,
scripts/check-audit-register.ts:198:  // C-28-001 README.md -> docs/concepts.md (plan 43-11, 2026-11-18; D-02): moved byte for byte with its id.
scripts/check-audit-register.ts:199:  { claim: "C-28-001", file: "docs/concepts.md" },
scripts/check-audit-register.ts:271:  // `C-28-060` register the absolutes on the new core-concept page docs/concepts.md: specialist
```

The output is two MOVED comments, the `SAFETY_CLAIM_HOMES` entry for `C-28-001` with its comment line, and one cardinality comment. No list registers pages: the new page joined every gate by existing under `docs/` (`shippedDocs(".")` lists 41 pages, and `npm pack --dry-run` packs it).

## Task Commits

1. **Task 1 (tracer): the page with its declaration claim, carried through registry, both scan pins, cardinality and tarball** - `b7e957fa` (docs)
2. **Task 2: session start, reads, build request BR-1, the pin move** - `38bbe02f` (docs)
3. **Task 3: guarantees and limits, the registry annotation, D-04 search** - `d5c08b3f` (docs)

## Files Created/Modified

- `docs/upstream-sources.md`: the new public page
- `docs/audit/28-claim-registry.md`: rows C-28-093..C-28-100 and the plan 48-01 annotation
- `scripts/check-public-docs-vocabulary.ts` / `.js`: `PUBLIC_DOCS_SCAN_COUNT = 46` with a dated MOVED paragraph
- `scripts/check-banned-claims.ts` / `.js`: `BANNED_CLAIM_SCAN_COUNT = 305` with a dated MOVED paragraph
- `scripts/check-audit-register.ts` / `.js`: architecture cardinality 70 -> 71 -> 76 -> 78 with dated comments
- `scripts/check-audit-register.test.ts`: `MIRROR_ARCHITECTURE_CLAIMS` 70 -> 71 -> 76 -> 78

## Decisions Made

- `BR-1` names `UX-3`. Upstream answers by superseding `UX-3` with `UX-5`, so the proposal line is `answer-candidate BR-1 demo-design: changed UX-3 (...)`, and the `claim` note cites `upstream:demo-design:UX-5@<new pin>`. See deviation 1.
- No `kind: safety` row was added, so `docs/GUARANTEES.md` is unchanged (`git diff --quiet 7299e057..HEAD -- docs/GUARANTEES.md` exits 0; `npm run freshness:guarantees` passes).
- The `What grugops guarantees` list is followed by one unanchored sentence that says the reader holds items 1 and 4 and that items 2 and 3 are role rules. A reader therefore does not take a prose-tier rule as enforced (prohibition 2).

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug] The plan's sample answer line would not be printed by the kit**
- **Found during:** Task 2
- **Issue:** The plan's action text shows `answer-candidate BR-1 demo-design: changed UX-5 ...`. `requests` prints only changed IDs that the request's `## Upstream IDs` names (contracts/build-request.md § Requests report), and BR-1 names `UX-3`, so `UX-5` cannot appear on that line.
- **Fix:** Upstream supersedes `UX-3` with `UX-5`, which counts as a change to `UX-3` (test `DEC-1 superseded at the pin now counts as changed`). The page shows `changed UX-3`, and the answer cites `UX-5`. The acceptance string `answer-candidate BR-1 demo-design` holds.
- **Files modified:** docs/upstream-sources.md
- **Committed in:** 38bbe02f

**2. [Rule 1 - Bug] Two overstatements removed before commit**
- **Found during:** Task 2 and Task 3
- **Issue:** A draft said "only a source that cannot be checked gives exit 2" (false: a run that cannot start also exits 2). Two drafts said a `head-moved` checkout "holds newer commits" or "has moved past the pin" (the contract says HEAD differs from the pin).
- **Fix:** Removed the exit-2 clause. Both `head-moved` sentences now use the contract's words.
- **Files modified:** docs/upstream-sources.md
- **Committed in:** 38bbe02f, d5c08b3f

**3. [Rule 3 - Blocking] The verify commands' vitest step cannot be green in the main working tree**
- **Found during:** Task 1
- **Issue:** In the main tree, `scripts/check-public-docs-vocabulary.test.ts` and `scripts/check-banned-claims.test.ts` fail 13 live-tree cases because of the user's untracked `grugops-roadmap-proposal.md` (`publicDocs 48`, "an intruder is NAMED"). The same failures occur at HEAD before this plan, since the untracked file adds one root document there too. Inside a `git archive` export, 5 history-reading cases fail instead (`git show <old sha>`), because the export has no history.
- **Fix:** I ran the count-sensitive vitest files in a detached `git worktree` at HEAD, with the working-tree edits copied in and new files staged in the worktree's own index, as plan 47.1-23 did. All 7 Task 1 files passed there (480/480). The Task 2 and Task 3 files that are not count-sensitive passed in the main tree too (253/253, 346/346), and the count-sensitive set passed again in the worktree before the Task 3 commit (300/300). The worktree was removed afterwards. The untracked file was not touched.
- **Verification:** the plan's export chain passed after each task and on the final HEAD (vocabulary 46, banned claims 0 findings over 305/305, check-state-paths).

---

**Total deviations:** 3 auto-fixed (2 Rule 1, 1 Rule 3)
**Impact on plan:** Two fix the page's accuracy against the kit, and one changes only where the tests ran. No scope added.

## Issues Encountered

None beyond the deviations above.

## Known Stubs

None. The page has no placeholder text, and each angle-bracket form on it is a kit grammar form (`human:<name>`, `BR-<n>`).

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

- Plan 48-02 (`docs/consultant.md`) can reuse the `demo-design` example and the next free id `C-28-101`. Its page moves `PUBLIC_DOCS_SCAN_COUNT` 46 -> 47 and `BANNED_CLAIM_SCAN_COUNT` 305 -> 306, and the architecture cardinality from 78.
- Count-sensitive vitest runs still need the worktree or export approach while `grugops-roadmap-proposal.md` stays untracked at the root.

## Self-Check: PASSED

- FOUND: docs/upstream-sources.md, docs/audit/28-claim-registry.md, scripts/check-public-docs-vocabulary.ts, scripts/check-banned-claims.ts, scripts/check-audit-register.ts
- FOUND commits: b7e957fa, 38bbe02f, d5c08b3f (each an ancestor of HEAD)
- Commits measured: `git rev-list --count 7299e057..d5c08b3f` = 3

---
*Phase: 48-feature-docs-and-the-3-1-0-release*
*Completed: 2026-12-14*
