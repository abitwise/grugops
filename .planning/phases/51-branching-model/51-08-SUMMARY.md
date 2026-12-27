---
phase: 51-branching-model
plan: 08
subsystem: kit-registration
tags: [workflow-21, integration-branch, kit-counts, disposition-register, hook-manifest, catalog]
status: complete

requires:
  - phase: 51 (plan 07)
    provides: "the text of Workflow 21 as a draft, its pins and its git cases, and its number of stop bullets"
  - phase: 51 (plan 01)
    provides: "51-clean-check.sh and 51-BASELINE.md"
provides:
  - "agent-factory/workflows/21-integration-branch.md in the kit, byte for byte the draft of plan 51-07"
  - "Workflow 21 in every count, register, scan, mirror and catalog that names the workflow set"
  - "one disposition row per clause of Workflow 21: 316 rows"
affects: [51-09, 51-10, 51-11, 51-12, 51-13, 51-14]

actuals:
  tokens: 29649   # chars/4 over `git diff 85110649..450e810f` (118595 bytes)
  tasks: 2
  commits: 2
plan_head_before: 85110649812b3e401994e642812b112148987841
plan_head_after: 450e810ffe9235b71c580cd175edf90feda557b7

tech-stack:
  added: []
  patterns:
    - "a new workflow is registered in this order: file, register row, counts from each gate's refusal, build, generators, disposition rows"

key-files:
  created:
    - agent-factory/workflows/21-integration-branch.md
    - docs/audit/29-style-dispositions/51-08.md
  modified:
    - scripts/kit-model.ts
    - scripts/checkpoints.ts
    - scripts/check-banned-claims.ts
    - scripts/check-imperative-lexicon.ts
    - scripts/check-foundation-guards.test.ts
    - docs/audit/28-disposition-register.md
    - docs/audit/28-safety-surface-exclusions.md
    - docs/reference/README.md
    - docs/reference/agents/orchestrator.md
    - hooks/hook-entry.ts

key-decisions:
  - "The seven stop bullets of Workflow 21 carry no checkpoint tag, because no dial value lets an agent go past any of them"

patterns-established: []

requirements-completed: []   # BRANCH-04, BRANCH-05 and BRANCH-07 are shared with later plans of this phase and stay open

coverage:
  - id: D1
    description: "Workflow 21 is in the kit with the text plan 51-07 pinned, and every gate that counts workflows counts it"
    requirement: BRANCH-04
    verification:
      - kind: unit
        ref: "scripts/kit-model.test.ts#exports the exact expected cardinalities (ROLE_COUNT 20 / WORKFLOW_COUNT 22)"
        status: pass
      - kind: unit
        ref: "scripts/flow-guidance-text.test.ts#Workflow 21 takes a batch to the base through a pull request a human merges (plan 51-07)"
        status: pass
      - kind: other
        ref: "51-clean-check.sh over eleven guards, npm run freshness, check:build-parity and the validator"
        status: pass
    human_judgment: false
  - id: D2
    description: "The admission hook accepts the rebuilt modules"
    verification:
      - kind: other
        ref: "npm run freshness:hook-manifest"
        status: pass
      - kind: integration
        ref: "hooks/admission-guard.test.ts"
        status: pass
    human_judgment: false
  - id: D3
    description: "Every clause of Workflow 21 has a recorded reason"
    verification:
      - kind: other
        ref: "node scripts/check-diff-disposition.js"
        status: pass
    human_judgment: true
    rationale: "The gate proves that each clause has a row. Whether the reason is right is for a named human who reads the rows"

duration: 16 min
completed: 2026-12-27
---

# Phase 51 Plan 08: Registration of Workflow 21 Summary

**The integration-branch workflow is now part of the kit: every count, scan, register and catalog knows it as the 22nd workflow, the hook manifest matches the rebuilt modules, and each of its 316 clauses has a recorded reason**

## Performance

- **Duration:** 16 min
- **Started:** 2026-12-27T14:13:46Z
- **Completed:** 2026-12-27T14:29:45Z
- **Tasks:** 2
- **Files:** 2 created (one of them by `git mv`), 21 modified

## Accomplishments

- **The move.** `git mv` without an edit; git reports 0 changed lines. The pins and the git cases of plan 51-07 now read the kit file and pass.
- **The counts.** Each one was read from its own refusal before it moved, and each comment quotes that refusal.
- **The rows.** 316 rows, 17 of them for `## Stop conditions` (14) and `## Commit` (3) with a filled companion cell.
- No file under `agent-factory/roles/` changed since 5b038207, and no role byte budget line moved.

## The counts

The numbers in the plan's table still held at 85110649. Each difference is explained by this one file.

