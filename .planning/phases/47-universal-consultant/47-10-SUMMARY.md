---
phase: 47-universal-consultant
plan: 10
subsystem: tooling
tags: [host-adapters, spawn-restriction, opencode, foundation-guards, banned-claims, typescript]

requires:
  - phase: 47-universal-consultant
    provides: "47-05: scripts/host-subagents.ts renderSubagent and subagentFileRel"
  - phase: 47-universal-consultant
    provides: "47-07: install/kit-source.ts srcHostSubagentFiles, the one lister of committed host role files"
provides:
  - "scripts/generate-host-entries.ts EntryShape.blockLines, BLOCK_LINE_PATTERNS and blockLinesProblem; OPENCODE_LAUNCH_PERMISSIONS on the OpenCode launch shape"
  - ".opencode/agents/grugops-orchestrator.md regenerated with permissions: deny subagent on \"*\", then allow it on \"grugops-*\""
  - "scripts/host-subagents.ts hostSpawnFindings and openCodeLaunchFindings: a committed host file's spawn grant read back per host"
  - "scripts/check-foundation-guards.ts guard_host_spawn"
  - "scripts/check-banned-claims.ts hostAdapters scan part (0 members until 47-14)"
affects: [47-12 install/README.md OpenCode text, 47-14 registration and D-27 regeneration, 47-16 OpenCode live run]

actuals:
  tokens: 25400
  tasks: 3
  commits: 3
plan_head_before: 6689bcf0771e9a7e56617b77197f900f5aef9c7c
plan_head_after: 531093c91c3e3ca0aeb735b3bc14d61b69c8b976

tech-stack:
  added: []
  patterns:
    - "A launch shape may carry a fixed block of literal frontmatter lines, each held to a narrow allow pattern and to rule order"
    - "A committed host file's spawn grant is read back in the host's own syntax through parseFrontmatter, failing closed on any form the reader does not read"

key-files:
  created: []
  modified:
    - scripts/generate-host-entries.ts
    - scripts/generate-host-entries.js
    - scripts/generate-host-entries.test.ts
    - .opencode/agents/grugops-orchestrator.md
    - scripts/host-subagents.ts
    - scripts/host-subagents.js
    - scripts/check-foundation-guards.ts
    - scripts/check-foundation-guards.js
    - scripts/check-foundation-guards.test.ts
    - scripts/check-banned-claims.ts
    - scripts/check-banned-claims.js
    - scripts/check-banned-claims.test.ts

key-decisions:
  - "The per-host spawn-grant readers live in scripts/host-subagents.ts, the module that owns the host file shapes, and read keys through parseFrontmatter. check-foundation-guards.ts renders a spawn verdict, so the D-64 pin lets it take only stripFencedBlocks from the parser, and the canonical admission refuses the host keys (its schema is the Claude Code adapter key set)"
  - "The guard fails closed beyond the plan's named grants: a Copilot role file with no tools key (Copilot gives every tool), an Antigravity role file with no mainAgent key (it defaults to true), an OpenCode rule on subagent whose effect is not deny, and a legacy OpenCode permission or tools key"
  - "The OpenCode launch check also refuses any other non-deny subagent rule and any subagent rule after the grugops-* allow, because the last matching rule wins"
  - "The hostAdapters part waives the per-part vacuity floor by name (emptyAllowed) while it has 0 members; 47-14 removes the waiver when it commits the host sets"

patterns-established:
  - "A shape's blockLines are literal kit text: no config, argv or environment value reaches them"

requirements-completed: [HOST-02]

