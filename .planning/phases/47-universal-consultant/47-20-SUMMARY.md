---
phase: 47-universal-consultant
plan: 20
subsystem: docs
tags: [host-dispatch, claim-registry, catalog, model-dial, consultant-lens, gap-closure]
requires:
  - phase: 47-universal-consultant
    provides: "47-08 generated role sets and dispatch-table rows; 47-16 live-run record; 47-18 registry sub-agent live notes (subagentLiveNote)"
provides:
  - "docs/usage.md start table, C-28-027 and C-28-029 say the Orchestrator spawns from the generated role set, role switch where sub-agents are off"
  - "adapters.md, how-it-works.md C-28-055 and subagent.frontmatter.md carry per-host live status from the registry; Antigravity stays UNKNOWN - verify"
  - "Generated Orchestrator catalog cell for non-Claude hosts says the session spawns from the role set"
  - "factory.config.md admits lens adapter stems (consultant-<lens>) and states consultant never cascades to the lenses"
affects: [47-25 Antigravity live rerun, phase 48 feature docs]
actuals:
  tokens: 15128
  tasks: 3
  commits: 5
plan_head_before: ffb07d1719d8f67bd75a5164705292b83ecbee74
plan_head_after: 071196630ecf017dd9695b4487f0d69fc83a36ad
tech-stack:
  added: []
  patterns:
    - "A per-host live claim in prose is the registry's subagentLiveNote verbatim, so LIVE-4 holds it"
    - "A rewrite of a paragraph moved from agent-factory/README.md in 43-10 needs disposition rows for the old clauses, as in 47-08"
key-files:
  created:
    - docs/audit/29-style-dispositions/47-20.md
  modified:
    - docs/usage.md
    - docs/audit/28-claim-registry.md
    - docs/how-it-works.md
    - agent-factory/packaging/adapters.md
    - agent-factory/packaging/subagent.frontmatter.md
    - scripts/generate-catalog.ts
    - scripts/generate-catalog.js
    - scripts/generate-catalog.test.ts
    - scripts/model-dial-consistency.test.ts
    - docs/reference/agents/orchestrator.md
    - agent-factory/config/factory.config.md
key-decisions:
  - "C-28-027's last sentence changed too: the difference is spawn versus role load where sub-agents are off, since every host now has a sub-agent tool"
  - "Per-host live status in how-it-works.md and subagent.frontmatter.md is written as the registry's subagentLiveNote strings; no count phrase, no live claim for Antigravity (D-26)"
  - "The config refusal paragraphs keep the `neither ... nor a level adapter stem` wording (pinned by tier-kit-text.test.ts) and add `nor a lens adapter stem`"
  - "LAUNCH_ROLE_SEQUENTIAL renamed LAUNCH_ROLE_SESSION, since the cell now says the session spawns"
patterns-established:
  - "Docs that state a host's spawn status point at the dispatch table or quote the registry note; they never list the verified set by hand"
requirements-completed: [HOST-05, HOST-06, CON-08]
coverage:
  - id: D1
    description: "docs/usage.md start table, C-28-027 and C-28-029 say spawn from the generated role set, with the role switch as the fallback; registry copies match"
    requirement: HOST-05
    verification:
      - kind: other
        ref: "npm run check:claim-anchors && node scripts/check-uat-oracles.js && npm run check:public-docs && npm run check:banned-claims (public-docs and banned-claims in a clean scratch worktree)"
        status: pass
      - kind: unit
        ref: "install/host-tools-prose.test.ts; scripts/check-uat-oracles.test.ts; scripts/check-story-docs.test.ts"
        status: pass
    human_judgment: false
  - id: D2
    description: "adapters.md, how-it-works.md C-28-055 and subagent.frontmatter.md state each host's spawn path as the registry does; Antigravity stays UNKNOWN - verify"
    requirement: HOST-06
    verification:
      - kind: unit
        ref: "install/host-entry-docs.test.ts (LIVE-1..LIVE-4); scripts/model-dial-consistency.test.ts#the authority's spawn-path clause is present exactly once and carries one marker"
        status: pass
      - kind: other
        ref: "node scripts/check-diff-disposition.js && node scripts/check-foundation-guards.js"
        status: pass
    human_judgment: false
  - id: D3
    description: "Generated Orchestrator catalog cell says the session spawns role agents from the generated role set"
    verification:
      - kind: unit
        ref: "scripts/generate-catalog.test.ts#on each non-spawn host the Orchestrator's row says the session itself acts as the Orchestrator, then its launch text"
        status: pass
      - kind: other
        ref: "npm run freshness:catalog"
        status: pass
    human_judgment: false
  - id: D4
    description: "factory.config.md admits consultant-<lens> keys in models.roles and models.effort.roles, and says consultant sets only the base adapter"
    requirement: CON-08
    verification:
      - kind: unit
        ref: "scripts/tier-kit-text.test.ts; scripts/model-dial-consistency.test.ts; scripts/model-tiers.test.ts"
        status: pass
      - kind: other
        ref: "resolver probe: models.roles.consultant=opus and effort consultant=high gave consultant opus/high, consultant-risk and consultant-finance inherit/inherit"
        status: pass
    human_judgment: false
