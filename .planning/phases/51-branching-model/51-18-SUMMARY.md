---
phase: 51-branching-model
plan: 18
subsystem: governance
tags: [integration-branch, batch, release, revert, shallow-clone, gap-round]
status: complete

requires:
  - phase: 51 (plan 17)
    provides: "`<push-tip>`, the one commit that every look of a push reads and that the push sends"
provides:
  - "An opening that never uses a batch branch again, asks for the name right before the push, and stops when the push did not make the branch (R-51-07)"
  - "A stop on a pull request from the integration branch, and lists without heads of other repositories (R-51-13, R-51-31)"
  - "A sweep that reports auto-merge on an open batch first (R-51-11)"
  - "A clear word for a move, a way out of a conflict, and a report after a merge that reads the base and the depth of the clone (R-51-33, R-51-44, R-51-32, R-51-24)"
  - "A look for a revert before a release and in the body of a batch (R-51-20)"
  - "A way off the integration branch after the setup, and a rule for the other commits of a bootstrap (R-51-46, R-51-30)"
affects: [51-19, 51-20, 51-21]

actuals:
  tokens: 27386   # chars/4 over `git diff 5b560e92..5c976177`, this summary not counted
  tasks: 3
  commits: 9
plan_head_before: 5b560e923635344044de24cb028bca063d2da243
plan_head_after: 5c976177ffa5509e99f51da6a0dc6da1fd9b10f5

tech-stack:
  added: []
  patterns:
    - "A human's answer that a later run needs is a committed note, and the run finds it with `git log --all -G`"
    - "An exit code of `git merge-base --is-ancestor` says that a commit is in the history, not that its work is still there"

key-files:
  created:
    - docs/audit/29-style-dispositions/51-18.md
  modified:
    - agent-factory/workflows/00-bootstrap-greenfield.md
    - agent-factory/workflows/09-daily-sweep.md
    - agent-factory/workflows/12-release.md
    - agent-factory/workflows/21-integration-branch.md
    - install/README.md
    - scripts/integration-branch-git.test.ts
    - scripts/flow-guidance-text.test.ts
    - scripts/install-docs.test.ts
    - .planning/phases/51-branching-model/51-GAP-FIXES.md

key-decisions:
  - "The question about the batch name stands right before the push, and the push prints whether it made the branch; the window between the two stays as a named limit"
  - "The search for a human's word on a leftover branch names the full commit id, so a branch that changed gets its own question"
  - "PA-12, PA-13 and PA-14 are still open planner assumptions"

patterns-established:
  - "An open pull request from the integration branch counts as a competing batch"

requirements-completed: []   # a gap plan; the requirements are shared with plans 51-19 to 51-21

coverage:
  - id: D1
    description: "An opening run does not touch a batch branch that somebody else made, except in the window between its question and its push"
    requirement: BRANCH-04
    verification:
      - kind: integration
        ref: "scripts/integration-branch-git.test.ts#R-51-07"
        status: pass
      - kind: unit
        ref: "scripts/flow-guidance-text.test.ts#R-51-07, R-51-13, R-51-31"
        status: pass
    human_judgment: true
    rationale: "The window stays, and the rule for a leftover branch is PA-12"
  - id: D2
    description: "The sweep reports auto-merge on an open batch"
    requirement: BRANCH-04
    verification:
      - kind: unit
        ref: "scripts/flow-guidance-text.test.ts#R-51-11"
        status: pass
    human_judgment: true
    rationale: "Text only; the host can still merge before the next sweep"
  - id: D3
    description: "A conflict with the base has a way out, and a right merge is reported as right in a shallow clone"
    requirement: BRANCH-05
    verification:
      - kind: integration
        ref: "scripts/integration-branch-git.test.ts#R-51-24"
        status: pass
      - kind: unit
        ref: "scripts/flow-guidance-text.test.ts#R-51-33, R-51-44, R-51-32, R-51-24"
        status: pass
    human_judgment: false
  - id: D4
    description: "A release leaves out a ticket whose work was reverted, when the commit message says so"
    requirement: BRANCH-07
    verification:
      - kind: integration
        ref: "scripts/integration-branch-git.test.ts#R-51-20"
        status: pass
      - kind: unit
        ref: "scripts/flow-guidance-text.test.ts#R-51-20"
        status: pass
    human_judgment: true
    rationale: "Work that was taken back under another message is not found; the word is PA-14"
  - id: D5
    description: "The setup says to leave the integration branch, and what happens to the other commits of a bootstrap"
    requirement: BRANCH-08
    verification:
      - kind: integration
        ref: "scripts/integration-branch-git.test.ts#R-51-46"
        status: pass
      - kind: unit
        ref: "scripts/flow-guidance-text.test.ts#R-51-46, R-51-30"
        status: pass
    human_judgment: true
    rationale: "That these commits wait on their branch is PA-13"

