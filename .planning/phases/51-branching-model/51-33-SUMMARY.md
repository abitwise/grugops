---
phase: 51-branching-model
plan: 33
subsystem: governance
tags: [setup, install-record, staged-files, commit-guard, detached-head, fifth-gap-round]
status: complete

requires:
  - phase: 51 (plans 28 and 31)
    provides: "the paragraphs on the installer's record and on a folder without a commit, and the commit guard with the host's default branch"
provides:
  - "A record that is only staged leaves the index before any commit of the setup (51-WR-14, G-51-05)"
  - "A folder without a commit has a way on when files are staged, and each file and each staged text is kept"
  - "The commit guard stops while no branch is checked out (51-WR-15)"
  - "One look at the index before each commit of an agent keeps the record out, also in an older project (51-W-5)"
affects: [51-34, 51-35]

actuals:
  tokens: 19642   # chars/4 over `git diff ff58687d..e6ec5b0a`, this summary not counted
  tasks: 2
  commits: 4
plan_head_before: ff58687d1b6cdadc21ae19995bdcecf2ba4f030c
plan_head_after: e6ec5b0a85a3854fd2289b90220506e65ba96344

tech-stack:
  added: []
  patterns:
    - "Ask `HEAD` beside the index before a file counts as tracked"
    - "Give a condition by what both commands print, so that a staged removal stays"

key-files:
  created:
    - docs/audit/29-style-dispositions/51-33.md
  modified:
    - agent-factory/workflows/00-bootstrap-greenfield.md
    - agent-factory/_commit-convention.md
    - CHANGELOG.md
    - scripts/integration-branch-git.test.ts
    - scripts/flow-guidance-text.test.ts
    - .planning/phases/51-branching-model/51-GAP-FIXES.md

key-decisions:
  - "Workflow 00 tells a staged record from a tracked one by `HEAD` and the index; that the agent empties the index of a folder without a commit itself (PA-27) is an open planner's reading"
  - "The switch of a folder without a commit carries `--no-overwrite-ignore`, so git names an ignored file instead of replacing it (deviation of plan 51-33)"
  - "The commit guard stops without a checked-out branch, except in a rebase that the agent started (PA-28, an open planner's reading)"
  - "Every agent looks at the index before a commit and follows the setup's paragraph when the record is there (PA-29, an open planner's reading)"

patterns-established:
  - "A G case reads the command and its condition from the paragraph, so a changed condition in the text turns the case red"

requirements-completed: []   # a gap plan; BRANCH-02 and BRANCH-08 are shared with plans 51-34 and 51-35 and stay open

coverage:
  - id: D1
    description: "No commit of the setup holds `.grugops/install.json` when the person staged it before the agent started, in the four states of G-51-05"
    requirement: BRANCH-08
    verification:
      - kind: integration
        ref: "scripts/integration-branch-git.test.ts#51-WR-14"
        status: pass
      - kind: unit
        ref: "scripts/flow-guidance-text.test.ts#51-WR-14"
        status: pass
    human_judgment: true
    rationale: "The tests play the commands of the text; no agent and no human followed it. PA-27 waits for a human"
  - id: D2
    description: "In a folder without a commit beside a remote with commits, staged files do not stop the setup, and no file and no staged text is lost"
    requirement: BRANCH-08
    verification:
      - kind: integration
        ref: "scripts/integration-branch-git.test.ts#51-WR-14: state D"
        status: pass
    human_judgment: true
    rationale: "PA-27 is a planner's reading that waits for a human"
  - id: D3
    description: "No agent commits while no branch is checked out, except by its own rebase"
    requirement: BRANCH-02
    verification:
      - kind: integration
        ref: "scripts/integration-branch-git.test.ts#51-WR-15"
        status: pass
      - kind: unit
        ref: "scripts/flow-guidance-text.test.ts#51-WR-15"
        status: pass
    human_judgment: true
    rationale: "PA-28 is a planner's reading that waits for a human"
  - id: D4
    description: "In a project that was set up earlier, a commit of an agent that staged the whole `.grugops` folder does not hold the record"
    requirement: BRANCH-08
    verification:
      - kind: integration
        ref: "scripts/integration-branch-git.test.ts#51-W-5"
        status: pass
      - kind: unit
        ref: "scripts/flow-guidance-text.test.ts#51-W-5"
        status: pass
    human_judgment: true
    rationale: "PA-29 is a planner's reading that waits for a human"

duration: 31 min
completed: 2026-12-30
---

# Phase 51 Plan 33: Staged files before the first commit, and the commit guard Summary

**A person who typed `git add -A` before the agent started gets a setup whose commits do not hold `.grugops/install.json`, also beside a remote that has commits. The commit guard now stops without a checked-out branch and looks at the index before each commit.**

## Performance

- **Duration:** 31 min, up to the last task commit
- **Started:** 2026-12-30T22:31Z
- **Tasks:** 2 of 2
- **Files:** 7 (1 created, 6 modified)

## Accomplishments

