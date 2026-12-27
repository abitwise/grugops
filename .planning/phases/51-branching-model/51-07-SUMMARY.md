---
phase: 51-branching-model
plan: 07
subsystem: workflow-text
tags: [delivery, integration-branch, workflow-21, batch, pull-request, human-sync, git-push]
status: complete

requires:
  - phase: 51 (plan 02)
    provides: "the integration-base line of host-protection.js, with its report about approvals"
  - phase: 51 (plan 05)
    provides: "the base checks, the branch checks, the hold, the base-changes rule and the note opening `Landing: <ID> <S>`"
  - phase: 51 (plan 06)
    provides: "the search for a ticket's newest landing with --topo-order, and `pr_base` in the protected set"
provides:
  - "the full text of Workflow 21 as a draft: setup, the human sync, later changes, ten steps, the body, the move, the sync after the merge and seven stops"
  - "the branch name form `grugops/batch-<n>` and the body form of the integration pull request, whose first line is `Batch tip: <commit>`"
  - "git cases that walk each setup and change route until the copies agree"
affects: [51-08, 51-09, 51-10, 51-11, 51-12, 51-13, 51-14]

actuals:
  tokens: 20360   # chars/4 over `git diff c4f61d1d..a750487c` (81440 bytes)
  tasks: 2
  commits: 2
plan_head_before: c4f61d1d936fc54f57af72172b2441e153237a27
plan_head_after: a750487c1ad04222368f412f7bddc6363c4887aa

tech-stack:
  added: []
  patterns:
    - "a workflow text is written and pinned as a draft in the phase folder, and moves into the kit in one later step with its counts"
    - "a stop that waits for a human names the human's commands, and the agent checks the result itself"

key-files:
  created:
    - .planning/phases/51-branching-model/21-integration-branch.md
  modified:
    - scripts/flow-guidance-text.test.ts
    - scripts/integration-branch-git.test.ts

key-decisions:
  - "After the human's merge the remote integration branch is taken in before the fast-forward from the base, because the other order sets the two apart"
  - "An epic whose tickets are all on the base with a landed status is no reason for another batch"
  - "A ticket that brings the base in but changes no file goes to the human sync where Workflow 05 refuses it"

patterns-established:
  - "The human's commands stand in COMMANDS of the git test, so the cases run them as the text gives them"

requirements-completed: []   # BRANCH-03, BRANCH-04, BRANCH-05 and BRANCH-07 are shared with later plans of this phase and stay open

coverage:
  - id: D1
    description: "The procedure for a batch: when it is due, the lookup, the number, the frozen branch, the pull request and its read-back"
    requirement: BRANCH-04
    verification:
      - kind: unit
        ref: "scripts/flow-guidance-text.test.ts#Workflow 21 takes a batch to the base through a pull request a human merges (plan 51-07)"
        status: pass
    human_judgment: true
    rationale: "The pins show that the sentences are there and in order. No agent has followed them, and no run against a git host took place"
  - id: D2
    description: "Every setup and change route ends with equal copies and a push that goes through"
    requirement: BRANCH-05
    verification:
      - kind: integration
        ref: "scripts/integration-branch-git.test.ts#every way to set the model up or to change it ends with equal copies (51-07; D-12, D-22, T-51-77, planner assumption PA-6)"
        status: pass
    human_judgment: true
    rationale: "That landings wait for the human sync is planner assumption PA-6, on which no human has ruled; plan 51-14 asks"
  - id: D3
    description: "A move passes the checks of a creation, and a held ticket that landed after the cut is found before the push"
    requirement: BRANCH-03
    verification:
      - kind: integration
        ref: "scripts/integration-branch-git.test.ts#T-51-69: a held ticket that landed after the batch was cut is in the range from the batch tip, and a move without that look publishes it"
        status: pass
      - kind: unit
        ref: "scripts/flow-guidance-text.test.ts#the reading of the copies, the base checks, the lookup, the read of the pull request and both looks for held tickets stand before the one push"
        status: pass
    human_judgment: false
  - id: D4
    description: "The body lists configuration and CI changes first, then tickets, gate results and trace refs, from the pushed commit"
    requirement: BRANCH-07
    verification:
      - kind: unit
        ref: "scripts/flow-guidance-text.test.ts#BRANCH-07: the body is built from scratch, with configuration and CI first, then tickets, gate results and trace refs"
        status: pass
      - kind: integration
        ref: "scripts/integration-branch-git.test.ts#T-51-36: the files a reviewer reads first come from the batch commit, once each, in path order; the name of the batch branch is not known in the clone"
        status: pass
    human_judgment: false

