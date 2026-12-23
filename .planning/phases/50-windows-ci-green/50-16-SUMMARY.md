---
phase: 50-windows-ci-green
plan: 16
subsystem: testing
tags: [windows, ci, green-run, hidden-pass, census, triage, security-register, nyquist, broken-windows-ledger]
status: complete

requires:
  - phase: 50-15
    provides: "the silent-skip census with no open list, and the last install/ sites reported skipped"
  - phase: 50-13
    provides: "the --log check of 50-probe-report.mjs, and W50-T246 for the record-truth L1 pointer cases"
provides:
  - "the closing ci push run on main, 51307278980 at 8a4681f5: both test legs success, 820 Windows-only skips each with a triage line, 0 printed skip rows without a W50 id, the census passed on both legs"
  - "50-SECURITY.md: T-50-33 and T-50-36 closed, T-50-39 to T-50-48 added, threats_open 0"
  - "50-VALIDATION.md: map rows 50-13-01 to 50-16-03, nyquist_compliant true"
  - "REQUIREMENTS.md: WIN-01 complete; WINDOWS.md row 321 waived on W50-T246"
  - "no win/50-* branch on origin"
affects: [50-verification, 50-secure-phase, windows-ci, release]

actuals:
  tokens: 21590   # chars/4 over the changed lines, 8a4681f5..5615291e (86360 bytes)
  tasks: 3
  commits: 2      # measured: git rev-list --count
plan_head_before: 8a4681f55c79468d0e6d0567499786d41796655f
plan_head_after: 5615291e9e13f406b1eba9416f7bc36e3d430640

tech-stack:
  added: []
  patterns:
    - "a phase record changes only after the evidence checks exit 0 on the named run's own reports and logs"

key-files:
  created:
    - .planning/phases/50-windows-ci-green/50-16-SUMMARY.md
  modified:
    - .planning/phases/50-windows-ci-green/50-TRIAGE.md
    - .planning/phases/50-windows-ci-green/50-SECURITY.md
    - .planning/phases/50-windows-ci-green/50-VALIDATION.md
    - .planning/phases/50-windows-ci-green/deferred-items.md
    - .planning/REQUIREMENTS.md
    - .planning/WINDOWS.md

key-decisions:
  - "The closing run is ci 51307278980 at 8a4681f5, the first main run with plans 50-13 to 50-15 and the W50-T261 fix; the green run 51275388867 is not counted because it lacks that fix"
  - "CHANGELOG.md is unchanged: every file changed since 7b42e75f outside .planning/ is a test file or test support"
  - "Ledger row 321 is waived, not fixed: Windows cannot store the mode change the case needs (W50-T246)"

patterns-established:
  - "One green run is not recorded as proof that an intermittent failure is gone; the record names the measured cause beside the run"

requirements-completed: [WIN-01, WIN-02, WIN-03, WIN-05]

coverage:
  - id: D1
    description: "A ci push run on main that holds plans 50-13 to 50-15 concluded success on both test legs"
    requirement: WIN-01
    verification:
      - kind: other
        ref: "gh run view 51307278980 --json jobs: test (windows-latest) job 158497065200 success, test (ubuntu-latest) job 158497065809 success; head 8a4681f5 == origin/main"
        status: pass
    human_judgment: false
  - id: D2
    description: "In that run no Windows-only skip lacks a triage line and no Windows-only printed skip row lacks a W50 id"
    requirement: WIN-01
    verification:
      - kind: other
        ref: "50-probe-report.mjs --skipped-not-in --triage (exit 0, 820 skips); --log --log-not-in --triage (exit 0, 97 Windows-only rows, 0 without an id)"
        status: pass
    human_judgment: false
  - id: D3
    description: "The silent-skip census passed on both legs"
    requirement: WIN-01
    verification:
      - kind: unit
        ref: "scripts/check-platform-shapes.test.ts#every scanned test file is free of an untagged silent-skip site"
        status: pass
    human_judgment: false
  - id: D4
    description: "Ledger row 321 is waived on W50-T246, and six return sites stay tagged as partial or asserted arms"
    requirement: WIN-05
    verification:
      - kind: other
        ref: "gsd-tools windows status: 321 waived with its W50 id; the backup diff shows only row 321, the counts and last_updated"
        status: pass
    human_judgment: true
    rationale: "The plan's human-check: a named human reads the six tags with the reading behind each, and the waive reason. No one has done this yet"
  - id: D5
    description: "No win/50-* branch is left on origin, and windows-probe.yml stays"
    verification:
      - kind: other
        ref: "test -z \"$(git ls-remote --heads origin 'win/50-*')\" && test -f .github/workflows/windows-probe.yml (exit 0)"
        status: pass
    human_judgment: false

