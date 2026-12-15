---
phase: 47-universal-consultant
plan: 06
subsystem: tooling
tags: [models-dial, host-subagents, config-validation, typescript, docs]

requires:
  - phase: 47-universal-consultant
    provides: "47-05 host-subagents.ts renderer (model written only when given; expansionProblem refuses @ followed by a character in markdown renders)"
  - phase: 47-universal-consultant
    provides: "47-01 the consult arm pattern in validate-agent-factory.ts"
provides:
  - "parseModelsHosts: the one grammar of models.hosts (closed host and alias keys, value alphabet, Antigravity's three values)"
  - "resolveHostModel: null for inherit, an absent host or an unmapped alias; the mapped string otherwise"
  - "MODELS_KEYS gains hosts; readModelsConfig carries the raw value as hostsRaw"
  - "the validator's models.hosts arm"
  - "factory.config.md models.hosts sub-fields; the rewritten host-scope section in subagent.frontmatter.md"
affects: [47-07, 47-12, 47-14]

actuals:
  tokens: 12987
  tasks: 2
  commits: 2
plan_head_before: 000a3879e73e2f5f39fa39060dd50ba93ea8d30e
plan_head_after: d851fc17513674ab588c751233b72c7a14c6b23e

tech-stack:
  added: []
  patterns:
    - "A config sub-key whose grammar needs the host registry lives outside model-tiers (generator import closure); model-tiers admits the key and carries the raw value"

key-files:
  created:
    - .planning/phases/47-universal-consultant/deferred-items.md
  modified:
    - scripts/host-subagents.ts
    - scripts/host-subagents.test.ts
    - scripts/model-tiers.ts
    - scripts/model-tiers.test.ts
    - scripts/validate-agent-factory.ts
    - scripts/validate.test.ts
    - scripts/model-dial-consistency.test.ts
    - agent-factory/config/factory.config.md
    - agent-factory/packaging/subagent.frontmatter.md

key-decisions:
  - "parseModelsHosts also refuses an @ followed by a character for every host whose sub-agent file is markdown (all but codex), matching the 47-05 renderer, so a config that validates cannot fail at render time"
  - "hostsRaw is set on ModelsConfig only when the block carries hosts, so a block without it returns the same value shape as before"
  - "The scope paragraph keeps the oracle's three host-naming clauses: per-agent (Codex CLI, OpenCode, GitHub Copilot CLI), Pi (core has none, pi-subagents adds them), and an Antigravity clause that also carries the D-26 run-time UNKNOWN - verify; the effort scope is its own pinned sentence"

patterns-established:
  - "Validator arm for a models sub-key: active when present, lenient when absent, reports an imported grammar's findings under the config label"

requirements-completed: [HOST-03]

coverage:
  - id: D1
    description: "models.hosts is a closed map with one grammar; malformed maps are refused by name with the allowed set quoted"
    requirement: HOST-03
    verification:
      - kind: unit
        ref: "scripts/host-subagents.test.ts#models.hosts (47-06)"
        status: pass
      - kind: integration
        ref: "scripts/validate.test.ts#models.hosts arm (47-06)"
        status: pass
    human_judgment: false
  - id: D2
    description: "resolveHostModel returns no model for inherit, an absent host or an unmapped alias, and with no models.hosts every non-Claude host gets no model line"
    requirement: HOST-03
    verification:
      - kind: unit
        ref: "scripts/host-subagents.test.ts#models.hosts (47-06) resolveHostModel cases"
        status: pass
    human_judgment: false
  - id: D3
    description: "hosts is a legal models key, read and carried by readModelsConfig (consumption probe moves the answer)"
    requirement: HOST-03
    verification:
      - kind: unit
        ref: "scripts/model-tiers.test.ts#every member of MODELS_KEYS is CONSUMED by the reader, not merely permitted"
        status: pass
    human_judgment: false
  - id: D4
    description: "The config reference and the host-scope authority state the models.hosts rules and the no-effort-off-Claude limit"
    requirement: HOST-03
    verification:
      - kind: unit
        ref: "scripts/model-dial-consistency.test.ts (scope sentence, Pi, unknown and effort clauses; G-39-6 a and c)"
        status: pass
    human_judgment: true
    rationale: "Whether the rewritten prose reads clearly and ships no vendor model name is a reading judgment; the tests pin wording, not meaning"

duration: 13min
completed: 2026-12-03
status: complete
---

# Phase 47 Plan 06: models.hosts grammar, resolver and host-scope docs Summary

