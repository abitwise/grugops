---
phase: 47-universal-consultant
plan: 08
subsystem: docs-and-gates
tags: [host-adapters, subagents, wr-05-oracle, dispatch-tables, claim-registry, catalog, typescript]

requires:
  - phase: 47-universal-consultant
    provides: "47-05: HOST_TOOLS[].subagents { tool, adapterDir, requires } and scripts/host-subagents.ts subagentFileRel"
provides:
  - "The WR-05 oracle holds every non-Claude dispatch-table row to its registry sub-agent tool, the role-switch fallback and `UNKNOWN - verify` (or `verified live on <date>`), and still refuses coordinator wording there"
  - "docs/usage.md (C-28-028) and agent-factory/packaging/adapters.md dispatch rows name each host's native tool, the generated role set, the fallback and the unverified status; the Pi row names `pi-subagents`"
  - "docs/how-it-works.md item 2 of C-28-055 and its registry copy say the five hosts get a generated role sub-agent set, `UNKNOWN - verify` until a live run"
  - "Catalog role pages name the role's sub-agent file on every non-Claude host (subagentFileRel) plus a live-run pointer to install/README.md; skill pages keep the `dispatch` branch"
affects: [47-14 registration (catalog regeneration), 47-18 live runs (`verified live on <date>`), 48 feature docs]

actuals:
  tokens: 20500
  tasks: 3
  commits: 4
plan_head_before: 11102e47eb074e3f714833f137bc4915b1d8c401
plan_head_after: 47e828b57f0727dd1456b3664069f272016f09ef

tech-stack:
  added: []
  patterns:
    - "A per-host doc row is held to registry facts by an oracle that derives the expected token from HOST_TOOLS, never from a typed list"
    - "A generated page points at the install guide for live-run status instead of stating one, so it never goes stale when a run is recorded"

key-files:
  created:
    - docs/audit/29-style-dispositions/47-08.md
  modified:
    - scripts/check-uat-oracles.ts
    - scripts/check-uat-oracles.js
    - scripts/check-uat-oracles.test.ts
    - docs/usage.md
    - agent-factory/packaging/adapters.md
    - docs/how-it-works.md
    - docs/audit/28-claim-registry.md
    - scripts/generate-catalog.ts
    - scripts/generate-catalog.js
    - scripts/generate-catalog.test.ts
    - scripts/board-readonly.test.ts

key-decisions:
  - "Non-Claude rows are checked with ASYM_COORDINATOR_WORDING (ASYM_SPAWN_WORDING minus the bare `spawn` alternative); the Claude Code row still needs the full ASYM_SPAWN_WORDING. A row may say a host spawns sub-agents; it may not claim the coordinator or parallel work"
  - "The live-run phrase must carry an ISO date (`verified live on YYYY-MM-DD`); `verified live by a human on <date>` (the launch-agent note already in the adapters.md rows) does not count, so a launch-agent run cannot stand in for a sub-agent run"
  - "The checks are row-level, as the plan says, not dispatch-cell-level: in adapters.md a row's adapter column already carries other `UNKNOWN - verify` marks"
  - "The coordinator's catalog row reads `Launch file: <launchAgent>.` or, on Codex CLI, `Launch file: none; the main session is the Orchestrator.`, before the existing launch-form text"
  - "No disposition is owed for docs/usage.md itself; the gate reported the five old row clauses as removed from agent-factory/README.md, the file they left in 43-10, and each got a row in 47-08.md"

patterns-established:
  - "Non-Claude dispatch cell: Native sub-agents through `<tool>` from the generated role set (`UNKNOWN - verify`: no live run); role switch where sub-agents are off"

requirements-completed: [HOST-05, HOST-06]

coverage:
  - id: D1
    description: "The WR-05 oracle derives each non-Claude row's tool from HOST_TOOLS and requires tool, fallback and live-run status, refusing coordinator wording"
    requirement: HOST-05
    verification:
      - kind: unit
        ref: "scripts/check-uat-oracles.test.ts#native sub-agent rows (47-08)"
        status: pass
      - kind: command
        ref: "node scripts/check-foundation-guards.js (oracleWr05Wording PASS, 12 host rows checked across 2 tables)"
        status: pass
    human_judgment: false
  - id: D2
    description: "Both dispatch tables state the native tool, the fallback and `UNKNOWN - verify` for each non-Claude host; Pi names `pi-subagents`; C-28-028 copy byte-identical"
    requirement: HOST-06
    verification:
      - kind: command
        ref: "npm run check:claim-anchors && npm run check:public-docs && npm run check:diff-disposition"
        status: pass
      - kind: unit
        ref: "scripts/check-uat-oracles.test.ts#native sub-agent rows (47-08) > the live docs pass"
        status: pass
    human_judgment: false
  - id: D3
    description: "docs/how-it-works.md item 2 and its C-28-055 anchor changed in one commit; GAP-D1 item unchanged"
    requirement: HOST-06
    verification:
      - kind: command
        ref: "npm run check:claim-anchors && npm run check:story-docs && npm run check:banned-claims"
        status: pass
    human_judgment: false
  - id: D4
    description: "Catalog role pages name each host's sub-agent file from subagentFileRel; skill pages still print h.invoke off Claude Code"
    requirement: HOST-05
    verification:
      - kind: unit
        ref: "scripts/generate-catalog.test.ts#host sub-agent cells (47-08)"
        status: pass
    human_judgment: false
  - id: D5
    description: "Whether the doc wording reads well and claims nothing beyond the registry"
    verification: []
    human_judgment: true
    rationale: "Wording adequacy is a reader judgment; no test asserts tone or completeness beyond the oracle's tokens"

