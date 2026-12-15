---
phase: 45-traceability-build-requests-and-architecture-as-input
reviewed: 2026-11-26T22:02:40Z
depth: standard
files_reviewed: 10
files_reviewed_list:
  - agent-factory/contracts/build-request.md
  - agent-factory/workflows/00-bootstrap-greenfield.md
  - agent-factory/workflows/20-upstream-sources.md
  - docs/audit/29-style-dispositions/45-15.md
  - docs/audit/29-style-dispositions/45-16.md
  - hooks/hook-entry.js
  - hooks/hook-entry.ts
  - scripts/checkpoints.js
  - scripts/checkpoints.ts
  - scripts/flow-guidance-text.test.ts
findings:
  critical: 0
  warning: 3
  info: 2
  total: 5
status: issues_found
---

# Phase 45: Code Review Report

**Reviewed:** 2026-11-26T22:02:40Z
**Depth:** standard
**Files Reviewed:** 10
**Status:** issues_found

## Summary

This is an incremental review of plans 45-15 and 45-16 (`git diff 13d8c3e6..HEAD`). They fix review findings WR-06 and WR-07.

**The mechanical parts are sound.** I checked these points directly:
- `sha256sum scripts/checkpoints.js` equals the new `DECIDER_MANIFEST` entry in both `hooks/hook-entry.ts` and `hooks/hook-entry.js`. The old hash appears nowhere outside `.planning/`.
- The `WORKFLOW_STOP_BULLET_COUNT` comment and value (58 -> 59) are the same in `checkpoints.ts` and `checkpoints.js`.
- `flow-guidance-text.test.ts` and `checkpoints.test.ts` pass (321 tests). The live stop corpus derives 59.
- The line numbers and row counts in `docs/audit/29-style-dispositions/45-15.md` (13 rows: 12 + 1) and `45-16.md` (5 rows: 3 + 2) match the current Workflow 00 and Workflow 20.
- No kit file outside the tests still holds the replaced wording ("Workflow 20 says what happens instead", "records only which source", "says so in `## Question` (step 4)"). No role file restates the withdrawal rule.

**WR-06 is resolved, with one new gap.** All five failure points that WR-06 named are closed:
- The bootstrap request is filed at Workflow 00 step 6, on a ticket that exists, so `## Blocks` has legal content.
- The conflicting item is left `UNKNOWN - verify` and not filled from `default_stack`.
- Workflow 00 has an untagged floor stop before step 7.
- The provenance bullet no longer limits the Mapper to provenance.
- The Mapper's finding reaches the Architect through the Orchestrator.

What the fix does not say is what happens to the `UNKNOWN - verify` stack item after the human lifts the stop (WR-10). A small ambiguity also remains about who records the observation (IN-13).

**WR-07 is resolved.**
- On the merge path, step 3 now writes the `## Question` mark in the same `edited` line.
- On the edit path, the contract's Lifecycle forbids an edit that removes either mark.
- Step 13 also keys the reservation on a human-stop bullet in a ticket listed in `## Blocks`. Only a named human's word removes that bullet.
- Because the human-stop bullet names no request, the reservation over-reaches: a request that shares a held ticket is reserved too. This fails closed, the plan records it as intended, and the human-word stop condition (Workflow 20 line 110) covers it. It is not a finding.
- The new Lifecycle rule is prose-tier, and the contract does not say so (IN-14).

**Earlier findings in the changed text.**
- WR-04 still applies to the rewritten step 1, and the fix makes it worse. It is listed below under its original ID.
- WR-08 is unchanged, but step 13 now depends on the human-stop bullet it is about. It is listed below under its original ID.

The other open findings (WR-01, WR-02, WR-05, WR-09, IN-01 to IN-03, IN-05 to IN-12) are in text these plans did not touch. Some only moved by a line, for example WR-02's step 4 is now line 89 and WR-09's step 12 is now line 97. They stay as recorded in `45-REVIEW-DISPOSITION.md`.

## Warnings

### WR-10: Nothing resolves the `UNKNOWN - verify` stack item after the human lifts the bootstrap stop

**File:** `agent-factory/workflows/00-bootstrap-greenfield.md:27, 34, 50, 53`; `agent-factory/workflows/20-upstream-sources.md:77-79`; `agent-factory/roles/greenfield-mapper.md:24, 40`
**Issue:** Step 1 says "Leave the conflicting decision's stack item `UNKNOWN - verify`, not filled from `default_stack`." The rule has no end condition, and the fix gives the item no owner and no step after the stop:
- Workflow 20 line 77 lets the human choose to carry the request upstream, or to withdraw it "and the work re-planned without the conflicting decision". Line 79 then has Workflow 00 resume at step 7 once the stop lifts. Steps 7 to 11 never mention the item. Step 8 ("Set the structure", Architect/Design) has no instruction for an `UNKNOWN - verify` stack item. The Done condition (line 53) checks only that the `AGENTS.md` command slots stay `UNKNOWN - verify`. It says nothing about the stack.
- After a withdrawal, the unconditional "not filled from `default_stack`" still forbids the obvious fill. No sentence says who picks the item instead, or how the choice is recorded. Workflow 20 step 12 re-plans tickets per Workflow 03, but `greenfield-plan.md` is not a ticket.
- The prohibition names only `default_stack`. The Greenfield Mapper role says "Choose a boring stack" (Responsibility 2) and "use the config or user choice, or a boring stack" (Hard limits). Step 2 then has the Mapper draft `greenfield-plan.md`. A Mapper can fill the item at step 2 with its own boring choice, which is not `default_stack`, before any human decides. Plan 45-15 has a must-have ("MUST NOT let bootstrap fill ... or set structure on ... before a named human lifts the stop") that covers any fill, but the shipped text forbids only one source of fill.

