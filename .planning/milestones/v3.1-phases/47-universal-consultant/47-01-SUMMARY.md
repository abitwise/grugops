---
phase: 47-universal-consultant
plan: 01
subsystem: config
tags: [consult, config-dial, validator, lens-vocabulary, typescript]

requires:
  - phase: 44-upstream-sources
    provides: "scripts/upstream-model.ts, the analog closed-grammar module, and the validator's active-when-present upstream arm"
provides:
  - "scripts/consult-model.ts (+ committed .js): CONSULT_KEYS, CONSULT_MODES, CONSULT_DEFAULT_MODE, CONSULT_FIXED_LENSES, CONSULT_DYNAMIC_SLOT, CONSULT_LENS_SLOTS, CONSULT_LENSES_KEYS, CONSULT_PANEL_CAP, CONSULT_RISK_LENS, parseConsultConfig, ConsultConfigResult"
  - "The `consult` arm of scripts/validate-agent-factory.ts: active when present, lenient when absent, imported grammar"
  - "agent-factory/config/factory.config.md: `consult` Fields row, `consult.mode` contract row, `consult` sub-fields section, zero-config sentence"
affects: [47-02 lens adapters, 47-04 lens thread, 47-13 Workflow 19, 47-14 registration]

actuals:
  tokens: 12500
  tasks: 2
  commits: 2
plan_head_before: a3341bdad1c853dcbd0392b251b96a516fb9a257
plan_head_after: 8ed5c19e468763cd3056736acdeae7c086698401

tech-stack:
  added: []
  patterns:
    - "Closed config grammar in a no-import model module; the validator arm imports it and restates no rule (same as upstream-model)"

key-files:
  created:
    - scripts/consult-model.ts
    - scripts/consult-model.js
  modified:
    - scripts/validate-agent-factory.ts
    - scripts/validate-agent-factory.js
    - scripts/validate.test.ts
    - scripts/check-foundation-guards.test.ts
    - agent-factory/config/factory.config.md

key-decisions:
  - "consult.lenses shape (D-07): object with closed keys allow and pin; allow is a non-empty fixed-lens array (absent = all four); pin is a fixed-lens array, each in the allow set, at most CONSULT_PANEL_CAP - 1 = 3 entries, never risk (CON-07, S-08)"
  - "A present consult object with no mode resolves to single; lenses with mode single is accepted and has no effect"
  - "Dynamic lenses (and the literal slot name dynamic) are refused in config: the routing pass names them (D-05)"
  - "The `consult` sub-fields heading follows the doc's backtick convention (### `consult` sub-fields), like every sibling heading"

patterns-established:
  - "consult-model.ts is the one home of the lens vocabulary; 47-02 and 47-04 import CONSULT_FIXED_LENSES / CONSULT_LENS_SLOTS from it"

requirements-completed: [CON-02, CON-06, CON-07]

coverage:
  - id: D1
    description: "Closed consult grammar and lens vocabulary exported from scripts/consult-model.ts"
    requirement: CON-06
    verification:
      - kind: unit
        ref: "node -e import('./scripts/consult-model.js') (CONSULT_LENS_SLOTS, absent, risk-pin invalid)"
        status: pass
    human_judgment: false
  - id: D2
    description: "Validator refuses every malformed consult value by name, accepts valid ones, and an absent consult gives the baseline output"
    requirement: CON-02
    verification:
      - kind: unit
        ref: "scripts/validate.test.ts#consult config arm (47-01)"
        status: pass
      - kind: other
        ref: "VALIDATE_KIT_ROOT=. node scripts/validate-agent-factory.js"
        status: pass
    human_judgment: false
  - id: D3
    description: "risk can never be pinned, so no config makes it an always-on skeptic"
    requirement: CON-07
    verification:
      - kind: unit
        ref: "scripts/validate.test.ts#consult config arm (47-01) refuses risk in consult.lenses.pin"
        status: pass
    human_judgment: false
  - id: D4
    description: "factory.config.md documents the consult dial, its sub-fields, absence, the WF19 cap and the open top-level key set"
    requirement: CON-02
    verification:
      - kind: other
        ref: "npx vitest run scripts/config-governance-consistency.test.ts scripts/model-dial-consistency.test.ts install/install.test.ts; node scripts/check-kit-refs.js"
        status: pass
    human_judgment: true
    rationale: "Plain-English clarity and voice discipline of the new prose is a reader judgment no test asserts"

duration: 19min
completed: 2026-12-03
status: complete
---

# Phase 47 Plan 01: Consult dial grammar, validator arm and config doc Summary

**A closed `consult` grammar (mode `single`|`panel`, `lenses.allow`/`lenses.pin` over the fixed lenses customer, finance, regulator, risk; risk never pinned) in a new no-import `scripts/consult-model.ts`, enforced by a validator arm and documented in the config reference.**

## Performance

- **Duration:** 19 min
- **Started:** 2026-12-03T09:49:22Z
- **Completed:** 2026-12-03T10:08:25Z
- **Tasks:** 2
- **Files modified:** 7