duration: 12 min
completed: 2026-12-27
---

# Phase 51 Plan 07: Workflow 21 as a draft Summary

**One readable procedure takes landed tickets from the integration branch to the protected base: a frozen branch per batch, one pull request that a human merges, a move only on a human's word, and a sync that rewrites no history and leaves the base merge to a named human**

## Performance

- **Duration:** 12 min
- **Started:** 2026-12-27T13:59:57Z
- **Completed:** 2026-12-27T14:12Z
- **Tasks:** 2
- **Files:** 1 created, 2 modified

## Accomplishments

- **Setup.** A new branch, an existing one, a changed base, a changed target and another model each have a sentence that leads to a state in which a ticket can land.
- **The human sync.** Three cases, the commands for the human, what the agent says while it waits, and the checks it runs itself before it goes on. The text gives the merges and the commit that takes the base's copy back to a named human only.
- **A batch.** Ten steps, all by the Orchestrator. The one push stands after the copies, the base checks, the lookup and both looks for held tickets.
- **Body, move and merge.** The body starts with `Batch tip: <commit>`. A move has every check of a creation. After the merge, a refused fast-forward ends in one of two places, chosen by the output of one command.
- **Seven stop bullets, all untagged.** Plan 51-08 needs this number.
- Nothing under `agent-factory/` changed.

## Task Commits

1. **Task 1: setup, the batch and its pull request** - `72fa154a` (feat)
2. **Task 2: the move, the sync after the merge and the stops** - `a750487c` (feat)

## Test record

- The plan is not marked TDD. Text, pins and git cases were written together. No pin was seen to fail against a missing text, and no git case has a RED run: the cases show what git already does.
- To see that the git cases can fail, one run used a copy of the test with eleven changed commands. Fourteen of the seventeen git cases of that moment failed, and so did the check that the workflow holds the commands. The three that passed were the plain fast-forward, the base change in another file, and the search for a landing over the batch tip. The copy was deleted and is not committed. The eighteenth git case, on a squashed batch, came later and was not in that run.

## Verification

| Check | Result |
|-------|--------|
| Task 1: `scripts/flow-guidance-text.test.ts` | exit 0, 512 tests passed |
| Task 1: inline check of the strings, the merge command and the order in `## Setup` | exit 0, also after task 2 |
| Task 2: the two named test files and typecheck | exit 0, 585 tests passed; typecheck exit 0 |
| Task 2: inline check of the sections and of the order in `## Moving the batch` | exit 0 |
| Task 2: lexicon and foundation guards with the draft copied into a scratch clone, then the foundation guard on the tree | exit 0 |
| 15 further runs in a clean clone: every other `scripts/check-*.js` but the build check, and the validator with `VALIDATE_KIT_ROOT=.` | 14 exit 0; `check-flip-manifest` exit 1, as at c4f61d1d and at 5b038207 |
| `npm run freshness`, `npm run check:build-parity` | exit 0 each |
| `install/mode-census.test.ts`, `check-foundation-guards.test.ts`, `tier-kit-text.test.ts` and the two files of this plan | exit 0, 1218 tests passed |

Not run: the full suite, the end-to-end tests under `scripts/e2e/`, and any run against a real git host. The `gh` commands of the text were checked only against the flags and field names that `gh` 2.103.3 lists in its help. Whether a host refuses a second pull request for the same head is not relied on and was not tried. Not measured: git on Windows or macOS, and any git version but 2.53.0. No command touched the real remote of this repository.

## Assumptions in the text that no human has ruled on

Plan 51-14 asks a named human about them. The text states them as rules and does not say that a human decided them.

- **PA-6:** while `model`, `pr_base` or `target` differs between the base and the integration branch, or the local and the remote integration branch went apart, no ticket lands and no batch opens until a named human did the human sync. D-12 says that the branch is left as it is and work continues, so this goes further.
- **PA-3** is used here too: a held ticket stops a batch and a move.
- **New, from this plan, and to be ruled on with PA-6:** the human sync is also the way out when a ticket that brings the base in changes no file. See deviation 4.

## Decisions Made

Three choices inside the plan's room, listed under `key-decisions`. None of them is a ruling by a human.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug] The planned order after the merge could stop every landing**
- **Found during:** task 2
- **Issue:** the plan fast-forwards the integration branch from the base first and runs the branch checks afterwards. When a ticket was merged on the host while the batch was open, that sets the local and the remote branch apart, and nothing lands until a human merges
- **Fix:** the first two branch checks run before the fast-forward. A git case shows both orders
- **Committed in:** a750487c

