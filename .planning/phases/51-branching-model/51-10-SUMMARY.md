---
phase: 51-branching-model
plan: 10
subsystem: docs
tags: [install-guide, git-host, integration-branch, ask-rules, host-protection, guarantees, changelog]
status: complete

requires:
  - phase: 51 (plan 02)
    provides: "host-protection.js --pr-base and its integration-base line"
  - phase: 51 (plan 03)
    provides: "the ask rules of integration-branch and 51-ASK-RULE-EVIDENCE.md"
  - phase: 51 (plan 09)
    provides: "the setup order of Workflow 00 step 12, which the guide follows"
provides:
  - "install/README.md section 5: `#### Set up the host for your branching model`, one part per model and one for a single owner"
  - "the documented `--pr-base` flag, its three line forms and its report"
  - "section 5 (b): what integration-branch writes, the six measured misses, and what a switch leaves behind"
  - "the `protected_branch_merge` text with the model, docs/GUARANTEES.md generated from it, and the Unreleased changelog entries"
affects: [51-11, 51-12, 51-13, 51-14, 53]

actuals:
  tokens: 18974   # chars/4 over `git diff 13fb9cfe..b4e342bb` (75897 bytes)
  tasks: 2
  commits: 5
plan_head_before: 13fb9cfea58416716cb16e9b2b130b718a2b4bd4
plan_head_after: b4e342bb04cdfde61b63d501a524da849890388c

tech-stack:
  added: []
  patterns:
    - "the parts of a guide are compared with DELIVERY_MODELS, so a fourth model without a setup part turns a test red"

key-files:
  created: []
  modified:
    - install/README.md
    - scripts/install-docs.test.ts
    - scripts/audit-model.ts
    - scripts/audit-model.js
    - scripts/audit-model.test.ts
    - docs/GUARANTEES.md
    - docs/audit/28-claim-registry.md
    - docs/audit/29-style-dispositions/51-08.md
    - hooks/hook-entry.ts
    - hooks/hook-entry.js
    - agent-factory/workflows/21-integration-branch.md
    - scripts/flow-guidance-text.test.ts
    - CHANGELOG.md

key-decisions:
  - "The six missed spellings are written out in the test, because the evidence record moves when the milestone is archived"
  - "An agent identity of its own is paired with all approval lines of the checklist, not with one approval, so that a push after an approval does not merge on the old one"
  - "A census that turned red was answered by rewording one sentence, not by a new exemption, because the census asks a human for the reason of an exemption"

patterns-established: []

requirements-completed: []   # BRANCH-03 and BRANCH-09 are listed by plan 51-14 too and stay open

coverage:
  - id: D1
    description: "Section 5 gives the host setup for each of the three models, with the list the base needs before the first push"
    requirement: BRANCH-09
    verification:
      - kind: unit
        ref: "scripts/install-docs.test.ts#install/README.md section 5 sets up the host for each branching model (plan 51-10, BRANCH-09)"
        status: pass
    human_judgment: true
    rationale: "The tests show that the text is there. Nobody has set up a host by following it"
  - id: D2
    description: "The solo-owner limit is stated plainly, and a GitHub App is an option marked UNKNOWN - verify"
    requirement: BRANCH-09
    verification:
      - kind: unit
        ref: "scripts/install-docs.test.ts#the solo-owner part says what the host does not stop (51 D-02, D-04; threat T-51-50)"
        status: pass
      - kind: unit
        ref: "scripts/install-docs.test.ts#a GitHub App is an option with its condition, marked UNKNOWN - verify in its own paragraph (threat T-51-52)"
        status: pass
    human_judgment: true
    rationale: "PA-4 and RES-1 are open to a human's ruling in plan 51-14"
  - id: D3
    description: "The published safety page says which ask rules the model keeps and which it narrows"
    requirement: BRANCH-09
    verification:
      - kind: unit
        ref: "scripts/audit-model.test.ts#protected_branch_merge speed bump says which rules integration-branch keeps and which it narrows (51-10, 51 D-15, D-16)"
        status: pass
      - kind: other
        ref: "npm run freshness:guarantees, exit 0"
        status: pass
    human_judgment: false

duration: 36 min
completed: 2026-12-27
---

# Phase 51 Plan 10: Host setup and safety text for the branching models Summary

**Section 5 of the install guide now says what to set on the git host for `github-flow`, `trunk` and `integration-branch`, says plainly that with 0 approvals the host does not stop an agent on the owner's account from merging, and lists the push spellings the ask rules miss**

## Performance