duration: 15min
completed: 2026-12-03
status: complete
---

# Phase 47 Plan 08: The dispatch docs and gates read the sub-agent fact Summary

**The WR-05 oracle, both per-host dispatch tables, the how-it-works dispatch line and the catalog role pages now state each non-Claude host's own sub-agent tool and role set, with the role switch as the fallback and `UNKNOWN - verify` until a live run.**

## Performance

- **Duration:** about 15 min
- **Started:** 2026-12-03T12:05Z
- **Completed:** 2026-12-03T12:21Z
- **Tasks:** 3
- **Files modified:** 12 (1 created)

## Accomplishments

- `scripts/check-uat-oracles.ts`: `ASYM_ROWS` gains `tool` from `subagents.tool`. The Claude Code row keeps its coordinator check. Every other row must name its tool in backticks, match `role switch|Sequential role-load`, and carry `` `UNKNOWN - verify` `` or `verified live on <ISO date>`. It must not carry `coordinator`, `parallel`, `concurren`, `fan-out` or `dispatch … agent`. The bare `spawn` token left the refused set for those rows, and the comment says why. The three WR-05 closure beats are unchanged.
- `docs/usage.md` and `agent-factory/packaging/adapters.md`: the five non-Claude dispatch cells now read "Native sub-agents through `<tool>` from the generated role set (`UNKNOWN - verify`: no live run); role switch where sub-agents are off". The Pi cell adds "which needs the `pi-subagents` package". adapters.md also names each host's generated role set in the adapter column (`.codex/agents/*.toml`, `.agents/agents/<name>/agent.md`, `.opencode/agents/*.md`, `.github/agents/*.agent.md`, `.pi/agents/*.md`). Every source citation is kept.
- `docs/how-it-works.md`: item 2 of the C-28-055 slice now says the five hosts get a generated role sub-agent set and spawn through their own tools, `UNKNOWN - verify` until a person runs it live, with the role-switch fallback. Items 1 (GAP-D1) and 3 are byte for byte unchanged.
- `docs/audit/28-claim-registry.md`: the C-28-028 and C-28-055 verbatim copies match the docs byte for byte, and each mechanism has a Phase 47 D-30 line.
- `scripts/generate-catalog.ts`: each role page lists the role's sub-agent file on every non-Claude host from `subagentFileRel` (three for the leveled Software Engineer), followed by "(live-run status: `install/README.md`)". The coordinator's page names each host's launch file, or the main session on Codex CLI. Skill pages still branch on `dispatch`.

## Task Commits

1. **Task 1: The WR-05 oracle and both dispatch tables read the sub-agent fact** - `14b903e6` (feat), plus `4acd6ce5` (docs: disposition rows, see Deviations)
2. **Task 2: The how-it-works line and its anchor say what is true now** - `9901acdf` (docs)
3. **Task 3: Catalog role pages list each host's sub-agent file** - `47e828b5` (feat)

## Files Created/Modified

- `scripts/check-uat-oracles.ts` / `.js` - `tool` on ASYM_ROWS; ASYM_COORDINATOR_WORDING, ASYM_FALLBACK_WORDING, ASYM_LIVE_STATUS; new per-row findings and PASS line
- `scripts/check-uat-oracles.test.ts` - three existing drift plants retargeted to the new row text; new `describe("native sub-agent rows (47-08)")` with 10 cases
- `docs/usage.md`, `agent-factory/packaging/adapters.md` - non-Claude dispatch rows
- `docs/how-it-works.md` - C-28-055 item 2
- `docs/audit/28-claim-registry.md` - C-28-028 and C-28-055 copies and mechanisms
- `docs/audit/29-style-dispositions/47-08.md` - five disposition rows (new)
- `scripts/generate-catalog.ts` / `.js` - per-host sub-agent cells on role pages
- `scripts/generate-catalog.test.ts` - role-table cases updated; new `describe("host sub-agent cells (47-08)")` with 4 cases
- `scripts/board-readonly.test.ts` - the generate-catalog.js import-closure pin, re-measured with a dated note

## Decisions Made

