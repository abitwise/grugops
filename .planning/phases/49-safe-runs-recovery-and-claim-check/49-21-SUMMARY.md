---
phase: 49-safe-runs-recovery-and-claim-check
plan: 21
subsystem: recovery
tags: [workflow-17, workflow-04, salvage-left, claim-queue, note-js, gap-closure, full-gate]

requires:
  - phase: 49-20
    provides: "D-32 worktree rule in Workflow 17 `## Steps` step 4 and session start step 4; the CR-01, WR-01, WR-04, WR-05 and IN-01 commits the records name"
provides:
  - "WR-03: the refill holds a returned task while three or more notes since the last `decision` note open with the same `salvage-left:` line; step 4's count bullet reads `At three or more`"
  - "WR-02: each hold names the task and its `salvage-left:` line to a named human"
  - "WR-06: a behaviour test reads the hold rule from Workflow 17 and runs it on real partial-salvage notes at two, three, four and after a `decision` note"
  - "D-32 on the ticket path: Workflow 04 steps 4 and 16 point at Workflow 17 step 4's worktree rule"
  - "49-REVIEW-DISPOSITION.md: eight round-3 findings fixed with commits, open: 5; 49-SECURITY.md: T-49-77 and T-49-83 amended"
  - "full gate on a clean copy of fee1f29d: 33 ubuntu CI commands at exit 0; 16570 tests, 16568 passed, 2 skipped, 0 failed"
affects: [49-UAT, 49-VERIFICATION, gsd-secure-phase-49, workflow-17, workflow-04]

actuals:
  tokens: 11701
  tasks: 3
  commits: 3
plan_head_before: 1c584cf524287d9504f3517008365e7d5974117a
plan_head_after: fee1f29dc942d673d55222bae8cc08695e09a083

tech-stack:
  added: []
  patterns:
    - "A test turns kit wording into a threshold function (refillHoldRule), requires two places in the kit to agree for n = 0..6, and applies it to counts read from real note.js output"

key-files:
  created:
    - docs/audit/29-style-dispositions/49-21.md
  modified:
    - agent-factory/workflows/17-task-claim.md
    - agent-factory/workflows/04-ticket-to-pr.md
    - scripts/runnable-ref/recover.test.ts
    - scripts/flow-guidance-text.test.ts
    - scripts/tier-kit-text.test.ts
    - .planning/phases/49-safe-runs-recovery-and-claim-check/49-REVIEW-DISPOSITION.md
    - .planning/phases/49-safe-runs-recovery-and-claim-check/49-SECURITY.md

key-decisions:
  - "Phase 49 plan 49-21: The refill's hold and step 4's count both read three or more, and refillHoldRule fails when the two wordings disagree, so neither can narrow alone"
  - "Phase 49 plan 49-21: T-49-77 stays open in 49-SECURITY.md; closing it is left to the phase verifier and the security audit"

patterns-established:
  - "refillHoldRule(): reads the refill bullet and step 4's count bullet, maps `or more` to n >= 3 and the plain count to n === 3, and fails with a PREMISE message on any other wording"

requirements-completed: [RECOV-01, RECOV-02, RECOV-03]

coverage:
  - id: D1
    description: "The refill holds a returned task at three or more `salvage-left:` notes and releases it only after a `decision` note (WR-03, WR-06)"
    requirement: RECOV-01
    verification:
      - kind: integration
        ref: "scripts/runnable-ref/recover.test.ts#the refill holds a returned task at three or more `salvage-left:` notes until a `decision` note (WR-03, WR-06; plan 49-21)"
        status: pass
      - kind: unit
        ref: "scripts/flow-guidance-text.test.ts#step 4 names the `not salvaged` lines and carries the eight recovery bullets, in order, before step 5 (D-24, D-29, D-30; plan 49-18, D-31; plan 49-20, D-32)"
        status: pass
    human_judgment: false
  - id: D2
    description: "Each hold names the task and its `salvage-left:` line to a named human (WR-02)"
    requirement: RECOV-01
    verification:
      - kind: unit
        ref: "scripts/flow-guidance-text.test.ts#starts a reclaimed task in a fresh worktree and holds it at the count of three (plan 49-19, D-31, WR-05)"
        status: pass
    human_judgment: true
    rationale: "The test pins the sentence. Whether a live Orchestrator names a held task to a human in a later session is a host behaviour no test runs; 49-UAT is the named human's check"
  - id: D3
    description: "Workflow 04's two spawn steps follow Workflow 17 step 4's worktree rule (D-32)"
    requirement: RECOV-02
    verification:
      - kind: unit
        ref: "scripts/tier-kit-text.test.ts#D-04: step 4 claims before the spawn and still passes no `model` or `effort` parameter"
        status: pass
      - kind: unit
        ref: "scripts/tier-kit-text.test.ts#D-20: the re-enqueue is a new `pending/` subtask on the same context, and the spawn prompt carries only the task reference"
        status: pass
    human_judgment: false
  - id: D4
    description: "Review disposition and security register carry the round-3 fixes with real commits; no acceptance written"
    requirement: RECOV-03
    verification:
      - kind: other
        ref: "node check of 49-REVIEW-DISPOSITION.md frontmatter and table (plan Task 3 verify) printed 1"
        status: pass
    human_judgment: false
  - id: D5
    description: "Full gate on a clean copy of fee1f29d"
    verification:
      - kind: other
        ref: "npx vitest run --maxWorkers 1 --exclude '**/scripts/e2e/**' on a clean clone of fee1f29d: 16570 tests, 0 failed"
        status: pass
    human_judgment: false

