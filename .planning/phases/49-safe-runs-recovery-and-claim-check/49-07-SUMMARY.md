---
phase: 49-safe-runs-recovery-and-claim-check
plan: 07
subsystem: installer
status: complete
tags: [installer, doctor, marker, runnables, closing-notes, RECOV-04, TIDY-01, BOUND-01, RECOV-02, RECOV-03]
requires:
  - 49-01 (scripts/runnable-ref/run-bounded.js)
  - 49-04 (scripts/runnable-ref/recover.js)
  - 49-06 (the regenerated runnable set)
provides:
  - RUNNABLES and RUNNABLES_MIRROR rows tools/grugops/run-bounded.js and tools/grugops/recover.js
  - the --check FAIL for a recorded kitRoot that does not exist on this machine
  - writeMarker replaces a recorded kitRoot that does not resolve, and returns the kit root it recorded
  - the closing note that names the settings file and its field reference
affects:
  - the phase 49 post-merge gate (two census tests already failed before this plan, see deferred-items.md)
tech-stack:
  added: []
  patterns:
    - a recorded path is kept only while the file that gives it meaning can be read
    - a printed path comes from the value the run recorded, and no path is printed when none was recorded
key-files:
  created:
    - .planning/phases/49-safe-runs-recovery-and-claim-check/deferred-items.md
  modified:
    - install/install.ts
    - install/install.js
    - install/uninstall.ts
    - install/uninstall.js
    - install/README.md
    - README.md
    - agent-factory/contracts/upstream.md
    - scripts/generate-runnable-embeds.test.ts
    - install/install.test.ts
    - install/kit-route.test.ts
    - install/marker-binding.test.ts
    - install/message-references.test.ts
    - install/path-spelling-census.test.ts
    - install/uninstall-removal.test.ts
    - install/installer-special-files.test.ts
    - install/installer-user-edit.test.ts
    - install/installer-never-installed.test.ts
    - install/installer-cross-version.test.ts
    - install/ledger-provenance.test.ts
    - install/record-truth.test.ts
key-decisions:
  - "A recorded kitRoot and grugopsHome are kept as a pair, and only while <kitRoot>/roles/orchestrator.md can be read"
  - "The doctor's FAIL for a missing kitRoot says where its printed command copies the kit, because that command states the recorded kit home"
  - "The closing settings line prints the kit root the marker records, and names no path when the run recorded none"
requirements-completed: [RECOV-04, TIDY-01, BOUND-01, RECOV-02, RECOV-03]
coverage:
  - id: D1
    description: "A scripted install lays down run-bounded.js and recover.js, both run from the target, the ledger records them and uninstall removes them"
    requirement: BOUND-01
    verification:
      - kind: integration
        ref: "install/install.test.ts#bounded runner and recovery tool on a host (BOUND-01, RECOV-02, RECOV-03)"
        status: pass
    human_judgment: false
  - id: D2
    description: "--check names a recorded kitRoot that does not exist, says a re-install replaces it and prints the install command; an existing directory with no orchestrator.md keeps its earlier wording"
    requirement: RECOV-04
    verification:
      - kind: integration
        ref: "install/kit-route.test.ts#RECOV-04"
        status: pass
    human_judgment: false
  - id: D3
    description: "A re-install that wrote no kit file replaces a recorded kitRoot that does not resolve and names both paths; a live one is kept"
    requirement: RECOV-04
    verification:
      - kind: integration
        ref: "install/marker-binding.test.ts#a re-install that wrote no kit file replaces a recorded kitRoot that does not resolve (plan 49-07, RECOV-04)"
        status: pass
    human_judgment: false
  - id: D4
    description: "The closing notes name .grugops/factory.config.json and the field reference at the recorded kit root, and README step 1 says the same"
    requirement: TIDY-01
    verification:
      - kind: integration
        ref: "install/install.test.ts#the closing notes name the settings file and its field reference (TIDY-01)"
        status: pass
      - kind: integration
        ref: "install/kit-route.test.ts#case 1: a real run whose install record cannot be written"
        status: pass
    human_judgment: false
duration: 60min
completed: 2026-12-17
actuals:
  tokens: 20208
  tasks: 3
  commits: 5
plan_head_before: a355da8d516eb67f416ad290cc3c72bcc8d2a002
plan_head_after: 5eb1cf160645c707aacc898787f8796347375312
---

# Phase 49 Plan 07: Installer reach, dead kit roots and the settings note Summary

The installer now lays down `run-bounded.js` and `recover.js`, reports and replaces a recorded `kitRoot` that does not resolve on this machine, and ends by naming the settings file and its field reference.

## What was built

- **Two runnables reach hosts.** `RUNNABLES` and `RUNNABLES_MIRROR` each gained the two rows in the same order. `NOT_YET_INSTALLED` is empty again. Ten count pins moved by exactly two, each to the number the failing run printed.
- **The doctor names a missing kit root.** When nothing is at the recorded `kitRoot`, the FAIL says it does not exist on this machine, that a re-install replaces it, and prints the install command. The test is one `lstat`; nothing is read from how the path is spelled.
- **A dead kit root is not kept.** A run that writes no Claude Code kit file keeps the recorded `kitRoot` and `grugopsHome` only while `roles/orchestrator.md` under that root can be read. Otherwise it records this run's pair and prints a note with both paths. `--dry-run` says what would be recorded.
- **The settings line.** `writeMarker` returns the kit root it recorded, or null. The closing notes print `.grugops/factory.config.json` and the field reference at that root, through `printableLine`.
- **Docs.** `install/README.md` covers the two programs, the new FAIL, and why `.grugops/install.json` is best left out of git. README step 1 names the settings file.

