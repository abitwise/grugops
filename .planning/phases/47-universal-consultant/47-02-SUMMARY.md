---
phase: 47-universal-consultant
plan: 02
subsystem: tooling
tags: [consult, lenses, adapters, model-tiers, kit-counts, typescript]

requires:
  - phase: 47-universal-consultant
    provides: "47-01: scripts/consult-model.ts (CONSULT_LENS_SLOTS, CONSULT_DYNAMIC_SLOT); 47-03: role corpus caps"
provides:
  - "A `lenses:` role key: kit-model derives the base adapter plus one adapter `grugops-<stem>-<lens>` per lens (AgentAdapterSpec.lens), with refusals by name"
  - "LENS_ROLE_COUNT = 0 and LENS_ADAPTER_COUNT = 0 in scripts/kit-model.ts (plan 47-14 moves them to 1 and 5)"
  - "Adapter-stem governance: presetGovernedStems keys on adapterStem; configKeyStems admits lens stems; models.roles[<stem>] moves only the base adapter"
  - "MODEL_TIERS_COUNT = ROLE_COUNT - LEVELED_ROLE_COUNT + LENS_ADAPTER_COUNT (still 18)"
  - "Generator lens pointer line, lens description suffix, coordinator-with-lenses refusal"
  - "guard_kit_counts lens block: role count, adapter count, slot product and two-way token comparison with CONSULT_LENS_SLOTS"
affects: [47-04 lens thread, 47-13 Workflow 19, 47-14 registration]

actuals:
  tokens: 15200
  tasks: 2
  commits: 2
plan_head_before: eeb32288426b17f1fdcd1b134e62682b735077db
plan_head_after: 7271e643f04eee86649cfe6d404fa78e7acb735a

tech-stack:
  added: []
  patterns:
    - "One shared token reader (declaredTokens) behind declaredLevels and declaredLenses; the role frontmatter is parsed once per role"
    - "The generator spells the dynamic slot as a literal (its import closure stays fixed); a test ties the literal to CONSULT_DYNAMIC_SLOT"

key-files:
  created:
    - scripts/fixtures/role-lenses.md
  modified:
    - scripts/kit-model.ts
    - scripts/kit-model.js
    - scripts/kit-model.test.ts
    - scripts/canonical-frontmatter.ts
    - scripts/canonical-frontmatter.js
    - scripts/canonical-frontmatter.test.ts
    - scripts/model-tiers.ts
    - scripts/model-tiers.js
    - scripts/model-tiers.test.ts
    - scripts/generate-role-adapters.ts
    - scripts/generate-role-adapters.js
    - scripts/generate-role-adapters.test.ts
    - scripts/check-foundation-guards.ts
    - scripts/check-foundation-guards.js
    - scripts/check-foundation-guards.test.ts

key-decisions:
  - "A new `lenses:` frontmatter key, not a generalized `levels:`: lens adapters keep the base adapter (D-09) while level adapters replace it (D-13); a role declaring both is refused"
  - "Model tiers are governed per adapter stem: models.roles[\"<stem>\"] governs only the base adapter and never cascades to lens adapters, because the base writes the panel synthesis (D-09); each lens is set by its own key models.roles[\"<stem>-<lens>\"]"
  - "LENS_ADAPTER_COUNT lives in kit-model and is checked against CONSULT_LENS_SLOTS only in the guard, so model-tiers and the generator import nothing new and install's GENERATOR_TWINS list stays correct"
  - "A coordinator role declaring `lenses` is refused by the generator, for the same reason a leveled coordinator is: the spawn grant belongs to one adapter"

patterns-established:
  - "Lens adapter body: the role pointer plus one line `Answer as the <lens> lens: read ## Lenses in agent-factory/workflows/19-consult.md` (the dynamic slot reads `the dynamic lens your task names`)"

requirements-completed: [CON-08, CON-01]