duration: 56min
completed: 2026-12-19
status: complete
---

# Phase 49 Plan 21: Hold at three or more salvage-left notes, Workflow 04 worktree rule, records and full gate Summary

**The refill now holds a returned task while three or more `salvage-left:` notes since the last `decision` note exist, and it names the task to a named human each time. A test reads that rule from Workflow 17 and runs it on real notes written through note.js. Workflow 04's spawns follow the D-32 worktree rule. The review and security records name the round-3 fixes. The full gate passed on a clean copy.**

## Performance

- **Duration:** 56 min (the full suite took 2544 s of that)
- **Started:** 2026-12-19T11:57:09Z
- **Completed:** 2026-12-19T12:53:20Z
- **Tasks:** 3
- **Files modified:** 8 (1 created)

## Accomplishments
- WR-03: the refill bullet reads "while three or more notes since the last `decision` note". Session start step 4's count bullet reads "At three or more, start no new agent". Step 6's "the count of three" is unchanged, since it names the rule and not a number of notes.
- WR-02: "`## Session start` step 4 asks a named human then." is gone. It is replaced by "Name that task and its `salvage-left:` line to a named human each time the refill leaves it there." and "Record the human's answer in a `decision` note in its folder."
- WR-06: the new recover.test.ts describe adds `refillHoldRule()`, `heldCount()`, `writeLeftNote()` and two small helpers, `heldFixture()` and `readHeldCount()`. Each case runs the committed recover.js and note.js in host emulation in a `scratch()` fixture. Two notes do not hold the task. Three and four notes hold it. A `decision` note releases it (count 0), and one more note keeps it released (count 1).
- D-32 on the ticket path: Workflow 04 step 4 gained "Give it a worktree when Workflow 17 step 4 calls for one." Step 16 now reads "The spawn prompt carries the task reference and nothing else, except what Workflow 17 step 4 adds."
- Records: 49-REVIEW-DISPOSITION.md marks CR-01, WR-01 to WR-06 and IN-01 as `fixed`, with plans and short hashes, and sets `open: 5`. 49-SECURITY.md amends T-49-77, which stays `open`, and T-49-83, and adds one audit-trail row.

## Task Commits

1. **Task 1: Tracer, the hold rule read from Workflow 17 (WR-02, WR-03, WR-06)** - `f18915d8` (fix)
2. **Task 2: Workflow 04's dispatch steps follow Workflow 17 step 4 (D-32)** - `229376bd` (fix)
3. **Task 3: Review and security records, then the full gate** - `fee1f29d` (docs). The gate itself changed no file.

## Files Created/Modified
- `agent-factory/workflows/17-task-claim.md` - the refill bullet's hold and naming sentences; step 4's count bullet
- `agent-factory/workflows/04-ticket-to-pr.md` - the step 4 worktree sentence; the step 16 spawn sentence
- `scripts/runnable-ref/recover.test.ts` - the describe "the refill holds a returned task at three or more `salvage-left:` notes until a `decision` note (WR-03, WR-06; plan 49-21)" and its helpers
- `scripts/flow-guidance-text.test.ts` - RECLAIMED_BULLETS[0] and the STEP4_BULLETS count bullet re-pinned; WR-02 pins added
- `scripts/tier-kit-text.test.ts` - two step-16 pins and one step-4 pin, with an order check after `SPAWN`
- `docs/audit/29-style-dispositions/49-21.md` - six disposition rows: four for Workflow 17 and two for Workflow 04
- `.planning/phases/49-safe-runs-recovery-and-claim-check/49-REVIEW-DISPOSITION.md` - edited by hand. The diff against the backup is exactly 17 changed lines: 8 `disposition:` lines, the `open:` line and 8 table rows
- `.planning/phases/49-safe-runs-recovery-and-claim-check/49-SECURITY.md` - the T-49-77 and T-49-83 amendments and one audit-trail row. The diff against the backup is 2 rows changed and 1 added

## Guard mutations (none committed)

Each mutation was made on Workflow 17 after backing it up to the scratch folder. The file was restored with `cp`, and `cmp` reported it identical after each restore.

