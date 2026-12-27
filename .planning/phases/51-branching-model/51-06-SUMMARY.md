---
phase: 51-branching-model
plan: 06
subsystem: workflow-text
tags: [delivery, integration-branch, workflow-04, workflow-12, workflow-17, release-check, commit-guard, git-push]
status: complete

requires:
  - phase: 51 (plan 01)
    provides: "the config keys delivery.model and delivery.pr_base, and the delivery section of the config reference"
  - phase: 51 (plan 03)
    provides: "the ask rules of the model, which the config reference now names"
  - phase: 51 (plan 05)
    provides: "the base checks, the look for held tickets and the note opening `Landing: <ID> <S>` in Workflow 05 step 8"
provides:
  - "Workflow 04 step 5: the check where a ticket branch starts, the two checks before its first push, and that push with its full destination"
  - "Workflow 17: a ticket with no known branch starts from the landing branch"
  - "`delivery.pr_base` in the protected set, and one answer in three files to who commits, merges and pushes where"
  - "Workflow 12 step 1: the release check for each ticket, about the commit that landed it"
affects: [51-07, 51-08, 51-09, 51-10, 51-11, 51-12, 51-13, 51-14]

actuals:
  tokens: 20487   # chars/4 over `git diff 1cc2e06b..99f2799f` (81949 bytes)
  tasks: 3
  commits: 4
plan_head_before: 1cc2e06b51952aa2c7b5d2957575c6be1c574889
plan_head_after: 99f2799fc2f194cb4cba0c16e54444f0ff0ba402

tech-stack:
  added: []
  patterns:
    - "a branch is checked by what it holds, not by which host made it"
    - "a release asks about the commit that landed each ticket, never about the release commit alone"

key-files:
  created:
    - docs/audit/29-style-dispositions/51-06.md
  modified:
    - agent-factory/workflows/04-ticket-to-pr.md
    - agent-factory/workflows/12-release.md
    - agent-factory/workflows/17-task-claim.md
    - agent-factory/_commit-convention.md
    - agent-factory/contracts/board.md
    - agent-factory/config/factory.config.md
    - scripts/flow-guidance-text.test.ts
    - scripts/integration-branch-git.test.ts
    - install/install.test.ts

key-decisions:
  - "The search for a ticket's newest landing follows the history with --topo-order, because by date alone git can name the older landing"
  - "A ticket branch is recreated inside the worktree that holds it, because git refuses it anywhere else"
  - "A branch that lacks the landing branch and has uncommitted files is kept, and the engineer stops and names them"

patterns-established:
  - "COMMANDS in the git test now covers Workflow 04 and Workflow 12 too, each with its own check of the text"

requirements-completed: []   # BRANCH-02, BRANCH-03 and BRANCH-04 are shared with later plans of this phase and stay open

coverage:
  - id: D1
    description: "Before its first commit a ticket branch is checked against the landing branch, for every host, and is recreated only with no commit of the ticket and a clean tree"
    requirement: BRANCH-03
    verification:
      - kind: unit
        ref: "scripts/flow-guidance-text.test.ts#a ticket branch starts from the landing branch (plan 51-06; D-23, BRANCH-03)"
        status: pass
      - kind: integration
        ref: "scripts/integration-branch-git.test.ts#the start of a ticket branch (51-06; D-23, T-51-28, T-51-29, T-51-76)"
        status: pass
    human_judgment: true
    rationale: "The pins show that the sentences are there and in order. Whether an agent follows them is for the red-team plans 51-11 and 51-12"
  - id: D2
    description: "The first push of a ticket branch reaches its own name also while the branch tracks the base"
    requirement: BRANCH-03
    verification:
      - kind: integration
        ref: "scripts/integration-branch-git.test.ts#a branch cut from `origin/main` lacks the landed ticket"
        status: pass
    human_judgment: false
  - id: D3
    description: "The commit convention, the board contract and the config reference say the same about the base, the push permission and the four ticket lines"
    requirement: BRANCH-02
    verification:
      - kind: unit
        ref: "scripts/flow-guidance-text.test.ts#the protected base, the push permission and the ticket lines under the model (plan 51-06; D-14, D-22, PA-3)"
        status: pass
    human_judgment: true
    rationale: "The hold of a ticket with push_main: false is planner assumption PA-3, on which no human has ruled; plan 51-14 asks"
  - id: D4
    description: "The release check refuses a ticket that landed after the batch, one that landed again after it, and one with no landing note"
    requirement: BRANCH-04
    verification:
      - kind: integration
        ref: "scripts/integration-branch-git.test.ts#the release check asks for the landing of each ticket (51-06; T-51-32, planner assumption PA-1)"
        status: pass
    human_judgment: true
    rationale: "What `Done` means is planner assumption PA-1, on which no human has ruled; plan 51-14 asks"

