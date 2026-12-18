---
phase: 49-safe-runs-recovery-and-claim-check
plan: 19
subsystem: recovery
tags: [workflow-17, keep-capacity-full, reclaimed, claim.js, recover.js, note.js, git-worktree, vitest, full-gate]

requires:
  - phase: 49-safe-runs-recovery-and-claim-check
    provides: "plan 49-18's D-31 step-4 trigger, the step-6 `git worktree add` sub-bullets and its installed-program case"
provides:
  - "`## Keep capacity full` reads a subtask's folder before claiming it when it has a `returned:` line, holds it in `pending/` at the count of three, and starts its agent in a fresh worktree made after the claim (D-31, WR-05)"
  - "two step-4 sentences pointing a `reclaimed` task to the refill"
  - "an end-to-end install.test.ts case of the reclaimed path through installed programs"
  - "WR-01 and WR-05 recorded fixed (open 9); T-49-65 and T-49-74 amended with named evidence"
  - "a full suite of 16562 tests with 0 failed and every ubuntu CI gate at exit 0 on a clean copy of 3c13a041"
affects: [49-verification, 49-UAT-rerun, G-49-1]

actuals:
  tokens: 6500    # chars/4 over the added lines of the realized diff (26045 chars, 6 files)
  tasks: 3
  commits: 2
plan_head_before: 6df67bb67facbb075f92f733e61255d190ff2aaa
plan_head_after: 3c13a041bcb816670031cd096f04a51cb2f1800c

tech-stack:
  added: []
  patterns:
    - "The refill keys on the first body line of the salvage note step 4 writes, read with `note.js read`, so the notes decide where a reclaimed task's agent starts"

key-files:
  created:
    - docs/audit/29-style-dispositions/49-19.md
  modified:
    - agent-factory/workflows/17-task-claim.md
    - install/install.test.ts
    - scripts/flow-guidance-text.test.ts
    - .planning/phases/49-safe-runs-recovery-and-claim-check/49-REVIEW-DISPOSITION.md
    - .planning/phases/49-safe-runs-recovery-and-claim-check/49-SECURITY.md

key-decisions:
  - "The refill keys on any note in the folder that opens with a salvage line for `main-checkout` or a `salvage-left:` line, not only on notes after the `returned:` time; an extra fresh worktree only adds a folder step 5 offers later"
  - "No program changed: claim.js, recover.js and note.js already handle the reclaimed path, so only Workflow 17 text and tests moved"
  - "The step-6 span reader moved to describe scope (`step6WorktreeAdd`, `codeSpans`) and both the 49-18 and 49-19 cases use it"

patterns-established:
  - "Rule-from-text in the refill: the install case reads the two `## Keep capacity full` bullets' code spans and applies them to real `note.js read` output, with a control folder that must not fire"

requirements-completed: [RECOV-01, RECOV-02, RECOV-03]

coverage:
  - id: D1
    description: "A reclaimed task (claim aged past the installed TTL of 30) whose salvage named the main checkout is claimed by the refill and started in a fresh worktree at HEAD with none of the dead edits; it finishes through the main checkout, and the old checkout keeps every planted byte and its staged entries"
    requirement: RECOV-02
    verification:
      - kind: integration
        ref: "install/install.test.ts#a reclaimed task whose salvage named the main checkout is claimed by the refill and started in a fresh worktree at HEAD (G-49-1, D-31, WR-05)"
        status: pass
    human_judgment: false
  - id: D2
    description: "Workflow 17 text pinned: the two refill bullets word for word, between the board-priority bullet and the no-spawn-tool bullet, with no host name and no git command; the two step-4 sentences in the seven-bullet list"
    requirement: RECOV-01
    verification:
      - kind: unit
        ref: "scripts/flow-guidance-text.test.ts#starts a reclaimed task in a fresh worktree and holds it at the count of three (plan 49-19, D-31, WR-05)"
        status: pass
      - kind: unit
        ref: "scripts/flow-guidance-text.test.ts#step 4 names the `not salvaged` lines and carries the seven recovery bullets, in order, before step 5 (D-24, D-29, D-30; plan 49-18, D-31)"
        status: pass
    human_judgment: false
  - id: D3
    description: "Review and security records: WR-01 and WR-05 fixed with commits, open 9, T-49-65 and T-49-74 amended"
    requirement: RECOV-03
    verification:
      - kind: other
        ref: "Task 2 node check printed `fixed fixed true`; diff against the backup showed 5 changed lines"
        status: pass
    human_judgment: false
  - id: D4
    description: "Full gate on a clean copy of 3c13a041: every ubuntu CI command exits 0, and the full suite has 0 failed tests"
    verification:
      - kind: other
        ref: "npx vitest run --exclude '**/scripts/e2e/**' on a clean clone of 3c13a041: 16560 passed, 2 skipped, 0 failed"
        status: pass
    human_judgment: false
  - id: D5
    description: "A live Orchestrator on a real host follows the refill bullets for a reclaimed task (the G-49-1 UAT re-run)"
    requirement: RECOV-02
    verification: []
    human_judgment: true
    rationale: "Tests prove the text and the programs; whether a live host model reads the refill rule and starts the agent in the named folder needs the UAT re-run, and whether each host starts a sub-agent in a named folder is UNKNOWN - verify"

