---
phase: 51-branching-model
plan: 01
subsystem: config-grammar
tags: [delivery, branching-model, pr_base, validator, config-reference, baseline, tdd]
status: complete

requires:
  - phase: 47.1
    provides: "install/delivery.ts, the one grammar of the `delivery` setting, with its fail-closed predicates"
provides:
  - "config keys `delivery.model` and `delivery.pr_base`, checked by parseDeliveryConfig and printed by the structure validator"
  - "exports DELIVERY_MODELS, type DeliveryModel, deliveryIsIntegrationBranch, deliveryModelOf"
  - "the shape of each model in agent-factory/config/factory.config.md"
  - "51-clean-check.sh: one command on tracked and staged content only"
  - "51-BASELINE.md: 14 guards at exit 0 and a full suite without a failing test at 114d6c23"
affects: [51-03, 51-04, 51-05, 51-06, 51-07, 51-09, 51-14]

actuals:
  tokens: 23717   # chars/4 over `git diff 114d6c23..bcc884c2` (94868 bytes)
  tasks: 3
  commits: 5
plan_head_before: 114d6c23ef9bb44cdb369950a46382d1a8f8e482
plan_head_after: bcc884c2d7bfe72a2ea66eaa52caca7b021989e6

tech-stack:
  added: []
  patterns:
    - "a label table that is only compared with the effective keys; null in the reading means absent and nothing else"
    - "guards run in a clean clone of the commit that `git stash create` prints, so an untracked file cannot change them"

key-files:
  created:
    - .planning/phases/51-branching-model/51-clean-check.sh
    - .planning/phases/51-branching-model/51-BASELINE.md
  modified:
    - install/delivery.ts
    - install/delivery.js
    - install/delivery.test.ts
    - scripts/validate-agent-factory.ts
    - scripts/validate-agent-factory.js
    - scripts/validate.test.ts
    - scripts/config-governance-consistency.test.ts
    - agent-factory/config/factory.config.md
    - install/agents-record.test.ts
    - scripts/flow-guidance-text.test.ts

key-decisions:
  - "The label is also compared with `merger` for trunk, so `model: trunk` with a human merger gets a finding that names the label, beside the existing local-main finding"
  - "The refused prefixes refs/, heads/, remotes/ and grugops/ are matched without letter case, for the reason the equality check has: some file systems treat such names as one"
  - "Unknown keys are now reported in name order, so no finding depends on the key order in the file"

patterns-established:
  - "One accepted-shape row per member of DELIVERY_MODELS: a new model turns the suite red until the table changes"

requirements-completed: []   # BRANCH-01 and BRANCH-02 continue in later plans of this phase and stay open

coverage:
  - id: D1
    description: "Each of the three models is accepted in its one shape, and a setting that does not fit its label is refused by a finding that names both keys"
    requirement: BRANCH-01
    verification:
      - kind: unit
        ref: "install/delivery.test.ts#delivery: the model label is checked against the other keys (51-01, BRANCH-01, BRANCH-02)"
        status: pass
      - kind: integration
        ref: "scripts/validate.test.ts#delivery config arm (47.1-01), the cases marked (51-01)"
        status: pass
    human_judgment: false
  - id: D2
    description: "`pr_base` is needed by integration-branch alone, differs from `target` in more than letter case, and neither name may read as another git ref there"
    requirement: BRANCH-02
    verification:
      - kind: unit
        ref: "install/delivery.test.ts#delivery: the model label is checked against the other keys (51-01, BRANCH-01, BRANCH-02)"
        status: pass
    human_judgment: false
  - id: D3
    description: "A setting without `model` keeps its meaning, and deliveryModelOf describes it as trunk or github-flow"
    requirement: BRANCH-01
    verification:
      - kind: unit
        ref: "install/delivery.test.ts#the same setting with no model and no pr_base reads as before, with both null (51 D-20)"
        status: pass
      - kind: unit
        ref: "install/delivery.test.ts#the model read from the keys is the label, or the one the flow describes, or null"
        status: pass
    human_judgment: false
  - id: D4
    description: "The config reference documents both keys and the shape of each model"
    requirement: BRANCH-01
    verification:
      - kind: unit
        ref: "scripts/config-governance-consistency.test.ts#the delivery object — the twin documents the grammar the module declares (47.1-01)"
        status: pass
    human_judgment: false
  - id: D5
    description: "A clean-clone helper and a recorded baseline of guards and tests at the phase base commit"
    verification:
      - kind: other
        ref: "the two <automated> checks of task 3, both exit 0 on 2026-12-27"
        status: pass
    human_judgment: false

duration: 60 min
completed: 2026-12-27
---

# Phase 51 Plan 01: The delivery grammar with model and pr_base Summary

**`delivery.model` (trunk, github-flow, integration-branch) as a checked label and `delivery.pr_base` as the host-protected base, each misfit refused by key name from `install/delivery.ts` through the validator, plus a clean-clone helper and a baseline without a failing test**

## Performance

- **Duration:** 60 min, of which the full suite at the base commit took 48 min 33 s
- **Started:** 2026-12-27T09:37:02Z
- **Completed:** 2026-12-27T10:37:43Z
- **Tasks:** 3
- **Files:** 2 created, 10 modified