duration: 25 min
completed: 2026-12-27
---

# Phase 51 Plan 06: The files around the landing Summary

**A ticket branch is checked against the landing branch before its first commit and pushed by its full ref name, `pr_base` joins the protected set, and a release takes in a ticket only when the commit that landed that ticket is in the release commit**

## Performance

- **Duration:** 25 min
- **Started:** 2026-12-27T13:29:09Z
- **Completed:** 2026-12-27T13:54:38Z
- **Tasks:** 3
- **Files:** 1 created, 9 modified

## Accomplishments

- **Start of a ticket branch.** Workflow 04 step 5 asks git whether the branch holds the landing branch, whatever tool made it, and names the four outcomes.
- **First push.** Under the model the base checks and the look for another held ticket stand before it. Under every model it gives the full destination. Workflow 05 already said that Workflow 04 does both checks; the two texts now agree, and a pin reads both.
- **Workflow 17.** A ticket with no known branch, and the Architect's search for one, start from the landing branch. A task of no ticket starts as before.
- **Protected set and ticket lines.** The commit guard protects `pr_base` whatever its name is, and nobody commits on a batch branch. The board contract says how each of the four lines acts under the model.
- **Release check.** Workflow 12 step 1 fetches both branches, finds the newest landing of each ticket and tests that commit against the release commit. No landing commit and a failed command take no ticket in.

## Task Commits

1. **Task 1: where a ticket branch starts** - `44a19e44` (feat)
2. **Task 2: the protected set and the ticket lines** - `ac0672f8` (feat)
3. **Task 3: `Done` and the release check** - `6f244f3f` (test), `99f2799f` (feat)

## TDD record

- **RED (task 3):** target `T-51-32: each ticket's own landing is tested against the release commit, and only exit 0 takes it in`. It failed on its assertion, because Workflow 12 had no such paragraph. Six cases failed: five new text pins and the check that Workflow 12 holds the commands. Classifier: `RED_EVIDENCE_OK`. The sixth new pin, that Workflow 12 keeps one stop bullet, was true before.
- **No RED for the git cases.** The seven new git cases of task 3 passed on their first run. They show what git already does.
- **GREEN:** `99f2799f`. No pin changed between RED and GREEN. No refactor commit.
- Tasks 1 and 2 are plain tasks. Their text and pins were written together, so their pins and the four git cases of task 1 were never seen to fail against the older text.
- To see that the git cases can fail, one run used a copy of the test with six changed commands. Nine of the eleven git cases failed. The two that passed use no changed command in a way that matters to them: the landing branch that does not exist, and the ticket of the merged batch that passes. The copy was deleted and is not committed. This was a check of the test, not a RED run.

## Verification

| Check | Result |
|-------|--------|
| Task 1: the three named test files | exit 0, 577 tests passed |
| Task 1: `check-diff-disposition`, `check-imperative-lexicon` | exit 0 each |
| Task 1: inline check of the order in step 5 and of the start points in Workflow 17 | exit 0 |
| Task 2: the three named test files | exit 0, 706 tests passed |
| Task 2: `check-foundation-guards`, `check-kit-refs` | exit 0 each |
| Task 2: inline check of the three strings | exit 0 |
| Task 3: the three named test files | exit 0, 647 tests passed |
| Task 3: typecheck, `check-diff-disposition`, `check-imperative-lexicon`, `check-role-rules`, no change under `agent-factory/roles` since 5b038207 | exit 0 each |
| Task 3: inline check of the four commands and one stop bullet | exit 0 |
| The four legal ticket lines in `install/delivery.ts` | the same four as at 5b038207 |
| 14 guards in a clean clone, and the validator with `VALIDATE_KIT_ROOT=.` | exit 0 each |
| `npm run freshness`, `npm run check:build-parity` | exit 0 each |
| 29 neighbouring test files | exit 1: 3959 passed, 1 skipped, **1 failed**, which was red before this plan (see Issues Encountered) |
| `check-banned-claims.test.ts` in a clean clone | exit 0, 141 tests passed |
| `install/install.test.ts`, whole file | exit 0, 541 passed, 1 skipped |

Not run: the full suite, the end-to-end tests under `scripts/e2e/`, and any run against a real git host. Not measured: git on Windows or macOS, and any git version but 2.53.0. No command touched the real remote of this repository.

## Assumptions in the text that no human has ruled on

Plan 51-14 asks a named human about them. The kit text states them as rules and does not say that a human decided them.

- **PA-1:** a ticket is `Done` once it landed on the integration branch and passed UAT, and `Done` does not wait for `pr_base`. This plan wrote it in two files: `agent-factory/contracts/board.md`, the last sentences of the `## Delivery` bullet, and `agent-factory/workflows/12-release.md`, step 1. `## Board moves` of Workflow 05 carries it too, since plan 51-05. If a human wants `Done` to wait for the base, these three texts change.
- **PA-3:** a ticket with `push_main: false` holds every later push that would carry it, until a named human says so. It is in `agent-factory/contracts/board.md`, and Workflow 04 step 5 refers to it.

