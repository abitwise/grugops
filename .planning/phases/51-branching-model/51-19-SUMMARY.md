---
phase: 51-branching-model
plan: 19
subsystem: docs
tags: [integration-branch, install-guide, changelog, ask-rules, gap-round]
status: complete

requires:
  - phase: 51 (plans 15 to 18)
    provides: "the texts and tests of the gap round that the changelog tells about, and 26 rows of 51-GAP-FIXES.md"
provides:
  - "Section 5 of the guide says for which account the host holds, what the check does not see, and which merges no ask rule matches (R-51-14, R-51-16, R-51-42)"
  - "Section 5 asks for a rule against force pushes and deletions on the agent's branches (R-51-15)"
  - "The changelog entries of the gap round"
  - "All 30 rows of 51-GAP-FIXES.md, each with a test, a commit and a repeated attack"
affects: [51-20, 51-21]

actuals:
  tokens: 8705   # chars/4 over `git diff 0c410799..84af6a08`, this summary not counted
  tasks: 2
  commits: 4
plan_head_before: 0c410799a7edee408fb9f8370c6351ef249ac2cd
plan_head_after: 84af6a0852885928722e353d680d201a474c1905

tech-stack:
  added: []
  patterns:
    - "A claim of the guide names the account it holds for, and says when it was read and not measured"

key-files:
  created:
    - docs/audit/29-style-dispositions/51-19.md
  modified:
    - install/README.md
    - CHANGELOG.md
    - agent-factory/workflows/00-bootstrap-greenfield.md
    - agent-factory/workflows/09-daily-sweep.md
    - scripts/install-docs.test.ts
    - scripts/integration-branch-git.test.ts
    - scripts/flow-guidance-text.test.ts
    - .planning/phases/51-branching-model/51-GAP-FIXES.md

key-decisions:
  - "The git host holds a rule only as long as the agent's account cannot change it; the guide says so and leaves the risk with the owner"
  - "No ask rule was added or changed, neither for a mirror push nor for the three missed merge spellings (D-15)"

patterns-established:
  - "The agent's own branches get a host rule against force pushes and deletions, and no pull request or status check"

requirements-completed: []   # BRANCH-09 is shared with plans 51-20 and 51-21

coverage:
  - id: D1
    description: "Section 5 says who the host check speaks for, that an administrator account can switch the rule off, and which merges no ask rule matches"
    requirement: BRANCH-09
    verification:
      - kind: unit
        ref: "scripts/install-docs.test.ts#R-51-14, R-51-16, R-51-42"
        status: pass
    human_judgment: true
    rationale: "Text only; the risk of an administrator account stays with the owner"
  - id: D2
    description: "Section 5 asks for a rule that keeps an open batch branch from being deleted"
    requirement: BRANCH-09
    verification:
      - kind: integration
        ref: "scripts/integration-branch-git.test.ts#R-51-15"
        status: pass
      - kind: unit
        ref: "scripts/install-docs.test.ts#R-51-15"
        status: pass
    human_judgment: true
    rationale: "The refusal was seen on a local remote, not on a real host"
  - id: D3
    description: "The changelog tells a user what the gap round changed"
    requirement: BRANCH-09
    verification:
      - kind: other
        ref: "second check of task 2: the Unreleased part names the CI file rule"
        status: pass
    human_judgment: true
    rationale: "Whether the entries say enough is for a reader"

duration: 19min
completed: 2026-12-27
---

# Phase 51 Plan 19: The guide and the changelog Summary

**Section 5 of the guide now claims only what the host and the ask rules hold, the changelog tells a user about the gap round, and all 30 items have a row and a test**

## Performance

- **Duration:** 19min, from the test commit of task 1 to the last check. Reading the plan and its sources came before that and is not counted
- **Tasks:** 2
- **Files:** 1 created, 8 modified, not counting this summary

## What changed

- **R-51-16:** the opening says that the host holds whatever command an agent types, only as long as the agent's account cannot change the rules there. The part for a single owner says that an owner's account can change or delete the rule, for example through `gh api`.
- **R-51-14:** right after the list for `pr_base`, the guide says that the check speaks for the login of `gh`. Git can push with another key, so every key of the machine belongs off the bypass list.
- **R-51-15:** the guide asks for a rule on the integration branch and the batch branches that blocks force pushes and restricts deletions. Without it `git push --mirror` deletes an open batch branch.
- **R-51-42:** the merge rules match the usual spellings of `gh pr merge`. The guide names three that they miss, and says that this was read and not measured.
- **Changelog:** four new entries under Added, two under Changed, and one sentence in the entry on section 5.

## The reading of the round's text

The diff of `agent-factory` and `install/README.md` since plan 51-14 was read once from start to end. Three sentences were only wording, and they are fixed:

1. The guide said "Do not put these rules on the integration branch", and two rules of that list now belong there. It says "gets other rules" now.
2. Workflow 09 said that the host merges a batch with auto-merge by itself. The guide says that the host waits for the required reviews. Workflow 09 now names the condition, 0 required approvals.
3. The setup question in Workflow 00 said that agents merge finished tickets, without the exception for CI files. It names the exception now. Plans 51-16 and 51-18 had left this open.

**For plan 51-20, because a fix would change a rule or a command:**