| Mutation | Red run | Restore |
|---|---|---|
| Refill bullet only: "three or more notes" back to "three notes" | 4 of 4 cases failed, "a fourth note still holds it (WR-03)" among them: "the refill bullet and step 4's count bullet disagree at 4 notes" | `cmp` identical |
| Both bullets back to the old wording | only "a fourth note still holds it (WR-03)" failed: "a fourth note never releases the task without a human's answer: expected false to be true". The other 3 passed | `cmp` identical |
| Step 4 only: "At three or more," back to "At three," | 4 of 4 failed in `refillHoldRule()`: "disagree at 4 notes: expected true to be false" | `cmp` identical |

The tracer feedback gate ran in interactive mode with `end-of-phase` and an automated-only verify. Task 1's verify was re-run in full after its commit and passed: recover 120, flow-guidance 427, the install G-49-1 case 2, and both checkers. Expansion went on.

## Verification

- `npx vitest run scripts/runnable-ref/recover.test.ts --maxWorkers 1`: 120 passed
- `npx vitest run scripts/flow-guidance-text.test.ts --maxWorkers 1`: 427 passed
- `npx vitest run install/install.test.ts --maxWorkers 1 -t "G-49-1, D-31"`: 2 passed, 527 skipped
- `npx vitest run scripts/tier-kit-text.test.ts --maxWorkers 1`: 235 passed
- The Workflow 04 readers (check-kit-refs, checkpoints, check-role-rules, check-diff-disposition, flow-guidance-text): 834 passed. check-foundation-guards.test.ts: 383 passed
- `check-diff-disposition`, `check-imperative-lexicon`, `check-role-rules`, `check-foundation-guards` and `validate-agent-factory` (`VALIDATE_KIT_ROOT=.`) each print `ALL CHECKS PASSED`. `npm run typecheck` exits 0
- The Task 3 node check of 49-REVIEW-DISPOSITION.md printed `1`
- Every acceptance grep holds, with one plan-text caveat (see Deviations)

## Full gate evidence

### CI gates (clean `git clone --no-hardlinks` of fee1f29d at `~/.cache/grugops-49-21-gate`, `node_modules` copied by `cp -a`)

The copy's HEAD was fee1f29d, the same as this repository's. Each command ran one after the other.

| # | Command | Exit |
|---|---------|------|
| 1 | `npm run freshness` | 0 |
| 2 | `node scripts/check-build-parity.js` | 0 |
| 3 | `npm run typecheck` | 0 |
| 4 | `node scripts/check-platform-shapes.js` | 0 |
| 5 | `npm run freshness` (gate step) | 0 |
| 6 | `npm run freshness:catalog` | 0 |
| 7 | `npm run freshness:context` | 0 |
| 8 | `npm run freshness:adapters` | 0 |
| 9 | `npm run freshness:skill-twins` | 0 |
| 10 | `npm run freshness:host-entries` | 0 |
| 11 | `npm run freshness:guarantees` | 0 |
| 12 | `npm run freshness:hook-manifest` | 0 |
| 13 | `npm run freshness:runnable-embeds` | 0 |
| 14 | `npm run freshness:traceability` | 0 |
| 15 | `npm run freshness:adapters` (in place of `npm run generate:adapters`, per the plan) | 0 |
| 16 | `git status --porcelain -- .claude/agents/` (printed nothing) | 0 |
| 17 | `test -z "$(git status --porcelain -- .claude/agents/)"` | 0 |
| 18 | `node scripts/check-foundation-guards.js` | 0 |
| 19 | `node scripts/check-kit-refs.js` | 0 |
| 20 | `node scripts/check-public-docs-vocabulary.js` | 0 |
| 21 | `node scripts/check-story-docs.js` | 0 |
| 22 | `node scripts/check-role-rules.js` | 0 |
| 23 | `node scripts/check-audit-register.js` | 0 |
| 24 | `node scripts/check-claim-anchors.js` | 0 |
| 25 | `node scripts/check-banned-claims.js` | 0 |
| 26 | `node scripts/check-imperative-lexicon.js` | 0 |
| 27 | `node scripts/check-diff-disposition.js` | 0 |
| 28 | `node scripts/check-nul-bytes.js` | 0 |
| 29 | `node scripts/check-state-paths.js` | 0 |
| 30 | `node scripts/check-residual-citations.js` | 0 |
| 31 | `node scripts/runnable-ref/state-check.js .` | 0 |
| 32 | `VALIDATE_KIT_ROOT=. node scripts/validate-agent-factory.js` | 0 |
| 33 | `git status --porcelain` after all gates (printed nothing) | 0 |

### Full suite