duration: 52min
completed: 2026-12-18
status: complete
---

# Phase 49 Plan 19: Reclaimed task in a fresh worktree, records and full gate Summary

**`## Keep capacity full` now reads a returned subtask's folder before claiming it, holds it in `pending/` at the count of three, and starts its agent in a fresh worktree after the claim when a salvage note names `main-checkout`. An installed-program test proves the reclaimed path end to end. WR-01 and WR-05 are recorded fixed, and the full suite on a clean copy has 0 failed tests out of 16562.**

## Performance

- **Duration:** 52 min (most of it the 2656 s full suite)
- **Started:** 2026-12-18T21:44:07Z
- **Completed:** 2026-12-18T22:36:14Z
- **Tasks:** 3
- **Files modified:** 6 (1 created, 5 modified)

## Accomplishments
- Two refill bullets after "Take ready work by board priority.": read the folder before claiming a subtask with a `returned:` line, and leave it in `pending/` at three. Start its agent in a fresh worktree on a `salvaged`/`already salvaged` line for `main-checkout` or a `salvage-left:` line, made after the claim per step 6. No host is named.
- Step 4 gains "A `reclaimed` task has no claim, so it waits in `pending/` until that answer." and "The refill starts a `reclaimed` task the same way, per `## Keep capacity full`." Nothing else in steps 4 to 6 changed.
- The install.test.ts case walks the reclaimed path through installed programs: claim, age the claim 31 min past the installed TTL of 30, then `swept 1`/`reclaimed T1` and the `returned:` line, a salvage giving `salvaged ... main-checkout`, the step-4 note, the two bullets read from the kit, a control folder T2, the refill claim, the step-6 command, a clean tree at HEAD, then `noted`/`done` from the main checkout, with D-15 byte and index checks.
- WR-01 and WR-05 are fixed in 49-REVIEW-DISPOSITION.md, and the open count is 9. T-49-65 and T-49-74 carry the D-31 and WR-01 amendments, with named evidence where line numbers used to be.

## Task Commits

1. **Task 1 (tracer): reclaimed task -> refill claim -> fresh worktree at HEAD** - `72e3979d` (fix)
2. **Task 2: review disposition and security register** - `3c13a041` (docs)
3. **Task 3: full gate on a clean copy** - no commit (no file changed; deferred-items.md needed no row)

## Tracer gate

The mode is interactive and `end-of-phase`, and Task 1's verify is automated only. Its verify was re-run after all edits, and every command passed. A mutation run (not committed) changed "line for `main-checkout`." to "line for main-checkout." in a backed-up Workflow 17. The new install case then failed (`main-checkout: expected [ Array(4) ] to include 'main-checkout'`). After the restore, `cmp` reported the file identical and the case passed.

## Full gate evidence

### CI gates (clean `git clone --no-hardlinks` of 3c13a041 at `~/.cache/grugops-49-19-gate`, `node_modules` copied by `cp -a`)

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

Command: `npx vitest run --exclude '**/scripts/e2e/**' --reporter=default --reporter=json --outputFile.json="$SUITE_JSON"`, one background vitest process, nothing else running. SUITE_JSON lived outside the copy, at `~/.cache/grugops-49-19-out/suite.json`.

