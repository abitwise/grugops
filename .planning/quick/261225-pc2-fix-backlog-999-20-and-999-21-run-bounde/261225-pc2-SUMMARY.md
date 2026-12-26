---
phase: quick-261225-pc2
plan: 01
subsystem: run-bounded
tags: [run-bounded, wording, windows, systemd]
status: complete
requirements-completed: [PC2-1, PC2-2]
key-files:
  created: []
  modified:
    - scripts/runnable-ref/run-bounded.ts
    - scripts/runnable-ref/run-bounded.js
    - scripts/runnable-ref/run-bounded.test.ts
    - install/install.test.ts
    - CHANGELOG.md
    - docs/usage.md
    - install/README.md
    - agent-factory/config/factory.config.md
actuals:
  tasks: 3
  commits: 3
plan_head_before: c5d36fa3
plan_head_after: b0f14384
completed: 2026-12-26
---

# Quick task 261225-pc2: run-bounded names the systemd scope, and the Windows stop sentence is limited - Summary

run-bounded says `systemd scope killed` where only its own scope was checked, and the shipped texts say what can outlive a
stop and which outside stop Windows gives no chance to catch.

| Commit | Change |
|--------|--------|
| a81257a0 | Backlog 999.21, 50-REVIEW WR-09: the words on the scope route, the recorded limits, two nested cases |
| 0ad0c650 | Backlog 999.20, 50-REVIEW WR-10: the Windows clause in the changelog, `docs/usage.md` and the header |
| b0f14384 | Added on the user's request of 2026-12-25: `install/README.md` and the `time_default_seconds` row of `factory.config.md` no longer say that run-bounded stops everything |

What run-bounded kills, checks and exits with is unchanged.

## Results (Linux, with a systemd user scope, 2026-12-26)

| Run | Result |
|-----|--------|
| Red: `run-bounded.test.ts` against the old program | 5 failed, 82 passed; the five are the scope-route wordings. The nested group case passed, as expected: its words were right before |
| Task 1: run-bounded, exit contract, flow guidance | 3 files, 568 passed, 0 skipped |
| Task 1: install case; silent-skip census | 1 passed; 16 passed (the rest filtered out by name) |
| Task 2: the three files and `install-docs` | 4 files, 647 passed, 0 skipped |
| Third change: 15 files that bind the two texts | 1597 passed, 13 skipped |
| `build`, `typecheck`, `freshness`, `freshness:runnable-embeds` after each change | pass |
| `check:build-parity`, and the 14 text gates in a clean clone of b0f14384 | pass |

The vitest runs were made before the commits, on the same content: the diff of the three commits is byte-equal to the tree
that was tested. The full suite was not run. Nothing was run on Windows or macOS. No `grugops-bounded-*` unit was left.

## Records

- The two nested cases reuse the skip ids W50-T268 (scope) and W50-T267 (group), so they have no by-name line in 50-TRIAGE.md.
- If the test process dies before it ends the nested member, systemd's 60 s limit can reach that member first and leave a
  failed unit. This was seen once in a hand trial.

## Deviations from Plan

- The executor stopped at the one-hour wait, because other projects' suites ran without a gap. The orchestrator finished
  the work with a queue that waited for a free slot before each vitest run.
- The plan left the two wider sentences alone. The user then asked for them, so they are the third commit.
