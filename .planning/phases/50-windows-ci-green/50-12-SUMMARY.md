---
phase: 50-windows-ci-green
plan: 12
subsystem: testing
tags: [windows, ci, green-run, uat, triage, broken-windows-ledger, gsd-tools, changelog]
status: complete

requires:
  - phase: 50-10
    provides: "the 777 Windows-only skips by name with their W50 ids, and the green full scratch run 50977787082"
  - phase: 50-11
    provides: "the release gate that requires test (windows-latest), and the CHANGELOG Unreleased Changed entry"
provides:
  - "the green ci push run on main, 51058299991 at a0718dc7 (all 7 jobs success; test (windows-latest) job 157647743100, test (ubuntu-latest) job 157647742662), named in every record"
  - "45-UAT test 5: result pass from that run, recorded as CI evidence and not as a named human's acceptance (WIN-04)"
  - "50-TRIAGE.md: the green run in the header and beside every fixed or runs-on-Windows row with its file's counts; the 777 Windows-only skips re-checked by name against that run"
  - "50-ledger-scan.mjs and `## Ledger reconciliation (WIN-05)`: 41 candidates, 26 marked fixed, 2 waived, 8 left open with a reason, 5 out of scope"
  - "the two folded Windows todos completed; a CHANGELOG Unreleased Fixed entry; the seven win/50-* scratch branches deleted from origin"
affects: [50-verification, windows-ci, release]

actuals:
  tokens: 49486   # chars/4 over the realized diff a0718dc7..883810fc (197944 changed-line chars, 8 files)
  tasks: 3
  commits: 2
plan_head_before: a0718dc7d3b3371f3b73c1b73c060d1fe6583c52
plan_head_after: 883810fc27b107be89d8f04aeb164367d4e118d4

tech-stack:
  added: []
  patterns:
    - "a ledger status change goes through gsd-tools one call at a time, each followed by a diff of the JSON fence, the table rows, the frontmatter and the surrounding text against a backup"
    - "a triage row's CI run column names the counting run with that file's passed, failed and skipped counts read from the run's vitest report"

key-files:
  created:
    - .planning/phases/50-windows-ci-green/50-ledger-scan.mjs
    - .planning/phases/50-windows-ci-green/50-12-SUMMARY.md
  modified:
    - .planning/milestones/v3.1-phases/45-traceability-build-requests-and-architecture-as-input/45-UAT.md
    - .planning/phases/50-windows-ci-green/50-TRIAGE.md
    - .planning/phases/50-windows-ci-green/deferred-items.md
    - .planning/WINDOWS.md
    - .planning/todos/completed/windows-graft-check-45-06.md (moved from pending by gsd-tools)
    - .planning/todos/completed/windows-test-job-red.md (moved from pending by gsd-tools)
    - CHANGELOG.md

key-decisions:
  - "The green run is ci 51058299991 at a0718dc7, the push the named human made (fadc394e..a0718dc7); the graft case and the both-legs result come from that one run"
  - "Ledger rows 193 and 336 are waived, not fixed: 193's step split no longer applies now the Windows leg is green and required, and 336 is a platform skip (W50-T192), not a fix"
  - "Ledger row 321 stays open: its L1 pointer cases are reported passed but print a skip and return on Windows (a silent pass), so the green run does not answer it"

patterns-established:
  - "A row is marked fixed only when the named green run answers it by file counts or by a case passed by name"

requirements-completed: [WIN-01, WIN-02, WIN-03, WIN-04, WIN-05]

