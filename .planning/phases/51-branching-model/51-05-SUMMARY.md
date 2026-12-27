---
phase: 51-branching-model
plan: 05
subsystem: workflow-text
tags: [delivery, integration-branch, workflow-05, host-floor, git-push, held-ticket, merge-commit]
status: complete

requires:
  - phase: 51 (plan 02)
    provides: "host-protection.js --pr-base and its integration-base line, which can go on after `met` with a report"
  - phase: 51 (plan 04)
    provides: "step 7's answer whether the model is in force, the fetch of the base and of the remote `target`, and COMMANDS in the git test"
provides:
  - "Workflow 05 step 8: the base checks and the branch checks, each named and written out once"
  - "the push of the integration branch with its full ref name, and the hold for a ticket with `push_main: false`"
  - "the pull request route behind the same floor, and the landing of base changes with their history"
  - "the note opening `Landing: <ID> <S>`, by which git finds the commit that landed a ticket"
affects: [51-06, 51-07, 51-08, 51-09, 51-10, 51-11, 51-12, 51-13, 51-14]

actuals:
  tokens: 25515   # chars/4 over `git diff d951bac8..ca460cad` (102061 bytes)
  tasks: 2
  commits: 4
plan_head_before: d951bac8c647295137845888901077423bfa6e03
plan_head_after: ca460cad42a470dac9333d614b9567c4a1c73623

tech-stack:
  added: []
  patterns:
    - "a list of checks has one name and one place; every push refers to the name"
    - "a push gives its destination as a full ref name, so no upstream and no push setting decides it"

key-files:
  created:
    - docs/audit/29-style-dispositions/51-05.md
  modified:
    - agent-factory/workflows/05-pr-quality-gate.md
    - scripts/flow-guidance-text.test.ts
    - scripts/integration-branch-git.test.ts

key-decisions:
  - "The text compares the start of the integration-base line, so the approval report after `met` does not stop a landing"
  - "A look for held tickets that fails stops the push, because it gave no answer"
  - "On the pull request route the check for base changes compares with the remote `target`, since the host merges into that one"

patterns-established:
  - "A pin over all push commands of Workflow 05 refuses a destination that is not a full ref name"

requirements-completed: []   # BRANCH-03 and BRANCH-05 are shared with later plans of this phase and stay open

coverage:
  - id: D1
    description: "Under the model every landing, push and pull request command of Workflow 05 stands behind the base checks, on both routes"
    requirement: BRANCH-03
    verification:
      - kind: unit
        ref: "scripts/flow-guidance-text.test.ts#step 8 lands under the integration-branch model only behind the base checks (plan 51-05; BRANCH-03, BRANCH-05)"
        status: pass
    human_judgment: true
    rationale: "The pins show that the sentences are there and in order. Whether an agent follows them is for the red-team plans 51-11 and 51-12"
  - id: D2
    description: "The git answers behind the branch checks, the first push and the push of the landing records"
    requirement: BRANCH-05
    verification:
      - kind: integration
        ref: "scripts/integration-branch-git.test.ts#the integration branch before a landing and a push (51-05; BRANCH-03, D-01, D-07)"
        status: pass
    human_judgment: false
  - id: D3
    description: "A held ticket is found in the range a push would carry and in the history of that range"
    requirement: BRANCH-05
    verification:
      - kind: integration
        ref: "scripts/integration-branch-git.test.ts#the look for held tickets (51-05; D-07, planner assumption PA-3)"
        status: pass
    human_judgment: true
    rationale: "The hold itself is planner assumption PA-3, on which no human has ruled; plan 51-14 asks"
  - id: D4
    description: "A branch that brings base changes lands with a merge commit or a fast-forward on both routes and is never rebased"
    requirement: BRANCH-05
    verification:
      - kind: unit
        ref: "scripts/flow-guidance-text.test.ts#D-12: a branch that brings base changes lands with a merge commit or a fast-forward on both routes, and has no other way"
        status: pass
    human_judgment: false

duration: 18 min
completed: 2026-12-27
---

# Phase 51 Plan 05: The landing under integration-branch Summary

**Workflow 05 step 8 lets a ticket land under integration-branch only after three base checks on that same landing, pushes the integration branch by its full ref name, holds every push that would carry a ticket with `push_main: false`, and keeps the history of base changes on both routes**

## Performance

- **Duration:** 18 min
- **Started:** 2026-12-27T13:09:25Z
- **Completed:** 2026-12-27T13:28:14Z
- **Tasks:** 2
- **Files:** 1 created, 3 modified

## Accomplishments

- **The base checks:** the three copies agree and both branches were fetched in this run; the host check prints `integration-base <pr_base>: met`; and it looked at the repository the push goes to. Only exit `2` of the question about `target` stands in for a fetch.
- **The branch checks:** the integration branch tracks itself or nothing, the local one holds the fetched remote one, and no held ticket is in the range. The stop on another tracked branch names the human's command.
- The push of the integration branch needs no `push_main` and gives the full ref name. The push of the landing records now gives one too, under every model.
- A ticket with its own pull request meets the same base checks before its landing push and its merge.
- A branch that brings the base in is merged, never squashed or rebased, whatever `merge_style` says.
- The agent-merge paragraph and the host-refusal stop bullet are byte for byte as before. Seven stop bullets, as before.

## Task Commits

1. **Task 1: the checks, the local landing and its push** - `bafe90ab` (test), `2b537e3b` (feat), `bdd46b71` (fix)
2. **Task 2: the pull request route and base changes** - `ca460cad` (feat)

## TDD record