See `key-decisions` above. The main one: a non-Claude row may say a host spawns sub-agents, but it may not claim the coordinator or parallel work. The live-run phrase needs an ISO date, so the existing "verified live by a human on …" launch-agent notes cannot satisfy it.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 3 - Blocking] Disposition rows for the moved dispatch-table clauses**
- **Found during:** Task 1
- **Issue:** `npm run check:diff-disposition` went red after the Task 1 commit, with 5 findings: the five old non-Claude row clauses reported as removed from `agent-factory/README.md`. Plan 43-10 moved the table from there to `docs/usage.md` word for word, so the gate had seen each clause on both sides. Once the moved rows changed, the clauses counted as removed.
- **Fix:** New `docs/audit/29-style-dispositions/47-08.md` with one row per clause (rule Phase 47 D-30, companion C-28-028). The gate reports 0 findings over 35/35 elements.
- **Files modified:** docs/audit/29-style-dispositions/47-08.md
- **Commit:** 4acd6ce5

**2. [Rule 3 - Blocking] The generate-catalog.js import-closure pin**
- **Found during:** Task 3
- **Issue:** `scripts/board-readonly.test.ts` pins the import closure of `scripts/generate-catalog.js`. The new `./host-subagents.js` import added `scripts/host-subagents.js` and `scripts/generate-host-entries.js` to it.
- **Fix:** Re-measured the pin from the test's own failure output and added a dated note. The file passes 215/215.
- **Files modified:** scripts/board-readonly.test.ts
- **Commit:** 47e828b5

**Total deviations:** 2 auto-fixed (both Rule 3). **Impact:** neither changes scope. The first adds an audit record the gate requires, and the second re-measures a test pin.

## Expected Reds (moved by this plan, cleared by plan 47-14, D-27)

- `npm run freshness:catalog`: 19 role pages STALE (27 compared). No committed page under `docs/reference/` was regenerated (`git diff --quiet HEAD -- docs/reference/` exits 0).
- `scripts/generate-catalog.test.ts`: "writes the reference tree and exits 0, leaving the tree clean" and "byte-reproducible: regenerating twice yields identical bytes". These are the in-suite form of the same committed-equals-generated check, and the other 44 cases pass.
- `scripts/catalog-freshness.test.ts`: "green on the committed tree" and "P0 (premise control): the unmutated mirror is fresh". Same cause.
- No count pin in `install/mode-census.test.ts`, `scripts/check-foundation-guards.test.ts` (350/350 pass, and no new module) or the hook manifest moved.
- Already known: the `install/host-tools.test.ts` census case ("the owners are called only at the pinned sites") stays red from 47-09. It is deferred-items item 1 under 47-06.

## Verification

- `npm run build`, `npm run typecheck`, `npm run freshness` (105 .js fresh): pass
- `node scripts/check-foundation-guards.js`: ALL CHECKS PASSED. The oracleWr05Wording PASS line covers 12 host rows across 2 tables.
- `npm run check:claim-anchors`, `check:story-docs`, `check:public-docs`, `check:banned-claims`, `check:diff-disposition`: pass
- `npx vitest run scripts/check-uat-oracles.test.ts install/host-tools-prose.test.ts`: 57/57. With `scripts/generate-catalog.test.ts` added: 101/103, and the 2 reds are the expected D-27 freshness cases above.
- Also run green: `scripts/validate.test.ts`, `scripts/install-docs.test.ts`, `scripts/check-audit-register.test.ts`, `scripts/kit-model.test.ts`, `scripts/frontmatter.test.ts`, `install/host-entry-docs.test.ts`, `scripts/flow-guidance-text.test.ts`, `scripts/check-story-docs.test.ts`, `scripts/board-readonly.test.ts`, `scripts/host-subagents.test.ts`, `scripts/generate-safety-surface.test.ts`, `scripts/check-foundation-guards.test.ts`
- Acceptance greps: `spawn_agent` in docs/usage.md 1; `Sequential role-load — no spawn` in docs/usage.md 0; `subagents` in the oracle 4; both describe names present; `have no spawn tool this kit uses` 0 in both files; the Task 2 commit lists both files; `subagentFileRel` in generate-catalog.ts 3.

## Issues Encountered

Two out-of-scope findings went to `deferred-items.md` under "Found by 47-08":
- Prose around both tables still calls the other hosts non-spawning: adapters.md lines 18, 42-45, 54 and 127, and the usage.md C-28-027 and C-28-029 paragraphs.
- The C-28-055 `line:` field is stale (94-96 against 98-100). It was already stale before this plan.

## Threat Flags

None. No new endpoint, auth path, file access or schema. T-47-19 is mitigated by the oracle's `UNKNOWN - verify` requirement. T-47-20 is mitigated because the skill pages keep the `dispatch` branch, and a test asserts it.

## Next Phase Readiness

Plan 47-14 regenerates the catalog once (D-27). Plan 47-18 may write `verified live on <date>` into a row only for a host a named human ran live, and the oracle accepts only that dated form. HOST-05 and HOST-06 are also declared by 47-07, 47-12, 47-16, 47-17 and 47-18, so they stay open until those plans finish.

## Self-Check: PASSED

- FOUND: docs/audit/29-style-dispositions/47-08.md, scripts/check-uat-oracles.ts, scripts/generate-catalog.ts
- FOUND commits: 14b903e6, 4acd6ce5, 9901acdf, 47e828b5 (ancestors of HEAD)