coverage:
  - id: D1
    description: "The OpenCode launch agent denies the subagent action on every agent, then allows it on grugops-* only; the generator refuses any block line outside the allow patterns or out of rule order"
    requirement: HOST-02
    verification:
      - kind: unit
        ref: "scripts/generate-host-entries.test.ts#OpenCode spawn restriction (47-10)"
        status: pass
      - kind: other
        ref: "npm run freshness:host-entries (7 entries, 0 byte differences)"
        status: pass
    human_judgment: false
  - id: D2
    description: "guard_host_spawn fails on the OpenCode launch rules swapped, the block deleted, the deny rule deleted or the file deleted, and passes the live tree with zero role files per host"
    requirement: HOST-02
    verification:
      - kind: integration
        ref: "scripts/check-foundation-guards.test.ts#guard_host_spawn (47-10)"
        status: pass
    human_judgment: false
  - id: D3
    description: "guard_host_spawn refuses each host's spawn spelling on a planted grugops role file, ignores a user's own file, fails closed on an unreadable host directory, and states the Codex limit"
    requirement: HOST-02
    verification:
      - kind: integration
        ref: "scripts/check-foundation-guards.test.ts#guard_host_spawn (47-10) (26 cases)"
        status: pass
    human_judgment: false
  - id: D4
    description: "check-banned-claims scans every committed host role file through the hostAdapters part; the live tree reports hostAdapters 0 and BANNED_CLAIM_SCAN_COUNT stays 164"
    requirement: HOST-02
    verification:
      - kind: integration
        ref: "scripts/check-banned-claims.test.ts#hostAdapters part (47-10)"
        status: pass
      - kind: other
        ref: "npm run check:banned-claims (claudeAdapters 28, hostAdapters 0, ALL CHECKS PASSED)"
        status: pass
    human_judgment: false
  - id: D5
    description: "OpenCode applies the launch agent's V2 permissions as documented, so a live Orchestrator can spawn grugops adapters and nothing else"
    requirement: HOST-02
    verification: []
    human_judgment: true
    rationale: "Host behaviour; the V2 permissions naming is UNKNOWN - verify until the OpenCode live run in plan 47-16"

duration: 18min
completed: 2026-12-03
status: complete
---

# Phase 47 Plan 10: Only the Orchestrator spawns, held on the committed host files Summary

**The OpenCode launch agent now carries a `permissions` block that denies the `subagent` action on every agent and then allows it on `grugops-*`. A new `guard_host_spawn` in `check-foundation-guards.js` checks that order and reads every committed non-Claude role file's spawn grant in its host's own syntax. `check-banned-claims` scans the host adapter trees through a derived `hostAdapters` part.**

## Performance

- **Duration:** 18 min
- **Started:** 2026-12-03T12:56:37Z
- **Completed:** 2026-12-03T13:14:52Z
- **Tasks:** 3
- **Files modified:** 12 (no file created)

## Accomplishments

- **OpenCode launch shape.** `EntryShape` gains an optional `blockLines`, emitted after the key/value lines inside the frontmatter. `blockLinesProblem` holds each line to `BLOCK_LINE_PATTERNS`: the `permissions:` key line, `  - action: <a-z_>`, `    resource: "<A-Za-z0-9*_->"`, `    effect: allow|deny`. It also holds the lines to rule order. Any other line is refused and quoted. The OpenCode launch shape carries `OPENCODE_LAUNCH_PERMISSIONS`. The Antigravity, Copilot and Pi launch shapes are unchanged. The generator wrote 1 entry and left 6 identical.
- **Spawn-grant readers.** `scripts/host-subagents.ts` gains `hostSpawnFindings(hostId, text)` and `openCodeLaunchFindings(text)`. They are pure and read keys through `parseFrontmatter`. Each returns findings, and an empty list means no grant.
- **guard_host_spawn.** The guard reads the launch agent at the registry row's `launchAgent` path. It then walks each non-Claude host through `srcHostSubagentFiles`. A null listing fails and names the directory. The PASS line prints the per-host counts (today `codex 0, antigravity 0, opencode 0, copilot 0, pi 0`) and says the Codex rule is prose only (D-23).
- **Proved on generated output.** In a scratch copy of HEAD, `generate-role-adapters.js` wrote 20 files per host, and the guard passed with `codex 20, antigravity 20, opencode 20, copilot 20, pi 20`.
- **hostAdapters part.** The part sits after `claudeAdapters`, and its members come from `srcHostSubagentFiles`. It has 0 members, so the gate prints `claudeAdapters 28, hostAdapters 0` and `BANNED_CLAIM_SCAN_COUNT` stays 164.

## Task Commits

1. **Task 1: The OpenCode Orchestrator may spawn only grugops adapters, and the guard checks it** - `2e57a3f9` (feat)
2. **Task 2: The guard refuses every host's spawn grant on a planted role file** - `8f56e6d1` (test)
3. **Task 3: Banned-claims scans the host adapter trees** - `531093c9` (feat)

