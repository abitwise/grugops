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
- install/README.md §5(c) still says "a named human performs the merge and the production deploy (workflow 12)"
  status: resolved
  **Resolved:** plan 47.1-06, Task 2 (commit 90b571ac): §5(c) now says the roles land a change only as `delivery` allows, that the default (`delivery.merger: human`) keeps the stop at a pull request and a named human merge, and that a named human always performs the production deploy (workflow 12).
  **Found during:** plan 47.1-03, Task 3 (§5 and §5(b) were in scope; §5(c) was not)
  **What:** with `delivery.merger: agent` an agent performs the merge, so the §5(c) sentence is true only of the default. It describes the roles' prose; the plan that rewrites the Orchestrator and Release Manager merge text (47.1-04 or 47.1-08) is the natural owner. No 47.1 plan names this sentence.
- docs/audit/28-claim-registry.md annotation (plan 43.1-08) quotes the old §5 opening sentence of install/README.md
  status: resolved
  **Resolved:** plan 47.1-05, Task 2 (commit 6da9736e) added a dated line after that annotation saying the quoted sentence is history and plan 47.1-03 replaced it with the D-15 text.
  **Found during:** plan 47.1-03, Task 3
  **What:** the annotation near line 1780 quotes "The hard rule never changes: grugops never merges a protected branch and never deploys to production without named human confirmation." as the unregistered §5 opening. Plan 47.1-03 replaced that sentence with the D-15 text. The quote is a dated record (the sentence is not anchored, and check-claim-anchors passes), so it is not wrong as history, but a reader may take it as current. Plans 47.1-05 and 47.1-12 edit this file; either can add a dated line.
- The Orchestrator's lean close still requires "a human merged the PR" (agent-factory/roles/orchestrator.md:68) and its `## Stop when` hold item says "no human merge or no named human's sign-off" (pinned in scripts/tier-kit-text.test.ts:2644)
  status: open
  **Found during:** plan 47.1-07 hand-off, re-checked in plan 47.1-08
  **What:** plan 47.1-07 named this role text for plan 47.1-08, but plan 47.1-08's files are Workflows 00, 01 and 17 only, and it does not touch agent-factory/roles/orchestrator.md. Under `delivery.merger: agent` or `flow: local-main` there is no human merge, so the lean close as written would hold the ticket in `In UAT`. The owner is the plan that edits the Orchestrator role text (or the phase verifier's gap list).
