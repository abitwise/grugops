---
phase: 49-safe-runs-recovery-and-claim-check
plan: 24
subsystem: recovery
tags: [workflow-05, git-worktree, git-push, delivery-flow, install-test, review-records, security-records]
gap_closure: true
gap_ids: [G-49-5]

requires:
  - phase: 49-safe-runs-recovery-and-claim-check
    provides: "49-22: ticket worktrees start from the ticket's working branch, the Architect route, the step-8 cherry and change checks; 49-23: a worktree agent's records are committed through its own worktree"
provides:
  - "Workflow 05 step 8: under delivery.flow: pr from a fresh worktree, <branch> is the ticket's first branch (ticket-to-pr, else the Architect's working-branch note, else the oldest worktree note)"
  - "The landing pushes T with `git push <remote> HEAD:<branch>`, a fast-forward that never forces"
  - "Under delivery.flow: local-main, `git worktree list --porcelain` printing `branch refs/heads/<target>` is a missing check before any landing record"
  - "Round-4 CR-01, WR-03 and WR-04 recorded as fixed; T-49-92 moved to mitigate, AR-49-19 closed, T-49-101 to T-49-111 recorded"
affects: [49-verification, workflow-05, delivery-flow]

actuals:
  tokens: 19400
  tasks: 3
  commits: 5
plan_head_before: 19fa0f1c82bc4cc983850c83390a02ae3ba208b1
plan_head_after: 5fc8e7d98a913ff3a552523e4a3efe19b486d896

tech-stack:
  added: []
  patterns:
    - "An install case stands a bare repository in for the git host, runs the push span read from the kit, and models the host's merge as a fast-forward of the bare `main`"

key-files:
  created:
    - docs/audit/29-style-dispositions/49-24.md
  modified:
    - agent-factory/workflows/05-pr-quality-gate.md
    - install/install.test.ts
    - scripts/flow-guidance-text.test.ts
    - .planning/phases/49-safe-runs-recovery-and-claim-check/49-REVIEW-DISPOSITION.md
    - .planning/phases/49-safe-runs-recovery-and-claim-check/49-SECURITY.md

key-decisions:
  - "The ticket placeholder in the new step-8 sentence is <ID>, as plan 49-22 settled for Workflow 05, not the plan's lower-case <id>"
  - "Workflow 04 step 5 keeps `git push <remote> <branch>`: the engineer pushes its own working branch there, so its two flow-guidance pins stay"
  - "The full suite was not run: the orchestrator's hard rule for this run allows targeted test files only"

patterns-established:
  - "A landing from a fresh worktree pushes `HEAD:<branch>` to the ticket's first branch, so every later agent's records reach the pull request"

requirements-completed: [RECOV-01, RECOV-02, RECOV-03]

coverage:
  - id: D1
    description: "Under flow:pr after a main-checkout salvage, the landing pushes T to the ticket's pull-request branch; after the modelled host merge, the remote main holds feature.txt, the gate's note and the landing note, and the main checkout never moved"
    requirement: RECOV-03
    verification:
      - kind: integration
        ref: "install/install.test.ts#under flow:pr after a main-checkout salvage, the landing pushes T to the ticket's pull-request branch, and target holds the change, the gate's note and the landing note (G-49-5, WR-03, D-34)"
        status: pass
      - kind: unit
        ref: "scripts/flow-guidance-text.test.ts#WR-03: a landing-records paragraph follows the numbered step 8 line"
        status: pass
      - kind: unit
        ref: "scripts/flow-guidance-text.test.ts#WR-01: step 8 names the pull request number before it reads the base"
        status: pass
    human_judgment: false
  - id: D2
    description: "Under local-main, a landing while another worktree has target checked out is a missing check and records no Ready for UAT; the check fires exactly when git refuses the switch"
    requirement: RECOV-03
    verification:
      - kind: integration
        ref: "install/install.test.ts#under local-main, a landing while another worktree has target checked out is a missing check and records no landing (G-49-5, D-34)"
        status: pass
      - kind: unit
        ref: "scripts/flow-guidance-text.test.ts#D-34: under local-main, a `target` checked out in another worktree is a missing check (plan 49-24)"
        status: pass
    human_judgment: false
  - id: D3
    description: "Review and security records for the round, edited by hand: CR-01, WR-03, WR-04 fixed with plans and commits, open: 9; T-49-92 mitigate and closed, AR-49-19 closed, T-49-101 to T-49-111 recorded, no acceptance in anyone's name"
    requirement: RECOV-01
    verification:
      - kind: manual_procedural
        ref: "diff of 49-REVIEW-DISPOSITION.md against its backup: only the three disposition lines, open:, and the three round-4 rows"
        status: pass
    human_judgment: true
    rationale: "Whether the records read correctly is a reviewer's judgment; no test reads the planning records"
  - id: D4
    description: "Full suite on a clean copy of the last commit"
    verification: []
    human_judgment: true
    rationale: "Not run: the orchestrator's hard rule for this run allows targeted test files only (UNKNOWN - verify)"

