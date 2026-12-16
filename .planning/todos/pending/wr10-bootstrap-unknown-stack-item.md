---
title: Give the bootstrap UNKNOWN - verify stack item an owner after the floor stop lifts (WR-10, WR-04)
created: 2026-11-27
severity: low
area: agent-factory/workflows/00-bootstrap-greenfield.md, agent-factory/workflows/20-upstream-sources.md
found_during: phase 45 code review (45-REVIEW.md WR-10, WR-04); accepted as residuals in 45-UAT test 13
audit_acknowledged:
  milestone: v3.1
  at: 2026-12-15
resolves_phase: 51
---

## Why this is a todo, not a gap

Olger accepted WR-10 and WR-04 as residuals in 45-UAT test 13 ("12 pass, 13 accept, 14 accept, Olger", 2026-11-27). No rule lets anyone fill the held item with a floor-breaking choice, and a named human is present when the bootstrap stop lifts. The live bootstrap probe (45-UAT test 10) did not show the Greenfield Mapper filling the item.

## What

- **WR-10:** after a named human lifts the bootstrap floor stop, nothing in Workflow 00 or 20 says who fills the `UNKNOWN - verify` stack item or how that choice is recorded. Step 1 forbids only a `default_stack` fill; the Mapper's "choose a boring stack" is not named.
- **WR-04:** Workflow 00 step 1 writes into `memory-bank/greenfield-plan.md` before step 2 drafts that file.

## Suggested fix (from 45-REVIEW.md)

1. Workflow 00 step 1: "Leave the conflicting decision's stack item `UNKNOWN - verify`. Nothing fills it before a named human lifts the stop (Workflow 20)."
2. Workflow 20 line 79 (or Workflow 00 step 8): "Once the stop lifts, the Architect fills the item as the named human decided: from the answered upstream decision, or, when the request was withdrawn, from the human's choice or `default_stack`. It records an ADR naming the human. Until then, step 8 sets no structure that depends on the item."
3. Workflow 00 Done condition: "No stack item is `UNKNOWN - verify` unless a filed build request names it."
4. WR-04: move the recording into step 2: "Draft `memory-bank/greenfield-plan.md` from the raw idea and the stack from step 1 (Greenfield Mapper). Name the source and pin that gave each upstream stack item, and keep each floor-conflicting item `UNKNOWN - verify`."

Workflow edits need a `docs/audit/29-style-dispositions/` entry and must keep `flow-guidance-text.test.ts` (d)/(e) and `WORKFLOW_STOP_BULLET_COUNT` green.
