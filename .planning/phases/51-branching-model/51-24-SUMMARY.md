---
phase: 51-branching-model
plan: 24
subsystem: governance
tags: [delivery-target, default-branch, empty-repository, branch-names, commit-convention, second-gap-round]
status: complete

requires:
  - phase: 51 (plan 22)
    provides: "the one rule for `<target>` in Workflow 05 step 7"
provides:
  - "One answer in every kit text to the question where work lands without a written `delivery.target` (51-CR-01, D-25)"
  - "A setup in a repository with no commit yet, which suggests the unborn branch and writes the setting once that branch exists"
  - "The branch that was found is in the protected set of the commit convention"
  - "The grammar refuses a `target` and a `pr_base` that git cannot hold together, by one finding that names both keys (51-IN-01)"
affects: [51-25, 51-26]

actuals:
  tokens: 19327   # chars/4 over `git diff 16185eb3..69cfb5d0`, this summary not counted
  tasks: 3
  commits: 7
plan_head_before: 16185eb34048d2dd7f8ecb7b918b35e3ae7a7617
plan_head_after: 69cfb5d01e27b964ad85b1493c86167dd990c103

tech-stack:
  added: []
  patterns:
    - "A sweep over every tracked kit text checks that no line gives the old answer"

key-files:
  created:
    - docs/audit/29-style-dispositions/51-24.md
  modified:
    - agent-factory/workflows/00-bootstrap-greenfield.md
    - agent-factory/workflows/21-integration-branch.md
    - agent-factory/_commit-convention.md
    - agent-factory/config/factory.config.md
    - install/delivery.ts
    - install/delivery.js
    - install/delivery.test.ts
    - install/checkpoint-ask-rules.test.ts
    - scripts/validate.test.ts
    - scripts/integration-branch-git.test.ts
    - scripts/flow-guidance-text.test.ts
    - .planning/phases/51-branching-model/51-GAP-FIXES.md

key-decisions:
  - "The setup, the commit convention and the config reference point to the rule of Workflow 05 step 7 and hold no way of their own to find the default branch (51-CR-01, D-25 of the user)"
  - "In a repository with no commit yet the setup suggests the unborn HEAD; that a human makes the empty first commit is PA-20, an open planner's reading"
  - "A target and a pr_base of which one starts with the other one and a slash are refused by one finding in the grammar (51-IN-01)"

patterns-established:
  - "The setting is written once the branch it names exists"

requirements-completed: []   # a gap plan; BRANCH-02 and BRANCH-08 are shared with plans 51-25 and 51-26

coverage:
  - id: D1
    description: "Workflow 00, the commit convention and the config reference say what holds in a clone without a local `main`, and no kit text gives `main` as the only answer"
    requirement: BRANCH-02
    verification:
      - kind: unit
        ref: "scripts/flow-guidance-text.test.ts#51-CR-01"
        status: pass
    human_judgment: false
  - id: D2
    description: "In a repository with no commit yet, the setup suggests the branch of the first commit, and the first ticket starts after a human made that commit"
    requirement: BRANCH-08
    verification:
      - kind: integration
        ref: "scripts/integration-branch-git.test.ts#51-CR-01: in a repository with no commit yet"
        status: pass
      - kind: unit
        ref: "scripts/flow-guidance-text.test.ts#51-CR-01: before the first commit"
        status: pass
    human_judgment: true
    rationale: "PA-20 is open, and no agent ran the setup"
  - id: D3
    description: "Two names that git cannot hold together are refused by name, near names stay allowed, and the ask rules stay the full set"
    requirement: BRANCH-02
    verification:
      - kind: unit
        ref: "install/delivery.test.ts#51-IN-01"
        status: pass
      - kind: unit
        ref: "install/checkpoint-ask-rules.test.ts#a setting the grammar refuses gives the 55 static rules and no narrow one (51 D-14)"
        status: pass
      - kind: integration
        ref: "scripts/validate.test.ts#51-IN-01"
        status: pass
      - kind: integration
        ref: "scripts/integration-branch-git.test.ts#51-IN-01"
        status: pass
    human_judgment: false

duration: 28 min
completed: 2026-12-28
---

# Phase 51 Plan 24: One answer without a setting, and names that git cannot hold Summary

**Every kit text now gives the repository's default branch where a clone has no local `main`, the setup of an empty repository waits for a branch that exists, and the grammar refuses `main` beside `main/next` by name.**

## Performance

- **Duration:** 28 min
- **Started:** 2026-12-28T23:23:17Z
- **Completed:** 2026-12-28T23:51Z
- **Tasks:** 3 of 3
- **Files modified:** 13

## Accomplishments

- **51-CR-01, texts.** Workflow 00 step 12 says where work lands when nobody answers the question. Its paragraph on the suggested branch points to Workflow 05 step 7. Its own two commands are gone, and `init.defaultBranch` stands in one kit file only.
- **An empty repository.** The setup suggests the name of the unborn `HEAD`. A human makes that branch with an empty first commit, and the setting is written once the branch exists.
- **The protected set.** The branch that was found is in it, so no agent commits there directly.
- **The config reference** names both consequences of a missing `target`: with `merger: agent` agents merge into the branch that was found, and with `push_main: true` they push it.
- **51-IN-01.** The grammar gives one finding when one name starts with the other one and a slash, in both directions and in any letter case. The validator prints it. Workflow 00, Workflow 21 and the config reference name the rule too.

## Task Commits

1. **Task 1: every text names the default branch** - `f7f1d620` (test), `25b965a6` (fix)
2. **Task 2: the grammar refuses the pair** - `9ed0d77c` (test), `dccc1bd7` (docs, comment lines only), `24c02ff5` (fix)
3. **Task 3: the rule where a human picks the names** - `170c3bbb` (test), `69cfb5d0` (fix)

