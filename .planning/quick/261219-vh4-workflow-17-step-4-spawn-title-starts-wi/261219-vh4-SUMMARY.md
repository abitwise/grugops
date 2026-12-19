---
phase: quick-261219-vh4
plan: 01
subsystem: workflows
tags: [workflow-17, spawn, lang-03, user-feedback]
status: complete
requires: []
provides:
  - "Workflow 17 step 4 rule: a spawn call's title or description opens with the role, then the task and its ticket"
affects:
  - agent-factory/workflows/17-task-claim.md
tech-stack:
  added: []
  patterns: []
key-files:
  created:
    - docs/audit/29-style-dispositions/quick-261219-vh4.md
  modified:
    - agent-factory/workflows/17-task-claim.md
    - scripts/flow-guidance-text.test.ts
decisions:
  - "The title rule is conditional and host-neutral: the kit names no title field for any host's spawn tool"
  - "The rule sits after the tool sentence, so 'Pass nothing else.' still bounds what the spawn hands the agent"
metrics:
  duration: 6min
  completed: 2026-12-19
actuals:
  tokens: 2300
  tasks: 2
  commits: 1
plan_head_before: 5515de2e22c0129d9d7bd2990adf4432e0fbadca
plan_head_after: eb2ddf317c7b314ea40833adf4567a9895e8953b
---

# Phase quick-261219-vh4 Plan 01: Workflow 17 step 4 spawn title Summary

Workflow 17 step 4 now tells the Orchestrator: where the spawn call takes a title or description, open it with the role, then the task and its ticket, for example `Senior engineer: review LAND-008`. The rule names no host and claims nothing about which page or tab a host's app opens. A new vitest case pins it, and two LANG-03 disposition rows record it.

## Commits

| Task | Commit | Files |
|------|--------|-------|
| 1 | eb2ddf31 | agent-factory/workflows/17-task-claim.md, scripts/flow-guidance-text.test.ts, docs/audit/29-style-dispositions/quick-261219-vh4.md |
| 2 | none (sweep only, no file changed) | none |

## Task 1 evidence (VH4-1)

- RED, before the Workflow 17 edit: `scripts/flow-guidance-text.test.ts (431 tests | 1 failed)`. The only failure was `opens the spawn call's title or description with the role, then the task and its ticket, naming no host (quick 261219-vh4)`, so 1 failed and 430 passed in that file. (The unexcluded run also picked up 394 passing tests from a sibling worktree copy at `.claude/worktrees/release-3.1.x`, giving `Tests 1 failed | 824 passed (825)`. All later runs pass `--exclude '.claude/**'`.)
- GREEN, after the edit: `Tests  431 passed (431)`.
- check-diff-disposition before the rows: `FAIL diff disposition — changed watched file(s): 2 finding(s) over 45 elements`, both `agent-factory/workflows/17-task-claim.md:59 (added)`, with the clauses `where spawn call takes title or description open it with role then task and its ticket` and `for example senior engineer review land 008 qe test land 008 or tech lead plan land 008`. These match the planned `after` cells word for word.
- check-diff-disposition after the rows: `PASS diff disposition — changed watched file(s): 0 findings over 45/45 elements`, exit 0.
- check-imperative-lexicon: `PASS sentence form — governed file(s): 0 findings over 75/75 elements`, exit 0.
- check-foundation-guards: `ALL CHECKS PASSED`, exit 0.
- `grep -c` for the title sentence: 1. `grep -c 'Pass nothing else.'`: 1.
- `git show --stat HEAD`: exactly the three task files.

## Task 2 sweep (each its own vitest process, one after another, `--maxWorkers 1 --exclude '.claude/**'`)