## Accomplishments

- One accepted shape per model. A setting that does not fit its label is refused by a finding that names the label and the key, says how the key reads, and says how to fix it.
- `push_main: true` beside `integration-branch` is refused: the model is itself the permission to push the integration and batch branches, and nothing else.
- `pr_base` is required under `integration-branch`, refused everywhere else, and refused when it equals `target` in any letter case.
- A setting with no `model` keeps its meaning. `deliveryModelOf` describes it for people; `deliveryIsIntegrationBranch` is true only for an ok reading with that label.
- `51-clean-check.sh` and `51-BASELINE.md`. At 114d6c23: 14 guards exit 0; 170 test files, 16703 tests, 16683 passed, 0 failed, 20 skipped.

## Task Commits

1. **Task 1: tracer** - `310d1a22` (test), `49174d73` (feat)
2. **Task 2: the label table** - `4055f32f` (test), `bd202203` (feat)
3. **Task 3: helper and baseline** - `bcc884c2` (chore)

## TDD record

- **RED 1:** target `integration-branch with push_main true is refused by one line naming delivery.model and delivery.push_main (51-01)` in `scripts/validate.test.ts`. It failed on its assertion, two unknown-key findings where one label finding was expected. Classifier: `RED_EVIDENCE_OK`, on a JUnit report. A first record from the `tap-flat` reporter was refused as `invalid_record`, because the multi-line output is not valid TAP. The JUnit rerun was made after commit 310d1a22, before any code changed.
- **RED 2:** target `refuses pr_base Main with target main, naming the keys` in `install/delivery.test.ts`. It failed on its assertion, an ok reading where a refusal was expected. Classifier: `RED_EVIDENCE_OK`. Cases that already passed at that point pin behavior of task 1 or behavior that must not change. One case failed because `deliveryModelOf` did not exist yet.
- **GREEN:** both feat commits. No refactor commit was needed.

## Verification

| Check | Result |
|-------|--------|
| Task 1: build and the three named test files | exit 0, 3 files, 470 tests passed |
| Task 1: inline check | `tracer path: true`, exit 0 |
| Task 2: build, typecheck and the three named test files | exit 0, 3 files, 538 tests passed; run again with the two extra files below: 5 files, 1184 tests passed |
| Task 2: inline check | `label table: true`, exit 0 |
| Task 3: the three guards in a clean clone, without the user's file | exit 0 |
| Task 3: the form of 51-BASELINE.md | exit 0 |
| `npm run freshness`, `npm run check:build-parity` | exit 0, exit 0 |
| `51-clean-check.sh node scripts/check-foundation-guards.js` | exit 0 |
| `git diff 5b038207 --stat -- agent-factory/roles` | empty |

The tracer checks were green before task 2 started, and task 2 ran the same files again.

Not run: the full suite on the code of this plan. The full run of this plan was on the base commit. The end-to-end tests under `scripts/e2e/` were not run either.

## Decisions Made

Three choices inside the plan's room, listed under `key-decisions`. None of them is a ruling by a human.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 3 - Blocking] Two pins in test files the plan does not declare**
- **Found during:** Task 2, by running the neighbouring test files
- **Issue:** the plan changes the config-reference sentence about landing, which `scripts/flow-guidance-text.test.ts` pins word for word. It also asks for findings that say to remove a key, and `install/agents-record.test.ts` holds a two-sided census of every removal sentence in the product modules
- **Fix:** the pinned sentence follows the new text. The census got one row that names what is removed, and its counts moved from 157 to 160 hits and from 109 to 110 rows, as its own rule asks. No case was weakened or removed
- **Files modified:** scripts/flow-guidance-text.test.ts, install/agents-record.test.ts
- **Verification:** both files green
- **Committed in:** bd202203

**Total deviations:** 1 auto-fixed (blocking). **Impact:** two more test files changed; no change in behavior.

### Additions within the plan's files

- 51-BASELINE.md also holds a table with the number of tests per file, because plan 51-14 looks for files with fewer cases and the JSON report lies outside the repository.

## Issues Encountered

- Other vitest processes, of another project of the user, ran on the machine when the baseline run ended. None ran when it started. They were left alone. The baseline has no failing test, so the shared load did not change its list.

## Known Stubs

None.

## Next Phase Readiness

- Plan 51-03 can read `deliveryIsIntegrationBranch` and the parsed `pr_base`.
- Workflow 05 does not name `model` and `pr_base` yet. The config reference already says that an agent never lands a branch that changes them (Workflow 05 step 8), so that sentence is ahead of the workflow until its plan lands.
- A `pr_base` of `origin/main` with `target` `main` still parses. The grammar cannot know the names of the remotes, and the plan's list of refused prefixes does not cover it. Whether the host-protection reading catches it is `UNKNOWN - verify`.
- BRANCH-01 and BRANCH-02 stay open: later plans of the phase carry both.
- PA-1 to PA-6 and RES-1 are untouched and still wait for a human.

## Self-Check: PASSED

- 51-clean-check.sh, 51-BASELINE.md and this file exist
- 310d1a22, 49174d73, 4055f32f, bd202203 and bcc884c2 are ancestors of HEAD

---
*Phase: 51-branching-model*
*Completed: 2026-12-27*