So the bootstrap can finish "done" with a stack item that is still unknown and has no named owner. Or step 8 fills the item by guess.
**Fix:** Bound the rule, and give the item an owner after the lift. In Workflow 00 step 1:
> Leave the conflicting decision's stack item `UNKNOWN - verify`. Nothing fills it before a named human lifts the stop (Workflow 20).

In Workflow 20 line 79 (or Workflow 00 step 8), add:
> Once the stop lifts, the Architect fills the item as the named human decided: from the answered upstream decision, or, when the request was withdrawn, from the human's choice or `default_stack`. It records an ADR naming the human. Until then, step 8 sets no structure that depends on the item.

Add to the Workflow 00 Done condition: "No stack item is `UNKNOWN - verify` unless a filed build request names it."

### WR-04: Workflow 00 step 1 writes into `greenfield-plan.md` before step 2 drafts that file (carried forward, still applies to the changed text)

**File:** `agent-factory/workflows/00-bootstrap-greenfield.md:27-28`
**Issue:** Plan 45-15 rewrote step 1 and left WR-04 alone on purpose ("the human did not rule WR-04"). The rewrite makes it worse. Step 1 now writes two things into `memory-bank/greenfield-plan.md`: the provenance lines, and the conflicting item left at `UNKNOWN - verify`. Step 2 then "Draft[s] `memory-bank/greenfield-plan.md` from the raw idea". If step 2 drafts from the raw idea, it overwrites the `UNKNOWN - verify` marker that the floor path depends on, or fills it again (see WR-10). That marker is the only record in the plan that the item is held.
**Fix:** As before, move the recording into step 2: "Draft `memory-bank/greenfield-plan.md` from the raw idea and the stack from step 1 (Greenfield Mapper). Name the source and pin that gave each upstream stack item, and keep each floor-conflicting item `UNKNOWN - verify`."

### WR-08: Lifting a deviation's human-stop bullet leaves no record, unlike a floor conflict's (carried forward, now load-bearing for step 13)

**File:** `agent-factory/workflows/20-upstream-sources.md:67, 78, 97, 98, 114, 120`
**Issue:** The text WR-08 cites has not changed:
- The floor path has BA/PM record a `decision` note when it lifts the stop (line 78).
- The deviation path (line 67) and `## Board moves` (line 114) name no record.

Plan 45-16 now keys step 13's reservation on the human-stop bullet (line 98). Once BA/PM removes a deviation's bullet on a claimed human word, nothing in the files shows a human gave that word. The request then loses one of its two reservation marks without a trace. For a deviation request filed or merged before 45-16 added the `## Question` mark to the merge path, it loses its only mark. The Done condition at line 120, "Every withdrawal of a carried, deviation or floor-conflict request names a human", is then harder to check than before.
**Fix:** As recorded for WR-08: state the lift once in `## Board moves`, for both kinds. "BA/PM removes a human-stop bullet only on a named human's word, and records a `decision` note per Workflow 16 that names the human and the ticket."

## Info

### IN-13: The floor path's first sentence still tells the Greenfield Mapper to record the observation

**File:** `agent-factory/workflows/20-upstream-sources.md:65, 73`
**Issue:** Line 73 opens: "The role that finds the conflict records a `Build-request:` observation naming the decision and the floor." At bootstrap, the Greenfield Mapper is the role that finds the conflict. The second sentence then routes "one the Greenfield Mapper reports" to the Architect, "who records it". Line 65 now sends the Mapper to this text ("reports a floor conflict as below"), and the first thing "below" says is that the finder records. The 45-15 disposition says plainly that "the Mapper records no observation". The text does not say so, so a Mapper can record one and the Architect a second. BA/PM then merges them by judgment (step 3). The harm is low, but this is the same contradiction WR-06 named in its third point, only narrowed.
**Fix:** Make the exception explicit: "The role that finds the conflict records a `Build-request:` observation naming the decision and the floor. The Orchestrator and the Greenfield Mapper record none: the Orchestrator routes a conflict it finds, or one the Mapper reports, to the Architect, who records it."

### IN-14: The new Lifecycle rule is prose-tier, but the contract does not say so

**File:** `agent-factory/contracts/build-request.md:12-14, 102-104, 122-123`
**Issue:** The contract opens with "One grammar, `scripts/build-request-model.ts`, decides every form below." The new Lifecycle bullet says: "An edit never removes a deviation or floor-conflict statement from `## Question`. It never removes from `## Blocks` a ticket that holds a human-stop bullet." No program can check either half:
- History stores `<what changed>` as free text and never the earlier `## Question`.
- The grammar does not read tickets.

The contract does name its other prose-tier rule, `human:<name>` (lines 102-104), together with its real check: "The git host and review remain the checks". The new rule gets no such note, so a reader can believe the validator or state-check enforces it.
**Fix:** Append to the bullet: "This is a prose-tier rule. No program checks it; review of the file's git history is the check."

---

_Reviewed: 2026-11-26T22:02:40Z_
_Reviewer: Claude (gsd-code-reviewer)_
_Depth: standard_