- **Duration:** 36 min
- **Started:** 2026-12-27T15:03:31Z
- **Completed:** 2026-12-27T15:39Z
- **Tasks:** 2
- **Files modified:** 13

## Accomplishments

- One part per model. `integration-branch` has the list the base needs, the setup order of Workflow 00 step 12 with the empty remote, the way for an existing branch, the clone, merge commits, the "Update branch" button and auto-merge.
- The part for a single owner holds the sentence of 51 D-02 in bold. A second account and a GitHub App are options, each with its condition.
- "Check it" documents `--pr-base` with its three line forms. It says that an item after `report only:` is missing or could not be read, and that the name to write is `main`, not `origin/main`.
- Section 5 (b) no longer says that `delivery.merger: agent` always drops the `gh pr merge` rules.
- The guarantees page says the same, and the changelog has twelve entries for the phase under Added, Changed and Fixed, beside the older ones.

## Task Commits

1. **Task 1: the host setup for each model** - `d64cf662` (test), `b172f371` (feat)
2. **Task 2: the safety text, the page and the changelog** - `38c7a5b7` (test), `c4302f95` (feat)
3. **Repair of a census that an earlier plan turned red** - `b4e342bb` (fix)

## TDD record

- **RED 1:** target `the solo-owner part says what the host does not stop (51 D-02, D-04; threat T-51-50)`. It failed on its assertion: the guide had no such heading. 14 cases failed, 79 passed. Classifier: `RED_EVIDENCE_OK`.
- **RED 2:** target ``protected_branch_merge `why` names the landing branch and the protected base of integration-branch (51-10)``. It failed on its assertion: the text did not name the model. 2 cases failed, 129 passed. Classifier: `RED_EVIDENCE_OK`.
- **GREEN:** both feat commits. No refactor commit was needed. One pin of RED 1 was reworded in the feat commit: it said "The flag" where the guide now names `--pr-base`.

## Verification

| Check | Result |
|-------|--------|
| Task 1: the four named test files and `check-claim-anchors` | exit 0, 742 tests passed |
| Task 1: inline check of the subsection and the flag | exit 0 |
| Task 2: the three named test files, before the commit | exit 1: 328 passed, 1 failed. That case compares `hooks/hook-entry.ts` with HEAD, so it cannot pass while the new manifest is not committed |
| Task 2: the same files after the commit, in the last run below | exit 0 |
| Task 2: `freshness:guarantees`, `freshness:hook-manifest` | exit 0 each |
| Task 2: `check:build-parity` | exit 1 before the commit, for the same reason; exit 0 in a clean clone and after the commit |
| Task 2: the seven guards in a clean clone, the page and the changelog | exit 0 |
| `npm run freshness`, typecheck | exit 0 each |
| All `check-*` guards but the build check, in a clean clone, and the validator with `VALIDATE_KIT_ROOT=.` | exit 0, except `check-flip-manifest`, exit 1 as before this phase |
| 28 neighbouring test files after task 1 | exit 0, 3270 passed, 13 skipped |
| 34 neighbouring test files for task 2 | exit 1: 4463 passed, 14 skipped, **4 failed**, all in `scripts/validate.test.ts`. See deviation 1 |
| `validate.test.ts`, `flow-guidance-text.test.ts` and two more files after the repair, before its commit | 1155 passed, 2 failed in `check-diff-disposition.test.ts`, which clones HEAD and takes the rows from the working tree; both passed after the commit |
| Last run, on the committed tree: eight files of both tasks | exit 0, 1224 passed |
| Six files that read Workflow 21 or shipped texts, on the committed tree | exit 0, 774 passed |
| `check-banned-claims.test.ts` and `check-public-docs-vocabulary.test.ts` in a clean clone | passed |

The 13 GitHub pages that section 5 links answered with status 200 on 2026-12-27. The sentences about them were compared with the page text on that day. The effect of `git clone --single-branch` and the repair with `git remote set-branches --add` were tried once in a scratch repository with git 2.53.0.

Not run: the full suite, `install/install.test.ts` and the end-to-end tests under `scripts/e2e/`. Not done: any setup of a real host by this text, any run with a second account or a GitHub App.

## The search for sentences that the phase made false

