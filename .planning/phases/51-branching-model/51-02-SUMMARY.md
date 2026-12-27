---
phase: 51-branching-model
plan: 02
subsystem: host-check
tags: [host-protection, pr_base, branch-protection, rulesets, merge-commit, tdd]
status: complete

requires:
  - phase: 33.1
    provides: "host-protection.js with its seven-row branch table, the ACCEPT reader and the static census"
  - phase: 51 (plan 01)
    provides: "the config key delivery.pr_base, whose value the new flag takes, and 51-clean-check.sh"
provides:
  - "flag --pr-base <name> of host-protection.js: one line `integration-base <name>: met | not met | UNKNOWN - verify`"
  - "JSON field integration_base (name, state, reasons, report_only), present only with the flag"
  - "ACCEPT entries mergeMethods and mergeQueueMethod"
affects: [51-05, 51-07, 51-09, 51-10, 51-11, 51-12]

actuals:
  tokens: 20118   # chars/4 over `git diff 0166d659..0c5c1e96` (80472 bytes)
  tasks: 2
  commits: 4
plan_head_before: 0166d65919a3ca25a4b9e70960c3f0c93d8c5d35
plan_head_after: 0c5c1e96e32b6a394bc9aa664813c4ee58c8072b

tech-stack:
  added: []
  patterns:
    - "a second reading over the same facts has its own state words, so it cannot be taken for the strict verdict"
    - "output that must not change is pinned by exit code, byte count and SHA-256, recorded from the older build"

key-files:
  created: []
  modified:
    - scripts/runnable-ref/host-protection.ts
    - scripts/runnable-ref/host-protection.js
    - scripts/runnable-ref/host-protection.test.ts
    - scripts/runnable-ref/host-protection-floor.test.ts

key-decisions:
  - "The base keeps the ruleset arm on its internal target record; its absence means the branch was never judged, and the line then gives that target's reason"
  - "When the same run's answers about the base disagree, the line says so in its own words, because the branch line's reason quotes the host's field name protected"
  - "The reasons are bounded on their own, so a long host message cannot cut off the sentence of 51 D-02"

patterns-established:
  - "Merge facts combine in the opposite direction to the floor rows: one source that forbids is enough"

requirements-completed: []   # BRANCH-03 continues in plans 51-05 to 51-14 and stays open

coverage:
  - id: D1
    description: "--pr-base prints one line that reads met only when the three floor items and the five merge facts are all shown"
    requirement: BRANCH-03
    verification:
      - kind: integration
        ref: "scripts/runnable-ref/host-protection.test.ts#host-protection.js — --pr-base: the three-item floor (51 D-01, D-03, D-04)"
        status: pass
      - kind: integration
        ref: "scripts/runnable-ref/host-protection.test.ts#host-protection.js — --pr-base: the merge-commit facts (51 D-05, BRANCH-03)"
        status: pass
    human_judgment: false
  - id: D2
    description: "Without the flag the text and the JSON are byte-identical to the build at 5b038207; with it, the table, the counts and the exit code are those of --branch"
    requirement: BRANCH-03
    verification:
      - kind: integration
        ref: "scripts/runnable-ref/host-protection.test.ts#host-protection.js — a run without --pr-base is byte-identical to the build at 5b038207 (51 D-04)"
        status: pass
      - kind: integration
        ref: "scripts/runnable-ref/host-protection.test.ts#host-protection.js — --pr-base: the flag (plan 51-02)"
        status: pass
    human_judgment: false
  - id: D3
    description: "Missing or unreadable approval items are listed with the sentence of 51 D-02 and never change the word"
    requirement: BRANCH-03
    verification:
      - kind: integration
        ref: "scripts/runnable-ref/host-protection.test.ts#an approval item that is not readable is listed the same way, beside not met and UNKNOWN - verify too"
        status: pass
    human_judgment: false
  - id: D4
    description: "Every new host value is read through readFact and hostField"
    requirement: BRANCH-03
    verification:
      - kind: unit
        ref: "scripts/runnable-ref/host-protection-floor.test.ts#host-protection.ts floor census (Gap A, CR-01, D-30, plan 33.1-22)"
        status: pass
    human_judgment: false

duration: 1h 36m
completed: 2026-12-27
---

# Phase 51 Plan 02: The integration-base reading of the host check Summary

**`host-protection.js --pr-base <name>` answers on its own line whether the host shows the 51 D-01 floor and takes a merge commit on that branch, while the seven-row table, the counts and the exit codes stay as they were**

## Performance

- **Duration:** 1 h 36 min, of which about 60 min was waiting to start vitest
- **Started:** 2026-12-27T10:41:06Z
- **Completed:** 2026-12-27T12:16:46Z
- **Tasks:** 2
- **Files modified:** 4

## Accomplishments

