---
phase: 51-branching-model
plan: 04
subsystem: workflow-text
tags: [delivery, integration-branch, pr_base, workflow-05, git-behavior, three-copy-read]
status: complete

requires:
  - phase: 51 (plan 01)
    provides: "the config keys delivery.model and delivery.pr_base, and the accepted shape of the model"
  - phase: 47.1
    provides: "Workflow 05 steps 7 and 8 with the two-copy read and the merge-base comparison"
provides:
  - "Workflow 05 step 7: the lookup for the base, the fetch of the base and of the remote `target`, the three-copy read, and a fix for each copy that differs"
  - "Workflow 05 step 8: T's copy keeps four keys of B, and an added or removed key counts as changed"
  - "scripts/integration-branch-git.test.ts: the git behavior in temporary repositories, and COMMANDS, the list of commands with the workflow and the plan that has to hold each"
affects: [51-05, 51-06, 51-07, 51-08, 51-10, 51-11, 51-12, 51-13, 51-14]

actuals:
  tokens: 21274   # chars/4 over `git diff f8e1ac73..ac19c6ee` (85096 bytes)
  tasks: 2
  commits: 3
plan_head_before: f8e1ac7366be6df54bbabc2fde92486c87023109
plan_head_after: ac19c6eeef051dd3570aa23338ca7d9dedeb89d4

tech-stack:
  added: []
  patterns:
    - "a git test runs each command from the text the workflow has to hold, so the text and the evidence cannot drift apart"
    - "the base is found by its own copy of the setting, never by a label in a copy an agent writes"

key-files:
  created:
    - scripts/integration-branch-git.test.ts
    - docs/audit/29-style-dispositions/51-04.md
  modified:
    - agent-factory/workflows/05-pr-quality-gate.md
    - scripts/flow-guidance-text.test.ts
    - scripts/check-foundation-guards.test.ts
    - install/mode-census.test.ts

key-decisions:
  - "Step 7 keeps its step line short: five new sentences there, and three titled paragraphs under it for the lookup, the third copy and the repair"
  - "A base with no known remote is a missing check, and a lookup line read from the checkout does not count"
  - "Workflow 05 states the known limit of the lookup in its own text, without a word about who accepted it"

patterns-established:
  - "Each entry of COMMANDS names its workflow and its plan; a plan adds the check for its own entries"

requirements-completed: []   # BRANCH-02, BRANCH-05 and BRANCH-06 are shared with later plans of this phase and stay open

coverage:
  - id: D1
    description: "Fourteen git behaviors the landing text rests on, shown in temporary repositories"
    requirement: BRANCH-05
    verification:
      - kind: integration
        ref: "scripts/integration-branch-git.test.ts, the fourteen git cases"
        status: pass
    human_judgment: false
  - id: D2
    description: "The lookup finds the base after the label left the working branch, the local and the pushed integration branch, and finds nothing in a repository without the key"
    requirement: BRANCH-06
    verification:
      - kind: integration
        ref: "scripts/integration-branch-git.test.ts#the lookup for the base (51-04; BRANCH-06, D-20)"
        status: pass
    human_judgment: false
  - id: D3
    description: "Step 7 reads three copies, takes the base's name from target's copy, and gives no permission from a missing copy, a failed fetch or a failed lookup"
    requirement: BRANCH-06
    verification:
      - kind: unit
        ref: "scripts/flow-guidance-text.test.ts#step 7 reads the base's copy as a third one, and step 8 keeps four keys (plan 51-04; BRANCH-02, BRANCH-06)"
        status: pass
    human_judgment: true
    rationale: "The pins show that the sentences are there. Whether an agent follows them is for the red-team plans 51-11 and 51-12"
  - id: D4
    description: "Step 8 refuses an agent landing of a branch that changes, adds or removes model, pr_base, target or merge_style"
    requirement: BRANCH-02
    verification:
      - kind: unit
        ref: "scripts/flow-guidance-text.test.ts#step 8 keeps four keys of B, and an added or removed key counts as changed"
        status: pass
    human_judgment: false

duration: 29 min
completed: 2026-12-27
---

# Phase 51 Plan 04: The third copy in Workflow 05 Summary

**Workflow 05 step 7 finds the base branch by the base's own copy of `delivery`, fetches it and reads it as a third copy, so taking the label out of the copies an agent writes no longer switches the check off; fourteen git cases show the behavior the text rests on**

## Performance

- **Duration:** 29 min
- **Started:** 2026-12-27T12:39:24Z
- **Completed:** 2026-12-27T13:08:24Z
- **Tasks:** 2
- **Files:** 2 created, 4 modified

## Accomplishments

- The lookup needs no network. A repository in which no copy names the model goes on as before: no fetch, no question, no change to a file.
- While the model is in force, step 7 fetches the base with both full names and the remote `target`, uses the stricter value of `flow`, `merger`, `review` and `push_main` over three copies, and lets nothing land when `model`, `pr_base` or `target` differs.
- A base copy that is missing, not valid or not fetched reads as the default posture. Each difference names who repairs it.
- Step 8 keeps four keys of the merge base's copy. An added or removed key counts as changed, under every model.
- Every old sentence of step 7 is unchanged. One sentence of step 8 changed. Seven stop bullets, as before.

## Task Commits

1. **Task 1: the git behavior** - `e4fc269c` (test)
2. **Task 2: step 7 and step 8** - `53881761` (feat)
3. **Two counts of test files** - `ac19c6ee` (test), see Deviations

## TDD record