## Decisions Made

Three choices inside the plan's room, listed under `key-decisions`. None of them is a ruling by a human.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug] The planned search could name the older landing of a ticket**
- **Found during:** task 3, before the text was written
- **Issue:** the plan's `git log -1` over `<target>` and `<remote>/<target>` goes by commit dates. In a scratch repository, with a second landing whose commit had the same or an older date than the first, it printed the first one. The release check would then take in a ticket whose newest work is not in the release. A clone whose clock is behind is enough for that
- **Fix:** the command has `--topo-order`, which never shows a commit before its descendants. A git case shows both answers
- **Files modified:** agent-factory/workflows/12-release.md, scripts/integration-branch-git.test.ts
- **Committed in:** 6f244f3f, 99f2799f

**2. [Rule 1 - Bug] The planned way to recreate a branch that a worktree holds does not work**
- **Found during:** task 1
- **Issue:** the plan offers `git worktree` for that case. Git 2.53.0 refuses both `git switch -C` from another checkout and `git worktree add -B` while a worktree holds the branch
- **Fix:** the text says to run `git switch -C` inside that worktree. A git case shows the refusal of `git switch -C` and the working form
- **Files modified:** agent-factory/workflows/04-ticket-to-pr.md, scripts/integration-branch-git.test.ts
- **Committed in:** 44a19e44

**3. [Rule 3 - Blocking] A pin in a test file that the plan does not declare**
- **Found during:** task 1
- **Issue:** one case of `install/install.test.ts` reads the two sentences of Workflow 17 that the plan changes, and starts its worktrees by them
- **Fix:** the case reads the new sentences and starts both worktrees from the landing branch, which is `main` in that fixture. No case was removed or weakened
- **Files modified:** install/install.test.ts
- **Committed in:** 44a19e44

**Total deviations:** 3 auto-fixed (2 bugs in planned commands, 1 blocking). **Impact:** one more test file changed.

### Choices within the plan's files

- The release check is a titled paragraph under step 1 of Workflow 12, in the form Workflow 05 has. The step line points at it.
- The commit convention says that an agent merges into the integration branch locally or through a ticket's own pull request. The plan's wording named the local merge only, which would have contradicted the `flow: pr` line.
- Two git cases beyond the plan's list: a batch that a person squashed, and a branch held by a worktree.
- Three rows of the disposition file name unchanged clauses. The gate lists them because the line they stand on gained a sentence.

## Issues Encountered

- **`install/package-manifest.test.ts` has been red since plan 51-01.** Its case `finds no retired sentence in any shipped document` refuses the words "agents never merge", which stand on lines 351 and 363 of `agent-factory/config/factory.config.md`. Both came with plan 51-01 (`49174d73` and `bd202203`), and this plan added no such text. It is recorded in `deferred-items.md` and not fixed here. The full suite of plan 51-14 fails until someone rewords the two sentences.

## Known Stubs

None. "The integration-branch workflow" and "the batch report", which the text names, come with later plans of this phase.

## Next Phase Readiness

- **For any plan that edits `factory.config.md` next:** reword the two sentences above, for example "into which no agent merges", and check the pins on them.
- **For 51-09:** the commit convention, section (a), says "the integration-branch workflow" and waits for the path.
- **For 51-07:** the batch body can find a ticket's landing with the command of Workflow 12 step 1. Keep `--topo-order` in it.
- **For the human who rules on PA-1:** Workflow 12 `## Board moves` still says that a ticket moves to `Done` only after a named human approves the deploy, and Workflow 05 says that `Done` waits for UAT and release. Where the release workflow is used, `Done` therefore comes later than PA-1 says. This plan did not change those sentences.
- **For the red-team plans:** a ticket line `merger: human` combined with a project on `local-main` or on this model gives `flow: local-main` with `merger: human`. Workflow 05 step 8 has no paragraph for that pair, and its `local-main` paragraph does not ask about the merger. This was seen by reading and was so before this phase's text. The board contract says that the line acts "as always".
- **For the red-team plans:** after a squashed batch no ticket of that batch passes the release check, by design. The next batch that a human merges with a merge commit brings them in.
- BRANCH-02, BRANCH-03 and BRANCH-04 stay open: later plans of the phase carry them too.
- RES-1, PA-2 and PA-4 to PA-6 are untouched and still wait for a human.

## Self-Check: PASSED

- The created file, the nine modified files, `deferred-items.md` and this file exist
- 44a19e44, ac0672f8, 6f244f3f and 99f2799f are ancestors of HEAD

---
*Phase: 51-branching-model*
*Completed: 2026-12-27*