duration: 5 min
completed: 2026-12-23
---

# Phase 50 Plan 16: WIN-01 closed on a main run that hides no pass Summary

**The ci push run 51307278980 on `main` (8a4681f5) is green on both legs: Windows 15835 passed, 0 failed, 821 skipped; Ubuntu 16655 passed, 0 failed, 1 skipped. On its own reports and logs, each of the 820 Windows-only skips has a triage line and no printed skip row lacks a W50 id. T-50-33 and T-50-36 are closed, WIN-01 is complete, ledger row 321 is waived, and no scratch branch is left.**

## Performance

- **Duration:** about 5 min of executor time, after the push and the run
- **Started:** 2026-12-23T13:06:37Z
- **Last task commit:** 2026-12-23, before 13:11:01Z
- **Tasks:** 3 of 3 (Task 1 was the human's push)
- **Files modified:** 6, plus this summary

## Accomplishments

### Task 1: the closing run

HEAD and origin/main were both 8a4681f5 before the first commit. A named human pushed `main` three times since plan 50-15. Read from GitHub:

| ci run | Head | Windows leg | Meaning |
|---|---|---|---|
| 51183474051 | 6171e7e6 | failure, job 158083718078 | the DEBOUNCE case of scripts/board-watch-live.test.ts failed with EPERM, a recurrence of ledger row 274 |
| 51275388867 | 1cd9b3df | success, job 158389882930 | green without the fix, so not the closing run |
| **51307278980** | 8a4681f5 | success, job **158497065200** | the first run with the fix; the closing run |

`test (ubuntu-latest)` of the closing run is job **158497065809**, success. All 7 jobs succeeded.

**Work between the plans.** Two commits belong to no plan: `53c338c1` makes the test's `atomicEdit` use the product's `atomicWrite`, and `8a4681f5` adds row W50-T261 and corrects the 274 reconciliation row. The orchestrator made both.

### Task 2: the records

- **50-TRIAGE.md.** The header names the closing run. Rows W50-T246 to W50-T260 carry its counts. `## Windows-only skips by name` is rewritten from its reports: the 777 lines of plan 50-12 plus the 43 that plans 50-13 to 50-15 added. All 43 were counted passed in run 51058299991.
- **W50-T261.** The DEBOUNCE case passed by name in the closing run (6 passed, 0 failed, 0 skipped in the file). The failure is intermittent, so the row does not say it is gone. The evidence is the cause measured in probe 51275851995 plus this run.
- **50-SECURITY.md.** T-50-33 and T-50-36 are closed, T-50-39 to T-50-48 are added, and `threats_open` is 0. The audit row says it is an executor close-out, not a security audit. `status` and Approval are unchanged.
- **50-VALIDATION.md.** Eleven map rows are added, the PARTIAL manual row is replaced, and `nyquist_compliant` is true.
- **REQUIREMENTS.md** has WIN-01 ticked and Complete. **deferred-items.md** has two closing lines.
- **CHANGELOG.md is untouched.** The change since 7b42e75f is test-only.

### Task 3: the ledger and the branches

- **Row 321 is waived** with W50-T246, the run id and the Windows job id. Counts went from open 232, waived 30 to open 231, waived 31. The reconciliation table has it in class (c).
- **`win/50-hidden`** (60acc414) is deleted from origin. It was the only name `git ls-remote --heads origin 'win/50-*'` printed. `.github/workflows/windows-probe.yml` stays.

## Verification

| Check | Exit | Summary line |
|---|---|---|
| `--skipped-not-in ... --triage` | 0 | 820 test(s) skipped here and not in the Ubuntu report |
| `--log ... --log-not-in ... --triage` | 0 | 100 printed skip row(s); 97 Windows-only; 0 without a W50 id |
| `--require-pass` the census case, both legs | 0 | check-platform-shapes: Windows 37 passed, 1 skipped; Ubuntu 38 passed |
| `50-derive-baseline.mjs --verify-triage` | 0 | 261 triage rows; 48 union files checked |
| package, lockfile and role diff since 7b42e75f | 0 | no output |
| 50-SECURITY.md register check | 0 | no output |
| nyquist and WIN-01 check | 0 | no output |
| `windows status`: row 321 waived with a W50 id | 0 | no output |
| `windows status --pick ok` | 0 | `true` |
| no `win/50-*` branch, probe workflow present | 0 | no output |

No test was run locally. The plan reads reports.

**In the same Windows report, by name:** the 45-06 graft case, the time-limit case and the tree-kill case of run-bounded passed (WIN-03, WIN-04).

## Task Commits

1. **Task 1: the human's push and the run.** No commit of its own; the records are in Task 2.
2. **Task 2: the records** - `63fadb46` (docs)
3. **Task 3: row 321 and the scratch branch** - `5615291e` (docs)

## Open for a named human

Nobody has done the plan's human-check yet. It covers the six `skip-census` tags and the row 321 waive reason.

| Tag | Kind | Reached on Windows in this run | What the case asserts before the return | What the case's title also names but Windows does not run |
|---|---|---|---|---|
| install/installer-prune.test.ts:494 | partial-arm | yes | the hand-made null record: the backup is left and named | "a backup install could not read in full" |
| install/ledger.test.ts:646 | partial-arm | yes | absent, ok, unbound, four malformed records, a link and a directory | "a FIFO" |
| install/ledger.test.ts:760 | partial-arm | yes | a file, a tree, a link, nothing there, a link on the way, and a hard link where `ln` made one | "a FIFO" |
| scripts/frontmatter.test.ts:11233 | partial-arm | no, Ruby is present | the absent-interpreter skip path, which is the title | nothing |
| scripts/runnable-ref/state-check.test.ts:996 | partial-arm | no, the tag is present | this state-check's exit and budget line | n/a |
| scripts/runnable-ref/state-check.test.ts:1015 | asserted-arm | yes (Windows only) | this state-check's exit and budget line, then the v3.0.0 runnable's exit 2 and its could-not-run line | the v3.0.0 runnable prints `No findings.`; on Windows the case asserts that it stops instead |

The four cases reached on Windows are counted `passed` there, although the part in the last column did not run. The first three print a row with a W50 id for it. The fourth prints nothing on that arm; its reason is in the comment above it and in row W50-T176.

**The waive reason, as recorded:** "Phase 50 (plan 50-16): no longer applies as an open cause. Diagnosed in phase 50 as W50-T246 (platform): Windows keeps only the read-only attribute of a file, so the measured capability 'POSIX permission bits beyond read-only' is absent and no writable mode change can be stored; the cases are reported skipped by name in ci run 51307278980 on main (head 8a4681f5; test (windows-latest) job 158497065200)."

## Decisions Made

As in the frontmatter.

## Deviations from Plan

No auto-fix was needed. Three points of order and fact:

- **The Task 3 actions ran before the Task 2 commit.** The evidence checks had passed. T-50-47, T-50-48 and map row 50-16-03 describe the waive and the branch deletion, so both were done and checked before a record called them closed. Each commit still holds its own task's files.
- **`ci.yml` has no job named `gate`.** The plan asks for the gate job's conclusion. The run's seven jobs are the two test legs and five `packed-install` jobs, all success. The release gate is in `release.yml` and runs on a tag push, so no run of it is claimed.
- **`last_updated` changed in WINDOWS.md** beside row 321 and the counts. The ledger tool writes it.

## Issues Encountered

- **Ledger row 274 reads as settled, and its history says otherwise.** It is `fixed`, resolved 2026-12-22T15:43:52Z, before the EPERM came back in ci 51183474051 and before the fix 53c338c1. Its text still says which handle held board.md is `UNKNOWN - verify`. The dispatch said not to change it, so it is unchanged; W50-T261 has the full account.
- **The Approval line of 50-SECURITY.md** still says `pending (blocked on T-50-33 and T-50-36)`. The plan leaves it to /gsd-secure-phase.
- **The census has stated limits.** It does not catch a bare return with no printed row and no platform condition, or a print through an alias.

## Known Stubs

None.

## User Setup Required

None.

## Next Phase Readiness

- Phase 50 is ready for verification, with the human-check above still open.
- /gsd-secure-phase sets the status and Approval of 50-SECURITY.md.
- The two commits of this plan and the metadata commit are local. `main` is pushed by the named human.

## Self-Check: PASSED

The seven files named above exist, and 63fadb46 and 5615291e are ancestors of HEAD. Measured commits since 8a4681f5: 2. The verify commands in the table were re-run before the last task commit.

---
*Phase: 50-windows-ci-green*
*Completed: 2026-12-23*
