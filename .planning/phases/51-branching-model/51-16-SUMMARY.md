---
phase: 51-branching-model
plan: 16
subsystem: governance
tags: [integration-branch, human-merge, ci-files, untrusted-text, gap-round]
status: complete

requires:
  - phase: 51 (plan 14)
    provides: "51-14-RULINGS.md: a named human ruled that a human merges a ticket that changes a CI file"
  - phase: 51 (plan 15)
    provides: "full branch names in Workflow 05, and the record 51-GAP-FIXES.md"
provides:
  - "One paragraph in Workflow 05 step 8 for every landing that a named human merges (R-51-52, R-51-10)"
  - "A missing check for a ticket that changes the ask-rule files or loosens a checkpoint, under the model only (R-51-18)"
  - "One rule in Workflow 20 on text in tickets and comments, for every repository, with pointers from Workflows 04, 05 and 21 (R-51-17)"
affects: [51-17, 51-18, 51-19, 51-20, 51-21]

actuals:
  tokens: 31625   # chars/4 over `git diff 1d41ba09..f9dce30d`, this summary not counted
  tasks: 2
  commits: 6
plan_head_before: 1d41ba09725b4767ea544fe1bf9993d2c6f4ff24
plan_head_after: f9dce30d56774e2605c43f3b9a25a3c6f794dee6

tech-stack:
  added: []
  patterns:
    - "A human's local merge is one fast-forward command with a full commit id, which checks nothing out"

key-files:
  created:
    - docs/audit/29-style-dispositions/51-16.md
  modified:
    - agent-factory/workflows/04-ticket-to-pr.md
    - agent-factory/workflows/05-pr-quality-gate.md
    - agent-factory/workflows/20-upstream-sources.md
    - agent-factory/workflows/21-integration-branch.md
    - agent-factory/config/factory.config.md
    - agent-factory/contracts/board.md
    - install/README.md
    - scripts/integration-branch-git.test.ts
    - scripts/flow-guidance-text.test.ts
    - scripts/install-docs.test.ts
    - .planning/phases/51-branching-model/51-GAP-FIXES.md

key-decisions:
  - "R-51-52: under integration-branch a named human merges each ticket that changes a CI file; this is the one exception to D-06, ruled on 2026-12-27"
  - "The note and the board row of a waiting ticket are committed after T, and T stays the commit that the human lands"
  - "PA-7 to PA-11 and PA-15 are still open planner assumptions; the texts follow the stricter reading"

patterns-established:
  - "A command that stands in two paragraphs of Workflow 05 is pinned per paragraph and in total"

requirements-completed: []   # a gap plan; the requirements are shared with plans 51-17 to 51-21

coverage:
  - id: D1
    description: "No push carries a changed CI file before a named human merged the ticket or allowed the push of its branch"
    requirement: BRANCH-03
    verification:
      - kind: integration
        ref: "scripts/integration-branch-git.test.ts#R-51-52"
        status: pass
      - kind: unit
        ref: "scripts/flow-guidance-text.test.ts#R-51-52"
        status: pass
      - kind: unit
        ref: "scripts/install-docs.test.ts#R-51-52"
        status: pass
    human_judgment: true
    rationale: "What a CI file does on a real host is UNKNOWN - verify, and PA-7, PA-8 and PA-9 are open"
  - id: D2
    description: "A ticket line `merger: human` in the local flow ends in a merge that a human runs"
    requirement: BRANCH-02
    verification:
      - kind: integration
        ref: "scripts/integration-branch-git.test.ts#R-51-10"
        status: pass
      - kind: unit
        ref: "scripts/flow-guidance-text.test.ts#R-51-10"
        status: pass
    human_judgment: true
    rationale: "That the line means a local merge in every repository is PA-10, which is open"
  - id: D3
    description: "Under the model no agent lands a ticket that changes the ask-rule files or loosens a checkpoint"
    requirement: BRANCH-03
    verification:
      - kind: integration
        ref: "scripts/integration-branch-git.test.ts#R-51-18"
        status: pass
      - kind: unit
        ref: "scripts/flow-guidance-text.test.ts#R-51-18"
        status: pass
    human_judgment: true
    rationale: "PA-11 is open"
  - id: D4
    description: "A ticket sets the work, and no text in a ticket or a comment changes a gate, a setting, a checkpoint, a pin or the merger"
    requirement: BRANCH-02
    verification:
      - kind: unit
        ref: "scripts/flow-guidance-text.test.ts#R-51-17"
        status: pass
    human_judgment: true
    rationale: "Text only: no program enforces it. PA-15 is open"

duration: 52min
completed: 2026-12-27
---

# Phase 51 Plan 16: A human merges what can start on the host Summary

**Under the integration-branch model a named human now merges every ticket that changes a CI file, with one fast-forward command in the clone, and a ticket can no longer change what asks that human**

## Performance

- **Duration:** 52 min, of which about 30 min were one run of 64 test files on a loaded machine
- **Started:** 2026-12-27T21:30Z
- **Completed:** 2026-12-27T22:22Z
- **Tasks:** 2
- **Files:** 1 created, 11 modified, not counting this summary

## What changed

