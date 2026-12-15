---
phase: 47-universal-consultant
plan: 30
subsystem: docs-generation
tags: [catalog, host-registry, live-run, docs-guard, vitest]
gap_closure: true

requires:
  - phase: 47-universal-consultant
    provides: "install/host-tools.ts subagents.verifiedLive (plan 47-18) and the generated Orchestrator page (plan 47-20)"
provides:
  - "scripts/generate-catalog.ts launchRoleSentence(h): the launch-role sentence derived per host from subagents.verifiedLive"
  - "LIVE-5 in install/host-entry-docs.test.ts: no table row claims an unverified host's spawn path without `UNKNOWN - verify` in the same clause"
  - "docs/usage.md and docs/reference/agents/orchestrator.md: the Antigravity CLI spawn path is `UNKNOWN - verify`"
  - "WR-08 recorded fixed in 47-REVIEW-DISPOSITION.md"
affects: [47-33, antigravity-live-run, generate-catalog, host-entry-docs]

actuals:
  tokens: 8200
  tasks: 3
  commits: 3
plan_head_before: e602262ac94131b7eec3133f1d20d8c4d7a250a5
plan_head_after: afb6920938ca2ea83042719799adb7faacacd609

tech-stack:
  added: []
  patterns:
    - "A generated doc sentence that states a live claim is picked from the registry fact, never typed once for every host"
    - "A registry-flip mirror case proves the registry is the only edit a later live pass needs"

key-files:
  created: []
  modified:
    - scripts/generate-catalog.ts
    - scripts/generate-catalog.js
    - scripts/generate-catalog.test.ts
    - docs/reference/agents/orchestrator.md
    - docs/usage.md
    - install/host-entry-docs.test.ts
    - .planning/phases/47-universal-consultant/47-REVIEW-DISPOSITION.md

key-decisions:
  - "The catalog's launch-role sentence is derived from subagents.verifiedLive; the hand-typed LAUNCH_ROLE_SESSION constant is removed (plan 47-30, WR-08, D-26)"
  - "The registry-flip test picks its subject from the registry (first non-spawn host with no live run, else the first non-spawn host flipped the other way), so plan 47-33's flip does not break it"
  - "LIVE-5 counts examined rows over every non-spawn host, independent of the subject set, so it keeps examining rows once every host has a live run"

patterns-established:
  - "LIVE-5: clause-level spawn-claim guard over table rows, subjects derived from HOST_TOOLS"

requirements-completed: [HOST-05, HOST-06]

coverage:
  - id: D1
    description: "The generated Orchestrator page gives each non-spawn host the launch-role sentence its subagents.verifiedLive selects; Antigravity CLI reads `UNKNOWN - verify`"
    requirement: HOST-06
    verification:
      - kind: unit
        ref: "scripts/generate-catalog.test.ts#on each non-spawn host the Orchestrator's row says the session itself acts as the Orchestrator, then its launch text; the spawn row and every other role's rows are unchanged (plan 43.1-03, F-12)"
        status: pass
      - kind: unit
        ref: "scripts/generate-catalog.test.ts#flipping a host's subagents.verifiedLive is the only edit the catalog needs (plan 47-30, WR-08, D-26)"
        status: pass
      - kind: other
        ref: "npm run freshness:catalog"
        status: pass
    human_judgment: false
  - id: D2
    description: "LIVE-5 fails any tracked-markdown table row that claims a spawn for a host with no sub-agent live run without `UNKNOWN - verify` in the same clause; docs/usage.md:13 qualified"
    requirement: HOST-06
    verification:
      - kind: unit
        ref: "install/host-entry-docs.test.ts#LIVE-5: no table row in the tracked markdown scan set claims a spawn for a host whose sub-agent path nobody ran live, and the scan examined some row"
        status: pass
      - kind: unit
        ref: "install/host-entry-docs.test.ts#LIVE-5 by mutation: an unqualified spawn clause, a split qualifier and a bare spawn tool are findings; a qualified clause, \"no spawn tool\" and a verified host's row are not"
        status: pass
    human_judgment: false
  - id: D3
    description: "47-REVIEW-DISPOSITION.md records WR-08 fixed with commits that exist"
    verification:
      - kind: other
        ref: "grep -cE '^\\| WR-08 \\| warning \\| fixed \\| plan 47-30 Task 1, commit [0-9a-f]{7,}' 47-REVIEW-DISPOSITION.md; git cat-file -t 19b1dfb8 67164962"
        status: pass
    human_judgment: false

