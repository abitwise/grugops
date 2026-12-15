---
phase: 47-universal-consultant
plan: 32
subsystem: docs
tags: [antigravity-cli, approval-prompt, workflow-17, install-guide, host-safety, gap-closure]

requires:
  - phase: 47-universal-consultant
    provides: "the 2026-12-06 Antigravity CLI 1.5.25 rerun record (47-16-LIVE-RUNS.md) showing the Designer's note.js add timing out on the sub-agent permission prompt"
provides:
  - "Workflow 17 step 4: host-neutral instruction to have the human answer the host's own approval prompt, pointing at install/README.md"
  - "install/README.md Antigravity CLI section: 'Approving a role agent's commands' paragraph with the documented Ctrl+K and Alt+J keys and sources"
  - "install/README.md §5 Antigravity CLI entry and adapters.md safety row rewritten from the vendor docs (no 'not researched' text remains)"
  - "test pins for both texts and the style-disposition rows"
affects: [47-33, 47-34, GAP-47-16-AG]

actuals:
  tokens: 1940
  tasks: 2
  commits: 2
plan_head_before: 1b4aa46c5b96c21c65c052f525acd064b05b2eb6
plan_head_after: 7dbb4848da25934354b177715c4e741c9a9e0313

tech-stack:
  added: []
  patterns:
    - "Host approval stays with the human at the host's own prompt; docs name a user-level host config file only to say grugops never writes it"

key-files:
  created:
    - docs/audit/29-style-dispositions/47-32.md
  modified:
    - agent-factory/workflows/17-task-claim.md
    - install/README.md
    - agent-factory/packaging/adapters.md
    - scripts/flow-guidance-text.test.ts
    - install/host-tools.test.ts

key-decisions:
  - "Antigravity's permission rules are described as documented in the user-level settings.json, not as kept 'only' there: the CLI settings page says the CLI combines them with a Project and a Shared scope of /permissions, whose location is UNKNOWN - verify"
  - "The Workflow 17 step 4 addition is two short sentences on the same line (WP-02 20-word bound), so no line moves"

patterns-established:
  - "Vendor-doc claims re-checked against the live pages on the day of execution before they enter the kit text"

requirements-completed: [HOST-05]

coverage:
  - id: D1
    description: "Workflow 17 step 4 tells the Orchestrator, naming no host, to have the human answer the host's own approval prompt, and points at install/README.md"
    requirement: HOST-05
    verification:
      - kind: unit
        ref: "scripts/flow-guidance-text.test.ts#sends the human to the host's own approval prompt when a role agent's command waits, naming no host (plan 47-32; HOST-05)"
        status: pass
      - kind: unit
        ref: "scripts/flow-guidance-text.test.ts#names a host only in the Platform section and the operator tips, across the whole file"
        status: pass
      - kind: other
        ref: "npm run check:diff-disposition && npm run check:imperative-lexicon && npm run check:role-rules"
        status: pass
    human_judgment: false
  - id: D2
    description: "install/README.md Antigravity CLI section carries the 'Approving a role agent's commands' paragraph with Ctrl+K, Alt+J, the subagents/permissions/settings sources retrieved 2026-12-06, the user-level file grugops never writes, and UNKNOWN - verify for the outcome"
    requirement: HOST-06
    verification:
      - kind: unit
        ref: "install/host-tools.test.ts#the Antigravity CLI usage section says how a human approves a role agent's command, with its source (plan 47-32)"
        status: pass
      - kind: unit
        ref: "npx vitest run install/host-entry-docs.test.ts install/host-tools-prose.test.ts"
        status: pass
    human_judgment: false
  - id: D3
    description: "No doc says grugops has not researched Antigravity's approval behaviour; §5, the safety item and the adapters.md row say what the vendor documents and keep UNKNOWN - verify"
    requirement: HOST-06
    verification:
      - kind: other
        ref: "grep -c 'has not researched' install/README.md agent-factory/packaging/adapters.md (0 and 0)"
        status: pass
      - kind: other
        ref: "node scripts/check-foundation-guards.js && npm run freshness; check:banned-claims and check:public-docs in a clean worktree of 7dbb4848"
        status: pass
    human_judgment: false
  - id: D4
    description: "Whether approving with Ctrl+K or the sub-agent panel lets an Antigravity role agent finish its command"
    verification: []
    human_judgment: true
    rationale: "Needs a live Antigravity CLI run by a named human (plan 47-33); the docs say UNKNOWN - verify until it passes"

duration: 6min
completed: 2026-12-06
status: complete
---

# Phase 47 Plan 32: Antigravity approval prompt documentation Summary

**Workflow 17 step 4 now sends the human to the host's own approval prompt, and the Antigravity CLI guide names the vendor's Ctrl+K and Alt+J keys, the user-level permission file grugops never writes, and keeps the outcome `UNKNOWN - verify`**

## Performance

- **Duration:** about 6 min
- **Started:** 2026-12-06T22:32:46Z
- **Completed:** 2026-12-06T22:38:23Z
- **Tasks:** 2
- **Files modified:** 6 (1 created, 5 modified)

## Accomplishments