coverage:
  - id: D1
    description: "A role declaring lenses yields its base adapter plus one adapter per lens, each lens set and level null; malformed declarations are refused by name"
    requirement: CON-01
    verification:
      - kind: unit
        ref: "scripts/kit-model.test.ts#kit-model: lenses (47-02)"
        status: pass
    human_judgment: false
  - id: D2
    description: "Each lens adapter is tiered by its own models.roles key; the role key moves only the base; zero config gives inherit and no effort line to all six"
    requirement: CON-08
    verification:
      - kind: unit
        ref: "scripts/model-tiers.test.ts#lens stems (47-02)"
        status: pass
      - kind: integration
        ref: "scripts/generate-role-adapters.test.ts#generate-role-adapters.js — lens adapters (47-02)"
        status: pass
    human_judgment: false
  - id: D3
    description: "guard_kit_counts refuses a lens role count, lens adapter count or lens token set that disagrees with the pins and CONSULT_LENS_SLOTS; the live tree reports 0 lens roles"
    requirement: CON-08
    verification:
      - kind: integration
        ref: "scripts/check-foundation-guards.test.ts#guard_kit_counts lenses (47-02)"
        status: pass
      - kind: other
        ref: "node scripts/check-foundation-guards.js (ALL CHECKS PASSED, `0 role file(s) declare lenses (expected 0)`)"
        status: pass
    human_judgment: false
  - id: D4
    description: "Committed adapters unchanged (no live role declares lenses)"
    requirement: CON-01
    verification:
      - kind: other
        ref: "npm run freshness:adapters (21 adapters, 0 byte differences)"
        status: pass
    human_judgment: false

duration: 12min
completed: 2026-12-03
status: complete
---

# Phase 47 Plan 02: Lens adapters from a role's `lenses:` key Summary

**A `lenses:` role key that keeps the base adapter and adds one adapter `grugops-<stem>-<lens>` per lens, each tiered by its own `models.roles` key, with the kit-count guard pinning the lens counts and tokens against `CONSULT_LENS_SLOTS`.**

## Performance

- **Duration:** about 12 min
- **Started:** 2026-12-03T10:20Z
- **Completed:** 2026-12-03T10:32Z
- **Tasks:** 2
- **Files modified:** 15 (plus 1 fixture created)

## Accomplishments

- `scripts/kit-model.ts`: `AgentAdapterSpec.lens`, `LENS_ROLE_COUNT = 0`, `LENS_ADAPTER_COUNT = 0`, and `declaredLenses` (sharing one token reader with `declaredLevels`). `listAgentAdapterSpecs` emits the base spec first and then one spec per lens, refuses a role that declares both `levels` and `lenses`, and sends every lens name through the existing case-folded collision check.
- `scripts/model-tiers.ts`: `presetGovernedStems` now returns adapter stems (no change for today's 18 roles); `configKeyStems` admits lens adapter stems; `MODEL_TIERS_COUNT = ROLE_COUNT - LEVELED_ROLE_COUNT + LENS_ADAPTER_COUNT`, still 18. The precedence decision is recorded at `configKeyStems`. No TIERED rows were added (D-27).
- `scripts/generate-role-adapters.ts`: lens adapters carry one pointer line to `## Lenses` in Workflow 19 and end their description with ` Lens: <lens>.`. The grant already covered them by derivation, and a mirror test confirms all six adapters appear in it.
- `scripts/check-foundation-guards.ts`: the `lenses` block of `guard_kit_counts`. The PASS line now ends `0 role file(s) declare lenses (expected 0)` on the live tree.
- `ROLE_SCHEMA` admits `lenses`. It is measured on the new fixture `scripts/fixtures/role-lenses.md` until plan 47-14.

## Task Commits

1. **Task 1: A planted lens role flows through derivation, resolution and the generator** - `80b267ee` (feat)
2. **Task 2: The kit-count guard and the unit tests pin the lens rules** - `7271e643` (feat)

## Files Created/Modified

- `scripts/kit-model.ts` / `.js` - lens derivation, constants, shared token reader
- `scripts/canonical-frontmatter.ts` / `.js` - `lenses` in ROLE_SCHEMA
- `scripts/model-tiers.ts` / `.js` - adapter-stem governance, MODEL_TIERS_COUNT formula, refusal wording names lens stems
- `scripts/generate-role-adapters.ts` / `.js` - lens line, description suffix, coordinator refusal
- `scripts/check-foundation-guards.ts` / `.js` - lens block in guard_kit_counts; model-assignment message names LENS_ADAPTER_COUNT
- `scripts/fixtures/role-lenses.md` - fixture declaring all five lens slots
- Tests: `lens adapters (47-02)` (5 cases), `lenses (47-02)` (9), `lens stems (47-02)` (8), `guard_kit_counts lenses (47-02)` (6), plus the key-union corpus and `lens: null` on existing spec literals

## Decisions Made

- Per-adapter-stem governance, as the plan's assumption-delta block set out. The role key governs only the base (synthesis) adapter; each lens has its own key.
- `LENS_ADAPTER_COUNT` is a constant in kit-model, and only the guard compares it with `CONSULT_LENS_SLOTS.length`. The import closure of model-tiers and the generator is unchanged.
- The guard also checks the derived lens adapter count against `LENS_ADAPTER_COUNT` (a third pin). This catches a second lens role that the slot product alone would not.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 3 - Blocking] Existing spec literals and the key-union fixture moved into Task 1**
- **Found during:** Task 1
- **Issue:** Adding the required `lens` field and `"lenses"` to ROLE_SCHEMA broke typecheck on four spec literals in `kit-model.test.ts` / `model-tiers.test.ts`. It also turned the role key-union test red until a fixture used the key. Both files are Task 2 files.
- **Fix:** Added `lens: null` to the five existing literals and created `scripts/fixtures/role-lenses.md`, adding it to the key-union corpus in the Task 1 commit. Each commit is green this way.
- **Files modified:** scripts/kit-model.test.ts, scripts/model-tiers.test.ts, scripts/canonical-frontmatter.test.ts, scripts/fixtures/role-lenses.md
- **Commit:** 80b267ee