duration: 13min
completed: 2026-12-06
status: complete
---

# Phase 47 Plan 30: WR-08 spawn-claim fix Summary

**The Orchestrator page now picks each host's launch-role sentence from the registry's `subagents.verifiedLive`, so the Antigravity CLI row says the spawn path is `UNKNOWN - verify`. The start table in docs/usage.md says the same, and a new test rule, LIVE-5, fails any table row that states an unverified host's spawn path without that mark.**

## Performance

- **Duration:** 13 min
- **Started:** 2026-12-06T21:53:58Z
- **Completed:** 2026-12-06T22:07:05Z
- **Tasks:** 3
- **Files modified:** 7

## Accomplishments
- `scripts/generate-catalog.ts`: the single `LAUNCH_ROLE_SESSION` constant is replaced by `launchRoleSentence(h)`. It returns the spawn sentence where `h.subagents.verifiedLive` is set, and the `UNKNOWN - verify` sentence where it is null. The regenerated `docs/reference/agents/orchestrator.md` changes only its Antigravity CLI row. Codex CLI, OpenCode, GitHub Copilot CLI and Pi keep their current sentence.
- `scripts/generate-catalog.test.ts`: both sentence counts come from `HOST_TOOLS`. A new mirror case rewrites the mirror's `install/host-tools.js` subagents literal for one host. Before the flip it checks the original sentence, and after the flip it checks that the sentence changed. That proves the registry is the only edit the catalog needs.
- `install/host-entry-docs.test.ts`: rule LIVE-5 (header, `scanUnverifiedSpawnRows`, a real-tree case and a mutation case). `docs/usage.md:13` now says whether the Orchestrator spawns role agents is `UNKNOWN - verify`. The launch tokens and the `/agents` panel live note are unchanged.
- `47-REVIEW-DISPOSITION.md`: WR-08 is marked `fixed`, and `open` goes from 9 to 8.

## Task Commits

1. **Task 1: The catalog's launch-role sentence comes from subagents.verifiedLive** - `19b1dfb8` (feat)
2. **Task 2: LIVE-5 and the qualified docs/usage.md start row** - `67164962` (fix)
3. **Task 3: Record WR-08 as fixed** - `afb69209` (docs)

## TDD evidence

**Task 1 RED** (before the generator change; `npx vitest run scripts/generate-catalog.test.ts`, 3 failed / 44 passed). All three fail on the Antigravity sentence assertion:
- `every role page carries ...`: `orchestrator.md: Antigravity CLI row opens with its launch-role sentence: expected false to be true`
- `on each non-spawn host ...`: `Antigravity CLI: expected '| Antigravity CLI | The session itsel…' to be '| Antigravity CLI | The session itsel…'`
- `flipping a host's subagents.verifiedLive ...`: the pre-flip baseline row still read "...and spawns role agents from the generated role set..."

GREEN: 47/47 after `npm run build` and `npm run generate:catalog`.

**Task 2 RED** (LIVE-5 real-tree case, before editing docs/usage.md; `npx vitest run install/host-entry-docs.test.ts install/host-tools-prose.test.ts`, 1 failed / 58 passed):

```
+   "docs/usage.md:13: a spawn claim for Antigravity CLI, whose sub-agent path nobody ran live, without UNKNOWN - verify in the same clause",
```

Semantic check: the target case failed on its own findings assertion. It named the one row the plan predicted. `orchestrator.md:20` was already clean after Task 1. A prototype of the same scan run at the plan base `e602262a` found exactly the two rows the plan names: `docs/reference/agents/orchestrator.md:20` and `docs/usage.md:13`. GREEN: 59/59 after the usage.md edit.

Each task was committed once, with its test and its change together. `workflow.tdd_mode` is false, so there is no separate `test(...)` commit, and the RED runs are recorded above.

## Files Created/Modified
- `scripts/generate-catalog.ts` / `.js`: `LAUNCH_ROLE_SPAWN_VERIFIED`, `LAUNCH_ROLE_SPAWN_UNVERIFIED` and `launchRoleSentence(h)`
- `scripts/generate-catalog.test.ts`: `launchRoleCell(h)`, counts derived from the registry, and the registry-flip case
- `docs/reference/agents/orchestrator.md`: regenerated (Antigravity CLI row only)
- `docs/usage.md`: line 13, the last clause of the third cell
- `install/host-entry-docs.test.ts`: LIVE-5
- `.planning/phases/47-universal-consultant/47-REVIEW-DISPOSITION.md`: the WR-08 row

