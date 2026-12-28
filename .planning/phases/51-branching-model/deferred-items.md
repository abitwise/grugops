# Phase 51 deferred items

## From plan 51-06

- **`install/package-manifest.test.ts` is red since plan 51-01 (out of scope for 51-06).** Its case `finds no retired
  sentence in any shipped document` refuses the words "agents never merge". They stand twice in
  `agent-factory/config/factory.config.md`: line 351, the `pr_base` row of the delivery table (`49174d73`), and line 363,
  the paragraph about `pr_base` (`bd202203`). At 5b038207 the file held them nowhere. Seen on 2026-12-27 in a run of 29
  neighbouring test files: 1 failed, 3959 passed. The fix is another wording of the two sentences, with a look at the pins on
  them. Until then the full suite fails on this case.

  **Fixed on 2026-12-27, before plan 51-07:** both sentences now say "no agent merges into it". The test did not change.
  `install/package-manifest.test.ts` and three neighbouring files pass (787 tests).

## From plan 51-14

- **R-51-45: how plans, UAT packs and the version change of a release reach the integration branch or the base.** The text
  does not say it. A named human accepted it as open on 2026-12-27 (`51-14-RULINGS.md`), to be planned as separate work and
  not in the gap round of this phase. It needs a design for Workflows 02, 03, 06, 12 and 21, and it touches D-06 and D-07.
  Source: `51-13-FIXES.md`, `## Open for the human`.

## From plan 51-20

Found by the last red-team pass (`51-20-RED-TEAM.md`, `## Findings`). Both are new and low, and neither fits into one sentence.

- **R-51-61, severity low: who merged a ticket with a CI file cannot be seen on the integration branch.** In the local flow the
  human moves the branch forward, which makes no commit. The note with the human's word is committed on the ticket branch
  afterwards, and nobody pushes that branch. The batch body does not name the human either. Proposed fix: the next landing or the
  batch carries that note to the integration branch, and the batch body gives the name beside the ticket. It needs a design,
  because Workflow 05 writes no landing record after the merge.
- **R-51-64, severity low: a ticket whose work is a change of the gate.** The text says that no text in a ticket changes a gate. A
  ticket such as "raise the coverage threshold" is ordinary work, and an agent that takes the sentence at its word refuses it.
  Proposed fix, for Workflow 20: "A ticket can have a change of these files as its work. The change then counts only after it
  landed, never for its own landing." It touches the planner assumption PA-15, which is open, so it was not written.