## Accomplishments

- `scripts/consult-model.ts` is the one grammar of the `consult` object and the one home of the lens vocabulary (`CONSULT_LENS_SLOTS` = the four fixed lenses plus `dynamic`). `parseConsultConfig` returns `absent`, `ok` (mode, effective allow set, pin) or `invalid` with findings that name the key or value and quote the allowed set.
- The validator's `consult` arm reports each finding under the config's label; a config without `consult` validates exactly as before (asserted byte for byte against the baseline output).
- `factory.config.md` documents the dial: Fields row, contract row (`single` lean, `panel` enterprise), sub-fields section, and a zero-config sentence. The shipped `factory.config.json` is unchanged.

## Task Commits

1. **Task 1: The consult grammar reaches the validator end to end** - `2408920d` (feat)
2. **Task 2: The config reference documents the consult dial** - `8ed5c19e` (docs)

## Files Created/Modified

- `scripts/consult-model.ts` / `.js` - closed consult grammar and lens vocabulary
- `scripts/validate-agent-factory.ts` / `.js` - import and `consult` arm
- `scripts/validate.test.ts` - `describe("consult config arm (47-01)")`, 27 cases
- `scripts/check-foundation-guards.test.ts` - module census pins moved for the new module
- `agent-factory/config/factory.config.md` - consult row, contract row, sub-fields, zero-config sentence

## Decisions Made

See `key-decisions` in the frontmatter. The `consult.lenses` shape follows the plan's chosen shape exactly.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 3 - Blocking] Module census pins in check-foundation-guards.test.ts**
- **Found during:** Task 1
- **Issue:** Adding `scripts/consult-model.ts` moved three derived census pins: `NON_TEST_MODULE_COUNT` 128 -> 129, the `scripts/`-scoped corpus 81 -> 82 (two pins), and the compared-spec count 81*3 -> 82*3. Seven LANG-07 tests went red.
- **Fix:** Re-derived each count (`git ls-files '*.ts'` minus tests and `.d.ts` = 129; `ls scripts/*.ts` minus tests = 82) and moved each pin with a dated note in the file's existing style. These are module-count pins, not D-27 registration pins (roles, workflows, adapters, hook manifest), so moving them here is in scope.
- **Files modified:** scripts/check-foundation-guards.test.ts
- **Verification:** `npx vitest run scripts/check-foundation-guards.test.ts` 344/344 pass
- **Commit:** 2408920d

**2. [Acceptance literal] Sub-fields heading carries backticks**
- **Found during:** Task 2
- **Issue:** The acceptance grep `### consult sub-fields` matches a heading without backticks, but every sibling heading in the file is written `### \`<field>\` sub-fields`.
- **Fix:** Kept the file's convention: the heading is `### \`consult\` sub-fields` (one line, line 285). `grep -n '### `consult` sub-fields'` returns exactly one line.
- **Files modified:** agent-factory/config/factory.config.md
- **Commit:** 8ed5c19e

**Other notes**
- Workflow 19 is named with its path `agent-factory/workflows/19-consult.md` in two places; `node scripts/check-kit-refs.js` passes with the path still dangling, so the path was kept (plan 47-13 writes the file).
- The `pin` length rule (at most 3) can only fire together with the `risk` rule, because four distinct fixed lenses must include `risk`; both findings are reported.

**Total deviations:** 2 (1 blocking census fix, 1 heading-convention literal). **Impact:** none on scope; no registration pin moved (D-27).

## Issues Encountered

- The validate.test.ts untracked-file census failed until the new module was staged; it passes once tracked. `npm run freshness` reported the new `.js` as uncommitted build output until the Task 1 commit, then passed (104 committed `.js` fresh).

## Verification

- `npm run build && npx vitest run scripts/validate.test.ts` - 278 passed
- `VALIDATE_KIT_ROOT=. node scripts/validate-agent-factory.js` - exit 0, ALL CHECKS PASSED, no line names `consult`
- `npm run freshness` - pass (after commit); `npm run typecheck` - pass
- `npx vitest run scripts/config-governance-consistency.test.ts scripts/model-dial-consistency.test.ts install/install.test.ts` - 564 passed, 1 skipped
- `node scripts/check-kit-refs.js` - ALL CHECKS PASSED
- Also run: check-foundation-guards, check-kit-refs, config-queue-consistency, generate-catalog, floor-invariance, flow-guidance-text, tier-kit-text, check-banned-claims, check-imperative-lexicon tests - all pass
- `git diff --quiet HEAD -- agent-factory/config/factory.config.json` - exit 0
- Full suite not run here (the orchestrator runs it against the baseline).

## Next Phase Readiness

Ready for 47-02 (lens adapters) and 47-04 (lens thread), which import the lens vocabulary from `scripts/consult-model.ts`.

## Self-Check: PASSED

- FOUND: scripts/consult-model.ts, scripts/consult-model.js
- FOUND: 2408920d, 8ed5c19e (ancestors of HEAD)
