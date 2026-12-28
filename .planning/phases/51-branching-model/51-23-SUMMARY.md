---
phase: 51-branching-model
plan: 23
subsystem: governance
tags: [integration-branch, base-changes, epic-trigger, held-ticket, daily-sweep, second-gap-round]
status: complete

requires:
  - phase: 51 (plan 22)
    provides: "the rule for `<target>` and for making it in a new clone, in Workflow 05 step 7"
provides:
  - "The question on base changes goes to each newest commit that the base and the ticket share, so a base that moves on does not turn a resolved conflict into a squash (51-WR-01, G-51-02)"
  - "Workflow 21 takes in a ticket that was merged on the host in step 2, before step 3 reads the ticket files (51-WR-02, G-51-01)"
  - "The daily sweep fetches, makes a missing local integration branch, reads both copies of the ticket files and goes by the reasons of step 3"
  - "One answer on a held ticket whose own pull request a human merged, in the board contract and in Workflows 05 and 21 (51-WR-05, D-26)"
affects: [51-24, 51-25, 51-26]

actuals:
  tokens: 27612   # chars/4 over `git diff 7979b0f8..d64ec153`, this summary not counted
  tasks: 3
  commits: 6
plan_head_before: 7979b0f8ae001a9968e4fe5118e2d344f21f5591
plan_head_after: d64ec153b6ecf02921c388cd082c917495f16955

tech-stack:
  added: []
  patterns:
    - "A git case does what the workflow text says at that moment, so it fails with the wrong git result and not only with a missing sentence"

key-files:
  created:
    - docs/audit/29-style-dispositions/51-23.md
  modified:
    - agent-factory/workflows/05-pr-quality-gate.md
    - agent-factory/workflows/09-daily-sweep.md
    - agent-factory/workflows/21-integration-branch.md
    - agent-factory/contracts/board.md
    - scripts/integration-branch-git.test.ts
    - scripts/flow-guidance-text.test.ts
    - .planning/phases/51-branching-model/51-GAP-FIXES.md

key-decisions:
  - "A ticket brings base changes when it shares a commit with the base that the landing branch lacks; `git merge-base --all` finds each such commit (51-WR-01)"
  - "The daily sweep starts Workflow 21 for a reason of its step 3, not for an epic that only looks finished (51-WR-02)"
  - "D-26, the user's answer, stands in the board contract, Workflow 05 and Workflow 21 in the same words"

patterns-established:
  - "The integration branch takes in the host's state before anything reads ticket files from it"

requirements-completed: []   # a gap plan; BRANCH-03 to BRANCH-05 are shared with plans 51-24 to 51-26

coverage:
  - id: D1
    description: "A ticket that resolved a conflict with the base lands with its history, also when the base moved again, and the next merge of the base is clean"
    requirement: BRANCH-05
    verification:
      - kind: integration
        ref: "scripts/integration-branch-git.test.ts#51-WR-01"
        status: pass
      - kind: unit
        ref: "scripts/flow-guidance-text.test.ts#51-WR-01"
        status: pass
    human_judgment: true
    rationale: "The rule is text that an agent follows; no agent ran it"
  - id: D2
    description: "The batch is due when the last ticket of an epic was merged on the host, by a human or an agent, and a carried epic starts nothing"
    requirement: BRANCH-04
    verification:
      - kind: integration
        ref: "scripts/integration-branch-git.test.ts#51-WR-02"
        status: pass
      - kind: unit
        ref: "scripts/flow-guidance-text.test.ts#51-WR-02"
        status: pass
    human_judgment: true
    rationale: "The rule is text that an agent follows; no agent ran it, and no real host answered"
  - id: D3
    description: "A human's merge of a held ticket ends the hold for the integration branch only, and three texts say so"
    requirement: BRANCH-03
    verification:
      - kind: integration
        ref: "scripts/integration-branch-git.test.ts#51-WR-05"
        status: pass
      - kind: unit
        ref: "scripts/flow-guidance-text.test.ts#51-WR-05"
        status: pass
    human_judgment: true
    rationale: "That no agent reads a merge as the word is a prohibition that the plan leaves to judgment"

