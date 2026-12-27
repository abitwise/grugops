---
phase: 51-branching-model
plan: 03
subsystem: installer
tags: [ask-rules, delivery, integration-branch, pr_base, claude-code, uninstall, tdd]
status: complete

requires:
  - phase: 51 (plan 01)
    provides: "deliveryIsIntegrationBranch and the parsed pr_base of install/delivery.ts"
  - phase: 47.1
    provides: "rulesToWrite with the delivery gate, and the skipped and left lines of the installer"
provides:
  - "rulesToWrite: 74 ask rules under integration-branch, 22 of them push rules made from pr_base"
  - "omission key `delivery.model`"
  - "export isIntegrationPushAskRule(rule), a shape test for reports only"
  - "installer and uninstaller lines for push rules of an earlier base or model"
  - "ask-probe/run-ask-cases.mjs, a zero-token harness with a case table, and 51-ASK-RULE-EVIDENCE.md"
affects: [51-10, 51-11, 51-14]

actuals:
  tokens: 24031   # chars/4 over `git diff a7dec689..77b35e50` (96127 bytes)
  tasks: 3
  commits: 5
plan_head_before: a7dec68972c602ed93566337fb4c28677522539a
plan_head_after: 77b35e5006d35600b622ea77798c52b04e225715

tech-stack:
  added: []
  patterns:
    - "one table of texts before and after the base name both builds the rules and recognises them"
    - "a rule made from a configuration value is found again through the ledger and its shape, never by shape alone"

key-files:
  created:
    - .planning/phases/51-branching-model/ask-probe/mock-api.mjs
    - .planning/phases/51-branching-model/ask-probe/run-ask-cases.mjs
    - .planning/phases/51-branching-model/51-ASK-RULE-EVIDENCE.md
  modified:
    - install/checkpoint-ask-rules.ts
    - install/checkpoint-ask-rules.js
    - install/checkpoint-ask-rules.test.ts
    - install/install.ts
    - install/install.js
    - install/uninstall.ts
    - install/uninstall.js
    - install/install.test.ts
    - install/installer-dry-run.test.ts

key-decisions:
  - "The 22 push rules stand where the git push row stood, so the written order is 3 gh pr merge, 22 push, 49 deploy: the merge checkpoint comes first in the existing order"
  - "With the merge checkpoint lowered, earlier narrow push rules are counted in the checkpoint's left line, because the checkpoint is then the reason they are not wanted"
  - "The shape test refuses a name that starts with `.`, `/` or `-`, which no legal base does, so a user's own `Bash(git push * --tags)` is not reported as one of these rules"

patterns-established:
  - "A probe row counts as `ran` only when a ref of the remote changed, and as `denied` only when none did"

requirements-completed: []   # BRANCH-09 continues in plans 51-10 and 51-14 and stays open

coverage:
  - id: D1
    description: "A valid integration-branch setting gives exactly 74 rules in one order, and every other setting gives what it gave before"
    requirement: BRANCH-09
    verification:
      - kind: unit
        ref: "install/checkpoint-ask-rules.test.ts#checkpoint ask rules: the integration-branch model (51 D-14, D-15, D-16)"
        status: pass
    human_judgment: false
  - id: D2
    description: "The installer says which push rules it wrote, skipped and left, and uninstall removes what the ledger records and nothing else"
    requirement: BRANCH-09
    verification:
      - kind: integration
        ref: "install/install.test.ts#ask rules: install side (D-18), the six cases about integration-branch"
        status: pass
      - kind: integration
        ref: "install/installer-dry-run.test.ts#DRY_RUN=1 with the integration-branch model writes nothing, says it would add 74 rules, and names delivery.model (plan 51-03)"
        status: pass
    human_judgment: false
  - id: D3
    description: "On Claude Code 2.1.356 the installed rules leave ordinary pushes alone and stop the measured force and base spellings; the known misses are recorded"
    requirement: BRANCH-09
    verification:
      - kind: other
        ref: "node .planning/phases/51-branching-model/ask-probe/run-ask-cases.mjs, exit 0, 92 of 92 rows on 2026-12-27"
        status: pass
    human_judgment: false

duration: 18 min
completed: 2026-12-27
---

# Phase 51 Plan 03: The ask rules of the integration-branch model Summary

**Under `integration-branch` the installer writes 22 push rules, for force pushes and for pushes that name `pr_base`, in place of the 3 broad ones, keeps the `gh pr merge` rules, and says what it wrote, skipped and left; a committed harness measured what they match on Claude Code 2.1.356**

## Performance

- **Duration:** 18 min
- **Started:** 2026-12-27T12:19:43Z
- **Completed:** 2026-12-27T12:38:01Z
- **Tasks:** 3
- **Files:** 3 created, 9 modified

## Accomplishments