Task 1 has no RED run and no GREEN commit. It tests what git already does, and no code of this repository was written for it. The fourteen cases passed on their first run.

To see that the cases can fail, one run used a copy of the test in which seven commands were changed (for example the cut without `--no-track`, the batch push with a plus sign, the lookup over local branches). Ten of the fourteen cases failed. The four that passed use none of the changed commands in a way that matters to them: the trap, the frozen batch, the fast-forward after a merge commit, and the ticket that brings the base in. The copy was deleted and is not committed. This was a check of the test, not a RED run.

## Verification

| Check | Result |
|-------|--------|
| Task 1: the two named test files and typecheck | exit 0, 2 files, 57 tests passed; typecheck exit 0 |
| Task 2: the four named test files | exit 0, 4 files, 648 tests passed |
| Task 2: `check-diff-disposition` and `check-imperative-lexicon` | exit 0, exit 0 |
| Task 2: inline check of the strings, "in force" and seven stop bullets | exit 0 |
| `check-kit-refs`, `check-foundation-guards` | exit 0, exit 0 |
| `51-clean-check.sh node scripts/check-banned-claims.js` | exit 0 |
| 14 guards in a clean clone, and the validator with `VALIDATE_KIT_ROOT=.` | exit 0 |
| `npm run freshness`, `npm run check:build-parity` | exit 0, exit 0 |
| Ten neighbouring test files that read Workflow 05 or pin kit text | exit 1: 1 failed, 2321 passed, 2 skipped. The failure was the count in `check-foundation-guards.test.ts`, see Deviations |
| That file again after the fix, with 16 files that scan other files | exit 1: 12 failed, 2321 passed, 13 skipped. `check-foundation-guards.test.ts` was green. One failure was the second count, in `install/mode-census.test.ts`. Eleven were in `check-banned-claims.test.ts`, which counts the user's untracked file in the working tree |
| `check-banned-claims.test.ts` in a clean clone | exit 0, 141 tests passed |
| `install/mode-census.test.ts` after the fix, both test files of this plan and 12 more, in a clean clone | exit 0, 15 files, 1556 passed, 5 skipped |
| Old sentences of step 7, compared with 5b038207 | 19 of 19 unchanged |

Not run: the full suite, and the end-to-end tests under `scripts/e2e/`. Not measured: git on Windows or macOS, and any git version but 2.53.0. The cases use no shell, no file mode and no path with a separator written by hand. No command touched the real remote of this repository.

## Decisions Made

Three choices inside the plan's room, listed under `key-decisions`. None of them is a ruling by a human.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 3 - Blocking] Two counts of test files that the plan does not declare**
- **Found during:** after task 2, by running the neighbouring test files
- **Issue:** `scripts/check-foundation-guards.test.ts` and `install/mode-census.test.ts` each pin the number of `scripts/*.test.ts` files. The new git test made both red
- **Fix:** both counts moved from 96 to 97, each with a dated comment. The new file was read for the thing each census looks for: it has no chmod call and reads no file mode. No case was weakened or removed
- **Files modified:** scripts/check-foundation-guards.test.ts, install/mode-census.test.ts
- **Verification:** both files green
- **Committed in:** ac19c6ee

**Total deviations:** 1 auto-fixed (blocking). **Impact:** two more test files changed; no change in behavior. Between commit e4fc269c and ac19c6ee these two cases were red.

### Choices within the plan's files

- The plan puts the new text "in step 7". Five sentences are in the step line, and the rest is in three titled paragraphs under it, the form step 8 has.
- Two older pins changed, each with a dated comment, both for the sentence of step 8 about the kept keys. The pins on the `delivery` input needed no change, because the new sentence stands after the old one.
- Three additions in the text: a base with no known remote is a missing check; a line without a remote branch in front does not count, because `git grep` reads the checkout when the clone holds no remote branch (seen in a scratch repository on 2026-12-27); and the known limit.

## Issues Encountered

- `check-banned-claims.test.ts` fails in this working tree while the user's untracked file is in the repository root, as the working rules of the phase say for the guard itself. A full run in plan 51-14 needs a clean clone or an allowance for it.

## Known Stubs

None. "The integration-branch workflow" that the text names does not exist yet; plan 51-08 adds it, and plan 51-09 adds its path.

## Next Phase Readiness

- **RES-1 is open.** The git test shows two of its forms: a `--single-branch` clone, and a copy of the base older than the merged configuration. The third form, `target` on another remote than the base, follows from the command and has no case. Workflow 05 states the limit. No human has ruled on it; plan 51-14 asks.
- **For 51-05 to 51-07:** `COMMANDS` in the git test holds entries for your workflows already, with a `plan` field. Add the check for your own entries, as the first describe block there does for this plan. `git push <remote> <target>:refs/heads/<target>` and the ancestor check with `T` are entered for 51-05, and six commands for 51-07. Change an entry when your text gives another form.
- **For the red-team plans:** the lookup reads line by line. A base whose file puts the name on another line than the key `"pr_base"` gives a line that names no base, so it does not count. The case was not tested.
- **For the red-team plans:** a wrong remote name in the lookup gives exit 1 or lines of the checkout, not an error (seen in a scratch repository). The text says how to read the name; nothing checks it.
- BRANCH-02, BRANCH-05 and BRANCH-06 stay open: later plans of the phase carry them too.
- PA-1 to PA-6 are untouched and still wait for a human.

## Self-Check: PASSED

- The two created files and this file exist
- e4fc269c, 53881761 and ac19c6ee are ancestors of HEAD

---
*Phase: 51-branching-model*
*Completed: 2026-12-27*