duration: 38min
completed: 2026-12-27
---

# Phase 51 Plan 18: The life of a batch Summary

**A run opens a batch only under a branch it made itself, moves it only on a clear word, reports a merge as it was, and a release looks for work that was reverted**

## Performance

- **Duration:** 38min, from the first test to the last check. Reading the plan and its sources came before that and is not counted
- **Started:** 2026-12-27T22:57Z
- **Completed:** 2026-12-27T23:35Z
- **Tasks:** 3
- **Files:** 1 created, 9 modified, not counting this summary

## What changed

- **R-51-07:** a batch branch without a pull request is never used again. The run stops and asks a human once. The answer is a committed note, and later runs find it. Right before the push the run asks for the branch name. The push then prints whether it made a new branch; if not, the run opens no pull request.
- **R-51-13:** an open pull request from the integration branch stops a new batch. The guide says to open none, and that such a merge can delete the integration branch.
- **R-51-31:** both lists of pull requests drop heads of other repositories.
- **R-51-11:** the daily sweep reports auto-merge on an open batch first. The setting stays the human's.
- **R-51-33:** praise, an approval or a question moves no batch.
- **R-51-44:** a batch that conflicts with the base gets a ticket that brings the base in, and then one move.
- **R-51-32:** a batch that went into another branch is reported with that branch, not as a squash.
- **R-51-24:** a shallow clone fetches the older commits before the check after a merge. The guide names `git clone --depth`.
- **R-51-20:** Workflow 12 looks for a revert between the landing and the release, and so does the body of a batch.
- **R-51-46:** after the setup the folder leaves the integration branch.
- **R-51-30:** the other commits of a bootstrap are named to the human and wait on their branch.

## Limits that stay, for the human

1. **R-51-07:** between the question and the push another session can still make the branch. The push then moves that branch. The run sees it afterwards, opens no pull request and names both commits. Only a conditional forced push would close this window, and D-12 and D-15 rule that out.
2. **R-51-20:** work that was taken back under a message without the word "revert" is not found. The release then names that ticket. Workflow 12 says so, and a G case holds it.
3. **R-51-11:** the report comes once per sweep. The host can merge the batch before the next one.
4. **R-51-24:** only the check after a merge asks whether the clone is shallow.

## Task Commits

1. **Task 1, R-51-07, R-51-13, R-51-31 and R-51-11:** `0244dee9` (test), `e07e27d5` (fix), `42ed2bbc` (docs, the record)
2. **Task 2, R-51-33, R-51-44, R-51-32 and R-51-24:** `8455b852` (test), `a5a49db2` (fix), `66787077` (docs, the record)
3. **Task 3, R-51-20, R-51-46 and R-51-30:** `7d0b1222` (test), `fab4ab35` (fix), `5c976177` (docs, the record)

## RED evidence

The classifier gave `RED_EVIDENCE_OK` for all eleven items, each on a text case in `scripts/flow-guidance-text.test.ts`. The cases that show only git behavior passed from the start.

Two test commits needed care:

- **Task 2:** the four new text cases in `8455b852` looked for a bullet without its dash. They failed before the fix, but would have failed with the right text too. The helper was corrected in `a5a49db2`. The corrected cases then ran against the old text of Workflow 21 and failed for the right reason, and the evidence records come from that run.
- **Task 3:** three new G cases first failed because of a wrong call in the test. That was corrected before `7d0b1222`.

In task 1 the pin of one stop bullet changed between the test commit and the fix, because the sentence was over the 25-word limit. In task 3 one sentence got shorter, because Workflow 21 was one word over its limit. The meaning stayed in both.