coverage:
  - id: D1
    description: "A ci push run on main at the head that holds every Phase 50 commit concluded success on both test legs (D-14, WIN-01)"
    requirement: WIN-01
    verification:
      - kind: other
        ref: "gh run view 51058299991 --json jobs --jq '[.jobs[] | select(.name | startswith(\"test (\")) | .name + \"=\" + .conclusion] | join(\",\")' -> test (ubuntu-latest)=success,test (windows-latest)=success; HEAD == origin/main == a0718dc7"
        status: pass
    human_judgment: false
  - id: D2
    description: "The 45-06 graft case passed by full name in that run's Windows report, and 45-UAT test 5 records it as CI evidence (WIN-04)"
    requirement: WIN-04
    verification:
      - kind: other
        ref: "node .planning/phases/50-windows-ci-green/50-probe-report.mjs --files scripts/upstream-git.test.ts --require-pass 'scripts/upstream-git.test.ts::a .git/info/grafts file cutting the parent still gives descendant' .tmp-build/w50/main/windows/vitest-report.json (exit 0)"
        status: pass
    human_judgment: true
    rationale: "The plan's human-check: the named human reads the 45-UAT test 5 record (CI evidence, not an acceptance) at phase verification"
  - id: D3
    description: "Every Windows-only skip in the green run has a line with its triage id in 50-TRIAGE.md (D-04, D-05)"
    requirement: WIN-01
    verification:
      - kind: other
        ref: "node .planning/phases/50-windows-ci-green/50-probe-report.mjs --skipped-not-in .tmp-build/w50/main/ubuntu/vitest-report.json --triage .planning/phases/50-windows-ci-green/50-TRIAGE.md .tmp-build/w50/main/windows/vitest-report.json (exit 0, 777 skips); 50-derive-baseline.mjs --verify-triage (exit 0)"
        status: pass
    human_judgment: false
  - id: D4
    description: "Every WINDOWS.md row the derived scan names is fixed with the run id, waived with a reason, or left open with a reason, through gsd-tools only (D-10, WIN-05)"
    requirement: WIN-05
    verification:
      - kind: other
        ref: "node --check 50-ledger-scan.mjs && node 50-ledger-scan.mjs (exit 0); gsd-tools windows status --pick ok -> true; the backup diff after each of the 28 calls showed only the intended entries"
        status: pass
    human_judgment: true
    rationale: "The plan's human-check: the named human reads the reconciliation table, in particular the rows left open"
  - id: D5
    description: "No package, lockfile or role text change since the phase start (D-16, D-18); no win/50-* branch on origin and the probe workflow kept (D-12, D-13)"
    verification:
      - kind: other
        ref: "git diff --quiet f56198bc..HEAD -- package.json package-lock.json && git diff --quiet f56198bc..HEAD -- agent-factory/roles (exit 0); test -z \"$(git ls-remote --heads origin 'win/50-*')\" && test -f .github/workflows/windows-probe.yml (exit 0)"
        status: pass
    human_judgment: false
  - id: D6
    description: "The CHANGELOG Unreleased Fixed entry lists the Windows product fixes and the run-bounded outside-stop limit"
    verification:
      - kind: other
        ref: "npm run check:public-docs && npm run check:banned-claims (exit 0 each, in a clean worktree at e53a2234); check:claim-anchors exit 0; 8 CHANGELOG-reading test files 856/856 passed there"
        status: pass
    human_judgment: true
    rationale: "Whether the entry reads right for a Windows user is a wording judgment"

duration: 13min
completed: 2026-12-22
---

# Phase 50 Plan 12: The green run on main, recorded Summary

**The ci push run on `main`, 51058299991 at a0718dc7, is green on both test legs (Windows 15867 passed, 0 failed, 778 skipped; Ubuntu 16644 passed, 0 failed, 1 skipped), and the 45-06 graft case passed by name in it. 45-UAT test 5, the triage table, the two Windows todos and the CHANGELOG now name that run. The open-items ledger is reconciled from it: 41 scan candidates, 26 marked fixed, 2 waived, 8 left open with a reason and 5 out of scope. The seven `win/50-*` scratch branches are gone from origin.**

## Performance

- **Duration:** 13 min for this continuation (2026-12-22T15:34:19Z to about 15:47Z). The wait for the human's push and the 3-hour ci run came before it.
- **Started:** 2026-12-22T15:34:19Z (continuation after the Task 1 checkpoint)
- **Completed:** 2026-12-22
- **Tasks:** 3 (Task 1 was the checkpoint: the named human pushed main)
- **Files modified:** 8

## Accomplishments

- **Task 1, the green run (D-14).** After `git fetch origin main`, HEAD and origin/main are both a0718dc7d3b3371f3b73c1b73c060d1fe6583c52.
  - ci push run **51058299991** was created at 12:32:32Z and completed at 15:30:48Z with conclusion success. All 7 jobs succeeded.
  - The step-3 jq check printed `test (ubuntu-latest)=success,test (windows-latest)=success`.
  - `test (windows-latest)` is job 157647743100, and `test (ubuntu-latest)` is job 157647742662.
  - Both vitest reports are downloaded to `.tmp-build/w50/main/windows` and `.tmp-build/w50/main/ubuntu`.
