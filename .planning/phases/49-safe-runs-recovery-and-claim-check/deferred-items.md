# Phase 49 deferred items

Found while running plan 49-07. Both tests also fail at `a355da8d`, the commit before that plan, so they were left alone.

| Test | Failure | Where it came from | Status |
|------|---------|--------------------|--------|
| `install/mode-census.test.ts` (b), the scanned set is every scripts test | `SCRIPTS_TEST_FILE_COUNT` is 94 and the set has 96 files | Plans 49-01 and 49-04 each added two test files under `scripts/` (edffcde8, 5ae1bf1a). Read the new files for chmod calls and mode reads, then re-count | closed by plan 49-08 (f6637291): re-counted by listing `scripts/` (96); bounded-run-model.test.ts and recover-model.test.ts have no chmod call and read no `.mode` |
| `install/host-tools-prose.test.ts`, TypeScript arm | Four host counts in prose: `install/host-tools.ts:324`, `scripts/flow-guidance-text.test.ts:736`, `scripts/host-subagents.test.ts:692` and `:705` | Plans 49-02 (5af38e35) and 49-03 (cfdce223). Reword each without a count | closed by plan 49-08 (f6637291): each reworded without a count, with its compiled copy in host-tools.js |
| GATE-01: eight version-skew cases of `scripts/runnable-ref/upstream.test.ts` (found by the full run of cfc80661 on 2026-12-17) | The constant REMEDY spelled out six program names, and upstream.js rightly prints eight | Plans 49-01 and 49-04 added run-bounded.js and recover.js to the built-together set; the literal list in the test went stale. `state-check.test.ts` held the same literal and a four-name SIBLING_NAMES | closed by plan 49-08 (38341b69): both tests read the set from the stamped programs on disk through `stampedPrograms` and `builtTogetherRemedy` in `scripts/fault-inject.test-support.ts` |