## Tasks

| Task | Name | Commit | Type |
|------|------|--------|------|
| 1 | The two runnables reach a host and leave with uninstall (tracer) | 5a60b72f | feat |
| 2 | A recorded kitRoot that does not resolve (RED) | b6a64e76 | test |
| 2 | Name it and replace it (GREEN) | 52bdb189 | fix |
| 3 | The settings line (RED) | f346b7b5 | test |
| 3 | Closing notes and README step 1 (GREEN) | 5eb1cf16 | feat |

After Task 1 was committed, the tracer gate rebuilt and re-ran the tracer and `RUNNABLE_SET` cases only (5 passed). The full 9-file verify had passed on the same content just before the commit and was not repeated.

## TDD record

- **Task 1:** the tracer test failed first because `run-bounded.js` was not installed. It was committed together with the code.
- **Task 2 RED:** 4 failed and 4 passed. The 4 that passed are controls for behavior that already held: the wording for a directory without `orchestrator.md`, a live kit root, the `KIT=` line after a `--claude` run, and no ignore rule. They are not RED evidence.
- **Task 3 RED:** 6 of 6 failed on the missing line.
- `gsd_run check tdd-red-evidence` returned `RED_EVIDENCE_OK` for Tasks 2 and 3.

## Verification

- Task 1's 9 files: 1843 passed, 1 skipped.
- On the final code, all 54 test files in `install/` were run except `mode-census` and `host-tools-prose`, with 5 from `scripts/`, in two runs: 1133 passed and 1 skipped, then 4479 passed.
- `mode-census` and `host-tools-prose` each have one failing test. Both fail the same way at `a355da8d`, before this plan. See `deferred-items.md`.
- `npm run build`, `freshness` and `typecheck` passed.
- In a clean clone of the final commit, `check:claim-anchors`, `check:banned-claims`, `check:public-docs`, `check-foundation-guards`, `check-diff-disposition`, `check-imperative-lexicon`, `check-kit-refs` and `VALIDATE_KIT_ROOT=. node scripts/validate-agent-factory.js` passed.
- In the working tree, `check:banned-claims`, `check:public-docs` and `check-state-paths` fail only on the user's untracked `grugops-roadmap-proposal.md`. `check-state-paths` could not run in the clone, because of the `node_modules` link placed there; in the working tree that file is its only finding.
- **The full suite was not run.** The orchestrator's run constraints asked for targeted files only and replace the plan's full-suite step. Most of `scripts/` was therefore not run here.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug] The upstream contract named six programs**
- **Found during:** Task 1
- **Issue:** `agent-factory/contracts/upstream.md` quoted a message that lists the runnable set, which now has eight programs.
- **Fix:** the three places name eight.
- **Files modified:** agent-factory/contracts/upstream.md (not in the plan's list)
- **Commit:** 5a60b72f

**2. [Rule 2 - Missing critical functionality] The printed remedy would copy a kit to the dead path**
- **Found during:** Task 2
- **Issue:** the doctor's command states the recorded kit home (D-36). For a marker from another machine, running it as printed copies a kit to that path, or fails where the path cannot be made.
- **Fix:** the FAIL says where the command copies the kit, and to set its `GRUGOPS_HOME` when that is not the kit home here. The command itself is unchanged.
- **Files modified:** install/install.ts, install/README.md
- **Commit:** 52bdb189

**3. [Rule 3 - Blocking] The path-spelling census needed a fifth site**
- **Found during:** Task 2
- **Issue:** the first version compared two recorded paths with `!==`, which the census refuses.
- **Fix:** `writeMarker` uses `sameRecordedPath`, and the census names it with a dated reason.
- **Files modified:** install/install.ts, install/path-spelling-census.test.ts (not in the plan's list)
- **Commit:** 52bdb189

### Other differences

- The case for a run that records no kit root is in `install/kit-route.test.ts`, not `install/install.test.ts`, because case 1 there already stages that run.
- No claim anchor or registry row was added: `check:claim-anchors` passed with the new README sentence, so `docs/audit/28-claim-registry.md` is unchanged.

## Known limits

- After a dead kit root is replaced by a run without `--claude`, the Claude Code adapters still name the old kit. The note says so; a run with `--claude` rewrites them.
- The escape-character case is skipped on Windows, where a file name cannot hold one. Nothing in this plan was run on Windows or macOS.

## Flagged assumptions

- **A7:** `.grugops/install.json` is best left out of git. This is written as advice. The installer adds no ignore rule, and a test holds that.
- `grugopsHome` is replaced together with `kitRoot`, so the marker never names a kit home and a kit root from two different runs.

## Known Stubs

None.

## Deferred

Two census tests that earlier plans of this phase left failing are recorded in `deferred-items.md`. The post-merge gate will report them.

## Self-Check: PASSED

Every listed file exists and the five task commits are ancestors of HEAD.