1. **Changed Claude Code settings on the pull request route.** Workflow 05 step 8 says that a human brings such a change in through a pull request into `pr_base`. But on that route a missing check ends in `AWAITING_HUMAN_MERGE`. That invites the human to merge the ticket's pull request into the integration branch instead. The same holds for a looser value of `checkpoints`.
2. **The body of a batch.** The list "Configuration and CI changes" in Workflow 21 looks at `.claude/settings.json`, and not at `.claude/settings.local.json`. The check of R-51-18 looks at both.
3. **Two paragraphs of Workflow 05 step 8 both say that they go first:** the one on the pull request route under the model, and the one on a landing that a human merges. No case was found in which they ask for different things.
4. **The stop list of Workflow 21** does not name the stop on a leftover batch branch (step 6), nor the stop when the push did not make the branch (step 7). Both steps say it themselves.

## Limits that stay, for the human

1. **R-51-16:** an agent on the owner's account can switch the host's rule off. Only an account without the administrator right closes this.
2. **R-51-14:** the check does not see with which key git pushes.
3. **R-51-15:** the rule was tried on a local remote only. Whether a host rule against deletions also stops the setting "Automatically delete head branches" is `UNKNOWN - verify`. With the rule, a mirror push still writes other refs to the host.
4. **R-51-42:** Claude Code was not run with the three spellings.

## Task Commits

1. **Task 1, R-51-14, R-51-15, R-51-16 and R-51-42:** `908ed919` (test), `cc3558d6` (fix), `c8605796` (docs, the record)
2. **Task 2, the changelog and the reading:** `84af6a08` (docs)

## RED evidence

The classifier gave `RED_EVIDENCE_OK` for all four items, each on a text case in `scripts/install-docs.test.ts`. The git case of R-51-15 shows git's own behavior and passed from the start.

## Checks

| Check | Result |
|---|---|
| Task 1, vitest on the three files, on the committed state | exit 0: 249 passed, 0 failed |
| Task 1, `check-claim-anchors` | exit 0 |
| Task 1, `check-banned-claims` in the working tree | **exit 1**: it counts 308 files instead of 307, because of the user's untracked file |
| The same guard in a clean clone | exit 0 |
| Task 1, second check: old sentences gone, tests and full rows | exit 0 |
| Task 2, first check: exactly one full row and a test for each of the 30 items, 35181 of 35300 words in the guide, the changelog | exit 0 |
| Task 2, second check: 13 guards, 8 freshness checks, the build parity, the typecheck and the structure validator in a clean clone | exit 0 |
| Task 2, third check: roles, dependencies, config grammar, ask rules, host check and validator unchanged since 51-14 | exit 0 |
| 34 neighbour test files, before the commit of task 2 | **exit 1: 4401 passed, 2 failed**. Both are in `check-public-docs-vocabulary.test.ts`, which counts 48 files instead of 47 |
| `scripts/check-diff-disposition.test.ts`, on the committed state | exit 0: 153 passed, 0 failed |
| `check-banned-claims.test.ts` and `check-state-paths.test.ts` in a clean clone | exit 0: 201 passed, 0 failed, with `check-public-docs-vocabulary.test.ts` in the same run |
| The attacks A3 (`r15.sh`), and K4 and S2 against the installer's patterns (`r42.mjs`) | each result stands in its row |

No freshness check was red, so nothing was rebuilt. The full suite did not run; the plan does not ask for it.

## Deviations from Plan

**1. The record of task 1 has its own commit**, as in plans 51-15 to 51-18, because a row names the hash of the fix.

**2. Three files that the plan does not list.** The plan asks to fix what is only wording. Two of these sentences stand in Workflows 00 and 09, and their pins in `scripts/flow-guidance-text.test.ts`. Both have a disposition row in `51-19.md`.

**3. Slightly other words than the plan's.** "restricts deletions" instead of "blocks deletions", because the lists of section 5 use that word. "The agent's clone" instead of "this clone".

**4. A changelog sentence that the plan does not list:** an agent on an administrator account can switch the host's rules off.

**Impact:** no scope was added.

## Issues Encountered

- `check-imperative-lexicon` refused the first wording for Workflow 09 because of a modal verb. The text was changed, not the guard.

- `check-public-docs-vocabulary.test.ts` fails in the working tree, like the two files that were known for it, because of the user's untracked file. It passes in a clean clone.
- One changelog sentence moved to the end of its entry after the neighbour run. The guards ran again after that, before the commit.

## Open, for plans 51-20, 51-21 and the human

- **PA-7 to PA-17** are not ruled on.
- The four points for plan 51-20 and the four limits above.
- R-51-45 stays separate work.

## Known Stubs

None.

## User Setup Required

None for this repository. An owner who uses the `integration-branch` model finds the new host rule in section 5 of `install/README.md`.

## Next Phase Readiness

- `51-GAP-FIXES.md` holds all 30 rows. Plan 51-20 can start.
- `/home/olger/.grugops` is unchanged: version 3.1.0, manifest time 1798388435.
- Not verified: anything on a live git host, and whether an agent follows these texts.

## Self-Check: PASSED

- FOUND: docs/audit/29-style-dispositions/51-19.md
- FOUND: .planning/phases/51-branching-model/51-GAP-FIXES.md
- FOUND: commit 908ed919
- FOUND: commit cc3558d6
- FOUND: commit c8605796
- FOUND: commit 84af6a08
