# Phase 49 deferred items

Found while running plan 49-07. Both tests also fail at `a355da8d`, the commit before that plan, so they were left alone.

| Test | Failure | Where it came from | Status |
|------|---------|--------------------|--------|
| `install/mode-census.test.ts` (b), the scanned set is every scripts test | `SCRIPTS_TEST_FILE_COUNT` is 94 and the set has 96 files | Plans 49-01 and 49-04 each added two test files under `scripts/` (edffcde8, 5ae1bf1a). Read the new files for chmod calls and mode reads, then re-count | closed by plan 49-08 (f6637291): re-counted by listing `scripts/` (96); bounded-run-model.test.ts and recover-model.test.ts have no chmod call and read no `.mode` |
| `install/host-tools-prose.test.ts`, TypeScript arm | Four host counts in prose: `install/host-tools.ts:324`, `scripts/flow-guidance-text.test.ts:736`, `scripts/host-subagents.test.ts:692` and `:705` | Plans 49-02 (5af38e35) and 49-03 (cfdce223). Reword each without a count | closed by plan 49-08 (f6637291): each reworded without a count, with its compiled copy in host-tools.js |
| GATE-01: eight version-skew cases of `scripts/runnable-ref/upstream.test.ts` (found by the full run of cfc80661 on 2026-12-17) | The constant REMEDY spelled out six program names, and upstream.js rightly prints eight | Plans 49-01 and 49-04 added run-bounded.js and recover.js to the built-together set; the literal list in the test went stale. `state-check.test.ts` held the same literal and a four-name SIBLING_NAMES | closed by plan 49-08 (38341b69): both tests read the set from the stamped programs on disk through `stampedPrograms` and `builtTogetherRemedy` in `scripts/fault-inject.test-support.ts` |
| GATE-02: `scripts/uat-gate-exit-contract.test.ts`, "NO test module spawns mkfifo itself, and the ONE spawn in the tree is the corpus constructor" (found by the full run of b774bac7 on 2026-12-18, plan 49-17) | The census found `scripts/runnable-ref/run-bounded.test.ts:650` spawning mkfifo itself | Plan 49-15 (30832be8) added a FIFO for the control-character case outside the corpus constructor. It did not fail at cfc80661, which predates that commit | closed by plan 49-17 (b9d50f3e): the case stages its FIFO through `stageShapeOrSkip("FIFO", ...)`; the full run of b9d50f3e passed 16549 tests with 0 failed |

## Phase close (D-35, 2026-12-19)

Phase 49 is closed by decision after four gap-closure rounds; no fifth round. Plan 49-25 was not run. The round-5 review's CR-01, WR-01 to WR-06 and IN-01 to IN-04 stay open in substance and are carried to backlog Phase 999.19 (49-REVIEW-DISPOSITION.md, all `deferred`, open 0). No acceptance is recorded in anyone's name.