**2. [Rule 2 - Correctness] Coordinator with lenses refused**
- **Found during:** Task 1
- **Issue:** A coordinator role that declared `lenses` would have emitted several adapters each holding the spawn grant. Only a cardinality failure later in the run would have caught it, and that failure does not say why.
- **Fix:** Added an explicit refusal by file name next to the existing leveled-coordinator refusal, with a test.
- **Commit:** 80b267ee

**3. [Rule 1 - Accuracy] Model-assignment refusal named only LEVELED_ROLE_COUNT**
- **Found during:** Task 2
- **Issue:** The TIERED-count failure message said MODEL_TIERS_COUNT was "ROLE_COUNT less LEVELED_ROLE_COUNT". That is wrong once lenses register.
- **Fix:** The message now ends `plus its LENS_ADAPTER_COUNT of N`. The two (k-low)/(k-high) cases now read `MODEL_TIERS_COUNT` rather than recomputing it.
- **Commit:** 7271e643

**4. [Note] "Declaration order" vs the module's sorted contract**
- `listAgentAdapterSpecs` iterates `[base, ...lenses]` in declaration order. The list it returns is still sorted by name, which is the module's existing contract and the reason the generator emits the same bytes whatever the declaration order. The base adapter therefore always sorts first, and the lens specs come back in sorted token order. The tests assert this, and that two declaration orders give byte-identical specs.

**Total deviations:** 3 auto-fixed, 1 note. **Impact:** none on scope; the committed adapters are byte-identical.

## Issues Encountered

- The resolver did not refuse the planted stems under preset `none`, so the end-to-end generator case ran on a mirror, as the plan intended (no fallback to direct resolver calls was needed). Under preset `tiered`, a lens stem with no TIERED row is refused by name. A test pins this, and the rows land with the consultant in plan 47-14.

## Verification

- `npm run build`, `npm run typecheck`, `npm run freshness` (104 outputs fresh), `npm run freshness:adapters` (21 adapters, 0 byte differences): all exit 0.
- `npx vitest run` on kit-model, model-tiers, canonical-frontmatter: 390 passed. On check-foundation-guards, generate-role-adapters, generate-catalog, adapter-byte-baseline: 475 passed.
- `node scripts/check-foundation-guards.js`: ALL CHECKS PASSED, with `0 role file(s) declare lenses (expected 0)`.
- `MODEL_TIERS_COUNT === 18` (node import check exits 0).
- Not run here: `npm run freshness:hook-manifest`. The plan expects it to stay red until plan 47-14, because kit-model.js is in the decider closure.

## Next Phase Readiness

- Plan 47-14 registers the consultant by moving `LENS_ROLE_COUNT` to 1 and `LENS_ADAPTER_COUNT` to 5, adding six TIERED rows and adding `lenses: customer finance regulator risk dynamic` to consultant.md. No machinery change is needed.
- Workflow 19 (`agent-factory/workflows/19-consult.md`, plan 47-13) must carry a `## Lenses` section, because every lens adapter points there.

## Self-Check: PASSED