duration: 33 min
completed: 2026-12-28
---

# Phase 51 Plan 23: Base changes, the epic trigger and a held ticket Summary

**A conflict with the base that a ticket resolved stays resolved when the base moves on, a batch becomes due when the last ticket of an epic was merged on the host, and a human's merge of a held ticket frees the integration branch but not the batch.**

## Performance

- **Duration:** 33 min
- **Started:** 2026-12-28T22:49:49Z
- **Completed:** 2026-12-28T23:22Z
- **Tasks:** 3 of 3
- **Files modified:** 8

## Accomplishments

- **51-WR-01, G-51-02.** Workflow 05 asked whether a ticket holds the newest commit of the base. It now asks for each newest shared commit whether `target` lacks it. In a scratch repository the old question exits 0 before the base moves and 1 after it. The new one exits 1 both times, which means "brings base changes". The landing with `--no-ff` then keeps the next merge of the base clean, and a squash brings the conflict back.
- **51-WR-02, G-51-01.** Step 2 of Workflow 21 runs the first two branch checks, so step 3 reads a ticket that was merged on the host. Workflow 05 says when the Orchestrator starts that workflow after such a merge. The daily sweep fetches first, reads both copies, and starts Workflow 21 when its step 3 gives a reason and no batch is open.
- **51-WR-05, D-26.** The board contract counted a batch branch among the branches that are free once the host holds the landing. It now keeps the batch back until a named human's word. Workflows 05 and 21 say the same. No command changed for this.

## Task Commits

1. **Task 1: a resolved conflict stays resolved** - `2aee6299` (test), `489c0a66` (fix)
2. **Task 2: the last ticket of an epic makes the batch due** - `770523c0` (test), `9c9cfc99` (fix)
3. **Task 3: the merge of a held ticket is not the word** - `1235b7f8` (test), `d64ec153` (fix)

## Checks of the plan

Each check ran before the fix commit of its own task.

| Check | Result |
|---|---|
| Task 1, vitest on two files and two guards | exit 0, 761 passed |
| Task 1, texts, the old command and test titles | exit 0 |
| Task 2, vitest on two files and two guards | exit 0, 767 passed |
| Task 2, texts and test titles | exit 0 |
| Task 3, the neighbour tests | **exit 1**: 35 files, 5229 passed, 2 skipped, 1 failed. The failure is `check-state-paths.test.ts`, "the committed gate exits 0 ...". Its output names one site, in the user's untracked file. In a clean clone of the same tracked content that file passes, 24 tests, exit 0 |
| Task 3, texts, test titles and full rows | exit 0 |
| Task 3, word limits, unchanged files, six guards and the validator | exit 0 |
| The six neighbour test files of the brief that the plan's list does not name | exit 0, 434 passed |

The two test files that were red in the working tree in plan 22 were not in this run. The guards `check-banned-claims` and `check-public-docs-vocabulary` exit 0 on the tracked content.

Words: Workflow 05 has 11424 (limit 11460), 09 has 1399 (1420), 21 has 5157 (5180), the board contract 8280 (8300). The limits went up openly, as the plan says.

## RED evidence

The classifier `tdd-red-evidence` accepted one target per task. Each one failed with the wrong git result or the wrong answer of the text, not only with a missing sentence.

- Task 1: expected `brings base changes`, got `no base changes` after the base moved. 10 cases were red.
- Task 2: expected `T-1 ready-for-uat, T-2 ready-for-uat`, got `T-1 ready-for-uat, T-2 ready`. 6 cases were red.
- Task 3: expected `a batch branch: not pushed`, got `a batch branch: free`. 5 cases were red. **The first report was refused as `invalid_record`, because two failures printed text over several lines. My command went on all the same: the test commit was made and the text was edited in the working tree.** I then ran the git file alone on the test commit in a clean clone, and that report was accepted. It came before the fix commit.
- Green when they were written: the plain ticket (task 1), the carried epic (task 2), and the two looks after the merge (task 3). They show rules or commands that stood in the text before.