## Files Created/Modified

- `scripts/generate-host-entries.ts` / `.js`: `blockLines`, `BLOCK_LINE_PATTERNS`, `blockLinesProblem`, `OPENCODE_LAUNCH_PERMISSIONS`; `renderEntry` fences a block
- `scripts/generate-host-entries.test.ts`: `describe("OpenCode spawn restriction (47-10)")` with 18 cases (13 block refusals); the OpenCode launch render pin and the parsed-keys case now include the block
- `.opencode/agents/grugops-orchestrator.md`: regenerated with the `permissions` block
- `scripts/host-subagents.ts` / `.js`: `HOST_SPAWN_TOOLS`, `openCodePermissionRules`, `hostSpawnFindings`, `OPENCODE_SPAWN_RESOURCE`, `openCodeLaunchFindings`
- `scripts/check-foundation-guards.ts` / `.js`: `guardHostSpawn` and its header-table row
- `scripts/check-foundation-guards.test.ts`: `describe("guard_host_spawn (47-10)")` with 26 cases. GUARD_INPUTS now carries the OpenCode launch agent, and the scratch build copies `install/kit-source.js`. The D-64 consumer list grows 17 to 18 (`host-subagents.ts`), and `host-subagents.ts`'s import from the parser is pinned to `parseFrontmatter`.
- `scripts/check-banned-claims.ts` / `.js`: the `hostAdapters` part, the `emptyAllowed` field and the floor waiver, and the count-history note
- `scripts/check-banned-claims.test.ts`: the part-name list and the non-empty loop; `describe("hostAdapters part (47-10)")` with 4 cases

## Decisions Made

See `key-decisions` in the frontmatter.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 3 - Blocking] The spawn-grant readers live in scripts/host-subagents.ts, which is not in files_modified**
- **Found during:** Task 1
- **Issue:** The guard has to read `tools`, `mainAgent`, `allowNestedSubagents` and `permissions` from host files. `check-foundation-guards.ts` renders a spawn verdict, so the D-64 pin (scripts/check-foundation-guards.test.ts) lets it take only `stripFencedBlocks` from `./frontmatter.js`. The canonical admission refuses the host keys. A private reader in the guard would have been a second frontmatter grammar, which D-24 forbids.
- **Fix:** Two pure readers in `host-subagents.ts`, the module that owns these file shapes, read keys through `parseFrontmatter`, which is outside GRANT_PREDICATES. The guard imports them. `frontmatter.js` was already in the generator closure (`GENERATOR_TWINS`), so no twin list moved. The D-64 consumer list moved 17 to 18 with a dated note.
- **Files modified:** scripts/host-subagents.ts, scripts/host-subagents.js, scripts/check-foundation-guards.test.ts
- **Committed in:** 2e57a3f9

**2. [Rule 2 - Missing critical] The guard fails closed on grants the plan did not name**
- **Found during:** Task 1
- **Issue:** Copilot gives an agent with no `tools` every tool, and Antigravity's `mainAgent` defaults to true. An OpenCode rule on `subagent` with effect `allow` or `ask`, or a legacy `permission`/`tools` key, can also re-grant the spawn. A guard reading only the named spellings would pass those files.
- **Fix:** Each of these is a finding. The renderer writes none of them, so correct files still pass, and the GREEN cases plant correct renders for all five hosts.
- **Committed in:** 2e57a3f9 (tests in 8f56e6d1)

**3. [Rule 3 - Blocking] The per-part vacuity floor of check-banned-claims**
- **Found during:** Task 3
- **Issue:** The gate fails any part that derives zero members. `hostAdapters` has zero until 47-14 commits the host sets.
- **Fix:** The part type gains `emptyAllowed`, a reason string. Only `hostAdapters` carries one, and the test pins that. 47-14 removes it (deferred-items.md, 47-10 item 2).
- **Committed in:** 531093c9

