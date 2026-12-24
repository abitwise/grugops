---
phase: 50-windows-ci-green
plan: 20
subsystem: testing
tags: [windows, ci, evidence, closing-run, broken-windows-ledger, review-disposition, triage]
status: complete

requires:
  - phase: 50-17
    provides: "the two gap cases reported skipped, and the census with four rules"
  - phase: 50-18
    provides: "run-bounded's last line, with eight new Windows skips"
  - phase: 50-19
    provides: "the installer, ci.yml and Windows probe fixes"
provides:
  - "ci run 51636620020 on main (bf85c80e), both test legs green, read by name on both legs"
  - "evidence for T-50-36 and T-50-49 to T-50-61 in 50-SECURITY.md, with no status changed"
  - "ledger row 274 corrected and row 339 recording the early mark"
  - "50-REVIEW-DISPOSITION.md: WR-01 to WR-05 and IN-01 fixed, IN-02 to IN-05 open"
affects: [50-verification, secure-phase, validate-phase, windows-ci]

actuals:
  tokens: 17599   # chars/4 over git diff bf85c80e..3be02df0
  tasks: 3
  commits: 2      # measured: git rev-list --count
plan_head_before: bf85c80e5d61b7517769c83005c23ad4f6fd0608
plan_head_after: 3be02df08849b07cf053702d3cab6689c467082c

tech-stack:
  added: []
  patterns:
    - "a closing run gives evidence only; the marks that close a phase come after the verifier, each with a named owner"
    - "a ledger description is changed through the tool's own parse and render functions, so table and JSON block change together"

key-files:
  created:
    - .planning/phases/50-windows-ci-green/50-20-SUMMARY.md
  modified:
    - .planning/phases/50-windows-ci-green/50-TRIAGE.md
    - .planning/phases/50-windows-ci-green/50-SECURITY.md
    - .planning/phases/50-windows-ci-green/50-VALIDATION.md
    - .planning/phases/50-windows-ci-green/50-REVIEW-DISPOSITION.md
    - .planning/phases/50-windows-ci-green/deferred-items.md
    - .planning/WINDOWS.md

key-decisions:
  - "WIN-01, T-50-36, threats_open, the 50-SECURITY status and nyquist_compliant stay open until the phase verifier returns passed"
  - "The six skip-census tags and the waiver of ledger row 321 stay open: the reply to the push request held no typed name"
  - "An intermittent Windows red in note-read-sites, probably a product fault, is recorded as open and not fixed here"

patterns-established:
  - "Reds of scratch ci runs are read before the branch is deleted, because one of them can be intermittent"

requirements-completed: [WIN-02, WIN-03, WIN-05]  # already ticked before this plan; WIN-01 is this plan's too and stays open until the phase verifier passes

coverage:
  - id: D1
    description: "A ci push run on main that holds plans 50-17 to 50-19 is green on both test legs"
    requirement: WIN-01
    verification:
      - kind: integration
        ref: "gh run view 51636620020: all 7 jobs success, head bf85c80e"
        status: pass
    human_judgment: false
  - id: D2
    description: "In that run the two gap cases are skipped on Windows and passed on Ubuntu, and no reported or printed Windows skip lacks an id"
    requirement: WIN-01
    verification:
      - kind: other
        ref: "50-probe-report.mjs --skipped-not-in --triage (830), --log --log-not-in --triage (0 without an id), --skips and --require-pass, exit 0 each"
        status: pass
    human_judgment: false
  - id: D3
    description: "Ledger row 274 tells the true order of events, and the ledger tool can still write the file"
    requirement: WIN-05
    verification:
      - kind: other
        ref: "windows status check and table against JSON check of Task 3, exit 0 each; diff against WINDOWS.md.bak20"
        status: pass
    human_judgment: false
  - id: D4
    description: "The six skip-census tags and the waiver of ledger row 321 are accepted by a named human"
    verification: []
    human_judgment: true
    rationale: "Accepting a coverage gap is a risk decision for a named human; no reply with a typed name exists"

duration: 3h 20m
completed: 2026-12-24
---

# Phase 50 Plan 20: the closing run, read by name Summary

**ci run 51636620020 on `main` is green on both test legs, and it reports the two hidden passes of 50-VERIFICATION as skipped on Windows. The records hold that evidence, and nothing was closed.**

## Performance

- **Duration:** about 3h 20m, nearly all of it waiting for the Windows leg
- **Started:** 2026-12-24T17:41:58Z
- **Last task commit:** 2026-12-24, before 21:01:58Z
- **Tasks:** 3 of 3
- **Files modified:** 6, plus this summary

## Accomplishments

### Task 1: the closing run

The human pushed `main` (`8a4681f5..bf85c80e`). The run it started is a `push` run at head `bf85c80e5d61b7517769c83005c23ad4f6fd0608`, first attempt, and all 7 jobs concluded `success`.

| Leg | Job | Passed | Failed | Skipped | Total | Time |
|---|---|---|---|---|---|---|
| `test (windows-latest)` | 159608792870 | 15851 | 0 | 836 | 16687 | 194 min |
| `test (ubuntu-latest)` | 159608792457 | 16681 | 0 | 6 | 16687 | 77 min |

The full run before the push, 51626425986 at 898cc5d0, ended green on both legs too. It is extra information, not closing evidence.

### Task 2: what the run shows