## The search for texts on a hold (task 3)

`git grep -nE 'releases? the hold|merges its pull request|not pushed' -- agent-factory install/README.md` has six hits. The guide has none.

| Hit | Verdict |
|---|---|
| board contract, "... and the remote one does not, ... are not pushed" | changed: two branches, and a sentence of its own for the batch |
| board contract, "human merges its pull request or releases the hold" | agrees, with two new sentences after it |
| Workflow 05, the model: "lands and is not pushed", "target not pushed: <ID> is held" | agrees: the look decides per range, so a batch stays held after the merge. Two sentences were added at the word that releases |
| Workflow 05, the pull request route: "merges it or releases the hold" | agrees, with one new sentence after it |
| Workflow 05, `local-main`: "target not pushed: ..." | another subject: what the branch tracks, and a rejected push |
| Workflow 21, the human sync: "Landed work that is not pushed yet" | another subject |

## Decisions Made

None by me. D-26 is the user's own answer. The other sentences are the plan's.

## Open, for plan 51-26 to name to the human

- **The daily sweep can now lead to a pull request.** Before, it only reported. It now starts Workflow 21 when an epic is finished and no batch is open. That workflow keeps all its checks, and a human still merges. It follows from D-08, but nobody has asked the human about the sweep by name.
- **One case still needs a human's merge first.** When one ticket landed only in this clone and another one only on the host, the two integration branches went apart. The sweep sees the finished epic, and Workflow 21 then stops at its second branch check until the human sync. That was so before, and a G case shows it.
- PA-7 to PA-20 and R-51-45, R-51-61 and R-51-64 are not touched by this plan and stay open.

## Deviations from Plan

**1. [Small choice] A third entry in the COMMANDS table**
- The acceptance criteria ask that the G case reads the ticket files with the commands of step 3 from the table. The read, `git show refs/heads/<target>:<path>`, was not in it. It is there now as `ticketOnTarget` with the plan value `51-07`, because plan 51-07 put it into the text. The count of that plan's commands went from 23 to 24, with a comment.
- **Files modified:** scripts/integration-branch-git.test.ts. **Committed in:** `770523c0`

**2. [Small choice] One more case and one more re-pin than the plan names**
- A G case shows the same answer for a ticket that also took a moved `target` in, as the plan's own table does. The case "R-51-18: a ticket that turns `ask` into `allow` ..." used the old command and uses the new question now.
- **Files modified:** scripts/integration-branch-git.test.ts. **Committed in:** `2aee6299`

**Total deviations:** 0 auto-fixed, 2 small choices. **Impact on plan:** none on the text.

## Issues Encountered

- The order slip in task 3 that "RED evidence" describes.
- The first run of the guards in task 1 exited 2, because `git stash create` refuses a file that was only announced with `git add -N`. After `git add` all of them exit 0.

## Not done, not verified

- No agent followed the new text. The cases run the commands in the order of the text.
- Git was tried in version 2.53.0 only, against a local bare repository. No real host answered, and no `gh` command ran.
- The full suite was not run. Plan 51-26 runs it.

## Next Phase Readiness

Ready for plan 51-24. Workflow 05 has 36 words left under its limit, Workflow 09 has 21, Workflow 21 has 23 and the board contract has 20. The real `~/.grugops` kit was not touched: version 3.1.0, and the time of its manifest is unchanged.

## Self-Check: PASSED

The created file exists, all six commits are in the history of `main`, and `git rev-list --count` gives 6 for the two commits in the frontmatter. No stub and no skipped test was left behind by this plan. No new surface outside the threat model of the plan.