duration: 10min
completed: 2026-12-05
status: complete
---

# Phase 47 Plan 20: Host dispatch docs and lens config keys Summary

**The user docs now say every host with a sub-agent tool spawns role agents from the generated role set, with the role switch as the fallback. They give per-host live status from the registry notes, and Antigravity stays `UNKNOWN - verify`. The config reference admits `consultant-<lens>` keys, and `consultant` never cascades to the lenses.**

## Performance

- **Duration:** about 10 min
- **Started:** 2026-12-05T20:56:08Z
- **Completed:** 2026-12-05T21:05:32Z
- **Tasks:** 3
- **Files modified:** 12

## Accomplishments

- `docs/usage.md`: the five non-Claude start-table rows, C-28-027 and C-28-029 match the dispatch table. They say the Orchestrator spawns role agents from the generated role set, and roles load one at a time only where sub-agents are off (WR-04, D-24). The registry copies, `line:` fields and mechanism notes changed in the same commits.
- `agent-factory/packaging/adapters.md`: the intro paragraph, the paragraph after the dispatch map and the Pi `Sub-agents` bullet no longer call the hosts non-spawning. The Pi bullet says `pi-subagents` adds sub-agents, that `install --pi` requires it and never installs it (D-25), and gives the registry's Pi live note.
- `docs/how-it-works.md` C-28-055 and `agent-factory/packaging/subagent.frontmatter.md`: Codex CLI, OpenCode, GitHub Copilot CLI and Pi each carry their registry `subagentLiveNote`. The Antigravity CLI path stays `UNKNOWN - verify` because its run failed (IN-01, D-26). C-28-055's stale `line:` field is now `98-100`.
- Catalog: the Orchestrator page's non-Claude cell says the session spawns role agents from the generated role set (the deferred 47-18 item). `docs/reference/agents/orchestrator.md` was the only page that changed when regenerated.
- `agent-factory/config/factory.config.md` (WR-03, CON-08) changed in four places: both `roles` rows, both Refusals paragraphs and the closed-sets paragraph. Each now names lens adapter stems (`consultant-<lens>`, for example `consultant-risk`), and the `models.roles` row has the precedence sentence. A run of the resolver confirmed it: `consultant` set to `opus`/`high` left `consultant-risk` and `consultant-finance` at `inherit` for both model and effort.

## Task Commits

1. **Task 1 (tracer): C-28-029 and C-28-027 say spawn, from doc to registry to gate.** Commit `baa5cc48` (docs).
2. **Task 2: Start table and host pages match the registry.** Commit `469fb40c` (docs), with the fix-up `79c0e5ba` (fix: test repin).
3. **Task 3 (TDD): Catalog cell and config lens keys.** RED commit `c980cf4b` (test), GREEN commit `07119663` (feat).

## TDD (Task 3)

- **RED:** `LAUNCH_ROLE_CELL` in `scripts/generate-catalog.test.ts` was changed to the new cell text. `npx vitest run scripts/generate-catalog.test.ts` gave 2 failed and 44 passed. Both failures were assertions on the Orchestrator row: `Codex CLI row opens with the launch-role sentence`, and the full-row `toBe`, with Expected showing the new text and Received showing `...; no per-role adapter.`. Assessment: the target tests ran and failed on the planned assertion. There was no load, syntax or fixture fault. The `tdd-red-evidence` classifier was not run, because this is a `type: execute` plan with `workflow.tdd_mode: false`.
- **GREEN:** the constant was renamed `LAUNCH_ROLE_SESSION` and given the new text, then `npm run build` and `npm run generate:catalog` were run. The test file passes.
- **REFACTOR:** none needed.

## Files Created/Modified

- `docs/usage.md`: start-table cells, C-28-027 and C-28-029.
- `docs/audit/28-claim-registry.md`: C-28-027, C-28-029 and C-28-055 copies, line fields and mechanism notes.
- `docs/how-it-works.md`: C-28-055 item 2.
- `agent-factory/packaging/adapters.md`: the dispatch-map prose and the Pi sub-agents bullet.
- `agent-factory/packaging/subagent.frontmatter.md`: the "other host CLIs" spawn-path clause.
- `docs/audit/29-style-dispositions/47-20.md` (new): 5 rows for the `agent-factory/README.md` clauses that moved in 43-10.
- `scripts/generate-catalog.ts` and `.js`, plus `docs/reference/agents/orchestrator.md`: the Orchestrator cell.
- `scripts/generate-catalog.test.ts`: the pinned cell.
- `scripts/model-dial-consistency.test.ts`: `SPAWN_PATH_CLAUSE` repinned.
- `agent-factory/config/factory.config.md`: the lens keys and the consultant precedence.