| Constant or list | Before | After | Read from |
|---|---|---|---|
| `WORKFLOW_COUNT` | 21 | 22 | check-foundation-guards |
| lowercase workflow names in kit-model.test.ts | 5 | 6 | the test |
| `WORKFLOW_STOP_BULLET_COUNT` | 69 | 76 | `assertLiveCorpusCardinality`, seven new bullets |
| `RECORDED_TOTAL_SITES` | 19 | 19 | no new bullet has a tag |
| `BANNED_CLAIM_SCAN_COUNT` | 306 | 307 | check-banned-claims, in a clean clone |
| `GOVERNED_CORPUS_COUNT` | 75 | 76 | check-imperative-lexicon |
| `TECHNICAL_NAMES_COUNT` | 81 | 82 | check-imperative-lexicon |
| `AUDIT_SET_COUNT` literal | 42 | 43 | audit-prepass.test.ts |
| `SCAN_SET_SIZE` | 91 | 92 | trace-instructions.test.ts |

The mirror list of check-foundation-guards.test.ts and the disposition register each gained one entry.

## Task Commits

1. **Task 1: the move, the counts and the generated lists** - `96a9226e` (feat)
2. **Task 2: the disposition rows** - `450e810f` (docs)

`check-diff-disposition` is red at 96a9226e, as the plan expects, and green at 450e810f.

## Verification

| Check | Result |
|-------|--------|
| Task 1: typecheck, `freshness:hook-manifest`, `freshness:catalog` | exit 0 each |
| Task 1: the twelve named test files, before the commit | exit 1: 1623 passed, **1 failed** |
| `scripts/floor-invariance.test.ts` after the commit | passed |
| Task 1: draft gone, no test reads it, and four guards on staged content | exit 0 |
| Task 2: `check-diff-disposition` | exit 0, 0 findings over 46 files |
| Task 2: the three named test files in the working tree | exit 1: **11 failed**, all in `check-banned-claims.test.ts` |
| The same three files in a clean clone | exit 0, 309 passed |
| Task 2: eleven guards, `freshness`, `check:build-parity` and the validator on staged content | exit 0, no RED line |
| `freshness:runnable-embeds`, `freshness:adapters`, `freshness:guarantees`, `freshness:skill-twins`, `freshness:host-entries` | exit 0 each |
| 15 neighbouring test files | exit 0, 1906 passed, 1 skipped |

- **The one failure of task 1** is the case that wants `hooks/hook-entry.ts` to have no uncommitted change against HEAD. It cannot pass before a commit that changes that file.
- **The eleven failures of task 2** appear only in the working tree, which holds the user's untracked file. The clean clone has the same tracked content without that file.

Not run: the full suite and the end-to-end tests under `scripts/e2e/`.

## Lists that end at Workflow 20 and were left alone

From `git grep -n '20-upstream-sources' -- ':!.planning' ':!docs/audit'`:

- `CHANGELOG.md` and `CONTRIBUTING.md` record what release 3.1.0 held.
- `agent-factory/config/factory.config.md`, `contracts/upstream.md`, `contracts/build-request.md` and `docs/upstream-sources.md` point at the upstream procedure. They are not lists of workflows.
- `docs/reference/agents/architect-design.md`, `ba-pm.md` and `greenfield-mapper.md` are generated, and those roles have no part in Workflow 21.
- `scripts/flow-guidance-text.test.ts`: the case "Workflows 14, 15 and 20 name no `open_pr`" covers files that carried a retired key. Workflow 21 does not hold the word. The other places read Workflow 20 itself.
- The remaining hits are dated history comments.

## Decisions Made

One, listed under `key-decisions`. It is not a ruling by a human.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 3 - Blocking] A generated page outside the plan's file list changed**
- **Found during:** task 1
- **Issue:** `npm run generate:catalog` also writes `docs/reference/agents/orchestrator.md`, which lists the workflows of that role. Without it the catalog is stale
- **Fix:** the page was committed as the generator wrote it
- **Committed in:** 96a9226e

**Total deviations:** 1 auto-fixed. **Impact:** one more generated file.

No sentence of the workflow changed while the rows were written, and no gate had a finding in text of plans 51-01 to 51-07.

## Issues Encountered

None beyond the test results above.

## Known Stubs

None. Workflow 21 names Workflow 00 step 12 for the human's word about an existing branch, and that step does not ask for it yet. Plan 51-09 writes it. Until then the kit text points at a question that is not there.

## Next Phase Readiness

- **For 51-09:** the path `agent-factory/workflows/21-integration-branch.md` exists, so the pointers can be written. A changed clause of Workflow 21 now needs a row in the plan's own disposition file.
- **For any plan that adds or removes a stop bullet:** `WORKFLOW_STOP_BULLET_COUNT` is 76, and `scripts/checkpoints.js` is hashed, so `npm run generate:hook-manifest` comes after the build.
- **For the human who reads the rows:** the rows name PA-1, PA-3 and PA-6 as assumptions of the planner. No human has ruled on them; plan 51-14 asks.
- BRANCH-04, BRANCH-05 and BRANCH-07 stay open: later plans of the phase carry them too.

## Self-Check: PASSED

- Both created files, the modified files and this file exist
- 96a9226e and 450e810f are ancestors of HEAD

---
*Phase: 51-branching-model*
*Completed: 2026-12-27*