| Command | Result |
|---------|--------|
| install/install.test.ts -t "G-49-1\|G-49-5\|D-32, WR-04" | Tests 7 passed, 526 skipped (533). The filter selected 7 cases. |
| scripts/runnable-ref/role-route.test.ts | Tests 12 passed (12) |
| scripts/runnable-ref/recover.test.ts | Tests 120 passed (120) |
| scripts/check-foundation-guards.test.ts | Tests 383 passed (383) |
| scripts/check-role-rules.test.ts | Tests 100 passed (100) |
| scripts/context-io.test.ts | Tests 760 passed, 1 skipped (761). The skip is an existing `it.skipIf` case that runs only where Ruby is installed, so it is not a failure. |
| scripts/kit-model.test.ts | Tests 108 passed (108) |
| scripts/admission-protocol-docs.test.ts | Tests 32 passed (32) |
| scripts/check-kit-refs.test.ts | Tests 35 passed (35) |
| scripts/trace-instructions.test.ts | Tests 98 passed (98) |
| scripts/checkpoints.test.ts | Tests 119 passed (119) |
| npx tsc -p tsconfig.tests.json --noEmit | exit 0 |
| node scripts/catalog-freshness.js | exit 0 |
| node scripts/adapters-freshness.js | exit 0 |
| node scripts/skill-twins-freshness.js | exit 0 |
| node scripts/host-entries-freshness.js | exit 0 |
| node scripts/guarantees-freshness.js | exit 0 |
| node scripts/runnable-embeds-freshness.js | exit 0 |
| node scripts/check-kit-refs.js | exit 0 |
| node scripts/check-banned-claims.js | exit 1 in the main checkout, exit 0 in a clean clone at HEAD eb2ddf31 (see below) |
| node scripts/check-claim-anchors.js | exit 0 |

`git status --short` afterwards showed no tracked change and no committed `.js` change. The only untracked entries were `.planning/quick/` and `grugops-roadmap-proposal.md`.

### check-banned-claims: an environment failure, not a regression

In the main checkout, the gate reported `the banned-claim scan set derived 659 document(s), expected exactly 306` and `banned claims: 17 finding(s)`. Every finding is under `.claude/worktrees/release-3.1.x/`: 14 in that worktree's `agent-factory/writing-profile.md` and 3 in its `node_modules` READMEs. Its `.claude/` walk counts the sibling worktree as Claude adapters (386 instead of the expected count). This task touched none of those files. In a `git clone --shared` scratch clone at HEAD eb2ddf31, which has no `.claude/worktrees/`, with `node_modules` symlinked, the gate printed `ALL CHECKS PASSED` over the expected 306 documents and exited 0. The failure comes from the worktree that exists in this checkout, so it goes away once that worktree is removed. No kit change is needed.

## Deviations from Plan

None to the kit text, test or disposition rows. Two execution notes:
- vitest's file filter also matched the copy of each test file in `.claude/worktrees/release-3.1.x`. I added `--exclude '.claude/**' --exclude 'node_modules/**'` to every run after the first RED run so that each count covers only this checkout.
- check-banned-claims was confirmed in a clean clone at HEAD rather than at HEAD~1. The question was whether the failure came from the worktree directory, not from this change, and a clean clone at HEAD answers that more directly.

## Observation for the orchestrator (out of scope)

Workflow 04 step 4 describes its own engineer spawn and cites Workflow 17 only for the claim and the worktree. The title rule may therefore not reach a ticket's implementation spawn. Workflow 05 step 6 dispatches the review through Workflow 17, so the review case the user hit is covered. Also, the `.claude/worktrees/release-3.1.x` worktree makes check-banned-claims fail in the main checkout, and vitest file filters pick up its test files, while that worktree exists.

## Known Stubs

None.

## Self-Check: PASSED

- FOUND: agent-factory/workflows/17-task-claim.md (title sentence count 1)
- FOUND: scripts/flow-guidance-text.test.ts (contains "quick 261219-vh4")
- FOUND: docs/audit/29-style-dispositions/quick-261219-vh4.md (contains "## Dispositions")
- FOUND: commit eb2ddf31 is an ancestor of HEAD