Command: `npx vitest run --maxWorkers 1 --exclude '**/scripts/e2e/**' --reporter=default --reporter=json --outputFile.json="$SUITE_JSON"`. It ran as one background vitest process with a 2700 s bound, and nothing else of this repository ran meanwhile. SUITE_JSON was outside the copy, at `~/.cache/grugops-49-21-out/suite.json`.

- **Run, commit fee1f29d** (12:10:26Z to about 12:52:50Z, 2543.95 s): **16570 tests, 16568 passed, 2 skipped, 0 failed**. All 170 files passed, and the command exited 0. The log has no EDQUOT, ENOSPC or "Unknown system error -122". The plan's verify script printed `total 16570 failed 0` and exited 0.
- **Compared with the 3c13a041 baseline** (16562 tests, 16560 passed, 2 skipped, 0 failed): there are 8 more tests, and the test files' diff since 3c13a041 accounts for all of them. Plan 49-20 added 4: the install case "with no ignore rule planted, ...", and the flow-guidance cases "a re-spawn works in the folder ...", "starts no new agent in the main checkout ..." and "a landing from a fresh worktree waits ...". Plan 49-21 added the 4 new hold cases, all passed in the JSON. One flow-guidance case was renamed by plan 49-20 ("seven" to "eight recovery bullets") and passed. No test failed. The two skipped tests have the same names as in the baseline:
  - `install/install.test.ts` > "D-08: sh-vs-Node byte-parity check is intentionally retired (no POSIX installer remains; not a regression)": an `it.skip` kept on purpose.
  - `scripts/context-io.test.ts` > "PARSER-ORACLE FUZZ, second oracle: a real YAML loader reads the module's output exactly as it reads its input": `it.skipIf(!HAS_RUBY)`.
- **systemd user units:** `systemctl --user list-units --all 'grugops-bounded-*'` listed none after the run.
- The clean copy and its output folder were removed by their full paths after the run. deferred-items.md is unchanged, because no gate needed a row there.

## Decisions Made
- The `decision` note case asserts the premise "three notes hold the task" before the decision, so its release cannot pass on a fixture that never held.
- `heldCount` reads only the first `  body:` line of each note and the `  kind:` field. A body line is indented four spaces, so it cannot pass for a field.
- The T-49-83 amendment keeps its original mitigation sentence and replaces only the line-number evidence, as the plan says. T-49-77 keeps its line-number evidence and its "Reopened" text, and gains the amendment.

## Deviations from Plan

### Plan-text caveat (no code change)

**1. [Rule 1 - Bug, plan criterion] A Task 2 acceptance grep cannot read 0 as written**
- **Found during:** Task 2 acceptance check
- **Issue:** `grep -c 'The spawn prompt carries the task reference and nothing else.' agent-factory/workflows/04-ticket-to-pr.md` prints 1. The unescaped `.` is a regex wildcard, so it matches the comma in the new sentence that item 2 of the same task requires ("nothing else, except ...").
- **Fix:** none to the kit. The intent is that the old sentence ending with a period is gone, and that holds: `grep -cF` with the same text prints 0. The required new sentence is present (`grep -c 'except what Workflow 17 step 4 adds'` prints 1).
- **Verification:** `grep -cF 'The spawn prompt carries the task reference and nothing else.'` prints 0
- **Committed in:** n/a

### Added beyond the plan's list
- A third guard mutation, with both bullets reverted. It shows that "a fourth note still holds it (WR-03)" fails on the rule itself and not only on the disagreement check, while the other three cases still pass.
- The new describe has two helpers the plan does not name, `heldFixture()` and `readHeldCount()`, so the four cases do not repeat their setup.

---

**Total deviations:** 1 plan-criterion caveat (no code change)
**Impact on plan:** None. Every rule the plan names is written and tested.

## Issues Encountered
- Vitest runs of other projects (`--project light`, capdesk and capbook) ran on this machine during the full suite. They were left alone.
- This plan does not fix the `note.js add <folder>` wording finding that plan 49-20 recorded in Workflow 17 steps 3 and 4 and Workflow 16 step 3. It is still open for a named human.

## Known Stubs
None.

## Threat Flags
None. The plan adds no endpoint, auth path or schema. Every recover.js and note.js run in the new cases uses a `scratch()` fixture (T-49-100). Threat rows T-49-95 to T-49-100 are for the phase security audit to add to 49-SECURITY.md, as the plan says.

## User Setup Required
None.

## Next Phase Readiness
- Phase 49's gap round 3 is complete: CR-01, WR-01 to WR-06 and IN-01 are fixed. IN-02 to IN-06 stay open.
- Open for a named human: the end-of-phase 49-UAT re-run, the phase verifier's and security audit's decision on T-49-77, the accepted residuals T-49-91 to T-49-93, and the `note.js add <folder>` wording finding.

---
*Phase: 49-safe-runs-recovery-and-claim-check*
*Completed: 2026-12-19*

## Self-Check: PASSED
