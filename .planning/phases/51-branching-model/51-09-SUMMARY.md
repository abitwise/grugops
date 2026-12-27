---
phase: 51-branching-model
plan: 09
subsystem: workflow-text
tags: [delivery, branching-model, integration-branch, workflow-00, workflow-05, workflow-09, workflow-17, workflow-20, bootstrap]
status: complete

requires:
  - phase: 51 (plan 01)
    provides: "the config keys delivery.model and delivery.pr_base, their grammar, and the model table of the config reference"
  - phase: 51 (plan 02)
    provides: "host-protection.js --pr-base and its integration-base line"
  - phase: 51 (plan 06)
    provides: "the batch-branch sentence of the commit convention, which waited for the path of Workflow 21"
  - phase: 51 (plan 08)
    provides: "agent-factory/workflows/21-integration-branch.md in the kit"
provides:
  - "Workflow 00 step 12: the branching-model question, the keys each answer writes, and the setup order of integration-branch"
  - "Workflow 17 session start: one mention of the models, keyed on `model-notice: shown <date>`"
  - "Workflow 20: who fills a stack item that a floor conflict held, from what, and how it is recorded"
  - "the ways into Workflow 21 from Workflows 00, 05 and 09, and its path in the commit convention"
affects: [51-10, 51-11, 51-12, 51-13, 51-14]

actuals:
  tokens: 28059   # chars/4 over `git diff a54734d9..8c15aa77` (112235 bytes)
  tasks: 3
  commits: 3
plan_head_before: a54734d9ad775ca4c1811cce8cc173c721f17436
plan_head_after: 8c15aa7725b5c16310e091c4d60e7e1973ad4ed3

tech-stack:
  added: []
  patterns:
    - "what a step asks after its first question stands in indented paragraphs below the step, one per answer"

key-files:
  created:
    - docs/audit/29-style-dispositions/51-09.md
  modified:
    - agent-factory/workflows/00-bootstrap-greenfield.md
    - agent-factory/workflows/05-pr-quality-gate.md
    - agent-factory/workflows/09-daily-sweep.md
    - agent-factory/workflows/17-task-claim.md
    - agent-factory/workflows/20-upstream-sources.md
    - agent-factory/_commit-convention.md
    - scripts/flow-guidance-text.test.ts

key-decisions:
  - "On an empty remote a human creates the base with a push of the first commit, because an agent never pushes to pr_base"
  - "Under github-flow a default branch other than main is written as target, because the default target is main"
  - "The lookups for an existing branch use the full ref name and the exit code of git ls-remote"

patterns-established: []

requirements-completed: []   # BRANCH-03, BRANCH-04, BRANCH-08 and TIDY-02 are listed by plan 51-14 too and stay open

coverage:
  - id: D1
    description: "Setup asks for the model, and each answer writes a setting the grammar accepts"
    requirement: BRANCH-08
    verification:
      - kind: unit
        ref: "scripts/flow-guidance-text.test.ts#setup asks for the branching model (plan 51-09; D-18 to D-20, D-22, BRANCH-08)"
        status: pass
    human_judgment: true
    rationale: "The pins show the text. No agent has run the question with a human. That a mix is no numbered answer is planner assumption PA-5"
  - id: D2
    description: "The host floor is read before the first push of the integration-branch model"
    requirement: BRANCH-03
    verification:
      - kind: unit
        ref: "scripts/flow-guidance-text.test.ts#D-01, T-51-72: the base exists, a human protects it, and the host line reads `met` before anything is pushed"
        status: pass
    human_judgment: true
    rationale: "Text order only. No run against a git host took place"
  - id: D3
    description: "A finished epic, a waiting pull request, a held ticket and a missing sync are each noticed by a workflow that already runs"
    requirement: BRANCH-04
    verification:
      - kind: unit
        ref: "scripts/flow-guidance-text.test.ts#the ways into Workflow 21 (plan 51-09; D-08, D-11, D-12, BRANCH-04)"
        status: pass
    human_judgment: false
  - id: D4
    description: "A held stack item has an owner after the stop lifts, and no step writes into the plan file before it is drafted"
    requirement: TIDY-02
    verification:
      - kind: unit
        ref: "scripts/flow-guidance-text.test.ts#the bootstrap floor path (plan 45-15, G-45-9b, WR-06, ARCH-02)"
        status: pass
    human_judgment: false