**A closed `models.hosts` map (hosts `codex`, `antigravity`, `opencode`, `copilot`, `pi`; aliases `opus`, `sonnet`, `haiku`; values over `[A-Za-z0-9._/:#@-]{1,100}`; Antigravity only `inherit`/`flash`/`pro`) parsed by one grammar in `scripts/host-subagents.ts`, checked by the validator, carried raw by `readModelsConfig`, and described in the config reference and the host-scope authority.**

## Performance

- **Duration:** 13 min
- **Started:** 2026-12-03T11:51:36Z
- **Completed:** 2026-12-03T12:04:50Z
- **Tasks:** 2
- **Files modified:** 12 (including 3 committed `.js` builds)

## Accomplishments

- `scripts/host-subagents.ts`: `MODEL_HOST_ALIASES`, `MODEL_HOST_VALUE_RE`, `ANTIGRAVITY_MODEL_VALUES`, `modelHostIds`, `parseModelsHosts` and `resolveHostModel`. Every finding names the key or value and quotes the allowed set; `claude` as a host key points to `models.roles`; `inherit` as an alias key says it never maps.
- `scripts/model-tiers.ts`: `MODELS_KEYS` is `["preset", "roles", "effort", "hosts"]`. `ModelsConfig.hostsRaw` carries the raw value unjudged. No new import, so the generator's import closure is unchanged (`grep -v '^\s*//' scripts/model-tiers.ts | grep -c install/host-tools` prints 0).
- `scripts/validate-agent-factory.ts`: the `models.hosts` arm, active when present and lenient when absent. `VALIDATE_KIT_ROOT=. node scripts/validate-agent-factory.js` passes on the shipped config.
- `agent-factory/packaging/subagent.frontmatter.md`: the host-scope opening paragraph is rewritten. The model dial reaches other hosts only through `models.hosts`, no other vendor's model name ships, Pi gets sub-agents only from `pi-subagents`, Antigravity takes `inherit`/`flash`/`pro`, run-time behaviour is `UNKNOWN - verify` until a live run (D-26), and no effort or thinking field is written off Claude Code (D-33). The references are re-dated 2026-12-02 / 2026-12-03, and the Pi line now cites `pi.dev/packages/pi-subagents`. R2 is kept.
- `agent-factory/config/factory.config.md`: a `### \`models.hosts\` sub-fields` section (keys, alphabet, Antigravity values, absent means no model line, no effort field, a placeholder-only example, refusals, read locations). It also adds `hosts` to the `models` row, the Refusals unknown-key clause and the closed-set paragraph (now six closed key sets), and rewords the Host-CLI scope pointer.

## Task Commits

1. **Task 1: A models.hosts map in a config is validated and resolves to a host model string** - `1188a7b7` (feat)
2. **Task 2: The config reference and the host-scope authority describe models.hosts** - `d851fc17` (docs)

## Files Created/Modified

- `scripts/host-subagents.ts` / `.js` - the models.hosts grammar and resolver
- `scripts/host-subagents.test.ts` - `describe("models.hosts (47-06)")`, 32 cases
- `scripts/model-tiers.ts` / `.js` - `hosts` in MODELS_KEYS, `hostsRaw` on ModelsConfig
- `scripts/model-tiers.test.ts` - MODELS_KEYS pin and the consumption probe for `hosts`
- `scripts/validate-agent-factory.ts` / `.js` - the models.hosts arm
- `scripts/validate.test.ts` - `describe("models.hosts arm (47-06)")`, 10 cases
- `scripts/model-dial-consistency.test.ts` - new SCOPE_SENTENCE, PI_CLAUSE, UNKNOWN_CLAUSE, EFFORT_SCOPE_SENTENCE and dates; `models.hosts` in the G-39-6 (c) closed-set list
- `agent-factory/config/factory.config.md`, `agent-factory/packaging/subagent.frontmatter.md` - docs
- `.planning/phases/47-universal-consultant/deferred-items.md` - three out-of-scope findings

## Decisions Made

See `key-decisions` in the frontmatter.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 2 - Correctness] The grammar refuses `@` followed by a character on markdown hosts**
- **Found during:** Task 1
- **Issue:** The plan's value alphabet admits `@`. The 47-05 renderer refuses an `@` followed by a character in every markdown sub-agent file (OpenCode file inclusion, Pitfall 8), so a validated `models.hosts.opencode.opus: "model@v1"` would have failed later, at render time.
- **Fix:** `parseModelsHosts` refuses that value by name on every host whose shape file is not `.toml` (all but `codex`). `codex` still takes `model@version`. A test asserts the grammar and the renderer agree for each markdown host.
- **Files modified:** scripts/host-subagents.ts, scripts/host-subagents.test.ts
- **Committed in:** 1188a7b7