duration: 15min
completed: 2026-12-19
status: complete
---

# Phase 49 Plan 24: Worktree landings reach target on both flows Summary

**Under `delivery.flow: pr`, a landing from a fresh worktree now pushes T with `git push <remote> HEAD:<branch>` to the ticket's first branch (`grugops/ticket-to-pr-<ID>`, else the Architect's `working-branch:` note, else the oldest `worktree:` note), so the pull request carries every later agent's commits and records. Under `delivery.flow: local-main`, a `target` that another worktree has checked out is a missing check, read with `git worktree list --porcelain`, so no `Ready for UAT` is recorded where git refuses the switch. Round-4 CR-01, WR-03 and WR-04 are recorded as fixed, and T-49-92 is closed by the fix.**

## Performance

- **Duration:** 15 min
- **Started:** 2026-12-19T18:28:01Z
- **Completed:** 2026-12-19T18:43:19Z
- **Tasks:** 3
- **Files modified:** 6 (1 created)

## Accomplishments
- WR-03 closed for `flow: pr`. Step 8 gained two sentences after "`<branch>` is the working branch.". The landing-records push span is now `git push <remote> HEAD:<branch>`. "never force-push, in any form" and "Push only the working branch here, never `target`." are unchanged.
- The new install case uses a bare remote. The engineer pushes `grugops/ticket-to-pr-ABC-2`, and then a main-checkout salvage runs. Gate T3 works from the ticket branch and its records go through its worktree. Landing T4 starts from T3's branch. In T4's worktree, the note check finds the gate's note, `git cherry` shows no `+` line for the three branches, and T4's records are committed. The push span read from the kit then exits 0. After a modelled fast-forward of the bare `main`, which stands for a human's merge on the git host, the remote `main` holds `feature.txt`, the gate's note and the landing note, and its tip is T. The main checkout's HEAD, branch and planted bytes are unchanged (D-15).
- D-34 for `local-main`: two sentences now sit before the missing-check rule. The new case runs both directions. With `main` checked out in the main checkout, the porcelain line is present, `git switch main` in the worktree fails and names the main checkout, and the landing writes no note. In the control, with the main checkout on `side`, the line is absent and the switch exits 0.
- Records: 49-REVIEW-DISPOSITION.md was edited by hand (backup and `diff`, and the disposition script was not run). It now has `open: 9`. 49-SECURITY.md has T-49-92 as `mitigate`, AR-49-19 closed, eleven new rows each closed with its test and commit, an AR-49-09 note on packages and one audit-trail row. The "accepted by" count is 2 before and 2 after.

## Task Commits

1. **Task 1 (tracer): push a worktree landing to the ticket's pull-request branch** - `77c18a72` (fix)
2. **Task 2: local-main landing while target is checked out elsewhere** - RED `2109a21d` (test), GREEN `9c65bfe1` (fix)
3. **Task 3: review and security records** - `4cdeee86` (docs)
4. **Deviation (Rule 3): BOARD_REL in the step-8 install helper** - `5fc8e7d9` (fix)

Tracer gate (interactive, `end-of-phase`, automated-only verify): Task 1's verify re-ran green on the committed tree (4 passed) before Task 2.

## TDD Gate Compliance

- **Task 2 RED** (`2109a21d`): two JUnit records under `.gsd/tdd-evidence/49-24/` (ignored, not committed), and both returned `RED_EVIDENCE_OK` (`target_test_failed`).
  - The install case failed on "the landing records no `Ready for UAT` (D-34): expected [ Array(1) ] to deeply equal []".
  - The flow-guidance case failed on its `toContain` for the two step-8 sentences.
  - Semantic assessment: both targets ran and failed on their planned assertions, for kit text that did not exist yet. The fixture steps before the install assertion passed. No load, syntax or fixture fault.
- **Task 2 GREEN** (`9c65bfe1`): the two step-8 sentences and their disposition rows. All 4 G-49-5 install cases and all 430 flow-guidance cases pass.
- Task 1 is `type="tracer"`, not `tdd="true"`, so it has one commit.

## Guard mutations (both red, both restored, `cmp` clean)