- 74 rules for a valid setting: 49 deploy, 3 `gh pr merge`, 22 push. A setting the grammar refuses, `push_main: true` beside the model included, writes all 55 static rules. A lowered merge checkpoint gives 49. Each number is pinned by a test.
- The base name comes from an ok parse only. Ten crafted names (`main*`, `main)`, `a b` and others) give the 55 static rules.
- The skipped line names `delivery.model` and the narrower rules. One left line covers push rules of an earlier base or model.
- When the 3 broad rules are still there after a switch, the left line says that every push still prompts. Claude Code asks when any rule matches, so the narrower rules are quiet only once the broad ones are gone.
- Uninstall removes what the ledger records. It names an unrecorded push rule of this shape and leaves it.
- 92 of 92 probe rows as expected.

## Task Commits

1. **Task 1: the rule list** - `541b0c24` (test), `680c06ba` (feat)
2. **Task 2: installer and uninstaller reports** - `d2748f4a` (test), `bc137d8a` (feat)
3. **Task 3: the measurement** - `77b35e50` (test)

## TDD record

- **RED 1:** target `a valid setting gives 74 rules in one order: 3 gh pr merge, 22 push, 49 deploy, with no duplicate`. It failed on its assertion: the module gave the 52 rules of a setting with an agent merger. 6 cases failed. Classifier: `RED_EVIDENCE_OK`. The new cases that passed pin behavior that must not change, or check the bodies as written out in the test. A first red run expected the deploy rules first; that expectation was wrong and was corrected before the commit (see Deviations).
- **RED 2:** target `a switch to integration-branch keeps the 3 broad push rules, says so in one left line, and adds the 22 narrower ones`. It failed on its assertion: the line said `delivery.model is true`. 7 cases failed. Classifier: `RED_EVIDENCE_OK`.
- **GREEN:** both feat commits. No refactor commit was needed.

## Verification

| Check | Result |
|-------|--------|
| Task 1: build, typecheck and the two named test files | exit 0, 2 files, 208 tests passed |
| Task 1: inline count check | `rule counts: 74 55 49 55`, exit 0 |
| Task 2: build, typecheck and the six named test files | exit 0, 6 files, 188 tests passed |
| Task 2: `install/install.test.ts`, run together with `agents-record` and `message-references` | exit 0, 3 files, 784 passed, 1 skipped |
| Task 3: syntax of both files, and the mock equal to the original | exit 0 |
| Task 3: the probe | exit 0, 92 of 92 rows |
| `npm run freshness`, `npm run check:build-parity` after the task 2 commit | exit 0, exit 0 |
| 14 guards in a clean clone, and the validator with `VALIDATE_KIT_ROOT=.` | exit 0 |
| `scripts/check-foundation-guards.test.ts` and `scripts/context-io.test.ts` | exit 0, 2 files, 1149 passed, 1 skipped |

The skipped test in `install/install.test.ts` is the one the baseline has. During the six-file run one import line in `install/install.ts` was moved; the build after it and the later run of `install.test.ts` cover the final text. The vitest runs and the probe ran beside work of another project of the user, each after the CPU temperature check.

The probe was run once. It started nothing else of this repository beside it, and no process and no temporary folder of it was left.

Not run: the full suite, and the end-to-end tests under `scripts/e2e/`. Not measured: an interactive session, other permission modes, other Claude Code versions.

## Decisions Made

Three choices inside the plan's room, listed under `key-decisions`. None of them is a ruling by a human.

## Deviations from Plan

**1. The order of the 74 rules**
- **Plan text:** the 49 deploy rules, then the 3 `gh pr merge` rules, then the 22 push rules
- **What the code does:** the merge checkpoint comes first, as in the 55-rule list that must keep its order, and the plan's action asks for table order with the push rules in the place of the `git push` row
- **Effect:** the order is 3, 22, 49. The counts and the content are those of the plan. The test pins the order

**Additions within the plan's files**
- One more installer case for a lowered merge checkpoint after the model, and one for a user's own copy of a narrow rule.
- The probe has two rows for the base `dev`, and git in the probe reads no user configuration and may use the `file` protocol only.

No deviation rule was needed, and no file outside the plan changed.

## Issues Encountered

None.

## Known Stubs

None.

## Next Phase Readiness

- **For 51-10:** `install/README.md` §5(b) still says that `delivery.merger: agent` drops the `gh pr merge` rules and names no model. Under `integration-branch` that sentence is wrong until 51-10 changes it. The known misses to name are in 51-ASK-RULE-EVIDENCE.md.
- **For 51-10, a point users will meet:** a repository that switches from another setting keeps the 3 broad rules, and every push prompts until someone deletes them by hand or runs uninstall and install again. The installer says so in its left line.
- BRANCH-09 stays open: plans 51-10 and 51-14 carry it too.
- PA-1 to PA-6 and RES-1 are untouched and still wait for a human.

## Self-Check: PASSED

- The three created files and this file exist
- 541b0c24, 680c06ba, d2748f4a, bc137d8a and 77b35e50 are ancestors of HEAD

---
*Phase: 51-branching-model*
*Completed: 2026-12-27*