- **Run, commit 3c13a041** (21:51:44Z to 22:36:00Z, 2655.9 s): **16562 tests, 16560 passed, 2 skipped, 0 failed**, 170 files passed, exit 0. The log holds no EDQUOT or ENOSPC. The plan's verify script printed `total 16562 failed 0` and exited 0.
- **Against the b9d50f3e baseline** (16551 tests, 16549 passed, 2 skipped, 0 failed): 11 more tests, all from plans 49-18 and 49-19, and no failure. Both new 49-19 tests are in the JSON result as passed. The two skipped tests have the same names as in the baseline:
  - `install/install.test.ts` > "D-08: sh-vs-Node byte-parity check is intentionally retired (no POSIX installer remains; not a regression)": an `it.skip` kept on purpose.
  - `scripts/context-io.test.ts` > "PARSER-ORACLE FUZZ, second oracle: a real YAML loader reads the module's output exactly as it reads its input": `it.skipIf(!HAS_RUBY)`, because this machine has no Ruby.
- **systemd user units:** `systemctl --user list-units --all 'grugops-bounded-*'` listed none after the run.
- The clean copy and its output folder were removed by their full paths after the run.

## Task 2 diff against the backup (49-REVIEW-DISPOSITION.md, exactly five lines)

- line 8: `disposition: open` -> `disposition: fixed` (WR-01)
- line 24: `disposition: open` -> `disposition: fixed` (WR-05)
- line 90: `open: 11` -> `open: 9`
- line 101: `| WR-01 | warning | fixed | plan 49-18 (eeffe9f7, a16dbc02, 87551fc4) |`
- line 105: `| WR-05 | warning | fixed | plan 49-19 (72e3979d) |`

No disposition script was run. No finding is recorded as accepted.

## Files Created/Modified
- `agent-factory/workflows/17-task-claim.md`: two refill bullets in `## Keep capacity full`, plus one sentence in each of two step-4 sub-bullets
- `install/install.test.ts`: the reclaimed case, and the `codeSpans` and `step6WorktreeAdd` helpers at describe scope, used by the 49-18 case too
- `scripts/flow-guidance-text.test.ts`: the new Keep capacity full case; STEP4_BULLETS updated and the two added sentences pinned
- `docs/audit/29-style-dispositions/49-19.md`: 8 disposition rows
- `.planning/phases/49-safe-runs-recovery-and-claim-check/49-REVIEW-DISPOSITION.md`: WR-01 and WR-05 fixed, open 9
- `.planning/phases/49-safe-runs-recovery-and-claim-check/49-SECURITY.md`: amendments to T-49-65 and T-49-74

## Decisions Made
- Per the plan's design choice, the refill keys on any salvage-note first line in the folder, not only on notes after the `returned:` time.
- 49-18's Task 2 landed as two commits (RED `a16dbc02`, GREEN `87551fc4`), so the WR-01 row names all three 49-18 commits, Task 1 first. The plan's template allowed for one Task 2 commit. The verify regex only needs `plan 49-18 (`.

## Deviations from Plan

Small points only:
- The WR-01 source cell lists three commits, not two, for the reason above.
- In T-49-65, the old line-number evidence (`recover.test.ts:1572-1624` and the flow-guidance line pins) was replaced with describe names, as the plan asked. T-49-74's own line-number evidence (`recover.ts:1319`, `recover.test.ts:1611-1615`) was left alone: the plan asked only for an appended amendment there.

**Total deviations:** 0 auto-fixed. **Impact:** none.

## Issues Encountered
None.

## Known Stubs
None.

## Threat Flags
None. No new network, auth or file-access surface. The test runs every program in a mkTmp fixture with a scratch HOME (T-49-86).

## User Setup Required
None - no external service configuration required.

## Next Phase Readiness
- G-49-1 is closed in text and tests on both paths (dead and reclaimed). The UAT re-run on a live host is the remaining human check (D5).
- Threat rows T-49-77 to T-49-86 are left for the phase's security audit to add, per the plan.
- STATE.md, ROADMAP.md and REQUIREMENTS.md were not touched; the orchestrator owns them this run.

## Self-Check: PASSED
- FOUND: docs/audit/29-style-dispositions/49-19.md, agent-factory/workflows/17-task-claim.md, install/install.test.ts, scripts/flow-guidance-text.test.ts, 49-REVIEW-DISPOSITION.md, 49-SECURITY.md
- FOUND commits on HEAD: 72e3979d, 3c13a041

---
*Phase: 49-safe-runs-recovery-and-claim-check*
*Completed: 2026-12-18*