| # | Mutation | Red run | Restore |
|---|----------|---------|---------|
| T1 | Workflow 05 push span back to `git push <remote> <branch>` | flow:pr case: "the remote `main` holds .grugops/context/T3/notes/...-qe-e2e-observation-....md: expected '' to match /^[0-9a-f]{7,}$/" | `cmp` clean |
| T2 | Delete "Under `delivery.flow: local-main`, `git worktree list --porcelain` prints no line `branch refs/heads/<target>`." | local-main case: "the landing records no `Ready for UAT` (D-34): expected [ Array(1) ] to deeply equal []" | `cmp` clean |

No mutation was committed. In the first T1 run, the case failed earlier, on "the pull request's head is T". That assertion now runs after the `main` checks, so the red run names the missing gate note, as the plan describes.

## Files Created/Modified
- `agent-factory/workflows/05-pr-quality-gate.md`: step 8 gained the two first-branch sentences and the two local-main worktree sentences. The landing-records push span is now `HEAD:<branch>`.
- `install/install.test.ts`: the flow:pr case and the local-main case are new. `gateRecordsCommit` now joins `BOARD_REL`.
- `scripts/flow-guidance-text.test.ts`: the landing-records push re-pin with `not.toContain` for the old span, the first-branch pins, and the local-main worktree-check pin.
- `docs/audit/29-style-dispositions/49-24.md`: 5 disposition rows.
- `.planning/phases/49-safe-runs-recovery-and-claim-check/49-REVIEW-DISPOSITION.md`: round-4 CR-01, WR-03 and WR-04 are `fixed`, and the file has `open: 9`.
- `.planning/phases/49-safe-runs-recovery-and-claim-check/49-SECURITY.md`: T-49-92, AR-49-19, T-49-101 to T-49-111, AR-49-09, the header line and the audit trail.

## Decisions Made
- `<ID>` in the step-8 sentence, per plan 49-22's decision for Workflow 05. The plan's acceptance greps still match.
- The flow:pr case fills `<branch>` from the kit's first-branch sentence, so the push target follows the kit text.
- The review Source cells name the fix commits: CR-01 plan 49-22 (b0d492ce, 2ecbc6a7, 6575f71b) and plan 49-24 (9c65bfe1); WR-03 plan 49-23 (19165a9f, c3a740ca) and plan 49-24 (77c18a72); WR-04 plan 49-23 (19165a9f).

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 3 - Blocking] check-state-paths failed on a clean copy because of a 49-22 test helper**
- **Found during:** Task 3, the CI gates on a clean clone of 4cdeee86
- **Issue:** `gateRecordsCommit` in `install/install.test.ts` (plan 49-22, 16cab212) built `join(tree, "memory-bank", "plans", "board.md")`. check-state-paths reports the `plans` segment outside its allow-list, and it fails on a clean copy of 19fa0f1c too.
- **Fix:** `join(tree, ...BOARD_REL.split("/"))`, the constant from `install/state-layout.ts`.
- **Verification:** check-state-paths, check-banned-claims and check-public-docs-vocabulary print ALL CHECKS PASSED on a clean clone of 5fc8e7d9. The G-49-5 and D-32 install cases pass (5) and `tsc -p tsconfig.tests.json --noEmit` is clean.
- **Committed in:** 5fc8e7d9

**2. [Rule 1 - Bug] The plan's acceptance count for the old push span in flow-guidance-text.test.ts**
- **Found during:** Task 1
- **Issue:** The plan read all three pins of `git push <remote> <branch>` as Workflow 05 pins. Two of them pin Workflow 04 step 5, where the engineer pushes its own working branch, and that span is correct there. The plan also asked for a `not.toContain` with the old span.
- **Fix:** Only the Workflow 05 pin was re-pinned. `grep -c` reads 3, not 0: the two Workflow 04 pins plus the `not.toContain`. Workflow 04 is unchanged.
- **Committed in:** 77c18a72

**3. [Rule 3 - Blocking] TDD split for Task 2**
- **Found during:** Task 2 (`tdd="true"`)
- **Issue:** The plan asked for one commit. tdd.md requires a RED `test(...)` commit before the `fix(...)` commit.
- **Fix:** RED `2109a21d`, GREEN `9c65bfe1`, as plans 49-22 and 49-23 did.

---

**Total deviations:** 3 auto-fixed (1 bug, 2 blocking). **Impact on plan:** No scope change.