duration: 25 min
completed: 2026-12-27
---

# Phase 51 Plan 09: The setup question and the ways into Workflow 21 Summary

**Setup asks once which branching model a project follows and writes every key of the answer, the integration-branch model is set up through a pull request that a human merges into a protected base, Workflows 00, 05 and 09 now lead to Workflow 21, and a stack item held by a floor conflict has an owner**

## Performance

- **Duration:** 25 min, of which 11 min were one run of 28 neighbouring test files
- **Started:** 2026-12-27T14:34:23Z
- **Completed:** 2026-12-27T14:59Z
- **Tasks:** 3
- **Files:** 1 created, 7 modified

## Accomplishments

- **The question.** Workflow 00 step 12 offers `github-flow`, `trunk` and `integration-branch`. The step keeps the skip sentence and the rules on who writes `delivery`. Indented paragraphs below it say what is asked and written per answer. Workflow 01 still points there in one line.
- **An existing `develop`.** Two lookups come before the write, and an existing branch is used only on a named human's word, which is what `## Setup` of Workflow 21 asks for.
- **The setup order.** The base exists and is protected, the host line reads `met`, the configuration goes to the base through a pull request a human merges, and then Workflow 21 sets the integration branch up.
- **Existing repositories.** Session start mentions the models once where `delivery` has no `model`, shows no value and leaves the configuration file alone.
- **TIDY-02.** Nothing fills a held stack item before a named human lifts the stop. Then the Architect fills it as that human decided and records an ADR that names the human. Step 2 drafts the plan file and holds the provenance that step 1 wrote before.
- **The ways in.** Workflow 05 runs Workflow 21 after a landing that was pushed, and the sweep reports the four things that can wait.
- No file under `agent-factory/roles/` changed since 5b038207. Workflow 00 keeps 12 steps and 2 stop bullets, Workflow 05 keeps 7 stop bullets, and Workflow 09 keeps 2.

## Task Commits

1. **Task 1: the question and the one-time mention** - `3ed52e5e` (feat)
2. **Task 2: the held stack item and the plan draft** - `7b3e7cfa` (feat)
3. **Task 3: the two workflows that find work** - `8c15aa77` (feat)

The plan is not marked TDD. Text and pins were written together, so no new pin was seen to fail against the older text.

## Verification

| Check | Result |
|-------|--------|
| Task 1: the two named test files | exit 0, 602 tests passed |
| Task 1: `check-diff-disposition`, `check-imperative-lexicon`, `check-kit-refs` | exit 0 each |
| Task 1: inline check of the question, the floor check, the push, the pointer, the notice and Workflow 01 | exit 0 |
| Task 2: the three named test files | exit 0, 765 tests passed |
| Task 2: `check-diff-disposition`, `check-imperative-lexicon`, `check-foundation-guards`, no changed role file | exit 0 each |
| Task 2: inline check of step 1, the filler and the Done rule | exit 0 |
| Task 3: the two named test files, first run | exit 1: 578 passed, **1 failed** (see Issues Encountered) |
| Task 3: the same two files after the fix, inside the run of 28 neighbouring test files | exit 0: 4372 passed, 2 skipped |
| Task 3: `check-kit-refs`, `check-imperative-lexicon`, `check-diff-disposition` | exit 0 each |
| Task 3: inline check of the three pointers | exit 0 |
| 16 guards in a clean clone, before the last commit | 15 exit 0; `check-flip-manifest` exit 1, as before this phase |
| The validator with `VALIDATE_KIT_ROOT=.`, in the same clone | exit 0 |
| `freshness`, `check:build-parity` and seven further freshness checks; typecheck | exit 0 each |

Not run: the full suite, the end-to-end tests under `scripts/e2e/`, `check-banned-claims.test.ts`, and any run against a real git host. No agent has followed the new text. No command touched the real remote of this repository.

The empty-remote order was tried once by hand in a scratch repository with git 2.53.0, and is not covered by a committed git case: first commit on the bootstrap branch, that commit pushed as the base, the fetch, the ancestor check, and the push of the branch by its full name.

## Assumptions in the text that no human has ruled on