## Checks

| Check | Result |
|---|---|
| Tasks 1, 2 and 3, vitest on G, T and I, on the committed state | exit 0: 816 passed, 0 failed |
| Tasks 1, 2 and 3, `check-diff-disposition` and `check-imperative-lexicon` | exit 0 |
| Tasks 1, 2 and 3, the second checks: texts, tests, full rows, word limits, unchanged files | exit 0 |
| `51-clean-check.sh node scripts/check-foundation-guards.js` | exit 0 |
| 13 guards, 11 freshness checks and the structure validator (`guards.sh`) | exit 0 |
| `tsc` on the tooling and on the tests | exit 0 |
| 31 neighbour test files, before the fix commit of task 3 | exit 0: 3584 passed, 0 failed |
| `scripts/check-diff-disposition.test.ts`, on the committed state | exit 0: 153 passed, 0 failed |
| `check-banned-claims.test.ts` and `check-state-paths.test.ts` in a clean clone | exit 0: 165 passed, 0 failed |
| The attacks A11, R3, M5, A18, T2, P1, T4 and B27 again (`r07.sh`, `r24.sh`, `r44.sh`, `r20.sh`, `r46.sh`) | each result stands in its row |

The full suite did not run; the plan does not ask for it.

Words now, with the limit: Workflow 21 4988 of 4990, Workflow 12 1497 of 1540, Workflow 09 1308 of 1325, Workflow 00 1950 of 1980, the guide 34968 of 35060.

## Deviations from Plan

**1. The record has its own commit in each task**, as in plans 51-15 to 51-17, because a row names the hash of the fix.

**2. Shorter words than the plan's.** Some sentences of the plan were joined or cut to stay under the limit of Workflow 21. One is gone: "Its number counts as taken." The number of a leftover branch still counts, because step 6 takes the highest number of both lists.

**3. The stop on a pull request from the integration branch is a sentence of its own** in the stop bullet, because one joined sentence was over 25 words.

**4. Pins changed.** The plan names the kinds of change, and these are the cases:

- T: step 4, step 6 and step 7 of Workflow 21, the read after a merge, the push arguments of R-51-22, the sweep report, and the scope sentence of Workflow 12.
- G: the command that tested a leftover branch is gone. The count of Workflow 21 went from 24 to 23, and the counts of Workflows 12 and 21 leave out the commands of this plan, which have their own cases.

**Impact:** no scope was added.

## Issues Encountered

- `npx tsc -p .` does not read the test files; `tsconfig.tests.json` does. Both ran before the last fix commit.
- The user pushed `main` up to `7d0b1222` during this plan. No commit was rewritten, and this plan pushed nothing.

## Open, for plan 51-21 and the human

- **PA-12** (a leftover batch branch is never used again, and one word for its commit is enough), **PA-13** (the other commits of a bootstrap wait) and **PA-14** (the look reads the word "revert") are not ruled on. Neither are PA-7 to PA-11 and PA-15 to PA-17.
- The four limits above.
- Workflow 21 has two words left under its limit. A later plan that adds text there has to cut text first or raise the limit openly.
- Workflow 00 step 12 asks the setup question without saying that a human merges each ticket that changes a CI file (plan 51-16). This plan does not cover that sentence.
- R-51-45 stays separate work.

## Known Stubs

None.

## User Setup Required

None.

## Next Phase Readiness

- `51-GAP-FIXES.md` holds 26 of the 30 rows. Plan 51-19 can start.
- `/home/olger/.grugops` is unchanged: version 3.1.0, manifest time 1798388435.
- Not verified: anything on a live git host, such as the fields of `gh pr list`, auto-merge and the deletion of head branches; and whether an agent follows these texts.

## Self-Check: PASSED

- FOUND: docs/audit/29-style-dispositions/51-18.md
- FOUND: .planning/phases/51-branching-model/51-GAP-FIXES.md
- FOUND: commit 0244dee9
- FOUND: commit e07e27d5
- FOUND: commit 42ed2bbc
- FOUND: commit 8455b852
- FOUND: commit a5a49db2
- FOUND: commit 66787077
- FOUND: commit 7d0b1222
- FOUND: commit fab4ab35
- FOUND: commit 5c976177