| Check | Exit | Its last line, or what it showed |
|---|---|---|
| Windows-only skips by name | 0 | `830 test(s) skipped here and not in .tmp-build/w50/main3/ubuntu/vitest-report.json` |
| printed skip rows in the job log | 0 | `100 printed skip row(s) in .tmp-build/w50/main3/windows-job.log; 97 Windows-only; 0 without a W50 id` |
| gap cases skipped on Windows; they and the census passed on Ubuntu | 0 | both cases listed in the Windows skips |
| census, WIN-03, WR-01, WR-02 and graft cases passed on Windows | 0 | no `NOT PASSED` line |
| the closing marks are unchanged | 0 | - |
| `--verify-triage` | 0 | `268 triage rows; 48 union files checked` |

- The 830 are the 820 of run 51307278980 plus ten: W50-T262, W50-T263, seven W50-T267 and one W50-T268. None is gone, and the list in 50-TRIAGE.md equals the run's set.
- The six Ubuntu skips are the retired byte-parity case and the five no-op compactor combinations (W50-T266). Windows skips the same six.

### Task 3: ledger, review record, branches

- **Row 274** now says that it was marked fixed too early, with the cause, the fix (53c338c1) and a pointer to **row 339**. Row 339 records the early mark and is marked fixed. The counts went from 231/31/76/338 to 231/31/77/339 (open, waived, fixed, total).
- **The diff** against the backup shows only the text of row 274, row 339, the counts and `last_updated`. The table matches the JSON block.
- **Review record:** WR-01 to WR-05 and IN-01 are `fixed` with their commits. IN-02 to IN-05 stay `open`, unchanged.
- **Branches:** `win/50-gaps` is deleted from origin. It was the only `win/50-*` branch, and all its commits are on `main`. windows-probe.yml stays.

## Task Commits

1. **Task 1** - no commit (the human's push)
2. **Task 2** - `0090319d` (docs)
3. **Task 3** - `3be02df0` (docs)

## Still open

**A new finding: an intermittent Windows red, probably a product fault.** `CONTROL: with HOME naming a regular file the dial holds, as it does today` in `scripts/runnable-ref/note-read-sites.test.ts` failed in scratch ci run 51609233501. It passed in the other eight full Windows legs read since 53c338c1, the closing run included.

- note.js took two sibling temporary folders for the same folder. It compares them by a file id that is read as a plain number, and a Windows file id can be too long for that.
- That cause is read from the code, not measured: `UNKNOWN - verify`.
- The release gate needs this leg, so the red can stop a release.
- Nothing was fixed, because this plan writes evidence only. deferred-items.md ("Plan 50-20") has the reading and a candidate fix.

**Two items wait for a typed name.** The human's reply held none, so both are open. They block no task, and no setting needs a change.

1. The six skip-census tags: `install/installer-prune.test.ts:494`, `install/ledger.test.ts:646` and `:760`, `scripts/frontmatter.test.ts:11233`, `scripts/runnable-ref/state-check.test.ts:996` and `:1015`.
2. The waiver of WINDOWS.md row 321 (W50-T246).

**The doubtful run-bounded residual** of plan 50-18 (an outside stop on Windows) stays open in deferred-items.md.

**Not observed:** that a hung test leg is ended after 240 minutes. `UNKNOWN - verify`.

## After the verifier returns passed

Copied from the plan; none of it was done here.

1. **Execute-phase orchestrator.** Runs code review and the phase verifier. Before the review step rewrites 50-REVIEW-DISPOSITION.md, copy that file to `.tmp-build/w50/`; afterwards compare, and put back by hand any recorded decision that was lost, because a new review can reuse the finding ids. If a hook starts /gsd-secure-phase before the verifier has answered, T-50-36 stays open in that pass.
2. **Only on `status: passed`, execute-phase orchestrator:** in REQUIREMENTS.md set `- [x] **WIN-01**`, and its row to `| WIN-01 | Phase 50 | Complete (ci 51636620020, plan 50-20) |`.
3. **/gsd-secure-phase 50:** T-50-36 to `closed` with the run id; register rows T-50-49 to T-50-61 from the threat models of plans 50-17 to 50-20; `threats_open: 0`; the sign-off lines; `status: verified`; Approval; an audit row.
4. **/gsd-validate-phase 50:** WIN-01 "never hidden" from PARTIAL to covered; `nyquist_compliant: true`; its sign-off line; Approval; an audit table.
5. **Execute-phase orchestrator:** completes the phase in ROADMAP.md and STATE.md.
6. **If the verifier returns gaps or human_needed:** none of steps 2 to 5 happens. The next gap round is round 3 of at most 4.

## Decisions Made

As in the frontmatter.

## Deviations from Plan

**1. The scratch ci runs were read too.** The plan asks what the DEBOUNCE case did in the runs since the fix, so every full Windows leg since 53c338c1 was read. That is how the intermittent red was found. It is recorded in 50-TRIAGE.md (Decisions) and deferred-items.md. It has no ledger row, because the plan allows only row 274 and one new row to change.

**2. 50-VALIDATION.md also changed in Task 3.** Map row 50-20-03 was `pending` in the Task 2 commit and was set to green after Task 3's checks had passed.

**Total deviations:** 2 of form, no code changed. **Impact:** none on scope.

## Issues Encountered

None in the plan's own work.

## User Setup Required

None.

## Next Phase Readiness

Ready for code review and the phase verifier. This plan's commits are local; only `.planning/` files differ from the head of the closing run.

---
*Phase: 50-windows-ci-green*
*Completed: 2026-12-24*

## Self-Check: PASSED

The files named above exist, and both task commits are ancestors of HEAD.