| Location | Reading |
|---|---|
| `install/README.md` section 5 (b), the `delivery` paragraph | false under the model, **fixed** |
| `install/README.md` section 5 (c) | incomplete, **fixed** with one sentence |
| `docs/GUARANTEES.md:56`, from `scripts/audit-model.ts` | false under the model, **fixed** through the generator |
| `docs/audit/28-claim-registry.md`, C-28-018 | claim text true; its mechanism got a dated line about the ask rules |
| `docs/audit/28-claim-registry.md`, C-28-054 and C-28-060 | claim text true; their mechanisms quote section 5 (b) as read on 2026-12-09 and stay as history |
| `AGENTS.md:106`, `scripts/generate-role-adapters.ts:288`, the skills | true |
| `docs/how-it-works.md:73`, `docs/concepts.md:41`, `docs/faq.md:29` | true; they name no model: incomplete, REL-01 |
| `docs/how-it-works.md:76` | true for the merge itself. It does not say that this model reads the host floor before a landing: incomplete, REL-01 |
| `docs/usage.md:166`, `:172`, `:199` | true; they name no model: incomplete, REL-01 |
| `agent-factory/packaging/adapters.md:209`, `:211`, `:218` | true |
| `agent-factory/_commit-convention.md:85` to `:95` | true, changed by plan 51-06 |
| `agent-factory/config/factory.config.md` (13 lines of the search) | true, changed by plan 51-01 |
| `agent-factory/contracts/board.md:167`, `:180`, `:184` | true, changed by plan 51-06 |
| Workflow 00 (`:43`, `:45`) and Workflow 05 (10 lines of the search) | true, changed by plans 51-04 to 51-09 |

## Assumptions in the text that no human has ruled on

Plan 51-14 asks a named human about them. None is written as decided.

- **RES-1** stands under "The clone" as a known limit: what a clone without a current copy of the base cannot notice, and that the host then refuses a push but not a merge with 0 approvals.
- **PA-4:** the GitHub App is "another option", marked `UNKNOWN - verify`, and the text says that grugops sets up no such identity.
- **PA-6** is used where the guide says that no ticket lands while the model or a branch name differs between the two branches.
- **PA-1** is behind the changelog sentence about what a release takes in.

## Decisions Made

Three choices inside the plan's room, listed under `key-decisions`. None of them is a ruling by a human.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug] Plan 51-07 had turned four cases of `scripts/validate.test.ts` red**
- **Found during:** the neighbouring tests of task 2
- **Issue:** a census allows one file that reads the ticket keys `column` and `status` from text. The pin on "Tickets keep their column" (`a750487c`) put the second word into `scripts/flow-guidance-text.test.ts`, so the census counted that file too. The full suite would have failed
- **Fix:** Workflow 21 now says "Tickets stay where they are on the board". The pin and the disposition row follow. No case, count or exemption changed
- **Files modified:** agent-factory/workflows/21-integration-branch.md, scripts/flow-guidance-text.test.ts, docs/audit/29-style-dispositions/51-08.md
- **Committed in:** b4e342bb

**2. [Rule 2 - Missing critical] "Allow auto-merge" off does not cover a merge queue**
- **Found during:** task 1, while reading the GitHub page
- **Issue:** the plan says to leave the setting off. GitHub documents that it does not apply to a branch with a required merge queue, where "Merge when ready" can turn auto-merge on
- **Fix:** one sentence with the link
- **Committed in:** b172f371

**Total deviations:** 2 auto-fixed (1 bug of an earlier plan, 1 missing fact). **Impact:** three files outside the plan's list changed, for deviation 1.

### Choices within the plan's files

- The changelog also names the start of a ticket branch from `delivery.target`, because it holds without a model too, and Workflow 21 with its live run as `UNKNOWN - verify`.
- The guide says that the `gh pr merge` rules match every such command, so an agent's merge of a ticket's own pull request prompts too.

## Issues Encountered

None beyond the deviations above.

## Known Stubs

None.

## Next Phase Readiness

- **For the red-team plans:** with a merge queue on `pr_base`, the repository setting for auto-merge does not help. Workflow 21 looks at auto-merge on the pull request. Whether that field shows a "Merge when ready" is `UNKNOWN - verify`.
- **For the red-team plans and the full suite of the phase:** the neighbour list by file name did not reach `scripts/validate.test.ts` in plans 51-07 to 51-09, because that census names no kit file. Another such census can be red. Only a full run shows it.
- **For plan 51-14:** the four assumptions above, with their places in the guide.
- **For REL-01 (Phase 53):** the rows marked "incomplete" in the table.
- **For the milestone close:** section 5 cites the evidence record by its path under `.planning/phases/`, like the older citations there. The path changes when the phase is archived.
- BRANCH-03 and BRANCH-09 stay open: plan 51-14 carries both.

## Self-Check: PASSED

- This file and the thirteen modified files exist
- d64cf662, b172f371, 38c7a5b7, c4302f95 and b4e342bb are ancestors of HEAD

---
*Phase: 51-branching-model*
*Completed: 2026-12-27*
