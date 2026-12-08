## Deferred Items

- check-foundation-guards.test.ts NON_TEST_MODULE_COUNT pin is 131; the tree has 132 since plan 47.1-01 added install/delivery.ts
  status: fixed
  **Found during:** plan 47.1-02, Task 2 (targeted run of scripts/check-foundation-guards.test.ts)
  **Status: FIXED in 46a08d67 (orchestrator, post-wave 1): pin re-derived and moved to 132.**
  **What:** six LANG-07 cases fail with "expected 132 to be 131" (the OWNER set, the CONSUMER set, the tree-wide module set, floor item 1, the floor live counts, the frontmatter parser's name). The same six fail at ad8fe6ef, the commit plan 47.1-02 started from, in a clean worktree, so plan 47.1-02 did not cause them.
  **Fix:** re-derive the count (`git ls-files '*.ts'` minus `.test.ts` and `.d.ts`) and move the pin 131 -> 132 with a recorded line naming plan 47.1-01 and install/delivery.ts, in the style of the 130 -> 131 record at scripts/check-foundation-guards.test.ts:2588.
- Old Safety text outside plan 47.1-02's files: `.claude-plugin/plugin.json` and `docs/dogfood-human-runbook.md` still say "humans always hold merge and deploy"
  status: open
  **What:** plan 47.1-11 owns `.claude-plugin/plugin.json` (claim C-28-038). No 47.1 plan names `docs/dogfood-human-runbook.md` (line 65: "These constraints uphold V14: humans always hold merge and deploy."); plan 47.1-12's shipped-text guard will report it if the file is in the packed set. Listed so that is not a surprise.