- **PA-5:** the question offers the three models only. A mix that no model covers is written key by key when the human asks for one, and `model` is left out. It stands in the paragraph "The suggested branch and the keys." of Workflow 00 step 12. Plan 51-14 asks a named human about it.
- **Asked once per repository:** the plan flags this reading of BRANCH-08 as an assumption. The skip sentence for an existing `delivery` key covers a second bootstrap. A repository whose human gave no answer has no such key, so a second bootstrap asks again.

## Decisions Made

Three choices inside the plan's room, listed under `key-decisions`. None of them is a ruling by a human.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 2 - Missing critical] The setup order had no way on for an empty remote**
- **Found during:** task 1
- **Issue:** the plan says that the base branch exists on the host first. With an empty remote nothing says who creates it, and an agent never pushes to `pr_base`
- **Fix:** three sentences. The human creates the base with `git push <remote> <commit>:refs/heads/<pr_base>`, from the first commit of this repository, so the bootstrap's branch is then cut from the base. The plan's order is unchanged
- **Committed in:** 3ed52e5e

**2. [Rule 1 - Bug] The planned lookup finds other branches too**
- **Found during:** task 1
- **Issue:** `git ls-remote --heads <remote> develop` also prints `feature/develop`, and a remote that does not answer looks the same as one without the branch
- **Fix:** the lookup uses `refs/heads/develop` and `--exit-code`, as Workflow 05 does. An answer that is not known stops the write
- **Committed in:** 3ed52e5e

**3. [Rule 2 - Missing critical] `github-flow` on a default branch other than `main`**
- **Found during:** task 1
- **Issue:** the plan writes `model`, `flow` and `merger` for the first answer. The default `target` is `main`, so a repository on `master` would name a branch that does not exist
- **Fix:** in that case the default branch is suggested as `target` and written too
- **Committed in:** 3ed52e5e

**4. [Rule 1 - Bug] Two sentences named one write to `target`, which this model makes untrue**
- **Found during:** task 3, as the notes of plan 51-07 said
- **Issue:** the commit convention, and Workflow 05 in its `local-main` paragraph, call the landing the one write an agent makes to `target`. Under this model an agent also creates and fast-forwards the local branch
- **Fix:** one sentence after each. The older sentences are pinned and did not change
- **Committed in:** 8c15aa77

**Total deviations:** 4 auto-fixed (2 missing cases, 2 bugs). **Impact:** no file outside the plan's list changed.

### Choices within the plan's files

- The host check before the push of the configuration also asks that the `repository` line names the repository of `<remote>`. That is the third base check of Workflow 05.
- When `git remote` prints more than one remote, the human names the one to use. This is a further question in that case only.
- Workflow 20 says "Until the item is filled" where the plan says "Until then", so an item whose request is carried and not answered also holds back the structure.
- Pins that moved have dated comments. The case on four answers became one on three, and no case was removed.

## Issues Encountered

- **One failed test in task 3.** A first wording of the commit convention changed "before that merge", which a pin of plan 47.1-17 reads. The older sentence was restored, and the new one now stands at the end of the paragraph. The pin did not change.
- **The heat gate can wait on its caller.** It looks for `node .*vitest` in all command lines, so a shell call that holds both words counts as a running vitest. One call waited on itself and was stopped by its process id. Calling the gate and vitest from a script file avoids it.

## Known Stubs

None.

## Next Phase Readiness

- **For 51-10:** step 12 tells the human to set up the protection of `pr_base` and does not name the setup guide. The guide can say that an empty remote needs the first push from a human before the protection is set.
- **For the red-team plans:** when the configuration needs a new branch cut from the base, step 12 does not say what happens to the bootstrap's other commits. They stay on their own branch, which lacks the configuration until it takes `target` in. The base may also lack the kit files, so they are missing in that checkout for as long as the branch is checked out.
- **For the red-team plans:** while the host line is not `met`, the setup waits. The text says to push nothing. It does not say whether the answer is already committed locally.
- **For the phase close:** the text of all four fixes in the WR-10 todo is in the kit. Both todos are still in `pending/`.
- BRANCH-03, BRANCH-04, BRANCH-08 and TIDY-02 stay open in REQUIREMENTS.md, because plan 51-14 carries them too.
- RES-1 and PA-1 to PA-6 still wait for a human.

## Self-Check: PASSED

- The created file, the seven modified files and this file exist
- 3ed52e5e, 7b3e7cfa and 8c15aa77 are ancestors of HEAD

---
*Phase: 51-branching-model*
*Completed: 2026-12-27*