**4. [Rule 3 - Blocking] Mirrors and scratch builds of the foundation guards**
- **Found during:** Task 1
- **Issue:** Every mirror needs the OpenCode launch agent, because the guard fails closed without it. The scratch guard build imports `../install/kit-source.js`.
- **Fix:** GUARD_INPUTS gains the launch agent, and `scratchGuardFiles` copies `install/kit-source.js`. The full file passes: 376 cases.
- **Committed in:** 2e57a3f9

**Total deviations:** 4 auto-fixed (3 blocking, 1 missing critical). **Impact:** none of these fixes changes the plan's scope. No count pin moved except the D-64 consumer list.

## Issues Encountered

These reds are expected until 47-14 (D-27) and none comes from this plan. Each was checked against its failure message:
- `install/installer-cross-version.test.ts` (5 cases), `install/installer-special-files.test.ts` READ_PATHS, `install/ledger-provenance.test.ts` "install creates 22 files" and `install/record-truth.test.ts` REMOVABLE and CREATED_POINTER_COUNT. Each is off by one for `.gitignore`, the 47-09 installer census.
- `scripts/adapters-freshness.test.ts` cases 1, 7, 15 and 16, and the K6 case of `scripts/generate-role-adapters.test.ts`. These are the host sets missing and the coordinator wording from 47-07.
- `scripts/generate-catalog.test.ts` "writes the reference tree" and "byte-reproducible", and `npm run freshness:catalog` (19 agent pages stale from 47-08).

No module or test file was added. `NON_TEST_MODULE_COUNT`, the scripts module pins and `SCRIPTS_TEST_FILE_COUNT` did not move.

`install/README.md` still says the OpenCode launch agent's frontmatter is "a `description` and `mode: primary`". Plan 47-12 owns that section (deferred-items.md, 47-10 item 1).

## Verification

- `npm run build`, `npm run typecheck` and `npm run freshness` (105 outputs fresh) all exit 0. So do `npm run freshness:host-entries` (7 entries, 0 byte differences), `node scripts/check-foundation-guards.js` (ALL CHECKS PASSED, 1 `guard_host_spawn` section) and `npm run check:banned-claims` (ALL CHECKS PASSED, `hostAdapters 0`).
- `npx vitest run`, by file:
  - generate-host-entries, host-entries-freshness and host-subagents: 159 pass
  - check-foundation-guards: 376 pass, 26 of them under `-t "guard_host_spawn"`
  - check-banned-claims: 140 pass
  - frontmatter, board-readonly, canonical-frontmatter, kit-route and launcher: pass
- Acceptance:
  - `grep -c 'resource: "grugops-\*"' .opencode/agents/grugops-orchestrator.md` prints 1
  - `node scripts/check-foundation-guards.js | grep -c guard_host_spawn` prints 1
  - `git show --name-only --format= 2e57a3f9 -- .agents .github .pi .opencode/commands` exits 0 with 0 lines
  - `grep -c hostAdapters scripts/check-banned-claims.ts` prints 7
  - `npm run check:banned-claims | grep -c "hostAdapters 0"` prints 1
- Tracer gate (Task 1): the tracer's `<verify>` commands were re-run after its commit, and all passed before Task 2 started.
- The full suite was not run here.

## User Setup Required

None. No external service configuration is required.

## Next Phase Readiness

- 47-14 commits the host sets. `guard_host_spawn` should then print 26 role files per host, as 47-14's truth expects. 47-14 also moves `BANNED_CLAIM_SCAN_COUNT` by the `hostAdapters` members and removes the part's `emptyAllowed` waiver.
- 47-12 states the OpenCode spawn restriction in install/README.md and corrects the launch-agent frontmatter sentence.
- Whether OpenCode honours the V2 `permissions` key is `UNKNOWN - verify` until the 47-16 live run.
- HOST-02 is also declared by sibling plans in this phase. Mark it Complete only when the last of them finishes.

## Self-Check: PASSED

- FOUND: scripts/generate-host-entries.ts, scripts/host-subagents.ts, scripts/check-foundation-guards.ts, scripts/check-banned-claims.ts, .opencode/agents/grugops-orchestrator.md
- FOUND: 2e57a3f9, 8f56e6d1, 531093c9 (ancestors of HEAD)

---
*Phase: 47-universal-consultant*
*Completed: 2026-12-03*