- **45-UAT test 5 (WIN-04).**
  - `result: pass`.
  - `evidence:` names the run, the head, the Windows job and the case's full name, which has status `passed`.
  - `recorded:` says "CI evidence recorded by the Phase 50 executor; not a named human's acceptance".
  - The old lines are kept as `earlier_skip_reason`, `earlier_skip_note` and `earlier_blocked`, and `retest_when` is unchanged.
  - The diff against the backup touches lines 46-51 only.
- **50-TRIAGE.md.**
  - The header names the green run.
  - 108 rows whose outcome is a fix or a case that runs on Windows now carry `green ci 51058299991 (main, a0718dc7): <p> passed, <f> failed, <s> skipped in <file>` in the CI run column. One row, W50-T211, names a product file and gets the run id without counts.
  - The 777 Windows-only skips of the green run are the same set as plan 50-10's 777 lines, by a sorted `diff`. The intro of `## Windows-only skips by name` now names the green run, and the lines are unchanged.
  - The Ubuntu leg section records D-14 closed. run-bounded.test.ts had 64 passed and 0 failed on Ubuntu, and the IN-01 case passed by name.
  - The WIN-04 research flag and `## Decisions` record the counting evidence.
  - No row has the outcome `open`.
- **Todos.** Each got a `## Closed` section naming the run. Then `gsd-tools todo complete` moved both to `completed/`. `windows-run-bounded-external-stop.md` stays pending.
- **CHANGELOG `## [Unreleased]` `### Fixed`**, next to plan 50-11's `### Changed`. It covers:
  - the C1 stop in `state-check.js` and `trace-render.js`;
  - the C2 short-name source in `upstream.js`;
  - `taskkill` by absolute path in `run-bounded.js`;
  - `recover.js` native real paths;
  - the installer's Windows fixes;
  - the outside-stop limit, worded like docs/usage.md (plan 50-03 option A).
- **Ledger reconciliation (D-10, WIN-05).**
  - `50-ledger-scan.mjs` is read-only and exits 2 on an unreadable file or fence. It found 41 open candidates.
  - **Class (a), 26, `windows fixed`:** 89, 108, 109, 158, 160, 186, 226, 227, 228, 229, 231, 232, 233, 234, 235, 236, 260, 274, 316, 317, 319, 320, 333, 334, 335, 337.
  - **Class (b), 8, left open with a reason:** 115, 163, 237, 253, 315, 318, 321, 322.
  - **Class (c), 2, `windows waive` with a reason:** 193, 336.
  - **Class (d), 5, out of scope:** 100, 211, 213, 230, 270.
  - Ledger counts went from open 260, waived 28, fixed 50 to open 232, waived 30, fixed 76. The total stayed 338.
- **Scratch branches (D-12).** These seven were deleted from origin: `win/50-bounded`, `win/50-install`, `win/50-paths`, `win/50-runnables`, `win/50-scripts`, `win/50-scripts-diag` and `win/50-skips`. Only `main` is left. `.github/workflows/windows-probe.yml` stays (D-13). No local `win/50-*` branch existed.

## Task Commits

1. **Task 1: the named human pushed main; the green run was read.** No commit of its own. Its records are in Task 2.
2. **Task 2: record what the green run proves.** `e53a2234` (docs)
3. **Task 3: ledger reconciliation, scratch branches, hand-off.** `883810fc` (docs)

**Plan metadata:** the final docs commit for this plan (SUMMARY, STATE, ROADMAP, REQUIREMENTS).

## Verify commands and exit codes

| Command | Exit |
|---|---|
| Task 1 step 3: `gh run view 51058299991 --json jobs --jq '...'` | 0 (both `=success`) |
| `50-probe-report.mjs --files scripts/upstream-git.test.ts --require-pass "...grafts file..." .../windows/vitest-report.json` | 0 |
| `50-probe-report.mjs --skipped-not-in .../ubuntu/vitest-report.json --triage 50-TRIAGE.md .../windows/vitest-report.json` | 0 (777 skips) |
| `git diff --quiet f56198bc..HEAD -- package.json package-lock.json && git diff --quiet f56198bc..HEAD -- agent-factory/roles` | 0 |
| `npm run check:public-docs && npm run check:banned-claims` (clean worktree at e53a2234) | 0 and 0 |
| `node --check 50-ledger-scan.mjs && node 50-ledger-scan.mjs` | 0 |
| `test -z "$(git ls-remote --heads origin 'win/50-*')" && test -f .github/workflows/windows-probe.yml` | 0 |
| `gsd-tools windows status --pick ok` | 0, prints `true` |
| extra: `50-derive-baseline.mjs --verify-triage 50-baseline.json 50-TRIAGE.md` | 0 (245 rows) |
| extra: `npm run check:claim-anchors` (clean worktree) | 0 |
| extra: 8 test files that read CHANGELOG.md (clean worktree, one vitest process) | 0 (856 passed) |