## Issues Encountered
- **The full suite was not run.** The orchestrator's hard rule for this run allows targeted test files only, so the Task 3 verify command (`suite.json`) was not run. The result is `UNKNOWN - verify`, and it is recorded in the WINDOWS ledger as `unrun-verify`. The must-have truth "0 failed tests and more than 16570 tests" is open until a full run on a clean copy.
- 49-SECURITY.md T-49-91 and AR-49-18 still say that the landing's own note and release follow in the Orchestrator's next commit in the main checkout. Plan 49-23 changed that text: the landing now copies its own records into its worktree. This plan's scope did not cover those rows. They are left for the phase security audit.

## Verification run
- `npx vitest run install/install.test.ts --maxWorkers 1 -t "G-49-5|D-32, WR-04"`: 5 passed (the 49-22 case, the Architect case, the two new cases and the D-32 case)
- `npx vitest run scripts/flow-guidance-text.test.ts --maxWorkers 1`: 430 passed
- One process for check-foundation-guards, admission-protocol-docs, check-diff-disposition, check-imperative-lexicon, checkpoints, context-io-writer-set, tier-kit-text, trace-instructions, uat-gate-exit-contract and voice-model tests: 1368 passed
- `check-diff-disposition.js`, `check-imperative-lexicon.js`, `check-foundation-guards.js` and `check-role-rules.js --check`: ALL CHECKS PASSED. `tsc -p tsconfig.tests.json --noEmit` is clean.
- Clean `git clone --no-hardlinks` of 4cdeee86 at `~/.cache/grugops-49-24-gate`, with `node_modules` copied by `cp -a`. 27 of 28 CI gate commands exited 0: the freshness set, build parity, typecheck, platform shapes, foundation guards, kit refs, public-docs vocabulary, story docs, role rules, audit register, claim anchors, banned claims, imperative lexicon, diff disposition, NUL bytes, residual citations, state-check and validate-agent-factory. `check-state-paths.js` exited 1, which deviation 1 fixed and a clean clone of 5fc8e7d9 confirmed. `git status --porcelain` in the copy printed nothing. Both copies were removed by their full paths.
- No `.ts` source that compiles to committed `.js` changed, so no rebuild was needed.
- Acceptance greps:
  - Task 1: `HEAD:` span 1, old span in Workflow 05 0, "first branch instead" 1, "working-branch: note's branch" 1, `G-49-5, WR-03, D-34` in install.test.ts 3. The old span in flow-guidance reads 3 (deviation 2).
  - Task 2: `branch refs/heads/<target>` 1, `git worktree list --porcelain` 1.
  - Task 3: `open: 9` 1, `open: 12` 0, `T-49-111` 2, "accepted by" 2 before and 2 after.

## User Setup Required
None. No external service needs configuring.

## Next Phase Readiness
- G-49-5 is closed in the kit and the records, but the full suite on a clean copy is outstanding (`UNKNOWN - verify`).
- Round-4 WR-01, WR-02, WR-05, WR-06, WR-07 and IN-01 to IN-04 stay open, as the plan says.

## Self-Check: PASSED
- All 6 key files exist. Commits 77c18a72, 2109a21d, 9c65bfe1, 4cdeee86 and 5fc8e7d9 are ancestors of HEAD.

---
*Phase: 49-safe-runs-recovery-and-claim-check*
*Completed: 2026-12-19*

## Orchestrator post-merge gate (after this summary)

The orchestrator ran the outstanding Task 3 full suite as the execute-phase post-merge test gate, so the `UNKNOWN - verify` above is now settled.

- Build gate: `npx tsc --noEmit` exited 0.
- Copy: a clean `git clone --no-hardlinks` of fbdd1fcf at `~/.cache/grugops-49-24-gate`, with `node_modules` copied by `cp -a`.
- Command: `npx vitest run --maxWorkers 1 --exclude '**/scripts/e2e/**' --reporter=dot --reporter=json --outputFile.json=$HOME/.cache/grugops-49-24-out/suite.json`, one vitest process of this repository at a time.
- First run: stopped by its 2700 s bound after about 14,050 tests (exit 124), while other projects' vitest runs loaded the machine. It wrote no JSON result, so it is not a test result.
- Second run, with a 5400 s bound: exit 0. 16577 tests, 16575 passed, 0 failed, 2 skipped.
- The two skips match the fee1f29d baseline by name: "D-08: sh-vs-Node byte-parity check is intentionally retired" in install/install.test.ts and "PARSER-ORACLE FUZZ, second oracle" in scripts/context-io.test.ts.
- The must-have truth "0 failed tests and more than 16570 tests, compared by name with the fee1f29d baseline" holds. WINDOWS ledger row 338 is marked fixed.
