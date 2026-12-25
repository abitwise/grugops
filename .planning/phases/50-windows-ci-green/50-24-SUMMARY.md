---
phase: 50-windows-ci-green
plan: 24
subsystem: testing
tags: [windows, ci, evidence, closing-run, file-id, broken-windows-ledger, review-disposition, triage, gap-closure]
status: complete

requires:
  - phase: 50-21
    provides: "the exact folder ids (W50-T269), their staged cases and the measurement on windows-latest"
  - phase: 50-22
    provides: "exact file ids in readUserFile and the host-protection config read"
  - phase: 50-23
    provides: "the wording, cleanup and outside-stop fixes of run-bounded (WR-06 to WR-08)"
provides:
  - "ci run 51760916536 on main (3f24ee07), both test legs green, read by name on both legs"
  - "evidence for T-50-36 and T-50-62 to T-50-77 in 50-SECURITY.md, with no status changed"
  - "ledger row 340 (W50-T269) marked fixed after that run"
  - "50-REVIEW-DISPOSITION.md: WR-06, WR-07 and WR-08 fixed, IN-02 to IN-09 open"
affects: [50-verification, secure-phase, validate-phase, windows-ci]

actuals:
  tokens: 12479   # chars/4 over git diff 3f24ee07..3979dee5
  tasks: 3
  commits: 2      # measured: git rev-list --count
plan_head_before: 3f24ee073c8c559324be92b2591913ff2ef67a66
plan_head_after: 3979dee5f507b731f6dfe8a1aa556bd162a93ea7

tech-stack:
  added: []
  patterns:
    - "a green run is never the evidence for an intermittent fault; the staged cases and the measurement are"

key-files:
  created:
    - .planning/phases/50-windows-ci-green/50-24-SUMMARY.md
  modified:
    - .planning/phases/50-windows-ci-green/50-TRIAGE.md
    - .planning/phases/50-windows-ci-green/50-SECURITY.md
    - .planning/phases/50-windows-ci-green/50-VALIDATION.md
    - .planning/phases/50-windows-ci-green/50-REVIEW-DISPOSITION.md
    - .planning/WINDOWS.md

key-decisions:
  - "WIN-01, T-50-36, threats_open, the 50-SECURITY status and nyquist_compliant stay open until the phase verifier returns passed"
  - "Ledger row 340 (W50-T269) is closed on the staged cases and the plan 50-21 measurement, after the green main run, not on that run alone"

patterns-established:
  - "Reds of scratch ci runs are read and explained before their branch is deleted"

requirements-completed: [WIN-02, WIN-03, WIN-04, WIN-05]  # already ticked before this plan; WIN-01 is this plan's too and stays open until the phase verifier passes

coverage:
  - id: D1
    description: "A ci push run on main that holds plans 50-21 to 50-23 is green on both test legs"
    requirement: WIN-01
    verification:
      - kind: integration
        ref: "gh run view 51760916536: all 7 jobs success, head 3f24ee07"
        status: pass
    human_judgment: false
  - id: D2
    description: "In that run the W50-T269 cases, the case that once went red, the swapped-file cases, the outside-stop case and the census passed on both legs, and no Windows-only skip lacks an id"
    requirement: WIN-01
    verification:
      - kind: other
        ref: "50-probe-report.mjs --skipped-not-in --triage (831), --log --log-not-in --triage (0 without an id), --require-pass on both legs, exit 0 each"
        status: pass
    human_judgment: false
  - id: D3
    description: "The time-limit, tree-kill and last-line cases and the graft case passed on windows-latest, and the setsid case on ubuntu-latest"
    requirement: WIN-03
    verification:
      - kind: other
        ref: "50-probe-report.mjs --require-pass on each leg's report, exit 0"
        status: pass
    human_judgment: false
  - id: D4
    description: "The ledger row of W50-T269 is marked fixed through the tool, and the table matches the JSON block"
    requirement: WIN-05
    verification:
      - kind: other
        ref: "the ledger check of Task 3, exit 0; diff against WINDOWS.md.bak24"
        status: pass
    human_judgment: false
  - id: D5
    description: "The five human items of 50-VERIFICATION.md are answered"
    verification: []
    human_judgment: true
    rationale: "They are kept for a named human in /gsd-verify-work; the reply to the push request accepts none of them"

duration: 3h 20m
completed: 2026-12-25
---

# Phase 50 Plan 24: the closing run after the file-id fix Summary

**ci run 51760916536 on `main` is green on both test legs and is the first run there that holds the fix of the intermittent Windows red (W50-T269). The ledger row for that red is closed. WIN-01 and T-50-36 wait for the verifier.**

## Performance

- **Duration:** about 3h 20m, nearly all of it waiting for the Windows leg
- **Started:** 2026-12-25, about 09:12Z, when the run started
- **Last task commit:** 2026-12-25T12:30Z
- **Tasks:** 3 of 3
- **Files modified:** 5, plus this summary

## Accomplishments

### Task 1: the closing run

The human pushed `main` (`bf85c80e..3f24ee07`). The push run at head `3f24ee073c8c559324be92b2591913ff2ef67a66` is a first attempt, and all 7 jobs concluded `success`.

| Leg | Job | Passed | Failed | Skipped | Total | Time |
|---|---|---|---|---|---|---|
| `test (windows-latest)` | 160015681266 | 15863 | 0 | 837 | 16700 | 194 min |
| `test (ubuntu-latest)` | 160015681347 | 16694 | 0 | 6 | 16700 | 51 min |

The full run before the push, 51716638877 at e649bb1e, was green on both legs too. It is extra information, not closing evidence.

### Task 2: what the run shows