## Decisions Made
- The registry-flip case picks its subject from the registry instead of hard-coding the Antigravity `verifiedLive: null` literal. Its subject is the first non-spawn host with no live run. If every host has a run, it uses the first non-spawn host and flips it the other way. Plan 47-33 runs this test file after it flips the Antigravity row. With a hard-coded literal, that pass would red the "occurs exactly once" check and would need a catalog-test edit, which goes against "flipping `verifiedLive` is the only edit". The exactly-once check on the literal is kept, and the literal is built from the registry's own values.
- LIVE-5 matches the spawn tool by name with `(?<![\w-])tool(?![\w-])`, as the plan specifies, and does not require backticks.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug] The registry-flip case passed against the old generator**
- **Found during:** Task 1 (RED run)
- **Issue:** As the plan specified it, the flip case only checked the state after the flip. The old generator printed the spawn sentence for every host, so flipping Antigravity to verified changed nothing and the case passed. That meant it did not show the generator reads the registry.
- **Fix:** Added a baseline generator run before the flip. It checks that the subject's row carries the sentence its unflipped registry value gives.
- **Files modified:** scripts/generate-catalog.test.ts
- **Verification:** The case went RED on the old generator and GREEN on the new one.
- **Committed in:** 19b1dfb8

**2. [Rule 1 - Bug] The flip subject is derived, not hard-coded**
- **Found during:** Task 1
- **Issue:** The plan's literal (`tool: "invoke_subagent"` with `verifiedLive: null`) stops existing once plan 47-33 records a pass. The case would then red.
- **Fix:** The subject and both literals are built from `HOST_TOOLS` values (see Decisions Made).
- **Files modified:** scripts/generate-catalog.test.ts
- **Committed in:** 19b1dfb8

---

**Total deviations:** 2 auto-fixed (2 Rule 1)
**Impact on plan:** Both make the plan's own non-vacuity and "registry is the only edit" truths hold. No scope added.

## Issues Encountered
- `scripts/check-foundation-guards.test.ts` failed 46 cases with `ENOSPC ... mkdtemp '/tmp/grugops-fg-XXXXXX'`. /tmp was at 96% of its inodes, with 10,988 leftover `grugops-*` test directories from earlier runs. These were not created by this plan, and I did not delete them. With `TMPDIR` on the home filesystem, the file passed 381/381. Clearing the leftover `/tmp/grugops-*` directories is a human decision.

## Plan-level verification
- `npm run typecheck`: exit 0
- `npm run freshness`: 106 committed `.js` files are fresh
- `npm run freshness:catalog`: 28 pages, 0 differences
- `npx vitest run scripts/generate-catalog.test.ts install/host-entry-docs.test.ts install/host-tools-prose.test.ts`: 106/106
- `npm run check:claim-anchors`: ALL CHECKS PASSED
- `node scripts/check-uat-oracles.js`: exit 0, no FAIL line
- `npx vitest run install/host-tools.test.ts scripts/check-uat-oracles.test.ts scripts/install-docs.test.ts`: pass
- Acceptance greps:
  - `LAUNCH_ROLE_SESSION`: 0
  - `subagents.verifiedLive` in the generator: 3
  - Codex row keeps its sentence: 1
  - Antigravity row qualified: 1
  - usage.md:13 qualified: 1
  - `LIVE-5` count: 10
  - `docs/reference/` diff since base: only orchestrator.md
  - WR-08 row grep: 1
  - `open:` line: 1, value 8

## User Setup Required

None. No external service configuration is required.

## Next Phase Readiness
- If plan 47-33 records a pass, setting the Antigravity row's `subagents.verifiedLive` and running `npm run generate:catalog` updates the Orchestrator page. That plan still edits the hand-written docs itself, including the docs/usage.md row qualified here.
- WR-06, WR-07 and IN-06 to IN-11 are still open.

## Self-Check: PASSED
- All 7 modified files were found on disk.
- Commits 19b1dfb8, 67164962 and afb69209 are ancestors of HEAD.

---
*Phase: 47-universal-consultant*
*Completed: 2026-12-06*