- **The record (51-WR-14, G-51-05).** "The installer's record" in Workflow 00 asks `HEAD` beside the index. A file that is staged only leaves the index and is ignored. A staged change of a committed record is taken back. A removal after answer 3 stays.
- **A folder without a commit (51-WR-14, state D).** The agent saves the staged texts that no file holds, tells the human where they are, and empties the index in the top folder. Then the switch goes through.
- **No branch (51-WR-15).** The convention treats that state like a protected branch. A repository without a commit and the agent's own rebase go on.
- **The index (51-W-5).** Before each commit the agent asks whether the index holds the record. The way out is the paragraph of Workflow 00.

## Task Commits

1. **Task 1: a staged record is not a tracked one** - `454f982f` (test), `371dbe4b` (fix)
2. **Task 2: no commit without a branch, and none with the record** - `11179a45` (test), `e6ec5b0a` (fix)

## Checks of the plan

| Check | Result |
|---|---|
| Task 1, vitest on G and T and the three guards | exit 0, 904 passed |
| Task 1, texts in order and the count of cases | exit 0 |
| Task 2, vitest on G and T and the three guards | exit 0, 914 passed |
| Task 2, texts in order | exit 0 |
| Task 2, the neighbour tests in a clean clone | exit 0: 44 files, 6427 passed, 15 skipped. The log has four "FAIL" lines, which are the printed output of guards that their own tests run on broken samples |
| Task 2, word limits, changed files, held tickets, guards, validator and the full rows | exit 0, again after the last commit |
| `verify.plan-structure` on the plan file | valid, no error, two warnings (R6 on a `git diff` without a range, R4 on a `git` inside a pipeline) |

Workflow 00 has 3021 words (limit 3030), the commit convention 1359 (limit 1370). The full suite was not run, because the plan does not ask for it.

**Red before the text.** Each of the states A to D was red for the harm itself: in A, B and C a commit held the record, and in D git refused the switch.

**Mutations, each on a changed copy of the text in a scratch clone:**

| Change | Red |
|---|---|
| "When `HEAD` holds the file" in place of "When both commands print it" | the case on the removal, and the one on a staged change after answer 3 |
| without the sentence on the top folder | state D with the kit in a subfolder |
| `--full-tree` on the question on `HEAD` | the case with the committed record in a subfolder. The one with a staged record stays green, because git gives the same answer there |
| without `--no-overwrite-ignore` | both cases on a file that the folder ignores |
| without "and exits `0`" | the case on a new repository without a commit |
| without `--diff-filter=d` | the three cases on a removal |

## Decisions Made

None beyond the plan, except the deviation below. PA-27, PA-28 and PA-29 are planner's readings. They are open, and no human has ruled on them.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug] The emptied index opened a way to replace a person's file without a word**
- **Found during:** Task 1, when the planned sentences were followed in git before they were written
- **Issue:** `git switch` replaces a file that an ignore rule covers, exit 0 and with no message. A file that the person staged by force was safe until now, because git refused the switch. After `git rm -r -q -f --cached .` it is an ignored file, and the project's version overwrites it. The same loss was there before for an ignored file that nobody staged.
- **Fix:** the switch in "A folder without a commit" is now `git switch --no-overwrite-ignore --no-track -c ...`. Git names such a file, and the next sentence of the text moves it out. The plan wanted every other sentence of that paragraph word for word, so this one word is a departure from it.
- **Files modified:** agent-factory/workflows/00-bootstrap-greenfield.md, both test files. The `51-WR-10` pin in T and the entry `cutFromFetched` in G hold the new command. The plan did not name that pin. It got stricter, not weaker.
- **Verification:** two G cases, with the file staged and not staged, red without the option
- **Committed in:** `454f982f` (test), `371dbe4b` (fix)

**Total deviations:** 1 auto-fixed (Rule 1)
**Impact on plan:** one word in one command. The word limits of this plan and of plan 51-34 still hold.

## Known limits

1. The look at the index does not see `git commit -a` or `git commit <path>` on a tracked record. The sentence that forbids the commit covers it.
2. Files that the setup unstaged in state D are no longer staged. They stay in the folder, and the setup's commit takes its own.
3. A path that an earlier commit published stays in the history.
4. The look compares with `HEAD`. In a conflicted merge under `trunk` it also prints a new text of the record that a person committed to `<target>`, and the way out keeps the older text.

**Found during the work, not fixed, because the plan keeps those sentences:**

5. **A record that was staged and then deleted from the folder.** "Skip the rest when the file is not here" skips the paragraph, and the index still holds the file. In a new repository without an answer the human's first commit then publishes it (tried). For an agent's own commit the guard names the file and forbids the commit, but it sends to a paragraph that does nothing, so the agent stops. A fix would be one word in that older sentence: "when the file is neither here nor staged".
6. A merge that was started while no branch was checked out: git refuses `git switch -c` with exit 128, and the guard forbids the commit. No text of the kit orders such a merge.
7. In a repository without a commit the guard does not see an unborn `main`, because the command prints `HEAD` for each branch there. This is older than the plan. Workflow 00 says that the agent's own commits go onto a working branch.

## Issues Encountered

None.

## Next Phase Readiness

Plan 51-34 can follow. Its paragraph uses the look at the index and "The installer's record" as they stand now. `51-GAP-FIXES.md` has the section `## Fixes of the fifth gap round` with three of its five rows.

---
*Phase: 51-branching-model*
*Completed: 2026-12-30*

## Self-Check: PASSED

The created file and the four commits exist.