- Workflow 17 step 4 gains two host-neutral sentences on the same line (numstat `1 1`): if the host holds a role agent's command for approval, tell the human to answer the host's own approval prompt; `install/README.md` says where each host shows it, where that is known.
- install/README.md, "Using grugops on Antigravity CLI": a new "**Approving a role agent's commands.**" paragraph. It covers how sub-agent requests go up to the main screen or the sub-agent panel, the documented Ctrl+K (inline notification) and Alt+J (Detail View) keys, the 60 s timeout seen in the 2026-12-06 rerun (not documented), the user-level `~/.gemini/antigravity-cli/settings.json` that grugops never writes, and `UNKNOWN - verify` for whether approving lets the role agent finish.
- install/README.md §5: the lead and the Antigravity CLI bullet now say what the vendor documents: allow/ask/deny rules such as `command(<prefix>)`, `unsandboxed(...)` for business and enterprise accounts only, and no workspace file. The "Safety on Antigravity CLI" item and the adapters.md safety row point there and keep `UNKNOWN - verify` and the git host as the hard floor.
- Pins in scripts/flow-guidance-text.test.ts and install/host-tools.test.ts. Disposition rows for the two new step 4 clauses are in docs/audit/29-style-dispositions/47-32.md.

## Task Commits

1. **Task 1: The approval step, from the Orchestrator's dispatch text to the human's guide, pinned** - `2a864684` (docs)
2. **Task 2: Replace the "not researched" approval text with what the vendor docs say** - `7dbb4848` (docs)

## Files Created/Modified

- `agent-factory/workflows/17-task-claim.md` - step 4 approval sentences (same line)
- `install/README.md` - approval paragraph, §5 lead and Antigravity bullet, safety item
- `agent-factory/packaging/adapters.md` - Antigravity CLI safety-table row
- `scripts/flow-guidance-text.test.ts` - pin for the step 4 sentences
- `install/host-tools.test.ts` - pin for the Antigravity approval paragraph tokens
- `docs/audit/29-style-dispositions/47-32.md` - disposition rows (base e8d7802)

## Decisions Made

- I re-read the cited vendor pages on 2026-12-06 before writing. They confirm the subagents page (permission bubbling, Alt+J, Ctrl+K), the permissions page CLI tab (rules in the global `~/.gemini/antigravity-cli/settings.json`, `unsandboxed` for business and enterprise accounts only, no timeout given) and the settings page (no workspace permissions file). The settings page also says "These are the rules in the Global scope of /permissions. The CLI combines them with the rules in the Project and Shared scopes." It does not say where those scopes are kept. So the docs say Antigravity documents the rules in that file, and they do not say "only". The Project and Shared location is `UNKNOWN - verify` (see Deviations).
- The kit ships no Antigravity settings, hooks or permissions file, and no `commandExecutionPolicy` value. Approval stays with the human (T-47-80, T-47-81; D-17).

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Accuracy, CLAUDE.md no-fabrication] Dropped "only" from the user-level permissions claim**
- **Found during:** Task 1 (vendor doc check before writing)
- **Issue:** The plan text (and its must_have truth) says Antigravity keeps its permission rules "only" in `~/.gemini/antigravity-cli/settings.json`. The CLI settings page says the CLI combines those Global rules with Project and Shared scopes of `/permissions`, without naming where those are kept. "Only" overstates the docs.
- **Fix:** The docs now say Antigravity documents the rules in that user-level file and names no workspace file for them. They add that the Project and Shared scopes exist and where they are kept is `UNKNOWN - verify`. Every pinned token (`~/.gemini/antigravity-cli/settings.json`, `grugops never writes`, `UNKNOWN - verify`) is still present.
- **Files modified:** install/README.md
- **Verification:** install/host-tools.test.ts pin passes; host-entry-docs LIVE rules pass
- **Committed in:** 2a864684, 7dbb4848

**2. [Rule 3 - Blocking] Step 4 addition split into two sentences**
- **Found during:** Task 1
- **Issue:** As a single sentence, the step 4 addition was 32 words and `check:imperative-lexicon` failed it under WP-02 (20-word bound for procedural sentences). I also dropped "spawned" from "a spawned role agent's command" to keep it under the bound.
- **Fix:** Two sentences on the same line. No line moved (numstat `1 1`). `docs/audit/29-style-dispositions/47-32.md` has one row per clause.
- **Verification:** all three style gates print `ALL CHECKS PASSED`
- **Committed in:** 2a864684

---

**Total deviations:** 2 auto-fixed (1 accuracy, 1 blocking)
**Impact on plan:** Both keep the plan's intent. The first keeps a host claim from going past what the vendor docs say.

## Issues Encountered

- In the main checkout, `check:banned-claims` and `check:public-docs` fail only on the scan-set count, because the user's untracked `grugops-roadmap-proposal.md` adds one document (0 findings). Both print `ALL CHECKS PASSED` in a clean detached worktree of `7dbb4848`, which was removed afterwards. `grugops-roadmap-proposal.md` is still `??` and untouched.

## Threat Flags

None. No new surface: the change is documentation and tests only, and no installer or host config is written.

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

- HOST-05 is complete: Workflow 17 step 4 has the approval sentence. HOST-06 stays open until plan 47-33's live Antigravity run passes. That run should try Ctrl+K or Alt+J when the role agent's command prompt appears.
- Plan 47-34 also edits agent-factory/workflows/17-task-claim.md and scripts/flow-guidance-text.test.ts. This plan's changes are one line in step 4 and one new `it` case after the plan 47-12 step 4 case.

---
*Phase: 47-universal-consultant*
*Completed: 2026-12-06*

## Self-Check: PASSED

- FOUND: docs/audit/29-style-dispositions/47-32.md, install/README.md, agent-factory/workflows/17-task-claim.md, agent-factory/packaging/adapters.md
- FOUND commits: 2a864684, 7dbb4848 (ancestors of HEAD)