**2. [Rule 1 - Bug] The planned command for the first part of the body fails**
- **Found during:** task 1
- **Issue:** `git diff ...grugops/batch-<n>` names a branch the clone does not have, because the batch is pushed without a local branch
- **Fix:** the command takes the commit, `<batch tip>`. A git case shows that the branch name fails
- **Committed in:** 72fa154a, a750487c

**3. [Rule 1 - Bug] A change made on the integration branch could leave the human sync without an end**
- **Found during:** task 1
- **Issue:** the plan takes the second way out only when the command of case (b) prints nothing. When the base changed only the skip registry, it prints that file, and the human's merge does not repair the keys. The ancestor check alone also hides a branch that holds the base and still has other keys
- **Fix:** the text asks whether the command prints the configuration file, compares the copies whatever git answered, and starts the paragraph again when a check fails. Git case added
- **Committed in:** 72fa154a, a750487c

**4. [Rule 1 - Bug] The planned way back after a squash can be refused by Workflow 05**
- **Found during:** task 2
- **Issue:** after a squashed batch, a ticket that merges the base can have the same files as the integration branch. Step 8 refuses a ticket with a `working-branch:` note that carries no change. Tickets still land then, but the ticket for the base cannot
- **Fix:** the text sends that case to the human sync. Workflow 05 is unchanged. Git case added
- **Committed in:** a750487c

**5. [Rule 1 - Bug] An epic that was already merged would open another batch**
- **Found during:** task 1
- **Issue:** its tickets keep their landed status, so the planned test stays true at every later run. The same holds for a batch that a human closed
- **Fix:** an epic whose tickets all have a landed status on the base is no reason, and after a closed or squashed batch only a human's word is one. No git case
- **Committed in:** 72fa154a

**6. [Rule 2 - Missing critical] A move that broke off before its body was sent had no way on**
- **Found during:** task 2
- **Issue:** the plan goes on only when the head equals the tip in the body, which such a pull request never meets again
- **Fix:** a head that the integration branch holds gets a new body, and any other head is a stop
- **Committed in:** a750487c

**Total deviations:** 6 auto-fixed (5 bugs in planned text, 1 missing case). **Impact:** no file outside the plan's list changed.

### Choices within the plan's files

- Before a number is used, the text asks the host for a pull request with that head in any state, and a leftover batch branch is used again only when the integration branch holds its commit. This also covers a changed `pr_base` and a list longer than 200 rows.
- The `observation` before the human sync is written and committed before the look at `git status --porcelain`, because it would make the folder dirty after it.
- The landing search of the body refers to Workflow 12 step 1 and names `--topo-order`. It searches the batch tip instead of the two branches, so a later landing is not listed.
- Ticket titles go into a code span, and the title of the pull request holds none.

## Issues Encountered

- `check-flip-manifest` exits 1 in a clean clone. It did so before this phase, and nothing here changes it.

## Known Stubs

None. The draft names Workflow 00 step 12, which plan 51-09 writes.

## Next Phase Readiness

- **For 51-08:** move the draft, then change `WF21_PATH` in `scripts/flow-guidance-text.test.ts` and `BATCHES` in `scripts/integration-branch-git.test.ts`. The file has 7 stop bullets, 13 sections and 10 numbered steps, all in `## Steps`. The lexicon, foundation, kit-reference and banned-claims guards printed no line about it in a scratch clone.
- **For 51-09:** "the integration-branch workflow" in Workflow 05 and in the commit convention waits for the path. The convention also says that the landing merge is the one write an agent makes to `target`. The fast-forward from the base, and the one from the remote branch that Workflow 05 already names, are two more.
- **For the red-team plans:** when somebody rewrote the history of the remote integration branch, the fetch of Workflow 05 step 7 fails and nothing lands. The human sync does not cover this, and no text names the way out. It takes a write outside the workflow, and which history holds is a human's choice.
- **For the red-team plans:** the batch tip is read from the body, which people can edit. A changed tip gives a stop or another list, not a push.
- **For 51-10:** the host's "Update branch" button moves the batch branch, and a later move is then rejected.
- BRANCH-03, BRANCH-04, BRANCH-05 and BRANCH-07 stay open: later plans of the phase carry them too.
- RES-1 and PA-1, PA-2, PA-4 and PA-5 are untouched and still wait for a human.

## Self-Check: PASSED

- The created file, the two modified files and this file exist
- 72fa154a and a750487c are ancestors of HEAD

---
*Phase: 51-branching-model*
*Completed: 2026-12-27*