## Checks of the plan

Each check ran before the fix commit of its own task.

| Check | Result |
|---|---|
| Task 1, vitest on three files and two guards | First run **exit 1**, 808 passed, 1 failed (see "Deviations"). After the fix: exit 0, 809 passed |
| Task 1, texts and test titles | exit 0 |
| Task 2, build, freshness, typecheck and vitest on five files | exit 0, 599 passed |
| Task 2, the pairs on the built parser and test titles | exit 0 |
| Task 3, the neighbour tests | exit 0, 26 files, 3855 passed, 1 skipped |
| Task 3, texts, test titles and full rows | exit 0 |
| Task 3, word limits, unchanged files, seven guards and the validator | exit 0, also before the fix commits of tasks 1 and 2 |
| `scripts/skills-kit-text.test.ts`, which the brief names and the plan's list does not | exit 0, 38 passed |

This plan added no skipped test. The three test files that count the user's untracked file were not in any run here.

`dccc1bd7` changes comment lines only: with the comments taken out, both files are equal to the ones before it. On it, all grammar tests that stood before pass, and only the six new cases fail.

Words: Workflow 00 has 2183 (limit 2220), Workflow 21 has 5175 (5200), the convention 1176 (1190), and the config reference 11717 (11750). The limits went up openly, as the plan says.

## RED evidence

The classifier `tdd-red-evidence` accepted one target per task. I read each verdict before the test commit.

- Task 1: expected no file, got `agent-factory/config/factory.config.md`, which gave `target: main` alone. 10 cases were red.
- Task 2: expected one finding, got none, because the grammar accepted `main/next` beside `main`. 6 cases were red, and the validator case was red in a run of its own (exit code 0 of the validator).
- Task 3: the sentence was missing in Workflow 00. 3 cases were red.
- Green when it was written: the case that the ask rules are the same with `target` absent, `main`, `master` and `trunk`. It shows a rule that already held.

## The search for `main` as the default (task 1)

`git grep -nE 'target: main|default .?main|else .main|.main. by default' -- agent-factory install README.md AGENTS.md`, on the final text:

| Hit | Verdict |
|---|---|
| `agent-factory/config/factory.config.md`, "A missing `delivery` object ..." | changed: the exception stands on the same line, and the other five values are word for word as before |
| `agent-factory/packaging/adapters.md`, `agent-factory/packaging/subagent.frontmatter.md` (two), `install/README.md` | another subject: a "default main thread" or "default main-thread session" |
| `install/install.test.ts`, "so the default `main` joins the protected set" | a test comment about the reading of the grammar, which stays `main` |

Gone from the list: Workflow 00 ("else `main`"), the convention ("(default `main`)") and the header comment of `install/delivery.ts` and `.js` ("`main` by default").

Readers without a change: the roles name `target` and no default, Workflow 01 sends to Workflow 00 step 12, and the section of release 3.1.0 in the changelog says what that release did.

## Decisions Made

None by me. D-25 is the user's own answer.

## Open, for plan 51-26 to name to the human

- **PA-20.** In a repository with no commit yet, the setup asks a human for an empty first commit after answer 1 or 2, because agents never commit on a protected branch. The other choice: the agent makes the branch from its own first commit, and unmerged setup work then stands on it. No human has ruled on it.
- **The consequence for `merger: agent` and `push_main: true`.** The config reference states it now. Nobody has asked the human about it by name.
- PA-7 to PA-19 and R-51-45, R-51-61 and R-51-64 are not touched by this plan and stay open.

## For plan 51-25

The changelog needs an entry for the missing `target` and for the refused pair of names. No released version accepted `pr_base`, so the refusal breaks no setting in the field.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 3 - Blocking] One word of the default cell of `target`**
- **Found during:** Task 1
- **Issue:** The plan gives the cell as "`main`, or the default branch where no local `main` exists". `config-governance-consistency.test.ts` reads every code mark in that cell as a default of the grammar, so the second `main` made it red. The plan does not name that test as a pin to change.
- **Fix:** The cell reads "`main`, or the default branch where no local branch of that name exists". The test is unchanged.
- **Files modified:** agent-factory/config/factory.config.md, scripts/flow-guidance-text.test.ts
- **Committed in:** `25b965a6`

**2. [Small choice] The helper that splits a command text reads double quotes too**
- The human's commit command holds `"chore: first commit"`. The helper `argsOf` in the git test file knew single quotes only.
- **Committed in:** `f7f1d620`

**Total deviations:** 1 auto-fixed (blocking), 1 small choice. **Impact on plan:** none on the meaning.

## Issues Encountered

None beyond the red check above.

## Known limits

- The finding on the pair and the older finding on a name that git reads as another ref can both appear. An example is `heads` with `heads/main`. The older check on equal names behaves the same way.
- The human's commit is empty only when nothing is staged. The text asks for it before the agent's first commit, and the branch guard comes before the staging.

## Not done, not verified

- No agent followed the new text. The cases run the commands in the order of the text.
- Git was tried in version 2.53.0 only, against a local bare repository. No real host answered.
- The full suite was not run. Plan 51-26 runs it.

## Next Phase Readiness

Ready for plan 51-25. Under the limits, Workflow 00 has 37 words left, Workflow 21 has 25, the convention has 14 and the config reference has 33. The real `~/.grugops` kit was not touched: version 3.1.0, and the time of its manifest is unchanged.

## Self-Check: PASSED

The created file exists, all seven commits are in the history of `main`, and `git rev-list --count` gives 7 for the two commits in the frontmatter. No stub and no skipped test was left behind by this plan. No new surface outside the threat model of the plan.