- `met` needs all eight facts read and true: a required pull request, no force pushes, no deletions, the repository setting for merge commits, the allowed merge methods of every pull request rule, no linear history in rulesets, the merge queue method, and no linear history in classic protection.
- Each conflict and each unread fact has its own reason, in one fixed order. `not met` wins, and both kinds of reason are listed.
- A conflict counts even from a ruleset the account can bypass. A floor item counts only from a source it cannot bypass.
- A base with 0 approvals reads `unprotected` with exit code 1 on its branch line and can read `met` on the new line.
- The flag adds at most the classic read of the named base. One case asserts that no GET request is sent twice.

## Task Commits

1. **Task 1: the flag and the three-item floor** - `dfbf13c5` (test), `e2949f75` (feat)
2. **Task 2: the merge-commit facts and the approvals** - `be00d190` (test), `0c5c1e96` (feat)

## TDD record

- **RED 1:** target `adds exactly one line, after the target lines and before the summary, and changes no other line and no exit code`. It failed on its assertion, because the program refused `--pr-base` as an unknown argument. 19 cases failed. Classifier: `RED_EVIDENCE_OK`. The five byte-identity cases passed by intent: the tree still held the build they pin.
- **RED 2:** target `the floor and every merge fact shown → met, with no reason and no report`. It failed on its assertion, because the task 1 build counts every merge fact as unread. 36 cases failed, the census case among them. Classifier: `RED_EVIDENCE_OK`. Cases that passed pin task 1 behavior, and one asserts an absence (the word protected).
- **GREEN:** both feat commits. No refactor commit was needed.
- The code of both tasks was drafted outside the tracked files during the wait, before either RED run. Each RED run was made on the build without that task's code.

## Verification

| Check | Result |
|-------|--------|
| Task 1: build, typecheck and the four named test files | exit 0, 4 files, 772 tests passed |
| Task 1: `--pr-base` without a value and empty | exit 0, prints `refused` |
| Task 2: build, typecheck, `freshness:runnable-embeds` and the four named test files | exit 0, 4 files, 807 tests passed |
| Task 2: the three merge facts in the shipped build | exit 0 |
| `npm run freshness`, `npm run check:build-parity` after the last commit | exit 0, exit 0 |
| `git diff 5b038207 -- scripts/runnable-ref/fixtures/host-strong.fixture.json` | empty |
| Eleven neighbouring test files that read the host check or pin kit text | exit 0, 2865 passed, 2 skipped |
| Ten guards in a clean clone, and the validator with `VALIDATE_KIT_ROOT=.` | exit 0 |

The vitest runs were made beside vitest runs of another project of the user, with one worker and a CPU temperature check before each start. No run had a timeout failure, and none was repeated.

Not run: the full suite, the end-to-end tests under `scripts/e2e/`, and any run against the real git host. Every host answer in the cases is a stub.

## Decisions Made

Three choices inside the plan's room, listed under `key-decisions`. None of them is a ruling by a human.

## Deviations from Plan

None of the deviation rules was needed, and no file outside the plan changed. Two details:

- The task 1 case that named the interim state (no merge fact read, so no base reads `met`) was replaced in task 2 by the case for the strong fixture, as its name announced.
- The table of refused command lines grew from 11 to 14 rows for the new flag, and its pinned size moved with a dated comment.

The census moved from 14 to 16 ACCEPT keys, from 20 to 24 `readFact` calls, and from 2 to 3 uses of `enabledFlag`.

## Issues Encountered

- The first executor run waited 60 minutes for a gap between the vitest runs of the other project and got none. It returned with drafts and no commits. The work went on after the coordinator reported the user's ruling that phase 51 may run its own vitest beside them, with a heat limit.

## Known Stubs

None.

## Next Phase Readiness

- **For 51-05:** read the word on the `integration-base` line, never the exit code. A `met` line can end with ` — report only: …`, so a test for the whole line must allow that tail.
- **`pr_base: origin/main` (left open by 51-01):** the line reads `UNKNOWN - verify` with the gh stub, also when a ruleset covers every name, because the classic answer `Branch not found` leaves linear history unread. The stub answer is modelled; the real host's answer is `UNKNOWN - verify`. The grammar still accepts the name.
- **For 51-10 (host docs), `UNKNOWN - verify`:** an account without administrator rights may never get `met`. The classic endpoint answers such an account with 404 `Not Found`, the check then reads the branch's own `protected` value, and `true` there leaves classic protection unread. Whether GitHub reports `true` for a branch that only a ruleset covers was not measured. The reading stays fail closed (51 D-01).
- **For 51-10, a wording point:** the approval items on the line are the requirement texts, for example `report only: requires at least one approving review; …`. They name what is not shown or not readable; the branch line says which of the two. The docs should say this.
- Classic protection has no documented field for allowed merge methods, so a conflict only such a setting would show is not seen (assumption A1).
- BRANCH-03 stays open: plans 51-05 to 51-14 carry it too.
- PA-1 to PA-6 and RES-1 are untouched and still wait for a human.

## Self-Check: PASSED

- This file and the four modified files exist
- dfbf13c5, e2949f75, be00d190 and 0c5c1e96 are ancestors of HEAD

---
*Phase: 51-branching-model*
*Completed: 2026-12-27*