| Check | Exit | Its last line, or what it showed |
|---|---|---|
| Windows-only skips by name | 0 | `831 test(s) skipped here and not in .tmp-build/w50/main4/ubuntu/vitest-report.json` |
| printed skip rows in the job log | 0 | `100 printed skip row(s) in .tmp-build/w50/main4/windows-job.log; 97 Windows-only; 0 without a W50 id` |
| W50-T269, swapped-file, outside-stop and census cases, both legs | 0 | no `NOT PASSED` line |
| WIN-03 and graft cases on Windows, setsid case on Ubuntu | 0 | no `NOT PASSED` line |
| the closing marks are unchanged | 0 | - |
| `--verify-triage` | 0 | `270 triage rows; 48 union files checked` |

- **Skips:** the 831 are the 830 of run 51636620020 plus the setsid case (W50-T270). None is gone, and the list in 50-TRIAGE.md equals the run's set. The six Ubuntu skips are the same as before.
- **Records:** the new header block and by-name list in 50-TRIAGE.md, evidence for T-50-36 and T-50-62 to T-50-77 in 50-SECURITY.md, and eleven rows in 50-VALIDATION.md.

**One green run does not prove an intermittent fault gone.** The case that went red had also passed in eight full Windows legs without the fix. The evidence for W50-T269 is the staged cases, which fail on the old code, and the measurement of plan 50-21 with real folders.

### Task 3: ledger, review record, branches

- **Ledger:** `windows fixed 340`. The diff against the backup shows only that row's status and `resolved_at`, the counts and `last_updated`. The counts are 231 open, 31 waived, 78 fixed, 340 total.
- **Review record:** WR-06 (98795585), WR-07 (b6cf510e) and WR-08 (e649bb1e, 61c6ac81) are `fixed`. IN-02 to IN-09 stay `open`. The frontmatter list and the table agree.
- **Branches:** `win/50-gaps` (e649bb1e) and `win/50-measure` (4d79c41c) are deleted from origin. Only `main` is left there, unchanged at 3f24ee07. windows-probe.yml stays.

| Check | Exit | Output |
|---|---|---|
| ledger table and row | 0 | `ledger table matches and the W50-T269 row is fixed: true` |
| review record counts | 0 | - |
| no `win/50-*` branch, probe workflow present | 0 | - |

## Task Commits

1. **Task 1** - no commit (the human's push)
2. **Task 2** - `2d743a88` (docs)
3. **Task 3** - `3979dee5` (docs)

## Still open

**Kept open on purpose:** WIN-01 is unticked, T-50-36 is `open` with `threats_open: 1`, 50-SECURITY.md has `status: draft`, and 50-VALIDATION.md has `nyquist_compliant: false`.

**The human items of 50-VERIFICATION.md**, for /gsd-verify-work. The reply to the push request confirms the push only and accepts none of them.

1. The six `skip-census` tags.
2. The waive of ledger row 321 (W50-T246).
3. Who pushed `main` for the closing run of that report.
4. The plan 50-12 read-through. It includes the plan 50-03 outside-stop decision, whose basis has changed: on Windows an outside stop ends the command itself, and a detached process it started can keep running.
5. The plan 50-13 backstop truth (record only).

**Not observed, `UNKNOWN - verify`:**

- that a hung test leg is ended after 240 minutes
- the group route of run-bounded on macOS
- an outside stop of run-bounded on Windows by other means than Node's `child.kill`
- that id rounding caused the red of run 51609233501, which printed no ids

## After the verifier returns passed

Copied from the plan, with the run id filled in. None of it was done here.

1. **Execute-phase orchestrator.** Runs code review and the phase verifier. Before the review step rewrites 50-REVIEW-DISPOSITION.md, copy it to `.tmp-build/w50/`; afterwards compare, and put back by hand any recorded decision that was lost. If a hook starts /gsd-secure-phase before the verifier has answered, T-50-36 stays open in that pass.
2. **Only on `status: passed`, execute-phase orchestrator:** in REQUIREMENTS.md set `- [x] **WIN-01**`, and its row to `| WIN-01 | Phase 50 | Complete (ci 51760916536, plan 50-24) |`.
3. **/gsd-secure-phase 50:** T-50-36 to `closed` with the run id; register rows T-50-49 to T-50-77 from the threat models of plans 50-17 to 50-24; `threats_open: 0`; the sign-off lines; `status: verified`; Approval; an audit row.
4. **/gsd-validate-phase 50:** `nyquist_compliant: true`; its sign-off line; Approval; an audit table.
5. **Execute-phase orchestrator:** completes the phase in ROADMAP.md and STATE.md.
6. **If the verifier returns gaps or human_needed:** none of steps 2 to 5 happens. The next gap round is round 4, the last of at most 4.

## Decisions Made

As in the frontmatter.

## Deviations from Plan

**1. The scratch ci runs were read before their branches were deleted.** The plan does not ask for it; plan 50-20 set the pattern. Two of the five were red on both legs, each for a known cause:

- 51688895940 (a2f27a69) failed the path-spelling census that plan 50-22 corrected in 3fe239d8.
- 51684284963 (`win/50-measure`) failed two cases that pin the number of test files, because of the scratch test.

Neither is a new red. Both are in 50-TRIAGE.md (Decisions).

**2. 50-VALIDATION.md also changed in Task 3.** Map row 50-24-03 was `pending` in the Task 2 commit and was set to green after Task 3's checks had passed.

**Total deviations:** 2 of form, no code changed. **Impact:** none on scope.

## Issues Encountered

None.

## User Setup Required

None.

## Next Phase Readiness

Ready for code review and the phase verifier. This plan's commits are local; only `.planning/` files differ from the head of the closing run.

---
*Phase: 50-windows-ci-green*
*Completed: 2026-12-25*

## Self-Check: PASSED

The files named above exist, and both task commits are ancestors of HEAD.