## Decisions Made

- C-28-027 was adjusted as well as C-28-029. Its old wording sorted hosts into ones that can spawn and ones that must load, which is no longer true.
- Live status in prose is written as the registry's `subagentLiveNote` strings, so `install/host-entry-docs.test.ts` LIVE-4 holds them. No count phrase ("four hosts") is used, because `host-tools-prose` Rule A forbids it.
- The refusal paragraphs keep `neither ... nor a level adapter stem` because `scripts/tier-kit-text.test.ts` pins that phrase. They add `nor a lens adapter stem`.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 3 - Blocking] Repinned the spawn-path clause in model-dial-consistency.test.ts**
- **Found during:** Task 3 verify (`scripts/model-dial-consistency.test.ts`). The cause was the Task 2 edit to `subagent.frontmatter.md`.
- **Issue:** `SPAWN_PATH_CLAUSE` pinned the old sentence, "Every spawn path off Claude Code is `UNKNOWN - verify` until a named human runs it live." The plan required removing that sentence, so the test failed.
- **Fix:** the test now pins the new clause, which ends with the Antigravity `UNKNOWN - verify`. It still carries exactly one marker, so `UNKNOWN_VERIFY_MARKER_COUNT` is unchanged. The file is outside the plan's `files_modified`.
- **Files modified:** scripts/model-dial-consistency.test.ts
- **Verification:** model-dial-consistency (62 tests) and host-tools-prose pass.
- **Committed in:** `79c0e5ba`

**2. [Rule 3 - Blocking] Disposition rows for clauses moved from agent-factory/README.md**
- **Found during:** Task 2 (`node scripts/check-diff-disposition.js`).
- **Issue:** rewording C-28-027 and C-28-029 broke the gate's move match against the clauses that left `agent-factory/README.md` in plan 43-10. The gate reported 5 findings.
- **Fix:** `docs/audit/29-style-dispositions/47-20.md` adds 5 rows in the 47-08 shape. The plan allowed for this file.
- **Committed in:** `469fb40c`

---

**Total deviations:** 2 auto-fixed (both Rule 3).
**Impact on plan:** both were needed to keep the gates green. There was no scope creep.

## Issues Encountered

- `check:public-docs` fails in the main checkout because of the user's untracked `grugops-roadmap-proposal.md` at the repo root, as known. It and `check:banned-claims` were run in a scratch git worktree at HEAD plus this plan's diff, and both passed. The scratch worktree was removed afterwards. The user's file was not touched.

## Deferred Items

Logged in `deferred-items.md` § "Found by 47-20":
1. In adapters.md, "What grugops writes for Pi" says an install for Pi writes two Pi files, but it also writes the `.pi/agents/` role set.
2. The R3 note in subagent.frontmatter.md still says a host's honouring of the emitted fields "is not established". Review IN-01 lists it, but the 47-16 record has to be checked before it changes.

## Known Stubs

None.

## User Setup Required

None. No external service configuration is required.

## Next Phase Readiness

- Plan 47-25 can add the Antigravity live claim after the human rerun. The registry note, the dispatch rows, C-28-055 and subagent.frontmatter.md are the places it touches.

## Self-Check: PASSED

- All created and modified files exist. The commits `baa5cc48`, `469fb40c`, `c980cf4b`, `79c0e5ba` and `07119663` are ancestors of HEAD.
- Acceptance greps:
  - `non-spawning` in docs/usage.md: 0
  - `Roles load one at a time.` in docs/usage.md: 0
  - `non-spawning` in adapters.md: 0
  - `Every spawn path off` in subagent.frontmatter.md: 0
  - `verified live` in how-it-works.md: 1 line
  - `no per-role adapter` in orchestrator.md: 0
  - `lens adapter stem` in factory.config.md: 5
  - ``never inherits `consultant` `` in factory.config.md: 1
- Gates: check:claim-anchors, check-uat-oracles (WR-05 PASS, 12 rows), check-diff-disposition, check-foundation-guards, check-kit-refs, freshness:catalog, typecheck and freshness (105 .js fresh) all exit 0. check:public-docs and check:banned-claims pass in the scratch worktree.
- Targeted vitest: generate-catalog, model-dial-consistency, model-tiers, tier-kit-text, host-tools-prose, host-entry-docs, check-uat-oracles, check-story-docs, config-*-consistency, flow-guidance-text, floor-invariance, check-kit-refs and validate all pass.

---
*Phase: 47-universal-consultant*
*Completed: 2026-12-05*
