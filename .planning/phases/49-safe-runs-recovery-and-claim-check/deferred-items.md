# Phase 49 deferred items

Found while running plan 49-07. Both tests also fail at `a355da8d`, the commit before that plan, so they were left alone.

| Test | Failure | Where it came from |
|------|---------|--------------------|
| `install/mode-census.test.ts` (b), the scanned set is every scripts test | `SCRIPTS_TEST_FILE_COUNT` is 94 and the set has 96 files | Plans 49-01 and 49-04 each added two test files under `scripts/` (edffcde8, 5ae1bf1a). Read the new files for chmod calls and mode reads, then re-count |
| `install/host-tools-prose.test.ts`, TypeScript arm | Four host counts in prose: `install/host-tools.ts:324`, `scripts/flow-guidance-text.test.ts:736`, `scripts/host-subagents.test.ts:692` and `:705` | Plans 49-02 (5af38e35) and 49-03 (cfdce223). Reword each without a count |