- **RED (task 1):** target `PA-3: a held ticket is found in the range and in its history, and holds every push that would carry it`. It failed on its assertion, because Workflow 05 had no paragraph for the model. 18 cases failed: the 17 new text pins and the check that the workflow holds the commands. Classifier: `RED_EVIDENCE_OK`.
- **No RED for the git cases.** The eleven new git cases of task 1 passed on their first run. They show what git already does, and no code was written for them.
- **GREEN:** `2b537e3b`. No refactor commit.
- Task 2 is a plain task. Its text and its pins were written together, so its pins and its one git case were never seen to fail.
- To see that the git cases can fail, one run used a copy of the test with eight changed commands. Ten of the twelve new cases failed. The other two use no changed command in a way that matters to them: the push with the full name, and the question to a remote that does not answer. The copy was deleted and is not committed. This was a check of the test, not a RED run.

## Verification

| Check | Result |
|-------|--------|
| Task 1: the three named test files | exit 0, 608 tests passed |
| Task 1: `check-diff-disposition`, `check-kit-refs`, `check-foundation-guards` | exit 0 each |
| Task 1: inline check of the paragraph, the old push sentence and seven stop bullets | exit 0 |
| Task 2: the two named test files | exit 0, 499 tests passed |
| Task 2: `check-diff-disposition`, `check-imperative-lexicon`, `check-foundation-guards` | exit 0 each |
| Task 2: inline check of the paragraph, the landing-records push and the two unchanged texts | exit 0 |
| `51-clean-check.sh node scripts/check-banned-claims.js` | exit 0 |
| 14 guards in a clean clone, the four of this plan among them, and the validator with `VALIDATE_KIT_ROOT=.` | exit 0 |
| `npx tsc --noEmit`, `npm run freshness`, `npm run check:build-parity` | exit 0 each |
| 17 neighbouring test files that read Workflow 05, pin kit text or count test files | exit 0, 2786 passed, 1 skipped |

Not run: the full suite, the end-to-end tests under `scripts/e2e/`, and any run against a real git host. Not measured: git on Windows or macOS, and any git version but 2.53.0. No command touched the real remote of this repository.

## Assumptions in the text that no human has ruled on

Plan 51-14 asks a named human about them. The kit text states them as rules and does not say that a human decided them.

- **PA-1:** `## Board moves` says that under the model the landing `Done` waits for is the one on the integration branch.
- **PA-2:** under `trunk` the push stops only when `target` tracks another protected branch.
- **PA-3:** a ticket whose `## Delivery` section holds `push_main: false` holds every later push that would carry it, of the integration branch, of a batch or of another ticket's branch, until a named human says so. An agent does not merge the pull request of such a ticket.

## Decisions Made

Three choices inside the plan's room, listed under `key-decisions`. None of them is a ruling by a human.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug] A sentence that a guard refuses was committed**
- **Found during:** task 1, right after its commit
- **Issue:** `check-imperative-lexicon` refused one reworded sentence, and commit `2b537e3b` went in although the check had printed exit 1. My command chain did not stop on it. The plan names this guard for task 2 and for the whole plan
- **Fix:** the sentence names its subject. From then on every commit was made only after all four guards exited 0
- **Files modified:** agent-factory/workflows/05-pr-quality-gate.md, scripts/flow-guidance-text.test.ts, docs/audit/29-style-dispositions/51-05.md
- **Committed in:** bdd46b71

**Total deviations:** 1 auto-fixed. **Impact:** at `2b537e3b` alone one guard is red.

### Choices within the plan's files

- Two older pins, R-06 and WR-01, compared places in the whole of step 8. The new paragraph names a merge command before them, so they now read the agent-merge paragraph itself. Each has a dated comment, and no case was removed. The plan had named only the pin at 3790.
- Added beyond the plan's wording: the text compares the start of the `integration-base` line (from 51-02), a failed look for held tickets pushes nothing, any exit but `0` and `1` of the check for base changes is a missing check, and the two kinds of push that did not happen have a result line.
- Two git cases beyond the plan's list: the address of a push can differ from the address of a fetch, and two branches that went apart refuse the fast-forward.

## Issues Encountered

None beyond the deviation above.

## Known Stubs

None. Two sentences point at text that later plans write: "Workflow 04 does both before its first push" is true only after plan 51-06, and "the integration-branch workflow" comes with plan 51-08.

## Next Phase Readiness

- **For 51-06:** Workflow 05 already says that Workflow 04 runs the base checks and the look for held tickets before its first push. The landing note opens with `Landing: <ID> <S>`.
- **For 51-07:** `COMMANDS` in the git test has `ticketFiles` and `holdHistory`, and the helpers `changedTickets` and `holdCommits` take another range as an argument. A pin allows exactly four push commands in Workflow 05.
- **For the red-team plans and for the human who rules on PA-3:** a ticket counts as held as soon as its file is in the range with that line, also when only its planning reached `target` and its code did not. The push then waits for a human although nothing of the ticket has landed. This errs on the safe side.
- **For the red-team plans:** both looks use `git log`, which prints no changes that a merge commit makes itself. A holding line that was added only while a merge was being made is found by neither, unless another commit of the range changes that ticket file. Seen in a scratch repository on 2026-12-27 with git 2.53.0; no case tests it.
- **For the red-team plans:** a remote can have more than one push address, and `git remote get-url --push` prints only the first (seen in the same way). The third base check does not see the others. No case tests it.
- A comment in `install/install.test.ts` (near line 13928) still quotes the older push of the landing records. The test itself is not affected; the file is outside this plan.
- BRANCH-03 and BRANCH-05 stay open: later plans of the phase carry them too.
- RES-1 and PA-4 to PA-6 are untouched and still wait for a human.

## Self-Check: PASSED

- The created file, the three modified files and this file exist
- bafe90ab, 2b537e3b, bdd46b71 and ca460cad are ancestors of HEAD

---
*Phase: 51-branching-model*
*Completed: 2026-12-27*
