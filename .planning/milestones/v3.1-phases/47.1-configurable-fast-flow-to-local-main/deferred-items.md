## Deferred Items

- check-foundation-guards.test.ts NON_TEST_MODULE_COUNT pin is 131; the tree has 132 since plan 47.1-01 added install/delivery.ts
  status: acknowledged
  **Status before the v3.1 close acknowledgement:** fixed
  **Found during:** plan 47.1-02, Task 2 (targeted run of scripts/check-foundation-guards.test.ts)
  **Status: FIXED in 46a08d67 (orchestrator, post-wave 1): pin re-derived and moved to 132.**
  **What:** six LANG-07 cases fail with "expected 132 to be 131" (the OWNER set, the CONSUMER set, the tree-wide module set, floor item 1, the floor live counts, the frontmatter parser's name). The same six fail at ad8fe6ef, the commit plan 47.1-02 started from, in a clean worktree, so plan 47.1-02 did not cause them.
  **Fix:** re-derive the count (`git ls-files '*.ts'` minus `.test.ts` and `.d.ts`) and move the pin 131 -> 132 with a recorded line naming plan 47.1-01 and install/delivery.ts, in the style of the 130 -> 131 record at scripts/check-foundation-guards.test.ts:2588.
- Old Safety text outside plan 47.1-02's files: `.claude-plugin/plugin.json` and `docs/dogfood-human-runbook.md` still say "humans always hold merge and deploy"
  status: acknowledged
  **Status before the v3.1 close acknowledgement:** owned by ruling
  **Owned by the plan 47.1-13 ruling (accepted by Olger, 2026-12-09):** `docs/dogfood-human-runbook.md:65` is residual R-17 in 47.1-13-RED-TEAM.md, ruled fix now; the gap-closure plan from `/gsd-plan-phase 47.1 --gaps` owns it.
  **Partly resolved:** plan 47.1-11, Task 2 (commit a0cbe645): the `.claude-plugin/plugin.json` description now ends "a named human chooses how work lands and confirms every production deploy.", with C-28-038 moved in the same commit. `docs/dogfood-human-runbook.md:65` is still open; no 47.1 plan names it.
  **What:** plan 47.1-11 owns `.claude-plugin/plugin.json` (claim C-28-038). No 47.1 plan names `docs/dogfood-human-runbook.md` (line 65: "These constraints uphold V14: humans always hold merge and deploy."); plan 47.1-12's shipped-text guard will report it if the file is in the packed set. Listed so that is not a surprise.
  **Checked by plan 47.1-12 (2026-12-09):** `docs/dogfood-human-runbook.md` is not in the packed set (`package.json` `files` has `!docs/dogfood-human-runbook.md`), so the shipped-text guard in install/package-manifest.test.ts does not read it. Line 65 is still open; no 47.1 plan names the file.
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
  status: resolved
  **Resolved:** plan 47.1-10, Task 2 (commit afd277e9): the close now reads "Close only after the named human signed off acceptance, the change landed as `delivery` allows and `agent-factory/checklists/definition-of-done.md` holds." The hold item reads "- If the change has not landed or the named human has not signed off acceptance, leave the ticket in `In UAT`." `CLOSE_SENTENCE` and `HOLD_ITEM` in scripts/tier-kit-text.test.ts and their mutation cases moved with them.
  **Found during:** plan 47.1-07 hand-off, re-checked in plan 47.1-08
  **What:** plan 47.1-07 named this role text for plan 47.1-08, but plan 47.1-08's files are Workflows 00, 01 and 17 only, and it does not touch agent-factory/roles/orchestrator.md. Under `delivery.merger: agent` or `flow: local-main` there is no human merge, so the lean close as written would hold the ticket in `In UAT`. The owner is the plan that edits the Orchestrator role text (or the phase verifier's gap list).
- Two more kit sentences still say humans hold every merge: agent-factory/roles/consultant.md `## Hard limits` ("Merge and deploy remain human decisions.") and agent-factory/workflows/06-uat-pack.md `## Board moves` ("The dial governs only how the Orchestrator records the lean close, and it never removes the human merge or the named human's sign-off.")
  status: acknowledged
  **Status before the v3.1 close acknowledgement:** owned by ruling
  **Owned by the plan 47.1-13 ruling (accepted by Olger, 2026-12-09):** both sentences, the reference page docs/reference/agents/consultant.md:38 and Workflow 05 line 9 are residual R-15 in 47.1-13-RED-TEAM.md, ruled fix now; the gap-closure plan from `/gsd-plan-phase 47.1 --gaps` owns them.
  **Found during:** plan 47.1-10, Task 2 (a search of the roles for a human-merge claim after the six planned edits)
  **What:** plan 47.1-10's files are six roles; the Consultant and Workflow 06 are not among them. Under `delivery.merger: agent` or `flow: local-main` there is no human merge, so both sentences are true only of the default. The Consultant sentence carries the `human-merge-deploy` fact and is pinned at scripts/flow-guidance-text.test.ts:2283; the Workflow 06 sentence is `WF06_DIAL`, pinned in scripts/tier-kit-text.test.ts. The fix is the one plan 47.1-10 made for the Designer ("Merge and deploy remain outside your job.") and, for Workflow 06, "the landing `delivery` allows" in place of "the human merge". Each needs a disposition row with a companion (frozen `## Hard limits`; the Workflow 06 line is not frozen). The owner is the phase verifier's gap list or plan 47.1-12's shipped-text guard.
  **Checked by plan 47.1-12 (2026-12-09):** neither sentence contains one of the guard's six retired literals, so the guard passes with both in place; neither file is in plan 47.1-12's files, so both stay open for the phase verifier. A search of the packed set for `merge and deploy remain` finds consultant.md:35 and its reference page docs/reference/agents/consultant.md:38 (designer.md and its page now say `remain outside your job`, which is true).
- docs/usage.md heading `### Take a ticket to a pull request` and examples/03-ticket-to-pr.md name a pull request as the end of the ticket job
  status: acknowledged
  **Status before the v3.1 close acknowledgement:** transferred
  **Transferred by the plan 47.1-13 ruling (accepted by Olger, 2026-12-09):** residual R-16 in 47.1-13-RED-TEAM.md, transferred to Phase 48, which writes the delivery docs.
  **Found during:** plan 47.1-12, Task 2
  **What:** under `delivery.flow: local-main` no pull request is opened. Plan 47.1-12 changed only the clauses that state an unconditional stop at a pull request or an unconditional human merge (D-17), and qualified the `What lands on disk` bullet with `under the default delivery setting`; it left the heading, whose anchor other pages may link, and the example, which is not in its files. Phase 48, which writes the delivery documentation, is the natural owner.