**2. [Rule 3 - Blocking] The scope oracle's Pi and unknown clauses and citation dates moved with the sentence**
- **Found during:** Task 2
- **Issue:** The plan named only the scope sentence. But the old Pi clause ("Pi ships no sub-agents") and the old Antigravity unknown clause (the `model` field unresearched) became false under the new facts, and both are pinned verbatim beside the sentence. The citation-date constant was pinned too.
- **Fix:** Rewrote PI_CLAUSE and UNKNOWN_CLAUSE so they are true and keep the oracle's host-naming grammar (union still equals the registry's non-spawn hosts). UNKNOWN_CLAUSE now carries the D-26 run-time `UNKNOWN - verify`, so the marker count is unchanged. Added EFFORT_SCOPE_SENTENCE with its own presence and absence case. Updated CITATION_RETRIEVAL_DATES, and added `models.hosts` to the G-39-6 (c) closed-set list.
- **Files modified:** scripts/model-dial-consistency.test.ts
- **Committed in:** d851fc17

**3. [Acceptance literal] model-tiers doc comment reworded**
- The `hostsRaw` JSDoc first named `install/host-tools.js`, which the `grep -v '^\s*//'` acceptance check counts, because JSDoc lines start with `*` rather than `//`. It now says "the host registry", and the check prints 0.

**Total deviations:** 2 auto-fixed (1 correctness, 1 blocking) and 1 literal. **Impact:** no scope growth. No registration pin moved (D-27), and no module was added, so the module-count pins are unchanged.

## Issues Encountered

Three findings outside this plan's scope are logged in `deferred-items.md`:
- `install/host-tools.test.ts` "owners are called only at the pinned sites" is red. It is pre-existing from 47-09: `refreshable@doctorThreadsIgnore` is a new call site in install.ts.
- `install/install.test.ts` "a never-installed target is changed by zero bytes" is red. It is pre-existing from 47-09: 23 written paths against a pin of 22, the extra being `.gitignore`.
- The R3 residual in subagent.frontmatter.md is stale now that phase 47 emits host sub-agents. Its anchor and its Rule B exemption are pinned in two tests, so it is left for 47-07.

Expected reds until 47-14, unchanged by this plan: `npm run freshness:hook-manifest` and the two hook-manifest cases in `scripts/floor-invariance.test.ts` (stale hash for `install/state-layout.js`). None of this plan's modules is in a decider closure. This plan moved no new count pin.

## Verification

- `npm run build`, `npm run typecheck`, `npm run freshness` (105 outputs fresh), `npm run freshness:adapters`: exit 0
- `npx vitest run scripts/host-subagents.test.ts scripts/validate.test.ts scripts/model-tiers.test.ts`: all pass (55 + 538)
- `npx vitest run scripts/model-dial-consistency.test.ts scripts/config-governance-consistency.test.ts install/host-tools-prose.test.ts`: 102 passed
- `install/install.test.ts`: 1 failure, the pre-existing 47-09 census case above; the rest pass
- `VALIDATE_KIT_ROOT=. node scripts/validate-agent-factory.js`, `node scripts/check-kit-refs.js`, `node scripts/check-foundation-guards.js`, `npm run check:banned-claims`: ALL CHECKS PASSED
- Acceptance greps: parseModelsHosts 1, resolveHostModel 1, MODELS_KEYS literal 1, model-tiers host-tools import 0, `models.hosts arm (47-06)` 1, `models.hosts` in factory.config.md 9 and in subagent.frontmatter.md 1, the retired "reach Claude Code only, and that is a fact" 0
- Full suite not run here (the orchestrator compares it against the baseline).

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

- Plan 47-07 can call `parseModelsHosts(config.hostsRaw)` and `resolveHostModel(host, alias, hosts)` and pass the result to `renderSubagent` as `model`. A refused map should stop the render, as a refused `models` block does.
- The host-scope paragraph describes the host adapters that 47-07 and 47-14 emit.

## Self-Check: PASSED

- FOUND: scripts/host-subagents.ts, scripts/model-tiers.ts, scripts/validate-agent-factory.ts, agent-factory/config/factory.config.md, agent-factory/packaging/subagent.frontmatter.md, .planning/phases/47-universal-consultant/deferred-items.md
- FOUND: 1188a7b7, d851fc17 (ancestors of HEAD)
