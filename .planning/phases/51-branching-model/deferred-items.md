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