## Decisions Made

- See key-decisions.
- The reconciliation table names the gsd-tools call for each ledger id. The green run id is written beside every class (a) and (c) row, because `windows fixed` takes no reason text.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug] Row W50-T200 broke the triage table**
- **Found during:** Task 2
- **Issue:** the row's outcome cell had an unescaped `||` inside backticks, so the row parsed as 8 cells. `50-derive-baseline.mjs --verify-triage` exited 1 on it at HEAD before this plan (`BAD ROW`). The row came in with 9ba62ea4 (plan 50-07).
- **Fix:** the pipes are escaped as `\|\|`, the same way the row's own root-cause cell already did.
- **Files modified:** .planning/phases/50-windows-ci-green/50-TRIAGE.md
- **Verification:** `--verify-triage` exit 0 (245 rows).
- **Committed in:** e53a2234

### Notes

- **The doc checks ran in a clean worktree.** The user's untracked `grugops-roadmap-proposal.md` at the repo root moves the scan count of `check:public-docs` and `check:banned-claims` by one in the main tree. So both checks ran in a temporary `git worktree` at e53a2234, under `.tmp-build/w50/cleanwt`, with the main tree's node_modules linked. The worktree was removed and pruned afterwards. That file was never read, staged or moved.
- **45-UAT `## Summary` counts and `## Deferred Follow-Ups`.** These are left as they were (passed 12, skipped 1, and the test-5 deferral), because the plan allows a change to test 5's block only. The summary count is now out of step with test 5's `result: pass`. The verifier or the named human decides whether to update it.
- **gsd-tools:** no ledger or todo call made a commit. Every backup diff was clean. `windows fixed <id> --pick ok` exits 1 because `--pick` does not apply to that output, but the change was applied and checked. Later calls ran without `--pick`.

**Total deviations:** 1 auto-fixed (1 bug), plus 3 notes.
**Impact on plan:** none on scope.

## Issues Encountered

- **A silent pass found in the green run (deferred).**
  - The Windows job log has 116 printed `SKIPPED` lines, and 51 of them carry no W50 id.
  - One is confirmed a silent pass: the three L1 pointer-file cases at `install/record-truth.test.ts:453-457` print the skip and return, so the JSON report counts them `passed`.
  - That is why ledger row 321 stays open.
  - Whether the other unlabeled lines are whole cases or single arms of cases that still assert is `UNKNOWN - verify`. They are listed in `deferred-items.md` under Plan 50-12, which extends plan 50-10's entry.
  - The plan's skip truth holds as written: every skip in the reports has an id. But D-04's "every remaining skip carries a recorded reason" is only partly met for these printed-and-returned cases, which print a reason and carry no id. The verifier should read this.
- **Row 237:** the spelling `GRUGOPS_PROD_DEPLOY_APPROVED` no longer appears in `scripts/capture-live.ts`, so whether the review finding still applies is `UNKNOWN - verify`. The row is left open.

## Known Stubs

None.

## User Setup Required

None. No external service configuration is required.

## Next Phase Readiness

- Phase 50 is ready for verification. The plan's human-check covers four things:
  - the plan 50-03 outside-stop decision and its wording in docs/usage.md and the CHANGELOG;
  - the 45-UAT test 5 record, which is CI evidence and not an acceptance;
  - the reconciliation table, especially the 8 rows left open;
  - the release gate's new wait and timeout.
- The live release gate is first exercised at the next tag. Nothing was tagged or released here.

---
*Phase: 50-windows-ci-green*
*Completed: 2026-12-22*

## Self-Check: PASSED

- FOUND: 50-ledger-scan.mjs, 50-12-SUMMARY.md, both completed todos, .github/workflows/windows-probe.yml
- FOUND commits on HEAD: e53a2234, 883810fc; measured commits since a0718dc7: 2
- 50-TRIAGE.md names 51058299991 (142 times) and holds `## Ledger reconciliation (WIN-05)`; 45-UAT test 5 reads `result: pass` (line 46); CHANGELOG Unreleased has `### Changed` and `### Fixed`
- Every verify command in the table above was re-run after the last commit: all exit 0