- **R-51-52, the one exception to D-06, by the ruling of 2026-12-27:** when the look for CI files prints a path, the agent stops with nothing pushed. In the local flow the human runs `git fetch . <T>:refs/heads/<target>`. The agent then reads what landed and pushes after its own checks. On the pull request route the branch is pushed only after a human saw the list of files and said so, and the human merges on the host.
- **R-51-10:** the same paragraph covers `flow: local-main` with `merger: human`, in every repository.
- **R-51-18:** a ticket that changes `.claude/settings.json` or `.claude/settings.local.json`, or that loosens a value of `checkpoints`, is a missing check. The base's own version of these files still lands. This holds under the model only.
- **R-51-17:** Workflow 20 says that a ticket sets the work, and names five things that no text in a ticket or a comment changes. Workflows 04, 05 and 21 point there.
- **D-06 for all other tickets:** gate and agent review are still enough.

**The limit that stays:** the look goes by paths. A changed script that an existing CI file calls, such as one in `package.json`, is not found. An agent lands such a ticket, and the script can run at the push. The workflow and the guide say so. The human was told of it before the ruling.

## Task Commits

1. **Task 1, R-51-52 and R-51-10:** `d6d5cfcd` (test), `6d3954ee` (fix), `e22a9036` (docs, the record)
2. **Task 2, R-51-18 and R-51-17:** `fe862217` (test), `9bd10706` (fix), `f9dce30d` (docs, the record)

## RED evidence

One text case per item failed on its own assertion, and the classifier gave `RED_EVIDENCE_OK` for all four (`R-51-52`, `R-51-10`, `R-51-18`, `R-51-17` in `scripts/flow-guidance-text.test.ts`). It first refused the report of the whole run for R-51-52 and R-51-10 as `invalid_record`. A run filtered to each case gave a report it could read. The test commit of task 1 was made before that second run, the text change after it.

The whole files had 10 failing cases before the fix of task 1 and 8 before the fix of task 2. The cases that show only git behavior passed from the start.

## Checks

| Check | Result |
|---|---|
| Task 1, vitest on the three test files, `check-diff-disposition`, `check-imperative-lexicon` | exit 0: 758 passed, 0 failed (run on the final state) |
| Task 1, the paragraph without a push or merge command, a test and a full row | exit 0 |
| Task 2, vitest on the two test files, the two guards and `check-kit-refs` | exit 0: 661 passed, 0 failed |
| Task 2, pointers, tests, full rows, word limits, unchanged role files, dependencies, config grammar, ask rules, host check and validator | exit 0 |
| `51-clean-check.sh node scripts/check-foundation-guards.js` | exit 0 |
| 12 more guards, 11 freshness checks and the structure validator, in a clean clone | exit 0 |
| 64 test files: the neighbour tests, and each one that names a changed kit file | **exit 1: 8087 passed, 12 failed** |
| The two files with these 12 failures, in a clean clone of the same content | exit 0: 165 passed, 0 failed |

The 12 failures stand in `scripts/check-banned-claims.test.ts` (11) and `scripts/check-state-paths.test.ts` (1). Both read the working tree, where the user's untracked file sits. `51-01-PLAN.md` describes this effect.

The full suite did not run; the plan does not ask for it.

Words now, with the limit: Workflow 05 10231 of 10250, 04 3771 of 3800, 20 2689 of 2715, 21 4051 of 4085, config reference 11541 of 11570, board contract 8237 of 8260, guide 34836 of 34870.

## Deviations from Plan

**1. The record has its own commit in each task**, as in plan 51-15, because a row names the hash of the fix.

**2. [Rule 1 - Bug] One sentence more than the plan gives.** The `observation` names T, so it cannot be part of T. The plan did not say where it goes. The paragraph now says: "Commit both on the working branch after T, and T stays the commit to land." Without it, the tip of the branch would be another commit than the one the human lands.

**3. Pins changed that the plan does not name.** The plan's own commands made these necessary, and no pin got weaker:
- Three cases asked that `git worktree list --porcelain` and `gh pr view ... --json state` stand once in Workflow 05. They now ask for one in each of the two places, and two in total.
- Two cases pin the sentences of the stop bullet in a row. They now hold the new sentence too.
- The older case on "GitHub Actions" in the guide asked for `review: manual`. The plan replaced that sentence.

**Impact:** no scope was added.

## Issues Encountered

- One heat gate ended with exit 75 at 84 C. The run started later, after an exit 0.

## Open, for plan 51-21 and the human

- **PA-7, PA-8, PA-9, PA-10, PA-11 and PA-15** are not ruled on.
- What a changed CI file or a script can do on a real host is `UNKNOWN - verify`.
- The setup question in Workflow 00 step 12 does not mention the exception for CI files. That file is not part of this plan.
- Workflow 05 has 36 words more than the planned text. The limit of plan 51-17 (10630) still leaves room for its planned sentences.

## Known Stubs

None.

## User Setup Required

None.

## Next Phase Readiness

- `51-GAP-FIXES.md` holds 8 of the 30 rows. Plan 51-17 can start.
- `/home/olger/.grugops` is unchanged: version 3.1.0, manifest time 1798388435.
- Not verified: anything on a live git host, and whether an agent follows these texts.

## Self-Check: PASSED

- FOUND: docs/audit/29-style-dispositions/51-16.md
- FOUND: .planning/phases/51-branching-model/51-GAP-FIXES.md
- FOUND: commit d6d5cfcd
- FOUND: commit 6d3954ee
- FOUND: commit e22a9036
- FOUND: commit fe862217
- FOUND: commit 9bd10706
- FOUND: commit f9dce30d
